import { readFile } from "node:fs/promises"
import { join } from "node:path"
import type { FeatureCollection, Geometry } from "geojson"
import { unstable_cache } from "next/cache"
import { cache } from "react"
import { uniqueConstituencyAt } from "./current-ward"
import { compileDelhiAmenities, DELHI_AMENITIES_QUERY } from "./delhi-amenities-source"
import snapshot from "./delhi-amenities-snapshot.json"
import type { DelhiAmenity } from "./delhi-amenities"
import { DELHI_PLACES_SECONDS, groupDelhiPlaces } from "./delhi-explorer"
import { DELHI_STATE_CODE } from "./delhi-representatives"

const readWikidata = unstable_cache(async () => {
  const url = new URL("https://query.wikidata.org/sparql")
  url.searchParams.set("query", DELHI_AMENITIES_QUERY)
  const response = await fetch(url, {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/sparql-results+json", "User-Agent": "Merailaka/1.0 (https://github.com/lionstone-1/merailaka; Delhi Local Guide)" },
  })
  if (!response.ok) throw new Error("Wikidata index unavailable")
  const places = compileDelhiAmenities(await response.json())
  const checkedAt = new Date().toISOString()
  return { checkedAt, retrievedOn: checkedAt.slice(0, 10), places }
}, ["delhi-wikidata-places-v1"], { revalidate: DELHI_PLACES_SECONDS })

export const readDelhiPlaces = cache(async () => {
  return await readWikidata().catch(() => ({ ...snapshot, places: snapshot.places as DelhiAmenity[], checkedAt: null }))
})

const loadDelhiBoundaries = cache(async () => {
  type Props = { st_code: number; pc_code: string }
  const contents = await readFile(join(process.cwd(), "public", "india-pc.geojson"), "utf8")
  const geometry = JSON.parse(contents) as FeatureCollection<Geometry, Props>
  const features = geometry.features.filter(feature => feature.properties.st_code === DELHI_STATE_CODE)
  if (features.length !== 7) throw new Error("Delhi constituency boundaries unavailable")
  return features
})

export const readDelhiPlacesByArea = cache(async () => {
  const [index, boundaries] = await Promise.all([readDelhiPlaces(), loadDelhiBoundaries()])
  return {
    ...index,
    groups: groupDelhiPlaces(index.places, (lat, lng) => uniqueConstituencyAt(boundaries, lat, lng)?.pc_code ?? null),
  }
})
