"use client"

import { useState } from "react"
import { nearestDelhiAmenities, type DelhiAmenity } from "@/lib/delhi-amenities"
import { locationProblemCopy, requestDeviceLocation } from "@/lib/ward-location"

const categories = [
  { kind: "metro", label: "Metro stations" },
  { kind: "hospital", label: "Hospitals" },
] as const
const distance = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1, style: "unit", unit: "kilometer" })

export function DelhiNearby({ places, retrievedOn }: { places: DelhiAmenity[]; retrievedOn: string }) {
  const [finding, setFinding] = useState(false)
  const [message, setMessage] = useState("")
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null)
  // Keep the fix only in this mounted component so a refreshed index can be re-ranked locally.
  const nearby = position ? nearestDelhiAmenities(places, position.lat, position.lng) : null

  async function findNearby() {
    setFinding(true)
    setPosition(null)
    setMessage("Finding nearby places…")
    try {
      const fix = await requestDeviceLocation(navigator)
      if ("problem" in fix) {
        setMessage(`${locationProblemCopy(fix.problem)} You can use the directories below instead.`)
        return
      }
      const ranked = nearestDelhiAmenities(places, fix.lat, fix.lng)
      if (ranked) setPosition(fix)
      setMessage(ranked ? "Nearby results checked." : "This location is outside the Delhi-area index. Try the directories below.")
    } finally {
      setFinding(false)
    }
  }

  return (
    <section aria-labelledby="delhi-nearby-heading" className="space-y-3 border border-ink/20 p-3">
      <h3 id="delhi-nearby-heading" className="text-lg font-semibold">Find nearby metro stations and hospitals</h3>
      <p id="delhi-nearby-privacy" className="text-sm text-ink/75">Your device location stays in this browser. Distances are straight-line estimates from a partial index of Delhi and nearby NCR, not travel directions. Check opening hours, accessibility and available services before travelling.</p>
      <button type="button" className="min-h-12 border border-ink/40 px-3 text-sm font-semibold hover:bg-paper-muted disabled:opacity-60" aria-describedby="delhi-nearby-privacy" disabled={finding} onClick={() => void findNearby()}>
        {finding ? "Finding nearby places…" : "Find places near me"}
      </button>
      <p role="status" className={message ? "text-sm" : "sr-only"}>{message}</p>
      {nearby && (
        <div className="grid gap-3 sm:grid-cols-2">
          {categories.map(({ kind, label }) => (
            <div key={kind} className="min-w-0">
              <h4 className="font-semibold">{label}</h4>
              {nearby[kind].length ? (
                <ol className="divide-y divide-ink/20">
                  {nearby[kind].map(place => (
                    <li key={place.id} className="flex flex-wrap items-baseline justify-between gap-x-2 py-2 text-sm">
                      <a href={`https://www.wikidata.org/wiki/${place.id}`} referrerPolicy="no-referrer" className="text-accent underline">{place.name}</a>
                      <span>{place.distanceKm < 0.1 ? "Under 100 m" : distance.format(place.distanceKm)}</span>
                    </li>
                  ))}
                </ol>
              ) : <p className="text-sm">None indexed within 10 km. Check the directories below.</p>}
            </div>
          ))}
        </div>
      )}
      <p className="text-xs text-ink/75">Source: <a className="text-accent underline" href="https://www.wikidata.org/wiki/Wikidata:Licensing" referrerPolicy="no-referrer">Wikidata (CC0)</a>, retrieved <time dateTime={retrievedOn}>{retrievedOn}</time>.</p>
    </section>
  )
}
