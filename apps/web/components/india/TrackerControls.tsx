"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import type { TrackerSort } from "@/lib/india/tracker"

const SORTS: Array<{ id: TrackerSort; label: string }> = [
  { id: "cost_overrun", label: "Cost overrun" },
  { id: "schedule_slip", label: "Schedule slip" },
  { id: "stale", label: "Longest unchanged" },
  { id: "cost", label: "Project size" },
]

export function TrackerControls({
  states, activeSort, activeState, query,
}: {
  states: Array<{ st_code: number; name: string }>
  activeSort: TrackerSort
  activeState: number | null
  query: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString())
    next.delete("page")
    if (value) next.set(key, value)
    else next.delete(key)
    router.push(next.size ? `${pathname}?${next}` : pathname)
  }
  const control = "min-h-11 px-3 border border-ink/25 text-sm focus-visible:outline-accent"
  return (
    <div className="space-y-3">
      <form role="search" onSubmit={event => {
        event.preventDefault()
        update("q", String(new FormData(event.currentTarget).get("q") ?? "").trim())
      }}>
        <label htmlFor="project-query" className="block text-sm font-medium mb-1">Project name or code</label>
        <div className="flex gap-2 flex-wrap">
          <input key={query} id="project-query" name="q" type="search" defaultValue={query}
            placeholder="Search the project catalogue" className={`${control} min-w-0 flex-1 bg-paper-bright`} />
          <button className={`${control} bg-ink text-paper`}>Search</button>
          {(query || activeState !== null || activeSort !== "cost_overrun" || params.has("page")) &&
            <button type="button" onClick={() => router.push(pathname)} className={control}>Reset</button>}
        </div>
      </form>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div aria-label="Sort projects" role="group" className="flex flex-wrap gap-1.5">
          {SORTS.map(s => (
            <button key={s.id} aria-pressed={activeSort === s.id} onClick={() => update("sort", s.id)}
              className={`${control} font-mono text-[11px] uppercase ${activeSort === s.id ? "bg-ink text-paper" : "text-ink/75"}`}>
              {s.label}
            </button>
          ))}
        </div>
        <select value={activeState ?? ""} onChange={e => update("state", e.target.value)}
          aria-label="Filter projects by state" className={`${control} max-w-full bg-paper-bright`}>
          <option value="">All states</option>
          {states.map(s => <option key={s.st_code} value={s.st_code}>{s.name}</option>)}
        </select>
      </div>
    </div>
  )
}
