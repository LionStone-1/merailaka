
import assert from "node:assert/strict"
import test from "node:test"
import {
  civicCityDetails, civicCityHref, civicCityIssues, civicCityNames, civicCityStorageKey,
  readCivicCityComplaints, resolveCivicHelpCity,
} from "../apps/web/lib/civic-cities.ts"
import { civicCityOptions, COMPLAINT_STORAGE_KEY } from "../apps/web/lib/civic-help.ts"

test("the city picker has six shareable routes without changing existing complaint storage", () => {
  const cities = Object.keys(civicCityNames)
  assert.equal(cities.length, 6)
  assert.equal(resolveCivicHelpCity("constructor"), "bengaluru")
  for (const city of cities) {
    const url = new URL(civicCityHref(city), "https://example.com")
    assert.equal(resolveCivicHelpCity(url.searchParams.get("city")), city)
  }
  const storageKeys = cities.map(city => city === "delhi" ? civicCityOptions(city).storageKey : civicCityStorageKey(city))
  assert.equal(new Set(storageKeys).size, cities.length)
  assert.equal(civicCityStorageKey("bengaluru"), COMPLAINT_STORAGE_KEY)
  assert.equal(civicCityOptions("delhi").storageKey, "merailaka.civic-complaints.delhi.v1")
})

test("Chennai's Tamil routing uses the official GCC portal and verified categories", () => {
  const { locale, contact, areaLink } = civicCityDetails("chennai")
  assert.equal(locale.id, "ta")
  assert.match(locale.messages["Get help with a civic issue"], /[\u0B80-\u0BFF]/)
  assert.equal(contact.phone, "1913")
  assert.equal(new URL(contact.fileUrl).hostname, "erp.chennaicorporation.gov.in")
  assert.equal(new URL(areaLink.url).hostname, "chennaicorporation.gov.in")
  assert.deepEqual(civicCityIssues("chennai").map(item => item.id), ["streetlight", "pothole", "garbage", "blocked-drain"])
})

test("a municipal sewage reference is accepted only where that routing is supported", () => {
  const item = { id: "demo", issue: "sewage", agency: "municipal", reference: "TEST-123", savedAt: "2026-12-02T00:00:00.000Z", resolved: false }
  const serialized = JSON.stringify([item])
  assert.deepEqual(readCivicCityComplaints("indore", serialized), [item])
  assert.throws(() => readCivicCityComplaints("chennai", serialized), /Invalid saved complaint/)
  assert.throws(() => readCivicCityComplaints("bengaluru", serialized), /Invalid saved complaint/)
})
