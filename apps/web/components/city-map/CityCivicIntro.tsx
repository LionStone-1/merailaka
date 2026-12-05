import Link from "next/link"
import type { ReactNode } from "react"
import { civicCityHref, type CivicHelpCity } from "@/lib/civic-cities"
import { cityContacts, contactDialHref, contactLabels, nationalEmergency } from "@/lib/city-contacts"

export const cityControl = "inline-flex min-h-11 items-center border border-ink/40 bg-paper px-3 py-2 text-sm font-semibold hover:bg-paper-muted disabled:opacity-60"

export function CityCivicIntro({ city, title, guide, complaintLabel, languageLabel,
  locale, useLocalLanguage, changeLocalLanguage, onFollowLink, children, id }: {
  city: CivicHelpCity
  title: string
  guide: string
  complaintLabel: string
  languageLabel: string
  locale: { id: string; label: string }
  useLocalLanguage: boolean
  changeLocalLanguage: (value: boolean) => void
  onFollowLink: () => void
  children?: ReactNode
  id?: string
}) {
  const labels = contactLabels[useLocalLanguage ? cityContacts[city].language : "en"]
  return (
    <section id={id} lang={useLocalLanguage ? locale.id : "en"} aria-labelledby="city-civic-title" className="border-b border-ink/20 bg-paper">
      <div className="mx-auto max-w-4xl space-y-2 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h1 id="city-civic-title" className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          <div role="group" aria-label={languageLabel} className="flex gap-2">
            <button type="button" lang="en" aria-pressed={!useLocalLanguage} onClick={() => changeLocalLanguage(false)}
              className={cityControl + " aria-pressed:bg-paper-muted"}>English</button>
            <button type="button" lang={locale.id} aria-pressed={useLocalLanguage} onClick={() => changeLocalLanguage(true)}
              className={cityControl + " aria-pressed:bg-paper-muted"}>{locale.label}</button>
          </div>
        </div>
        <p className="text-sm text-ink/75">{guide}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link href={civicCityHref(city) + "#choose-issue"} onClick={onFollowLink}
            className="inline-flex min-h-11 items-center bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/85">{complaintLabel}</Link>
          <a href="#local-services" onClick={onFollowLink}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">{labels.shortcut}</a>
          <a href={contactDialHref(nationalEmergency.phone)} onClick={onFollowLink}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent underline">
            {labels.quickDial} <span className="tabular-nums">{nationalEmergency.phone}</span>
          </a>
          {children}
        </div>
      </div>
    </section>
  )
}
