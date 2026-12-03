import { inDelhiAmenityCoverage, type DelhiAmenity } from "./delhi-amenities.ts"

// Fixed Delhi area, including adjacent NCR localities. No device coordinates.
export const DELHI_AMENITIES_QUERY = `SELECT DISTINCT ?item ?label ?kind ?coord WHERE {
  VALUES (?class ?kind) { (wd:Q928830 "metro") (wd:Q16917 "hospital") }
  SERVICE wikibase:box {
    ?item wdt:P625 ?coord.
    bd:serviceParam wikibase:cornerSouthWest "Point(76.83 28.39)"^^geo:wktLiteral;
                    wikibase:cornerNorthEast "Point(77.43 28.89)"^^geo:wktLiteral.
  }
  ?item wdt:P31 ?class;
        rdfs:label ?label.
  FILTER(LANG(?label) = "en")
}
ORDER BY ?kind ?item ?label ?coord`

type Bindings = { results: { bindings: Record<"item" | "label" | "kind" | "coord", { value: string }>[] } }

export function compileDelhiAmenities(raw: unknown): DelhiAmenity[] {
  const rows = (raw as Bindings)?.results?.bindings
  if (!Array.isArray(rows)) throw new Error("Invalid Wikidata results")
  const byId = new Map<string, DelhiAmenity>()
  for (const row of rows) {
    const id = /^http:\/\/www\.wikidata\.org\/entity\/(Q[1-9]\d*)$/.exec(row.item.value)?.[1]
    const point = /^Point\((-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)\)$/.exec(row.coord.value)
    const kind = row.kind.value
    const name = row.label.value.trim()
    if (!id || !point || !name || (kind !== "hospital" && kind !== "metro")) throw new Error(`Unexpected result for ${row.item.value}`)
    const [, lng, lat] = point.map(Number)
    if (!inDelhiAmenityCoverage(lat, lng)) throw new Error(`Out-of-area result for ${id}`)
    const place = { id, name, kind, lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) } satisfies DelhiAmenity
    if (byId.has(id) && JSON.stringify(byId.get(id)) !== JSON.stringify(place)) throw new Error(`Conflicting result for ${id}`)
    byId.set(id, place)
  }
  const places = [...byId.values()].sort((a, b) => a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id))
  if (places.filter(place => place.kind === "metro").length < 100 || places.filter(place => place.kind === "hospital").length < 20) {
    throw new Error("Incomplete Delhi amenity index")
  }
  return places
}
