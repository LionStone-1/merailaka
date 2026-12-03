"use client"

import { useEffect, useState } from "react"
import { kannada } from "./bengaluru-kannada"

const languageKey = "merailaka-civic-help-language"
type Language = "en" | "kn"

export function useBengaluruLanguage(enabled = true) {
  const [preference, setPreference] = useState<Language>("en")

  useEffect(() => {
    if (!enabled) return
    function readPreference() {
      try {
        setPreference(window.localStorage.getItem(languageKey) === "kn" ? "kn" : "en")
      } catch {
        // Keep the in-memory choice when storage is blocked.
      }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === languageKey || event.key === null) readPreference()
    }
    const frame = requestAnimationFrame(readPreference)
    window.addEventListener("storage", onStorage)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("storage", onStorage)
    }
  }, [enabled])

  function changeLanguage(language: Language) {
    setPreference(language)
    try {
      window.localStorage.setItem(languageKey, language)
    } catch {
      // The language still applies for this visit.
    }
  }

  const language = enabled ? preference : "en"
  const t = (message: string) => language === "kn" ? kannada[message] ?? message : message
  return { language, changeLanguage, t }
}
