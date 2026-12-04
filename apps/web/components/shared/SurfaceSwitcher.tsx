"use client"

import Link from "next/link"
import { useRef } from "react"
import { cityMapPaths, cityMaps, type StreetMapCity } from "@/lib/city-map-pages"
import { civicCityNames } from "@/lib/civic-cities"
import { surfaceLinks, type SurfaceId } from "@/lib/host-routing"

const cls = "min-h-11 min-w-11 flex items-center px-3 text-sm"

export function SurfaceSwitcher({
  current, mapCity, context, host = "", indiaRoot, variant = "inline", className = "",
}: {
  current: SurfaceId | null
  mapCity?: StreetMapCity
  context?: string
  host?: string
  indiaRoot?: boolean
  variant?: "overlay" | "inline"
  className?: string
}) {
  const disclosure = useRef<HTMLDetailsElement>(null)
  const summary = useRef<HTMLElementTagNameMap["summary"]>(null)
  const links = [
    ...surfaceLinks(host, indiaRoot).map(link => ({ ...link, active: !mapCity && link.id === current })),
    ...(Object.keys(cityMaps) as StreetMapCity[]).map(id => ({
      id, label: civicCityNames[id], href: cityMapPaths[id], external: false, active: mapCity === id,
    })),
  ]
  const activeLabel = links.find(link => link.active)?.label
  const label = activeLabel ? context ?? activeLabel : "Maps"
  const close = () => { if (disclosure.current) disclosure.current.open = false }

  return (
    <details ref={disclosure} className={`relative z-30 shrink-0 ${variant === "overlay" ? "pointer-events-auto" : ""} ${className}`}
      onKeyDown={event => {
        if (event.key === "Escape" && disclosure.current?.open) {
          event.preventDefault()
          close()
          summary.current?.focus()
        }
      }}>
      <summary ref={summary} aria-label={activeLabel ? `Maps, current: ${label}` : "Maps"}
        className={`${cls} shrink-0 cursor-pointer list-none gap-2 border border-ink/55 bg-paper font-semibold hover:bg-paper-muted [&::-webkit-details-marker]:hidden`}>
        <span className="sm:hidden">Maps</span>
        <span className="hidden sm:inline">{label}</span>
        <span aria-hidden="true">▾</span>
      </summary>
      <nav aria-label="Maps" className="absolute right-0 top-full mt-1 w-44 max-w-[calc(100vw-2rem)] border border-ink/40 bg-paper p-1 sm:left-0 sm:right-auto">
        {links.map(link => {
          const className = `${cls} ${link.active ? "bg-ink font-semibold text-paper" : "hover:bg-paper-muted"}`
          const props = { className, onClick: close, "aria-current": link.active ? "page" as const : undefined }
          return link.external
            ? <a key={link.id} href={link.href} {...props}>{link.label}</a>
            : <Link key={link.id} href={link.href} prefetch={false} {...props}>{link.label}</Link>
        })}
      </nav>
    </details>
  )
}
