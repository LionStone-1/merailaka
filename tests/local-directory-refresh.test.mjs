import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { directoryDialNumber, directorySources, parseDirectorySnapshot } from "../apps/web/lib/local-guide-data/directory.ts"
import { readSourceRecord, refreshDirectory } from "../scripts/refresh-local-directory.mjs"

const seed = parseDirectorySnapshot(JSON.parse(readFileSync(
  new URL("../apps/web/lib/local-guide-data/directory.json", import.meta.url), "utf8",
)))
const checkedOn = "2026-12-03"
const row = (...cells) => `<tr>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`
const { address, phone } = seed.records["jayanagar-revenue"]
const revenue = (newAddress = address, newPhone = phone) =>
  row("Jayanagar", "Staff Name", newAddress, newPhone, "staff@example.com", "ARO - J.P. NAGAR, JAYANAGAR")
const sources = {
  [directorySources["jayanagar-revenue"].url]: revenue(),
  [directorySources["deputy-commissioner"].url]: row("Officer Name, IAS", "Deputy Commissioner &amp; District Magistrate",
    "<div>dcurban[at]nic[dot]in</div>", "080-22211292", "080-22214553", seed.records["deputy-commissioner"].address),
  [directorySources["south-police"].url]: row("DCP South", "DCP", "", "", "26635199", "22943296", "Bengaluru Urban"),
  [directorySources["jayadeva-hospital"].url]: `<h2>Jayadeva Institute of Cardiology</h2><ul>
    <li><svg></svg>${seed.records["jayadeva-hospital"].address}</li><li><strong>Phone :</strong> 080-26534600</li></ul>`,
}
const refresh = (previous = seed, overrides = {}, options = {}) => refreshDirectory(previous, {
  checkedOn,
  readSource: async url => {
    const content = { ...sources, ...overrides }[url]
    if (content instanceof Error) throw content
    return content
  },
  ...options,
})
const revenueUrl = directorySources["jayanagar-revenue"].url

test("known official records update verification dates and accept a routine address change", async () => {
  const newAddress = "Jayanagar Shopping Complex, 4th Block, Bengaluru 560011"
  const { snapshot, reviews } = await refresh(seed, { [revenueUrl]: revenue(newAddress) })
  assert.deepEqual(reviews, [])
  assert.equal(snapshot.records["jayanagar-revenue"].address, newAddress)
  for (const record of Object.values(snapshot.records)) {
    assert.equal(record.verifiedOn, checkedOn)
    assert.equal(record.status, "verified")
  }
  assert.doesNotMatch(JSON.stringify(snapshot), /Staff Name|Officer Name|staff@example/)
  assert.equal(directoryDialNumber(snapshot.records["south-police"].phone), "+918026635199")
  assert.equal(directoryDialNumber(phone), "+919480685450")
})

test("phone changes require an exact approval and remain disputed during an outage", async () => {
  const proposed = "9480685451"
  const newSource = { [revenueUrl]: revenue(address, proposed) }
  const { snapshot, reviews } = await refresh(seed, newSource)
  assert.deepEqual(snapshot.records["jayanagar-revenue"], { ...seed.records["jayanagar-revenue"], status: "phone-review" })
  assert.deepEqual(reviews, [{ id: "jayanagar-revenue", reason: "phone-review", previousPhone: phone, proposedPhone: proposed }])
  const outage = await refresh(snapshot, { [revenueUrl]: new Error("unavailable") })
  assert.equal(outage.snapshot.records["jayanagar-revenue"].status, "phone-review")
  await assert.rejects(refresh(snapshot, newSource, { approvedId: "jayanagar-revenue", approvedPhone: "9480685452" }), /current source/)
  const accepted = await refresh(snapshot, newSource, { approvedId: "jayanagar-revenue", approvedPhone: proposed })
  assert.deepEqual(accepted.snapshot.records["jayanagar-revenue"], { address, phone: proposed, verifiedOn: checkedOn, status: "verified" })
})

test("ambiguous rows, changed jurisdiction and missing sources preserve the previous record", async () => {
  assert.equal(readSourceRecord("jayanagar-revenue", revenue() + revenue()), null)
  assert.equal(readSourceRecord("jayanagar-revenue", revenue().replace("J.P. NAGAR", "ANOTHER WARD")), null)
  const missing = await refresh(seed, {
    [revenueUrl]: "maintenance",
    [directorySources["south-police"].url]: new Error("timeout"),
  })
  assert.deepEqual(missing.snapshot.records["jayanagar-revenue"], { ...seed.records["jayanagar-revenue"], status: "record-unconfirmed" })
  assert.deepEqual(missing.snapshot.records["south-police"], { ...seed.records["south-police"], status: "source-unavailable" })
  const stillMissing = await refresh(missing.snapshot, { [revenueUrl]: new Error("timeout") })
  assert.equal(stillMissing.snapshot.records["jayanagar-revenue"].status, "record-unconfirmed")
  const recovered = await refresh(missing.snapshot)
  assert.equal(recovered.snapshot.records["south-police"].status, "verified")
})

test("rejects invalid downloaded snapshots", () => {
  assert.equal(parseDirectorySnapshot({ version: 1, records: {} }), null)
  const damaged = structuredClone(seed)
  damaged.records["south-police"].verifiedOn = "2026-02-31"
  assert.equal(parseDirectorySnapshot(damaged), null)
  assert.deepEqual(parseDirectorySnapshot(seed), seed)
})
