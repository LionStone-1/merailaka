"use client"

import dynamic from "next/dynamic"
import { useRef, useState } from "react"
import type { ConstituencyMapActions, PcFeatureProps } from "@/components/india/IndiaMapView"
import { cityControl } from "@/components/city-map/CityCivicIntro"
import { constituencyLocationLabels } from "@/lib/city-map-pages"
import { DELHI_STATE_CODE } from "@/lib/delhi-representatives"
import { isDelhiArea, toggleDelhiArea } from "@/lib/delhi-explorer"
import { useDelhiScope } from "./DelhiScope"

const REGION = { stateCode: DELHI_STATE_CODE, center: [28.64, 77.18] as [number, number], zoom: 10 }
const MapView = dynamic(() => import("@/components/india/IndiaMapView"), {
  ssr: false,
  loading: () => <p role="status" className="absolute inset-0 grid place-items-center text-sm">Loading Delhi map…</p>,
})

export function DelhiMap() {
  const [features, setFeatures] = useState<PcFeatureProps[] | null>(null)
  const { selected, setSelected, location, hindi, t } = useDelhiScope()
  const focusRef = useRef<ConstituencyMapActions | null>(null)
  const { locating, problem } = location
  const locationLabels = constituencyLocationLabels[hindi ? "hi" : "en"]

  function choose(seat: PcFeatureProps | null, toggle = false) {
    if (!seat) { setSelected(null); return }
    const code = seat.pc_code
    if (!isDelhiArea(code)) return
    setSelected(current => toggle && toggleDelhiArea(current?.code ?? null, code) === null
      ? null : { code, name: seat.pc_name, hindi: seat.pc_name_hi })
  }

  function locateConstituency() {
    void location.locate(({ lat, lng }) => {
      const seat = focusRef.current?.constituencyAt(lat, lng)
      if (!seat || !isDelhiArea(seat.pc_code)) return "outside"
      choose(seat)
      focusRef.current?.focus(seat.pc_code)
    })
  }
  const choices = features?.slice().sort((a, b) => a.pc_no - b.pc_no) ?? []

  return (
    <div lang={hindi ? "hi" : "en"}>
      <div className="absolute left-3.5 right-[4.5rem] top-[4.25rem] z-10 max-w-sm border border-ink/30 bg-paper p-3">
        <div className="flex items-baseline gap-2">
          <h2 id="delhi-map-title" className="text-lg font-bold">{t("Delhi")}</h2>
          <span className="text-xs text-ink/75">{t("Lok Sabha boundaries")}</span>
        </div>
        <label className="mt-2 block">
          <span className="sr-only">{t("Lok Sabha constituency")}</span>
          <select className="min-h-11 w-full border border-ink/40 bg-paper px-2 text-sm"
            disabled={choices.length === 0} value={selected?.code ?? ""} onChange={event => {
              location.cancel()
              const seat = choices.find(choice => choice.pc_code === event.target.value) ?? null
              choose(seat)
              if (seat) focusRef.current?.focus(seat.pc_code)
            }}>
            <option value="">{t("All Delhi")}</option>
            {choices.map(choice => <option key={choice.pc_code} value={choice.pc_code}>{hindi ? choice.pc_name_hi || choice.pc_name : choice.pc_name}</option>)}
          </select>
        </label>
        <div className="mt-2 flex items-center gap-2">
          <button type="button" disabled={locating || choices.length === 0} onClick={locateConstituency}
            className={cityControl + " shrink-0"}>
            {locating ? locationLabels.locating : locationLabels.locate}
          </button>
          {selected && <a href="#delhi-overview" onClick={location.cancel}
            className="inline-flex min-h-11 items-center text-sm font-semibold leading-tight text-accent underline">
            {t("View area details ↓")}
          </a>}
        </div>
        <p role="status" className={problem ? "mt-2 text-sm" : "sr-only"}>
          {problem ? `${locationLabels.problems[problem]} ${locationLabels.manual}` : locating ? locationLabels.locating : ""}
        </p>
        {features?.length === 0 && <p role="status" className="mt-2 text-sm">{t("Couldn’t load the boundaries. Reload to try again.")}</p>}
      </div>
      <div role="region" aria-label={t("Interactive Delhi Lok Sabha map")} className="absolute inset-0 isolate">
        <MapView values={null} breaks={[]} layer={null} stateFilter={null} region={REGION}
          focusRef={focusRef} onSelect={seat => {
            location.cancel()
            choose(seat, true)
          }} onFeaturesLoaded={setFeatures} selectedSeatCode={selected?.code} />
      </div>
      <div className="pointer-events-none absolute inset-x-3.5 bottom-8 z-10 flex flex-wrap items-end gap-2">
        {selected ? (
          <section aria-label="Selected constituency" className="pointer-events-auto min-w-0 flex-1 basis-60 border border-ink/30 bg-paper p-3 sm:max-w-sm">
            <p className="font-semibold">{hindi ? selected.hindi || selected.name : selected.name}</p>
            <p className="text-sm text-ink/75">{t("Click this area again to return to All Delhi.")}</p>
            <a href="#delhi-overview" onClick={location.cancel}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">{t("View area details ↓")}</a>
          </section>
        ) : <p className="max-w-72 border border-ink/30 bg-paper px-3 py-2 text-sm">{t("Select a constituency to see its details below. These are not municipal wards.")}</p>}
        <div className="ml-auto flex flex-wrap gap-2">
          {!selected && <>
            <a href="#delhi-today" onClick={location.cancel}
              className="pointer-events-auto inline-flex min-h-11 items-center border border-ink/40 bg-paper px-3 text-sm font-semibold hover:bg-paper-muted">{t("Delhi Today ↓")}</a>
            <a href="#delhi-civic-services" onClick={location.cancel}
              className="pointer-events-auto inline-flex min-h-11 items-center border border-ink/40 bg-paper px-3 text-sm font-semibold hover:bg-paper-muted">{t("Civic services ↓")}</a>
          </>}
        </div>
      </div>
    </div>
  )
}
