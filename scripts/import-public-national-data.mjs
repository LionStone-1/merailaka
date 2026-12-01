import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import pg from "pg"

// Input contains only the six public tables exported through upstream anonymous access.
const directory = process.argv[2]
if (!directory || !process.env.KAUN_DATABASE_URL || !process.env.PGPASSWORD) {
  throw new Error("Pass a public export directory and configure KAUN_DATABASE_URL and PGPASSWORD")
}
const connection = new URL(process.env.KAUN_DATABASE_URL)
connection.password = process.env.PGPASSWORD
const client = new pg.Client({ connectionString: connection.toString(), ssl: { rejectUnauthorized: true }, connectionTimeoutMillis: 30_000 })
const read = table => JSON.parse(readFileSync(resolve(directory, table + ".json"), "utf8"))
const keys = {
  in_mps: ["mpsno", "house", "term_label"],
  in_mp_affidavits: ["myneta_candidate_id", "election"],
  in_mp_activity: ["mp_id", "period_kind", "session_no"],
  in_mplads_summary: ["source", "house", "term_label", "source_mp_key"],
  in_central_projects: ["project_code"],
  in_central_project_snapshots: ["project_code", "report_month"],
}
const quote = name => '"' + name.replaceAll('"', '""') + '"'
async function upsert(table, rows) {
  const { rows: columns } = await client.query(
    "select column_name from information_schema.columns where table_schema='public' and table_name=$1 and is_generated='NEVER' and column_name <> 'id' order by ordinal_position", [table])
  const names = columns.map(row => row.column_name).filter(name => rows.some(row => name in row))
  const updates = names.filter(name => !keys[table].includes(name))
  const sql = `INSERT INTO public.${quote(table)} (${names.map(quote).join(",")})
    SELECT ${names.map(quote).join(",")} FROM jsonb_populate_recordset(NULL::public.${quote(table)}, $1::jsonb)
    ON CONFLICT (${keys[table].map(quote).join(",")}) DO UPDATE SET
    ${updates.map(name => `${quote(name)}=EXCLUDED.${quote(name)}`).join(",")}`
  for (let offset = 0; offset < rows.length; offset += 200) {
    await client.query(sql, [JSON.stringify(rows.slice(offset, offset + 200))])
  }
  console.log(table, rows.length)
}
await client.connect()
try {
  await client.query("BEGIN")
  await client.query("SET LOCAL statement_timeout='120s'")
  await client.query("SELECT pg_advisory_xact_lock(20261202)")
  const upstreamMps = read("in_mps")
  await upsert("in_mps", upstreamMps)
  const local = (await client.query("select id,mpsno,house,term_label from public.in_mps")).rows
  const identity = row => [row.mpsno, row.house, row.term_label].join(":")
  const localIds = new Map(local.map(row => [identity(row), row.id]))
  const idMap = new Map(upstreamMps.map(row => [String(row.id), localIds.get(identity(row))]))
  for (const table of ["in_mp_affidavits", "in_mp_activity", "in_mplads_summary", "in_central_projects", "in_central_project_snapshots"]) {
    const rows = read(table).map(row => {
      const copy = { ...row }
      delete copy.id
      delete copy.cost_overrun_cr
      if (copy.mp_id != null) {
        const id = idMap.get(String(copy.mp_id))
        if (id == null) throw new Error(`Unresolved MP identity in ${table}`)
        copy.mp_id = id
      }
      if (table === "in_mp_affidavits" && copy.needs_review) throw new Error("Export includes unreviewed affidavits")
      return copy
    })
    await upsert(table, rows)
  }
  await client.query("COMMIT")
  console.log("Public national data import committed")
} catch (error) {
  await client.query("ROLLBACK")
  throw error
} finally {
  await client.end()
}
