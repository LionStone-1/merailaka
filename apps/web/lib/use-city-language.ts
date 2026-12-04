"use client"

import { useEffect, useState } from "react"
import type { CivicHelpCity } from "./civic-cities"

export function useCityLanguage(city: CivicHelpCity, localLanguageId?: string) {
  const [useLocalLanguage, setUseLocalLanguage] = useState(false)
  const key = `merailaka.civic-help-language.${city}`

  useEffect(() => {
    if (!localLanguageId) return
    function syncLanguage() {
      try {
        setUseLocalLanguage(window.localStorage.getItem(key) === localLanguageId)
      } catch {
        // A language selected in this tab still applies.
      }
    }
    const frame = requestAnimationFrame(syncLanguage)
    function onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) syncLanguage()
    }
    window.addEventListener("storage", onStorage)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("storage", onStorage)
    }
  }, [key, localLanguageId])

  function changeLocalLanguage(useLocal: boolean) {
    if (!localLanguageId) return
    setUseLocalLanguage(useLocal)
    try {
      window.localStorage.setItem(key, useLocal ? localLanguageId : "en")
    } catch {
      // The language still applies for this visit.
    }
  }
  return { useLocalLanguage, changeLocalLanguage }
}
