"use client"

import Link from "next/link"
import dynamic from "next/dynamic"
import { useCallback, useMemo, useRef, useState } from "react"
import "leaflet/dist/leaflet.css"
import type { ConstituencyMapActions, PcFeatureProps } from "@/components/india/IndiaMapView"
import { PageHeader } from "@/components/shared/PageHeader"
import { useMapLocation } from "@/hooks/use-map-location"
import { civicCityDetails, civicCityNames } from "@/lib/civic-cities"
import { cityMapLabels, cityMaps, constituencyLocationLabels, type StreetMapCity } from "@/lib/city-map-pages"
import { cityServices, cityServicesEnglish } from "@/lib/city-services"
import { useCityLanguage } from "@/lib/use-city-language"
import { indiaHref } from "@/lib/host-routing"
import { CityCivicIntro, cityControl } from "./CityCivicIntro"
import { CityLocalServices } from "./CityLocalServices"

const MapView = dynamic(() => import("@/components/india/IndiaMapView"), { ssr: false })

export function CityMapPage({ city }: { city: StreetMapCity }) {
  const details = civicCityDetails(city)!
  const locale = details.locale
  const { useLocalLanguage, changeLocalLanguage } = useCityLanguage(city, locale.id)
  const config = cityMaps[city]
  const labels = useLocalLanguage ? config.labels : cityMapLabels
  const servicesTitle = (useLocalLanguage ? cityServices[city] : cityServicesEnglish).title
  const name = labels.city || civicCityNames[city]
  const language = useLocalLanguage ? locale.id : "en"
  const locationLabels = constituencyLocationLabels[language]
  const { locate, cancel: cancelLocation, locating, problem } = useMapLocation()
  const [features, setFeatures] = useState<PcFeatureProps[] | null>(null)
  const [mapReady, setMapReady] = useState(false)
  const [imageryAvailable, setImageryAvailable] = useState<boolean | null>(null)
  const [selectedCode, setSelectedCode] = useState("")
  const focusRef = useRef<ConstituencyMapActions | null>(null)
  const region = useMemo(() => ({
    stateCode: config.stateCode,
    center: config.center,
    zoom: config.zoom,
    constituencyCodes: config.seats.map(seat => seat.code),
    camera: "city" as const,
  }), [config])
  const choices = config.seats.filter(seat => features?.some(feature => feature.pc_code === seat.code))
  const selected = choices.find(seat => seat.code === selectedCode)
  const seatLabel = useCallback((feature: PcFeatureProps) => {
    const seat = config.seats.find(seat => seat.code === feature.pc_code)
    return seat ? (useLocalLanguage ? seat.localName : seat.name) : feature.pc_name
  }, [config, useLocalLanguage])

  function locateConstituency() {
    void locate(({ lat, lng }) => {
      const seat = focusRef.current?.constituencyAt(lat, lng)
      if (!seat) return "outside"
      setSelectedCode(seat.pc_code)
      focusRef.current?.focus(seat.pc_code)
    })
  }

  return (
    <div lang={language} className="fixed inset-0 overflow-y-auto bg-paper-canvas text-ink">
      <main>
        <CityCivicIntro city={city} title={name} guide={labels.complaintGuide} complaintLabel={labels.help}
          languageLabel={useLocalLanguage ? locale.messages.Language : "Language"} locale={locale}
          useLocalLanguage={useLocalLanguage} changeLocalLanguage={changeLocalLanguage} onFollowLink={cancelLocation}>
          {details.areaLink && <a href={details.areaLink.url} onClick={cancelLocation}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">{labels.area}</a>}
        </CityCivicIntro>
        <section id="city-map" aria-labelledby="city-map-title" aria-describedby="city-map-hint"
          className="relative isolate h-dvh min-h-[34rem] bg-paper-muted">
          <div className="pointer-events-none absolute inset-x-3.5 top-3.5 z-[1010]">
            <PageHeader surface="city" activeSurface={null} mapCity={city} context={name} variant="overlay" />
          </div>
          <div className="absolute inset-0 isolate">
            <MapView values={null} breaks={[]} layer={null} stateFilter={null} region={region}
              focusRef={focusRef} onSelect={seat => {
                cancelLocation()
                setSelectedCode(seat.pc_code)
              }}
              onFeaturesLoaded={setFeatures} onMapReady={() => setMapReady(true)}
              onImageryAvailabilityChange={setImageryAvailable} seatLabel={seatLabel} selectedSeatCode={selectedCode} />
          </div>
          <div className="absolute left-3.5 right-[4.5rem] top-[4.25rem] z-10 max-w-sm space-y-2 border border-ink/30 bg-paper p-3">
            <label className="block">
              <span id="city-map-title" className="block font-semibold">{labels.map}</span>
              <select className={cityControl + " mt-1 w-full"} disabled={!choices.length} value={selectedCode}
                onChange={event => {
                  cancelLocation()
                  const code = event.target.value
                  setSelectedCode(code)
                  if (code) focusRef.current?.focus(code)
                }}>
                <option value="">{labels.allAreas}</option>
                {choices.map(seat => <option key={seat.code} value={seat.code}>{useLocalLanguage ? seat.localName : seat.name}</option>)}
              </select>
            </label>
            <div className="flex flex-wrap items-center gap-x-4">
              <button type="button" className={cityControl} disabled={locating || !choices.length} onClick={locateConstituency}>
                {locating ? locationLabels.locating : locationLabels.locate}
              </button>
              <button type="button" className="min-h-11 text-sm font-semibold text-accent underline disabled:opacity-60" disabled={!mapReady}
                onClick={() => { cancelLocation(); setSelectedCode(""); focusRef.current?.reset() }}>{labels.reset}</button>
              <a href="#local-services" onClick={cancelLocation} aria-label={servicesTitle + " ↓"}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">{servicesTitle} ↓</a>
            </div>
            <p role="status" className={problem ? "text-sm text-ink/75" : "sr-only"}>
              {problem ? `${locationLabels.problems[problem]} ${locationLabels.manual}` : locating ? locationLabels.locating : ""}
            </p>
            <p role="status" className={features?.length ? "sr-only" : "text-sm text-ink/75"}>
              {features === null ? labels.loading : !features.length ? labels.unavailable : ""}
            </p>
            <p role="status" className={imageryAvailable === false ? "text-sm text-ink/75" : "sr-only"}>
              {imageryAvailable === false ? labels.imageryUnavailable : ""}
            </p>
            <div aria-live="polite">
              {selected && (
                <section id="selected-constituency" aria-labelledby="selected-constituency-name" className="border-t border-ink/20 pt-2">
                  <h2 id="selected-constituency-name" className="text-lg font-semibold">{useLocalLanguage ? selected.localName : selected.name}</h2>
                  <Link className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline"
                    href={indiaHref(`/c/${selected.code}`)}>{labels.record}</Link>
                </section>
              )}
            </div>
          </div>
          <div className="absolute right-3.5 top-[4.25rem] z-10 flex flex-col gap-1">
            <button type="button" className={cityControl + " min-w-11 justify-center"} aria-label={labels.zoomIn}
              disabled={!mapReady} onClick={() => focusRef.current?.zoom(1)}>+</button>
            <button type="button" className={cityControl + " min-w-11 justify-center"} aria-label={labels.zoomOut}
              disabled={!mapReady} onClick={() => focusRef.current?.zoom(-1)}>−</button>
          </div>
          <p id="city-map-hint" className="pointer-events-none absolute inset-x-3.5 bottom-8 z-10 max-w-sm border border-ink/20 bg-paper px-3 py-2 text-sm">{labels.note}</p>
        </section>
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <CityLocalServices city={city} language={language} />
        </div>
      </main>
    </div>
  )
}
