import assert from "node:assert/strict"
import test from "node:test"
import { civicCityDetails, civicCityNames } from "../apps/web/lib/civic-cities.ts"
import { cityMapPaths, cityMaps, isStreetMapCity } from "../apps/web/lib/city-map-pages.ts"

test("every Civic Help city has a unique map URL and existing map URLs stay stable", () => {
  assert.deepEqual(Object.keys(cityMapPaths).sort(), Object.keys(civicCityNames).sort())
  assert.equal(new Set(Object.values(cityMapPaths)).size, Object.keys(cityMapPaths).length)
  assert.equal(cityMapPaths.bengaluru, "/")
  assert.equal(cityMapPaths.delhi, "/delhi")
  assert.equal(isStreetMapCity("constructor"), false)
  assert.equal(isStreetMapCity("unknown"), false)
})

test("new map pages have valid camera positions and share their Civic Help locale", () => {
  const locales = { chennai: "ta", mumbai: "mr", gwalior: "hi", indore: "hi" }
  for (const [city, locale] of Object.entries(locales)) {
    assert.equal(isStreetMapCity(city), true)
    assert.equal(cityMapPaths[city], `/${city}`)
    assert.equal(civicCityDetails(city).locale.id, locale)
    const { center: [latitude, longitude], labels } = cityMaps[city]
    assert.ok(latitude > 8 && latitude < 37 && longitude > 68 && longitude < 98)
    assert.match(labels.city, /[^\x00-\x7F]/)
  }
})
