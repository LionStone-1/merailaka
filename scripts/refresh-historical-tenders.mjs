import { readFileSync, writeFileSync } from "node:fs"
import { spawnSync } from "node:child_process"
import { readDataset, stageSql, swapSql } from "./adapters/blr-tenders-bids.mjs"

const input = process.argv[2]
const output = process.argv[3]
if (!input || !output) throw new Error("Usage: node scripts/refresh-historical-tenders.mjs input.parquet output.sql")
const file = readFileSync(input)
const dataset = await readDataset(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength))
if (!dataset.rows.length) throw new Error("Empty snapshot")
const state = spawnSync("supabase", ["db", "query", `--remote=${process.env.KAUN_DATABASE_URL || ""}`, "--read-only",
  "select count(*)::int as count, max(dataset_generated_at) as generated_at from public.procurement_tenders;",
  "--output", "json"], { encoding: "utf8" })
if (state.status !== 0) throw new Error("Could not inspect the existing historical snapshot")
const current = JSON.parse(state.stdout).rows[0]
if (current.generated_at && new Date(current.generated_at) >= new Date(dataset.generatedAt)) {
  writeFileSync(output, "SELECT 'Historical snapshot is current' AS status;")
} else {
  if (dataset.rows.length < Number(current.count) * 0.9) throw new Error("Snapshot unexpectedly shrank")
  const statements = ["DO $civic_import$ BEGIN SET LOCAL statement_timeout='180s'; TRUNCATE public.procurement_tenders_staging;"]
  for (let index = 0; index < dataset.rows.length; index += 500) {
    statements.push(stageSql(dataset.rows.slice(index, index + 500)))
  }
  statements.push(swapSql().replace(/^BEGIN;\n/, "").replace(/COMMIT;$/, ""))
  statements.push("TRUNCATE public.procurement_tenders_staging; END $civic_import$;")
  writeFileSync(output, statements.join("\n"))
}
console.log(`Validated ${dataset.rows.length} historical tenders from ${dataset.generatedAt}`)
