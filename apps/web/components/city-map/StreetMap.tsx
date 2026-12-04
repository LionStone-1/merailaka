"use client"

import { useEffect, useRef, useState } from "react"
import type { Map as LeafletMap } from "leaflet"
import "leaflet/dist/leaflet.css"
import { BASE_TILE_OPTIONS, BASE_TILE_URL } from "@/lib/base-map"

export function StreetMap({ center, zoom, title, labels }: {
  center: readonly [number, number]
  zoom: number
  title: string
  labels: { reset: string; loading: string; unavailable: string; zoomIn: string; zoomOut: string }
}) {
  const element = useRef<HTMLDivElement>(null)
  const instance = useRef<LeafletMap | null>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading")
  const [latitude, longitude] = center

  useEffect(() => {
    let cancelled = false
    let observer: ResizeObserver | undefined
    let displayedTile = false
    async function initialize() {
      const leaflet = await import("leaflet")
      if (cancelled || !element.current) return
      const map = leaflet.map(element.current, { zoomControl: false, scrollWheelZoom: false, maxZoom: BASE_TILE_OPTIONS.maxZoom })
        .setView([latitude, longitude], zoom)
      instance.current = map
      leaflet.tileLayer(BASE_TILE_URL, BASE_TILE_OPTIONS)
        .on("tileload", () => { displayedTile = true; setStatus("ready") })
        .on("load", () => { if (!displayedTile) setStatus("unavailable") })
        .addTo(map)
      observer = new ResizeObserver(() => map.invalidateSize())
      observer.observe(element.current)
    }
    void initialize().catch(() => { if (!cancelled) setStatus("unavailable") })
    return () => {
      cancelled = true
      observer?.disconnect()
      instance.current?.remove()
      instance.current = null
    }
  }, [latitude, longitude, zoom])

  const control = "min-h-11 min-w-11 border border-ink/40 bg-paper px-3 text-sm font-semibold hover:bg-paper-muted disabled:opacity-60"

  return (
    <section aria-label={title} className="relative isolate h-[clamp(22rem,65dvh,42rem)] border border-ink/30 bg-paper-muted">
      <div ref={element} className="absolute inset-0" />
      <div className="absolute right-2 top-2 z-[1000] flex flex-wrap justify-end gap-1">
        <button type="button" className={control} disabled={status !== "ready"}
          aria-label={labels.zoomIn} title={labels.zoomIn} onClick={() => instance.current?.zoomIn()}>+</button>
        <button type="button" className={control} disabled={status !== "ready"}
          aria-label={labels.zoomOut} title={labels.zoomOut} onClick={() => instance.current?.zoomOut()}>−</button>
        <button type="button" className={control} disabled={status !== "ready"}
          onClick={() => instance.current?.setView([latitude, longitude], zoom)}>{labels.reset}</button>
      </div>
      <p role="status" className={status === "ready" ? "sr-only" : "pointer-events-none absolute inset-0 grid place-items-center p-4 text-center text-sm"}>
        {status === "loading" ? labels.loading : status === "unavailable" ? labels.unavailable : ""}
      </p>
    </section>
  )
}
