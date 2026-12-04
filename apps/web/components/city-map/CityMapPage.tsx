"use client"

import Link from "next/link"
import { PageHeader } from "@/components/shared/PageHeader"
import { civicCityDetails, civicCityHref, civicCityNames } from "@/lib/civic-cities"
import { cityMapLabels, cityMaps, type StreetMapCity } from "@/lib/city-map-pages"
import { useCityLanguage } from "@/lib/use-city-language"
import { StreetMap } from "./StreetMap"

const secondary = "inline-flex min-h-11 items-center border border-ink/40 bg-paper px-3 py-2 text-sm font-semibold hover:bg-paper-muted"

export function CityMapPage({ city }: { city: StreetMapCity }) {
  const details = civicCityDetails(city)!
  const locale = details.locale
  const { useLocalLanguage, changeLocalLanguage } = useCityLanguage(city, locale.id)
  const labels = useLocalLanguage ? cityMaps[city].labels : cityMapLabels
  const name = labels.city || civicCityNames[city]
  const { center, zoom } = cityMaps[city]
  const language = useLocalLanguage ? locale.id : "en"

  return (
    <div lang={language} className="fixed inset-0 overflow-y-auto bg-paper-canvas text-ink">
      <PageHeader surface="city" activeSurface={null} mapCity={city} context={name} width="6xl" />
      <main className="mx-auto max-w-6xl space-y-4 px-4 py-4 sm:px-6 sm:py-6">
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{name}</h1>
          <div role="group" aria-label={locale.messages.Language && useLocalLanguage ? locale.messages.Language : "Language"} className="flex gap-2">
            <button type="button" lang="en" aria-pressed={!useLocalLanguage}
              className={secondary + " aria-pressed:bg-paper-muted"} onClick={() => changeLocalLanguage(false)}>English</button>
            <button type="button" lang={locale.id} aria-pressed={useLocalLanguage}
              className={secondary + " aria-pressed:bg-paper-muted"} onClick={() => changeLocalLanguage(true)}>{locale.label}</button>
          </div>
        </header>
        <div className="flex flex-wrap items-center gap-2">
          <Link className="inline-flex min-h-11 items-center bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/85"
            href={civicCityHref(city) + "#choose-issue"}>{labels.help}</Link>
          {details.areaLink && <a href={details.areaLink.url} className={secondary}>{labels.area}</a>}
        </div>
        <StreetMap center={center} zoom={zoom} title={`${name} · ${labels.map}`} labels={labels} />
        <p className="text-sm text-ink/75">{labels.note}</p>
      </main>
    </div>
  )
}
