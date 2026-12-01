import { readFileSync } from "node:fs"
import pg from "pg"
import { readDataset, liveState, planLoad, replaceRows, rematchContractors } from "./adapters/blr-tenders-bids.mjs"

if (!process.env.KAUN_DATABASE_URL || !process.env.PGPASSWORD) {
  throw new Error("KAUN_DATABASE_URL and PGPASSWORD are required")
}
const connection = new URL(process.env.KAUN_DATABASE_URL)
connection.password = process.env.PGPASSWORD
const client = new pg.Client({
  connectionString: connection.toString(),
  ssl: { rejectUnauthorized: true },
  connectionTimeoutMillis: 30_000,
})
await client.connect()
try {
  await client.query("SET statement_timeout='180s'")
  const file = readFileSync(process.argv[2])
  const dataset = await readDataset(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength))
  const query = async sql => (await client.query(sql)).rows
  await client.query("SELECT pg_advisory_lock(20261201)")
  const plan = planLoad({ generatedAt: dataset.generatedAt, count: dataset.rows.length }, await liveState(query))
  if (plan.load) await replaceRows(query, dataset.rows)
  if (plan.current) await rematchContractors(query, dataset.rows)
  console.log(`Validated ${dataset.rows.length} historical tenders. ${plan.reason}`)
} finally {
  await client.end()
}
