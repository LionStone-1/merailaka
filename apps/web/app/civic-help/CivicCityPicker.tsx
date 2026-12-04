"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { civicCityHref, civicCityNames, resolveCivicHelpCity, type CivicHelpCity } from "@/lib/civic-cities"

export function CivicCityPicker({ city, t = message => message }: { city: CivicHelpCity; t?: (message: string) => string }) {
  const router = useRouter()
  const [selected, setSelected] = useState(city)

  return (
    <form className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-2" onSubmit={event => {
      event.preventDefault()
      if (selected !== city) router.push(civicCityHref(selected))
    }}>
      <label className="min-w-0 space-y-1">
        <span className="block text-sm font-semibold">{t("City")}</span>
        <select className="min-h-11 w-full border border-ink/30 bg-paper px-3 py-2 text-ink" value={selected}
          onChange={event => setSelected(resolveCivicHelpCity(event.target.value))}>
          {Object.entries(civicCityNames).map(([id, name]) => <option key={id} value={id}>{t(name)}</option>)}
        </select>
      </label>
      <button className="min-h-11 border border-ink/40 bg-paper px-3 py-2 text-sm font-semibold hover:bg-paper-muted disabled:opacity-50"
        disabled={selected === city} aria-label={t("Open selected city")}>{t("Go")}</button>
      <Link href="/civic-help/cities" className="col-span-2 inline-flex min-h-11 w-fit items-center text-sm text-accent underline">
        {t("Browse Civic Help cities")}
      </Link>
    </form>
  )
}
