"use client"

import Link from "next/link"
import { CityCivicIntro } from "@/components/city-map/CityCivicIntro"
import { CityLocalServices } from "@/components/city-map/CityLocalServices"
import { useDelhiScope } from "./DelhiScope"

export function DelhiCivicIntro() {
  const { hindi, changeLanguage, location, t } = useDelhiScope()
  return (
    <CityCivicIntro city="delhi" id="delhi-civic-services" title={t("File a civic complaint in Delhi")}
      guide={t("Choose an issue and find the official channel. Keep your reference for follow-up.")}
      complaintLabel={t("Start a complaint")}
      languageLabel={t("Language")} locale={{ id: "hi", label: "हिन्दी" }}
      useLocalLanguage={hindi} changeLocalLanguage={changeLanguage} onFollowLink={location.cancel}>
      <Link href="/civic-help/cities" onClick={location.cancel}
        className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">{t("Civic Help in other cities")}</Link>
    </CityCivicIntro>
  )
}

export function DelhiLocalServices() {
  const { hindi } = useDelhiScope()
  return <CityLocalServices city="delhi" language={hindi ? "hi" : "en"} />
}
