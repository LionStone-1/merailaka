import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { civicCityOptions, civicContacts, civicIssues, civicWardHref, findCivicWard, readComplaints, resolveCivicCity } from "../apps/web/lib/civic-help.ts"

import { complaintFollowUpDraft, karnatakaGrievances } from "../apps/web/lib/complaint-follow-up.ts"

const { wards } = JSON.parse(readFileSync(new URL("../apps/web/lib/gba-ward-identity.json", import.meta.url), "utf8"))

test("civic issues reach the municipal or water helpline", () => {
  assert.deepEqual(Object.fromEntries(civicIssues.map(({ id, agency }) => [id, civicContacts[agency].phone])), {
    streetlight: "1533",
    pothole: "1533",
    garbage: "1533",
    "water-leak": "1916",
    sewage: "1916",
  })
})

test("ward links preserve the corporation and reject unmatched ward selections", () => {
  const href = new URL(civicWardHref(4, 11), "https://example.com")
  assert.equal(findCivicWard(wards, href.searchParams.get("gba_corporation"), href.searchParams.get("gba_ward")).ward_name, "Jayanagar East")
  assert.equal(findCivicWard(wards, null, "11"), undefined)
  assert.equal(findCivicWard(wards, "4", "999"), undefined)
  assert.equal(civicWardHref(4, null), "/civic-help")
})

test("Delhi routes only supported issues to official MCD services", () => {
  assert.equal(resolveCivicCity("delhi"), "delhi")
  assert.equal(resolveCivicCity(null), "bengaluru")
  assert.equal(resolveCivicCity("unknown"), "bengaluru")
  assert.equal(civicCityOptions("delhi").label, "Delhi (MCD)")
  assert.deepEqual(civicCityOptions("delhi").issues.map(({ id, agency }) => [id, agency]), [
    ["streetlight", "mcd"], ["pothole", "mcd"], ["garbage", "mcd"],
  ])
  assert.equal(civicContacts.mcd.phone, "155305")
  assert.equal(civicContacts.mcd.source, "https://mcdonline.nic.in/portal/contactUs")
  assert.equal(civicCityOptions("delhi").wardLookupUrl, "https://mcdonline.nic.in/portal/zones")
  assert.equal(civicCityOptions("delhi").wardMapUrl, "https://sec.delhi.gov.in/sec/delimitation-order-2022")
  assert.equal(civicCityOptions("bengaluru").wardMapUrl, undefined)
  assert.equal(civicCityOptions("delhi").wardViewerUrl, "https://webmap.mcd.gov.in/")
  assert.equal(civicCityOptions("bengaluru").wardViewerUrl, undefined)
  assert.equal(civicCityOptions("delhi").complaintPortalUrl, "https://mcdonline.nic.in/")
})

test("Delhi storage and complaint validation are isolated from Bengaluru", () => {
  const saved = { id: "demo", issue: "streetlight", agency: "mcd", reference: "DL/001.A", savedAt: "2026-12-02T00:00:00.000Z", resolved: false }
  assert.equal(civicCityOptions("delhi").storageKey, "merailaka.civic-complaints.delhi.v1")
  assert.equal(civicCityOptions("bengaluru").storageKey, "merailaka.civic-complaints.v1")
  assert.deepEqual(readComplaints(JSON.stringify([saved]), "delhi"), [saved])
  assert.throws(() => readComplaints(JSON.stringify([saved])), /Invalid saved complaint/)
  for (const record of [{ ...saved, agency: "municipal" }, { ...saved, issue: "water-leak" }]) {
    assert.throws(() => readComplaints(JSON.stringify([record]), "delhi"), /Invalid saved complaint/)
  }
  assert.throws(() => readComplaints("{", "delhi"))
})

test("Bengaluru follow-up keeps the official reference in a local draft, not the portal URL", () => {
  const draft = complaintFollowUpDraft({ id: "demo", issue: "water-leak", agency: "bwssb", reference: "DEMO/1916-123.A", savedAt: "2026-12-01T23:30:00Z", resolved: false })
  assert.match(draft, /BWSSB/)
  assert.match(draft, /DEMO\/1916-123\.A/)
  assert.match(draft, /saved on 2 Dec 2026/i)
  assert.doesNotMatch(draft, /filed on/i)
  assert.equal(karnatakaGrievances.url, "https://ipgrs.karnataka.gov.in/")
})

test("saved references keep punctuation and unreadable records are rejected", () => {
  const saved = { id: "demo", issue: "streetlight", agency: "municipal", reference: "BLR/1533-001.A", savedAt: "2026-12-02T00:00:00.000Z", resolved: false }
  assert.deepEqual(readComplaints(JSON.stringify([saved])), [saved])
  assert.deepEqual(readComplaints(null), [])
  assert.throws(() => readComplaints("{"))
  assert.throws(() => readComplaints(JSON.stringify([{ ...saved, agency: "unknown" }])), /Invalid saved complaint/)
})
