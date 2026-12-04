"use client"

import Link from "next/link"
import { useDelhiScope } from "./DelhiScope"

const language = "min-h-11 border border-ink/40 bg-paper px-3 text-sm font-semibold aria-pressed:bg-paper-muted"

export function DelhiCivicIntro() {
  const { hindi, changeLanguage, t } = useDelhiScope()
  return (
    <section id="delhi-civic-services" lang={hindi ? "hi" : "en"} aria-labelledby="delhi-civic-help" className="border-b border-ink/20 bg-paper">
      <div className="mx-auto max-w-4xl space-y-2 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h1 id="delhi-civic-help" className="text-2xl font-bold">{t("File a civic complaint in Delhi")}</h1>
          <div role="group" aria-label={t("Language")} className="flex gap-2">
            <button type="button" lang="en" aria-pressed={!hindi} onClick={() => changeLanguage(false)} className={language}>English</button>
            <button type="button" lang="hi" aria-pressed={hindi} onClick={() => changeLanguage(true)} className={language}>हिन्दी</button>
          </div>
        </div>
        <p className="text-sm text-ink/75">{t("Choose an issue and find the official channel. Keep your reference for follow-up.")}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link href="/civic-help?city=delhi#choose-issue"
            className="inline-flex min-h-11 items-center bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/85">{t("Start a complaint")}</Link>
          <Link href="/civic-help/cities" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">{t("Civic Help in other cities")}</Link>
        </div>
      </div>
    </section>
  )
}
