import type { CentralProject, TrackedProject } from "./types"

export const TRACKER_PAGE_SIZE = 25

export type TrackerSort = "cost_overrun" | "schedule_slip" | "stale" | "cost"

export function trackerPageNumber(value?: string) {
  if (!value || !/^\d+$/.test(value)) return 1
  const page = Number(value)
  return Number.isSafeInteger(page) && page > 0 ? page : 1
}

export function trackerPage(
  projects: CentralProject[], ranked: TrackedProject[], query: string, requestedPage: number,
) {
  const needle = query.trim().toLowerCase()
  const matches = projects.filter(p => needle
    ? [p.project_name, p.project_code, p.legacy_ocms_code, p.pmgid].some(v => v?.toLowerCase().includes(needle))
    : p.is_ongoing)
  const ids = new Set(matches.map(p => p.project_code))
  const current = ranked.filter(p => ids.has(p.project_code))
  const inReport = new Set(current.map(p => p.project_code))
  const rows: { project: CentralProject; current: TrackedProject | null }[] =
    current.map(p => ({ project: p, current: p }))
  if (needle) {
    for (const project of matches) {
      if (!inReport.has(project.project_code)) rows.push({ project, current: null })
    }
  }
  const pages = Math.max(1, Math.ceil(rows.length / TRACKER_PAGE_SIZE))
  const page = Math.min(requestedPage, pages)
  const offset = (page - 1) * TRACKER_PAGE_SIZE
  return {
    rows: rows.slice(offset, offset + TRACKER_PAGE_SIZE), page, pages, offset,
    resultCount: rows.length, identityCount: matches.length, inReportCount: current.length,
    changedCount: current.filter(p => p.cost_revised || p.schedule_changed).length,
  }
}
