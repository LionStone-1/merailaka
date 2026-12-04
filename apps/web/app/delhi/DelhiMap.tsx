"use client"

import dynamic from "next/dynamic"
import { useRef, useState } from "react"
import { locationProblemCopy, requestDeviceLocation } from "@/lib/ward-location"
import type { ConstituencyMapActions, PcFeatureProps } from "@/components/india/IndiaMapView"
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
  const { selected, setSelected, hindi, t } = useDelhiScope()
  const focusRef = useRef<ConstituencyMapActions | null>(null)
  const locationRequest = useRef(0)
  const [locating, setLocating] = useState(false)
  const [locationMessage, setLocationMessage] = useState("")

  function choose(seat: PcFeatureProps | null, toggle = false) {
    locationRequest.current += 1
    setLocating(false)
    setLocationMessage("")
    if (!seat) { setSelected(null); return }
    const code = seat.pc_code
    if (!isDelhiArea(code)) return
    setSelected(current => toggle && toggleDelhiArea(current?.code ?? null, code) === null
      ? null : { code, name: seat.pc_name, hindi: seat.pc_name_hi })
  }

  async function locate() {
    const request = ++locationRequest.current
    setLocating(true)
    setLocationMessage("")
    try {
      const fix = await requestDeviceLocation(navigator)
      if (locationRequest.current !== request) return
      if ("problem" in fix) {
        setLocationMessage(locationProblemCopy(fix.problem))
        return
      }
      const seat = focusRef.current?.constituencyAt(fix.lat, fix.lng)
      if (!seat) {
        setLocationMessage("No single Delhi constituency matched. Choose one from the list.")
        return
      }
      choose(seat)
      focusRef.current?.focus(seat.pc_code)
    } finally {
      if (locationRequest.current === request) setLocating(false)
    }
  }
  const choices = features?.slice().sort((a, b) => a.pc_no - b.pc_no) ?? []

  return (
    <div lang={hindi ? "hi" : "en"}>
      <div className="absolute left-3.5 right-[4.5rem] top-[4.25rem] z-10 max-w-sm border border-ink/30 bg-paper p-3">
        <div className="flex items-baseline gap-2">
          <h1 id="delhi-map-title" className="text-lg font-bold">{t("Delhi")}</h1>
          <span className="text-xs text-ink/75">{t("Lok Sabha boundaries")}</span>
        </div>
        <label className="mt-2 block">
          <span className="sr-only">{t("Lok Sabha constituency")}</span>
          <select className="min-h-11 w-full border border-ink/40 bg-paper px-2 text-sm"
            disabled={choices.length === 0} value={selected?.code ?? ""} onChange={event => {
              const seat = choices.find(choice => choice.pc_code === event.target.value) ?? null
              choose(seat)
              if (seat) focusRef.current?.focus(seat.pc_code)
            }}>
            <option value="">{t("All Delhi")}</option>
            {choices.map(choice => <option key={choice.pc_code} value={choice.pc_code}>{hindi ? choice.pc_name_hi || choice.pc_name : choice.pc_name}</option>)}
          </select>
        </label>
        {features?.length === 0 && <p role="status" className="mt-2 text-sm">{t("Couldn’t load the boundaries. Reload to try again.")}</p>}
      </div>
      <div role="region" aria-label={t("Interactive Delhi Lok Sabha map")} className="absolute inset-0 isolate">
        <MapView values={null} breaks={[]} layer={null} stateFilter={null} region={REGION}
          focusRef={focusRef} onSelect={seat => choose(seat, true)} onFeaturesLoaded={setFeatures} selectedSeatCode={selected?.code} />
      </div>
      <div className="pointer-events-none absolute inset-x-3.5 bottom-8 z-10 flex flex-wrap items-end gap-2">
        {selected ? (
          <section aria-label="Selected constituency" className="pointer-events-auto min-w-0 flex-1 basis-60 border border-ink/30 bg-paper p-3 sm:max-w-sm">
            <p className="font-semibold">{hindi ? selected.hindi || selected.name : selected.name}</p>
            <p className="text-sm text-ink/75">{t("Click this area again to return to All Delhi.")}</p>
            <a href="#delhi-overview" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">{t("View area details ↓")}</a>
          </section>
        ) : <p className="max-w-72 border border-ink/30 bg-paper px-3 py-2 text-sm">{t("Select a constituency to see its details below. These are not municipal wards.")}</p>}
        <div className="ml-auto flex flex-wrap gap-2">
          <button type="button" disabled={locating || choices.length === 0} onClick={locate}
            className="pointer-events-auto min-h-11 border border-ink/40 bg-paper px-3 text-sm font-semibold hover:bg-paper-muted disabled:opacity-60">
            {t(locating ? "Finding location…" : "My location")}
          </button>
          {!selected && <>
            <a href="#delhi-today" className="pointer-events-auto inline-flex min-h-11 items-center border border-ink/40 bg-paper px-3 text-sm font-semibold hover:bg-paper-muted">{t("Delhi Today ↓")}</a>
            <a href="#delhi-civic-services" className="pointer-events-auto inline-flex min-h-11 items-center border border-ink/40 bg-paper px-3 text-sm font-semibold hover:bg-paper-muted">{t("Civic services ↓")}</a>
          </>}
        </div>
        <div role="status" className={locationMessage ? "basis-full border border-ink/30 bg-paper px-3 py-2 text-sm" : "sr-only"}>{t(locationMessage)}</div>
      </div>
    </div>
  )
}
