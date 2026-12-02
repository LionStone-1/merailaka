import { readFileSync } from "node:fs"
import { inDelhiAmenityCoverage } from "../apps/web/lib/delhi-amenities.ts"

const [input, retrievedOn] = process.argv.slice(2)
if (!input || !/^\d{4}-\d\d-\d\d$/.test(retrievedOn ?? "")) throw new Error("Usage: node scripts/build-delhi-amenities.mjs <SPARQL results JSON> <YYYY-MM-DD>")
const rows = JSON.parse(readFileSync(input, "utf8")).results.bindings
const byId = new Map()
for (const row of rows) {
  const id = /^http:\/\/www\.wikidata\.org\/entity\/(Q[1-9]\d*)$/.exec(row.item.value)?.[1]
  const point = /^Point\((-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)\)$/.exec(row.coord.value)
  const kind = row.kind.value
  const name = row.label.value.trim()
  if (!id || !point || !name || (kind !== "hospital" && kind !== "metro")) throw new Error(`Unexpected result for ${row.item.value}`)
  const [, lng, lat] = point.map(Number)
  if (!inDelhiAmenityCoverage(lat, lng)) throw new Error(`Out-of-area result for ${id}`)
  const place = { id, name, kind, lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) }
  if (byId.has(id) && JSON.stringify(byId.get(id)) !== JSON.stringify(place)) throw new Error(`Conflicting result for ${id}`)
  byId.set(id, place)
}
const places = [...byId.values()].sort((a, b) => a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id))
if (!places.some(place => place.kind === "metro") || !places.some(place => place.kind === "hospital")) throw new Error("Both amenity categories must be present")
process.stdout.write(`{\n  "retrievedOn": ${JSON.stringify(retrievedOn)},\n  "places": [\n${places.map(place => `    ${JSON.stringify(place)}`).join(",\n")}\n  ]\n}\n`)
