import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { civicContacts, civicIssues, civicWardHref, findCivicWard, readComplaints } from "../apps/web/lib/civic-help.ts"

const { wards } = JSON.parse(readFileSync(new URL("../apps/web/lib/gba-ward-identity.json", import.meta.url), "utf8"))

test("civic issues reach the municipal or water helpline", () => {
  assert.deepEqual(Object.fromEntries(civicIssues.map(({ id, agency }) => [id, civicContacts[agency].phone])), {
    streetlight: "1533",
    pothole: "1533",
    garbage: "1533",
    "water-leak": "1916",
    sewage: "1916",
    "no-water": "1916",
    "power-cut": "1912",
    "blocked-drain": "1533",
  })
})

test("ward links preserve the corporation and reject unmatched ward selections", () => {
  const href = new URL(civicWardHref(4, 11), "https://example.com")
  assert.equal(findCivicWard(wards, href.searchParams.get("gba_corporation"), href.searchParams.get("gba_ward")).ward_name, "Jayanagar East")
  assert.equal(findCivicWard(wards, null, "11"), undefined)
  assert.equal(findCivicWard(wards, "4", "999"), undefined)
  assert.equal(civicWardHref(4, null), "/civic-help")
})

test("saved references keep punctuation and unreadable records are rejected", () => {
  const saved = { id: "demo", issue: "streetlight", agency: "municipal", reference: "BLR/1533-001.A", savedAt: "2026-12-02T00:00:00.000Z", resolved: false }
  assert.deepEqual(readComplaints(JSON.stringify([saved])), [saved])
  assert.deepEqual(readComplaints(null), [])
  assert.throws(() => readComplaints("{"))
  assert.throws(() => readComplaints(JSON.stringify([{ ...saved, agency: "unknown" }])), /Invalid saved complaint/)
})
