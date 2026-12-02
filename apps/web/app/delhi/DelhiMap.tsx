"use client"

import dynamic from "next/dynamic"
import { useRef, useState } from "react"
import { locationProblemCopy, requestDeviceLocation } from "@/lib/ward-location"
import type { ConstituencyMapActions, PcFeatureProps } from "@/components/india/IndiaMapView"
import { DELHI_STATE_CODE, delhiRepresentative } from "@/lib/delhi-representatives"

const REGION = { stateCode: DELHI_STATE_CODE, center: [28.64, 77.18] as [number, number], zoom: 10 }
const MapView = dynamic(() => import("@/components/india/IndiaMapView"), {
  ssr: false,
  loading: () => <p role="status" className="absolute inset-0 grid place-items-center text-sm">Loading Delhi map…</p>,
})

export function DelhiMap() {
  const [features, setFeatures] = useState<PcFeatureProps[] | null>(null)
  const [selected, setSelected] = useState<PcFeatureProps | null>(null)
  const focusRef = useRef<ConstituencyMapActions | null>(null)
  const [locating, setLocating] = useState(false)
  const [locationMessage, setLocationMessage] = useState("")

  async function locate() {
    setLocating(true)
    setLocationMessage("")
    try {
      const fix = await requestDeviceLocation(navigator)
      if ("problem" in fix) {
        setLocationMessage(locationProblemCopy(fix.problem))
        return
      }
      const seat = focusRef.current?.constituencyAt(fix.lat, fix.lng)
      if (!seat) {
        setLocationMessage("No single Delhi constituency matched. Choose one from the list.")
        return
      }
      setSelected(seat)
      focusRef.current?.focus(seat.pc_code)
      setLocationMessage(`Lok Sabha constituency: ${seat.pc_name}`)
    } finally {
      setLocating(false)
    }
  }
  const choices = features?.slice().sort((a, b) => a.pc_no - b.pc_no) ?? []
  const representative = selected ? delhiRepresentative(selected.pc_code) : undefined

  return (
    <>
      <div className="absolute left-3.5 right-[4.5rem] top-[4.25rem] z-10 max-w-sm border border-ink/30 bg-paper p-3">
        <div className="flex items-baseline gap-2">
          <h1 id="delhi-map-title" className="text-lg font-bold">Delhi</h1>
          <span className="text-xs text-ink/75">Lok Sabha boundaries</span>
        </div>
        <label className="mt-2 block">
          <span className="sr-only">Lok Sabha constituency</span>
          <select className="min-h-11 w-full border border-ink/40 bg-paper px-2 text-sm"
            disabled={choices.length === 0} value={selected?.pc_code ?? ""} onChange={event => {
              const seat = choices.find(choice => choice.pc_code === event.target.value) ?? null
              setSelected(seat)
              if (seat) focusRef.current?.focus(seat.pc_code)
            }}>
            <option value="">Choose a constituency</option>
            {choices.map(choice => <option key={choice.pc_code} value={choice.pc_code}>{choice.pc_name}</option>)}
          </select>
        </label>
        {features?.length === 0 && <p role="status" className="mt-2 text-sm">Couldn’t load the boundaries. Reload to try again.</p>}
      </div>
      <div role="region" aria-label="Interactive Delhi Lok Sabha map" className="absolute inset-0 isolate">
        <MapView values={null} breaks={[]} layer={null} stateFilter={null} region={REGION}
          focusRef={focusRef} onSelect={setSelected} onFeaturesLoaded={setFeatures} selectedSeatCode={selected?.pc_code} />
      </div>
      <div className="pointer-events-none absolute inset-x-3.5 bottom-8 z-10 flex flex-wrap items-end gap-2">
        {selected ? (
          <section aria-label="Selected constituency" className="pointer-events-auto min-w-0 flex-1 basis-60 border border-ink/30 bg-paper p-3 sm:max-w-sm">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <h2 className="text-lg font-semibold">{selected.pc_name}</h2>
              {selected.pc_name_hi && <p className="text-sm" lang="hi">{selected.pc_name_hi}</p>}
            </div>
            {representative && (
              <p className="flex flex-wrap items-center gap-x-2 text-sm">
                <span>{representative.name} · 18th Lok Sabha</span>
                <a href={representative.profileUrl} className="inline-flex min-h-11 items-center text-accent underline">Official MP profile</a>
              </p>
            )}
          </section>
        ) : <p className="max-w-72 border border-ink/30 bg-paper px-3 py-2 text-sm">Select a constituency to see its MP. These are not municipal wards.</p>}
        <div className="ml-auto flex flex-wrap gap-2">
          <button type="button" disabled={locating || choices.length === 0} onClick={locate}
            className="pointer-events-auto min-h-11 border border-ink/40 bg-paper px-3 text-sm font-semibold hover:bg-paper-muted disabled:opacity-60">
            {locating ? "Finding location…" : "My location"}
          </button>
          <a href="#delhi-today" className="pointer-events-auto inline-flex min-h-11 items-center border border-ink/40 bg-paper px-3 text-sm font-semibold hover:bg-paper-muted">Delhi Today ↓</a>
          <a href="#delhi-civic-services" className="pointer-events-auto inline-flex min-h-11 items-center border border-ink/40 bg-paper px-3 text-sm font-semibold hover:bg-paper-muted">Civic services ↓</a>
        </div>
        <div role="status" className={locationMessage ? "basis-full border border-ink/30 bg-paper px-3 py-2 text-sm" : "sr-only"}>{locationMessage}</div>
      </div>
    </>
  )
}
