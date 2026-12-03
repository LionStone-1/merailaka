import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { civicCityOptions, civicContacts, civicIssues, civicWardHref, findCivicWard, readComplaints, resolveCivicCity } from "../apps/web/lib/civic-help.ts"
import { delhiComplaintChannel, delhiContacts, delhiFollowUpDraft, delhiIssues, readDelhiComplaints, resolveDelhiComplaintAgency as route } from "../apps/web/lib/delhi-civic.ts"

import { complaintFollowUpDraft, karnatakaGrievances } from "../apps/web/lib/complaint-follow-up.ts"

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
  assert.deepEqual(delhiIssues.map(issue => issue.id), ["streetlight", "pothole", "garbage", "water-leak", "sewage"])
})

test("ward links preserve the corporation and reject unmatched ward selections", () => {
  const href = new URL(civicWardHref(4, 11), "https://example.com")
  assert.equal(findCivicWard(wards, href.searchParams.get("gba_corporation"), href.searchParams.get("gba_ward")).ward_name, "Jayanagar East")
  assert.equal(findCivicWard(wards, null, "11"), undefined)
  assert.equal(findCivicWard(wards, "4", "999"), undefined)
  assert.equal(civicWardHref(4, null), "/civic-help")
})

test("Delhi keeps its city route and MCD-only ward lookup links", () => {
  assert.equal(resolveCivicCity("delhi"), "delhi")
  assert.equal(resolveCivicCity(null), "bengaluru")
  assert.equal(resolveCivicCity("unknown"), "bengaluru")
  assert.equal(civicCityOptions("delhi").label, "Delhi")
  assert.equal(delhiContacts.mcd.phone, "155305")
  assert.equal(delhiContacts.mcd.source, "https://mcdonline.nic.in/portal/contactUs")
  assert.equal(civicCityOptions("delhi").wardLookupUrl, "https://mcdonline.nic.in/portal/zones")
  assert.equal(civicCityOptions("delhi").wardMapUrl, "https://sec.delhi.gov.in/sec/delimitation-order-2022")
  assert.equal(civicCityOptions("bengaluru").wardMapUrl, undefined)
  assert.equal(civicCityOptions("delhi").wardViewerUrl, "https://webmap.mcd.gov.in/")
  assert.equal(civicCityOptions("bengaluru").wardViewerUrl, undefined)
})

test("Delhi routes only when the area or asset owner supports the issue", () => {
  for (const area of ["mcd", "ndmc", "cantonment"]) {
    assert.equal(route("garbage", area, "unknown"), area)
    assert.equal(route("streetlight", area, "municipality"), area)
    assert.equal(route("pothole", area, "municipality"), area)
    assert.equal(route("streetlight", area, "unknown"), undefined)
    assert.equal(route("pothole", area, "unknown"), undefined)
    assert.equal(route("sewage", area, "unknown"), undefined)
  }
  assert.equal(route("garbage", "unknown", "unknown"), undefined)
  assert.equal(route("pothole", "unknown", "municipality"), undefined)
  assert.equal(route("pothole", "unknown", "pwd"), "pwd")
  assert.equal(route("streetlight", "ndmc", "pwd"), "pwd")
  assert.equal(route("water-leak", "mcd", "djb"), "djb")
  assert.equal(route("sewage", "unknown", "djb"), "djb")
  assert.equal(route("sewage", "mcd", "pwd"), undefined)
  assert.equal(route("pothole", "mcd", "djb"), undefined)
})

test("saved Delhi complaints use fixed official follow-up links for their original agency", () => {
  const links = {
    mcd: "https://mcdonline.nic.in/portal",
    ndmc: "https://www.ndmc.gov.in/complaints.aspx",
    cantonment: "https://echhawani.gov.in/citizen/",
    pwd: "https://www.pwddelhi.gov.in/sewa",
    djb: "https://delhijalboard.delhi.gov.in/jalboard/contact-us",
  }
  for (const [agency, url] of Object.entries(links)) {
    const record = { agency, reference: "DEMO/001.A?lat=28.55", landmark: "TEST STREET" }
    assert.equal(delhiComplaintChannel(record.agency).portalUrl, url)
    const channel = delhiComplaintChannel(record.agency)
    assert.equal(new URL(channel.portalUrl).search, "")
    const draft = delhiFollowUpDraft({ ...record, issue: "pothole", savedAt: "2026-12-02T00:00:00Z" })
    assert.ok(draft.startsWith(`To: ${channel.name}\n`))
    assert.ok(draft.includes(record.reference))
    assert.ok(!draft.includes(record.landmark))
  }
  assert.equal(delhiComplaintChannel("municipal"), undefined)
  assert.equal(delhiComplaintChannel("__proto__"), undefined)
})

test("Delhi storage and complaint validation are isolated from Bengaluru", () => {
  const saved = { id: "demo", issue: "streetlight", agency: "mcd", reference: "DL/001.A", savedAt: "2026-12-02T00:00:00.000Z", resolved: false }
  assert.equal(civicCityOptions("delhi").storageKey, "merailaka.civic-complaints.delhi.v1")
  assert.equal(civicCityOptions("bengaluru").storageKey, "merailaka.civic-complaints.v1")
  assert.deepEqual(readDelhiComplaints(JSON.stringify([saved])), [saved])
  assert.throws(() => readComplaints(JSON.stringify([saved])), /Invalid saved complaint/)
  const newRecords = [
    { ...saved, agency: "ndmc" }, { ...saved, agency: "cantonment", issue: "garbage" },
    { ...saved, agency: "pwd", issue: "pothole" }, { ...saved, agency: "djb", issue: "sewage" },
  ]
  assert.deepEqual(readDelhiComplaints(JSON.stringify([saved, ...newRecords])), [saved, ...newRecords])
  for (const record of newRecords) assert.throws(() => readComplaints(JSON.stringify([record])), /Invalid saved complaint/)
  for (const record of [
    { ...saved, agency: "municipal" }, { ...saved, issue: "water-leak" }, { ...saved, agency: "__proto__" },
    { ...saved, agency: "pwd", issue: "garbage" }, { ...saved, agency: "djb", issue: "pothole" },
  ]) {
    assert.throws(() => readDelhiComplaints(JSON.stringify([record])), /Invalid saved complaint/)
  }
  assert.throws(() => readDelhiComplaints("{"))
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
