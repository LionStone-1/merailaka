"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useRef, useState } from "react"
import type { PcFeatureProps } from "@/components/india/IndiaMapView"
import { DELHI_STATE_CODE, delhiRepresentative } from "@/lib/delhi-representatives"

const REGION = { stateCode: DELHI_STATE_CODE, center: [28.64, 77.18] as [number, number], zoom: 10 }
const MapView = dynamic(() => import("@/components/india/IndiaMapView"), {
  ssr: false,
  loading: () => <p role="status" className="p-4 text-sm">Loading Delhi map…</p>,
})

export function DelhiMap() {
  const [features, setFeatures] = useState<PcFeatureProps[] | null>(null)
  const [selected, setSelected] = useState<PcFeatureProps | null>(null)
  const focusRef = useRef<{ focus: (pcCode: string) => void } | null>(null)
  const choices = features?.slice().sort((a, b) => a.pc_no - b.pc_no) ?? []
  const representative = selected ? delhiRepresentative(selected.pc_code) : undefined

  return (
    <section aria-labelledby="delhi-map-title" className="space-y-3">
      <h2 id="delhi-map-title" className="text-2xl font-semibold">Explore Delhi’s constituencies</h2>
      <p className="text-sm text-ink/75">This map shows Lok Sabha constituencies, not municipal wards. Select an area to find its parliamentary record.</p>
      <div className="grid border border-ink/20 bg-paper md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div role="region" aria-label="Interactive Delhi Lok Sabha map" className="relative isolate h-[min(58vh,30rem)] min-h-64 bg-paper-muted">
          <MapView values={null} breaks={[]} layer={null} stateFilter={null} region={REGION}
            focusRef={focusRef} onSelect={setSelected} onFeaturesLoaded={setFeatures} selectedSeatCode={selected?.pc_code} />
        </div>
        <div className="space-y-4 border-t border-ink/20 p-4 md:border-l md:border-t-0">
          <label className="block space-y-1 text-sm font-semibold">
            <span>Lok Sabha constituency</span>
            <select className="min-h-11 w-full border border-ink/40 bg-paper px-2 font-normal"
              disabled={choices.length === 0} value={selected?.pc_code ?? ""} onChange={event => {
                const seat = choices.find(choice => choice.pc_code === event.target.value) ?? null
                setSelected(seat)
                if (seat) focusRef.current?.focus(seat.pc_code)
              }}>
              <option value="">Choose a constituency</option>
              {choices.map(choice => <option key={choice.pc_code} value={choice.pc_code}>{choice.pc_name}</option>)}
            </select>
          </label>
          {features?.length === 0 && <p role="status" className="text-sm">Boundaries didn’t load. <Link className="underline" href="/india?st=7">Try the India map</Link>.</p>}
          {selected ? (
            <div className="space-y-1">
              <h3 className="text-xl font-semibold">{selected.pc_name}</h3>
              {selected.pc_name_hi && <p lang="hi">{selected.pc_name_hi}</p>}
              {representative && (
                <div className="border-t border-ink/20 pt-2">
                  <p className="text-sm font-semibold">{representative.name}</p>
                  <p className="text-sm text-ink/75">18th Lok Sabha · see Sansad for current status.</p>
                  <a href={representative.profileUrl} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">
                    View official MP profile
                  </a>
                </div>
              )}
            </div>
          ) : <p className="text-sm text-ink/75">Click or tap on the map, or use the list above.</p>}
        </div>
      </div>
    </section>
  )
}
