import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { civicCityDetails, civicCityNames } from "../apps/web/lib/civic-cities.ts"
import { cityMapPaths, cityMaps, isStreetMapCity } from "../apps/web/lib/city-map-pages.ts"
import { scopeConstituencyGeometry } from "../apps/web/lib/india/pc-map-scope.ts"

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

test("city maps show exactly their configured Lok Sabha geometries", () => {
  const data = JSON.parse(readFileSync(new URL("../apps/web/public/india-pc.geojson", import.meta.url), "utf8"))
  const expected = {
    chennai: ["33-2", "33-3", "33-4"],
    mumbai: ["27-26", "27-27", "27-28", "27-29", "27-30", "27-31"],
    gwalior: ["23-3"],
    indore: ["23-26"],
  }
  for (const [city, config] of Object.entries(cityMaps)) {
    const allowed = config.seats.map(seat => seat.code)
    assert.deepEqual(allowed, expected[city])
    const scoped = scopeConstituencyGeometry(data, config.stateCode, allowed)
    assert.deepEqual(scoped.features.map(feature => feature.properties.pc_code).sort(), [...allowed].sort())
    assert.equal(new Set(config.seats.map(seat => seat.name)).size, allowed.length)
    assert.equal(new Set(config.seats.map(seat => seat.localName)).size, allowed.length)
  }
  assert.equal(cityMaps.mumbai.seats.find(seat => seat.code === "27-30").name, "Mumbai South Central")
  assert.equal(cityMaps.mumbai.seats.find(seat => seat.code === "27-31").name, "Mumbai South")
  assert.deepEqual(scopeConstituencyGeometry(data, 23, ["27-30"]).features, [])
})
