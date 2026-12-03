import { DELHI_PLACES_SECONDS } from "@/lib/delhi-explorer"
import type { DelhiAmenity } from "@/lib/delhi-amenities"
import { readDelhiPlaces, readDelhiPlacesByArea } from "@/lib/delhi-places-server"
import { DelhiFreshness } from "./DelhiFreshness"
import { DelhiNearby } from "./DelhiNearby"

function IndexStatus({ checkedAt, retrievedOn }: { checkedAt: string | null; retrievedOn: string }) {
  return checkedAt
    ? <DelhiFreshness checkedAt={checkedAt} interval={DELHI_PLACES_SECONDS} />
    : <p className="text-xs text-ink/75">Live index unavailable; using the saved {retrievedOn} snapshot.</p>
}

export async function DelhiNearbyData() {
  const index = await readDelhiPlaces()
  return <>
    <DelhiNearby places={index.places} retrievedOn={index.retrievedOn} />
    <IndexStatus {...index} />
  </>
}

export function DelhiAreaPlaces({ index, places }: {
  index: Awaited<ReturnType<typeof readDelhiPlacesByArea>> | null
  places: DelhiAmenity[]
}) {
  return (
    <section aria-labelledby="delhi-area-places" className="space-y-2">
      <h3 id="delhi-area-places" className="text-lg font-semibold">Metro stations and hospitals in this area</h3>
      {!index ? <p className="text-sm">Couldn’t match places to the map. Use the Local Guide in All Delhi.</p> : <>
        <p className="text-sm text-ink/75">Indexed points inside this Lok Sabha boundary, not a complete service directory. Check hours and services before travelling. <a className="text-accent underline" href="https://www.wikidata.org/wiki/Wikidata:Licensing" referrerPolicy="no-referrer">Wikidata (CC0)</a>.</p>
        <IndexStatus {...index} />
        {([ ["metro", "Metro stations"], ["hospital", "Hospitals"] ] as const).map(([kind, label]) => {
          const group = places.filter(place => place.kind === kind).sort((a, b) => a.name.localeCompare(b.name))
          return (
            <details key={kind} className="border border-ink/20 p-3">
              <summary className="cursor-pointer font-semibold">{label} ({group.length} indexed)</summary>
              {group.length ? <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {group.map(place => <li key={place.id}><a className="text-accent underline" href={`https://www.wikidata.org/wiki/${place.id}`} referrerPolicy="no-referrer">{place.name}</a></li>)}
              </ul> : <p className="mt-2 text-sm">No places of this type match the index in this area.</p>}
            </details>
          )
        })}
      </>}
    </section>
  )
}
