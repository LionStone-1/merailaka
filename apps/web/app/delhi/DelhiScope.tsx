"use client"

import { createContext, useContext, useEffect, useRef, useState, useTransition, type Dispatch, type ReactNode, type SetStateAction } from "react"
import { useRouter } from "next/navigation"
import { useMapLocation } from "@/hooks/use-map-location"
import { DELHI_REFRESH_MS, shouldCheckDelhiUpdates, type DelhiAreaCode } from "@/lib/delhi-explorer"
import { useCityLanguage } from "@/lib/use-city-language"
import { delhiHindi } from "@/lib/delhi-hindi"

type Selected = { code: DelhiAreaCode; name: string; hindi?: string } | null
const Scope = createContext<{
  selected: Selected; setSelected: Dispatch<SetStateAction<Selected>>;
  location: ReturnType<typeof useMapLocation>;
  hindi: boolean; changeLanguage: (hindi: boolean) => void; t: (text: string) => string
} | null>(null)

export function useDelhiScope() {
  const scope = useContext(Scope)
  if (!scope) throw new Error("Delhi scope provider missing")
  return scope
}

export function DelhiScope({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Selected>(null)
  const location = useMapLocation()
  const { useLocalLanguage: hindi, changeLocalLanguage: changeLanguage } = useCityLanguage("delhi", "hi")
  const t = (text: string) => hindi ? delhiHindi[text] ?? text : text
  return <Scope.Provider value={{ selected, setSelected, location, hindi, changeLanguage, t }}>{children}</Scope.Provider>
}

function DelhiRefresh() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const lastCheck = useRef(0)

  useEffect(() => {
    if (!lastCheck.current) lastCheck.current = Date.now()
    function check() {
      const now = Date.now()
      if (isPending || !shouldCheckDelhiUpdates(lastCheck.current, now, document.visibilityState === "visible", navigator.onLine)) return
      lastCheck.current = now
      startTransition(() => router.refresh())
    }
    const timer = window.setInterval(check, DELHI_REFRESH_MS)
    document.addEventListener("visibilitychange", check)
    window.addEventListener("online", check)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", check)
      window.removeEventListener("online", check)
    }
  }, [router, isPending])

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <p className="text-xs text-ink/70">Checks for updates every 5 minutes while this tab is visible.</p>
      <button type="button" className="min-h-11 text-sm font-semibold text-accent underline disabled:opacity-60" disabled={isPending} onClick={() => {
        lastCheck.current = Date.now()
        startTransition(() => router.refresh())
      }}>{isPending ? "Checking for updates…" : "Check for updates"}</button>
    </div>
  )
}

export function DelhiScopedContent({ city, area }: { city: ReactNode; area: ReactNode }) {
  const { selected, setSelected, location } = useDelhiScope()
  return (
    <section id="delhi-overview" aria-labelledby="delhi-overview-heading" className="space-y-4">
      <header className="border-b border-ink/20 pb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink/70">Viewing {selected ? "one Lok Sabha constituency" : "the citywide overview"}</p>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 id="delhi-overview-heading" className="text-2xl font-bold" aria-live="polite">{selected?.name ?? "All Delhi"}
            {selected?.hindi && <span lang="hi" className="ml-2 text-lg font-normal">{selected.hindi}</span>}
          </h2>
          {selected && <button type="button" className="min-h-11 text-sm font-semibold text-accent underline" onClick={() => {
            location.cancel()
            setSelected(null)
          }}>Show All Delhi</button>}
        </div>
        <DelhiRefresh />
      </header>
      <div hidden={selected !== null}><div className="space-y-8">{city}</div></div>
      <div hidden={selected === null}>{area}</div>
    </section>
  )
}

export function DelhiSelectedArea({ panels }: { panels: Partial<Record<DelhiAreaCode, ReactNode>> }) {
  const { selected } = useDelhiScope()
  return selected ? panels[selected.code] ?? null : null
}
