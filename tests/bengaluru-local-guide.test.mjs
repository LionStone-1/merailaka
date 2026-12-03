import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import {
  busStopsNear,
  findSouthWards,
  pilotLandmarks,
  pilotStops,
  searchPilotWorkOrders,
  spendingRtiDraft,
} from "../apps/web/lib/bengaluru-local-guide.ts"
import { complaintFollowUpDraft, karnatakaGrievances } from "../apps/web/lib/complaint-follow-up.ts"

const wardFile = new URL("../apps/web/lib/gba-ward-identity.json", import.meta.url)
const { wards } = JSON.parse(readFileSync(wardFile, "utf8"))

test("verified spellings and Kannada yield the same multiple Jayanagar candidates", () => {
  const candidates = findSouthWards(wards, "Jayanagar")
  assert.ok(candidates.length > 1)
  assert.ok(candidates.every(ward => ward.corporation_id === 4))
  assert.deepEqual(findSouthWards(wards, "ಜಯನಗರ"), candidates)
  assert.deepEqual(findSouthWards(wards, "Jayanagara"), candidates)
  assert.deepEqual(findSouthWards(wards, "Jayanagar East").map(ward => ward.ward_no), [11])
  assert.deepEqual(findSouthWards(wards, "South ward 11").map(ward => ward.ward_no), [11])
  assert.deepEqual(findSouthWards(wards, ""), [])
  assert.deepEqual(findSouthWards(wards, "not-a-ward"), [])
})

test("stop results are distinct source points ordered by straight-line distance", () => {
  assert.equal(new Set(pilotStops.map(stop => stop.id)).size, pilotStops.length)
  assert.equal(new Set(pilotStops.map(stop => `${stop.lat}:${stop.lng}`)).size, pilotStops.length)
  for (const landmark of pilotLandmarks) {
    const results = busStopsNear(landmark.id)
    assert.equal(results.length, 5)
    assert.ok(results.every((stop, i) => i === 0 || stop.distanceM >= results[i - 1].distanceM))
    assert.ok(results.every(stop => stop.distanceM > 0 && stop.distanceM < 1_500))
  }
  assert.deepEqual(busStopsNear("unknown"), [])
})

test("spending separates exact IDs, named landmarks and historical ward context", () => {
  const byId = searchPilotWorkOrders("198-14-000002")
  const byPlace = searchPilotWorkOrders(" Judicial   Layout ")
  assert.deepEqual(byId.exact.map(row => row.id), ["198-14-000002"])
  assert.deepEqual(byId.named, [])
  assert.ok(byPlace.named.some(row => row.id === "198-14-000002"))
  assert.ok(byPlace.wardContext.length > 0)
  assert.ok(byPlace.wardContext.every(row => !byPlace.named.includes(row)))
  assert.ok(searchPilotWorkOrders("Hemmigepura").wardContext.length > byPlace.wardContext.length)
  assert.deepEqual(searchPilotWorkOrders("Jayanagar"), { exact: [], named: [], wardContext: [] })
  const source = readFileSync(new URL("../data/sample_work_orders.csv", import.meta.url), "utf8")
  for (const row of [...byPlace.named, ...byPlace.wardContext]) {
    assert.ok(source.split(/\r?\n/).some(line => line.split(",")[1] === row.id && line.includes(`,${row.amount},`)), row.id)
  }
})

test("no-match RTI and complaint follow-up drafts keep user context in plain text", () => {
  const rti = spendingRtiDraft("  12th A Main  ", "2024–25")
  assert.match(rti, /12th A Main/)
  assert.match(rti, /2024–25/)
  assert.match(rti, /work order/)
  assert.match(rti, /measurement book/)
  assert.match(rti, /confirm the responsible public authority/i)
  const draft = complaintFollowUpDraft({ id: "test", issue: "water-leak", agency: "bwssb", reference: "DEMO/1916-123.A", savedAt: "2026-12-01T23:30:00Z", resolved: false })
  assert.match(draft, /BWSSB/)
  assert.match(draft, /Public water leak/)
  assert.match(draft, /DEMO\/1916-123\.A/)
  assert.match(draft, /saved on 2 Dec 2026/i)
  assert.doesNotMatch(draft, /filed on/i)
  assert.equal(karnatakaGrievances.url, "https://ipgrs.karnataka.gov.in/")
})
