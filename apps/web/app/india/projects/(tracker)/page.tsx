import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { headers } from "next/headers"
import { PageHeader, indiaSectionNav } from "@/components/shared/PageHeader"
import { Section } from "@/components/india/ObjectHeader"
import { HistoricalProjectRow, ProjectRow } from "@/components/india/ProjectRow"
import { TrackerControls } from "@/components/india/TrackerControls"
import { SourcesFooter } from "@/components/india/SourcesFooter"
import { fetchProjectStates, fetchTrackerPage } from "@/lib/india/api"
import { trackerPageNumber, type TrackerSort } from "@/lib/india/tracker"
import { formatCrore, formatMonth } from "@/lib/india/format"
import { SOURCE_MOSPI } from "@/lib/india/constants"
import { DataRequestError } from "@/lib/supabase"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Central project overruns | Mera Elaka",
  description: "Search MoSPI project records by name or code and compare monthly cost and schedule changes.",
}

const SORTS = new Set<TrackerSort>(["cost_overrun", "schedule_slip", "stale", "cost"])
type Props = { searchParams: Promise<{ [k: string]: string | string[] | undefined }> }

export default async function ProjectsPage({ searchParams }: Props) {
  const sp = await searchParams
  const host = (await headers()).get("host") ?? ""
  const sort = typeof sp.sort === "string" && SORTS.has(sp.sort as TrackerSort) ? sp.sort as TrackerSort : "cost_overrun"
  const state = typeof sp.state === "string" && /^\d+$/.test(sp.state) ? Number(sp.state) : null
  const query = typeof sp.q === "string" ? sp.q.trim() : ""
  const requestedPage = trackerPageNumber(typeof sp.page === "string" ? sp.page : undefined)
  function pageHref(n: number) {
    const params = new URLSearchParams()
    if (query) params.set("q", query)
    if (state !== null) params.set("state", String(state))
    if (sort !== "cost_overrun") params.set("sort", sort)
    params.set("page", String(n))
    return `?${params}`
  }

  const data = await Promise.all([
    fetchTrackerPage(state, sort, query, requestedPage),
    fetchProjectStates(true),
  ]).catch((error: unknown) => {
    if (!(error instanceof DataRequestError)) throw error
    console.warn("Central project tracker unavailable:", error.message)
    return null
  })

  if (!data) {
    const retryHref = pageHref(requestedPage)
    return (
      <div className="signal-page h-full overflow-y-auto">
        <PageHeader surface="india" host={host} nav={indiaSectionNav("projects")} width="4xl" />
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
          <h1 className="text-ink font-bold text-2xl">Tracker unavailable</h1>
          <p className="text-ink/75 text-sm mt-2">We couldn’t load the central project records. Please try again.</p>
          <a href={retryHref} className="min-h-11 inline-flex items-center underline">Try again</a>
        </section>
      </div>
    )
  }

  const [result, states] = data
  const { rows, reportMonth, changedCount, identityCount, inReportCount, resultCount, page, pages, offset } = result
  const stateName = states.find(s => s.st_code === state)?.name
  const month = reportMonth ? formatMonth(reportMonth) : "latest"
  const changed = rows.flatMap(({ current }) => current && (current.cost_revised || current.schedule_changed) ? [current] : [])
  const totalOverrun = rows.reduce((sum, r) => sum + (r.current?.cost_overrun_cr ?? 0), 0)

  return (
    <div className="signal-page h-full overflow-y-auto">
      <PageHeader surface="india" host={host} nav={indiaSectionNav("projects")} width="4xl" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink/60">
          MoSPI Flash Report · Table 6{reportMonth ? ` · ${month}` : ""}
        </p>
        <h1 className="text-ink font-bold text-2xl tracking-tight mt-1">
          Central projects{stateName ? ` in ${stateName}` : ""}
        </h1>
        <p className="text-ink/75 text-sm mt-2 max-w-2xl leading-relaxed">
          Track changes in the cost and completion dates of centrally monitored projects of ₹150 crore or more.
          Search by project name or code to include earlier reports.
        </p>
        {!query && <p className="text-ink/70 text-xs mt-2">
          {identityCount.toLocaleString("en-IN")} ongoing project{identityCount === 1 ? "" : "s"} on record
          {" · "}{inReportCount.toLocaleString("en-IN")} in the {month} report
          {identityCount > inReportCount && ` · ${(identityCount - inReportCount).toLocaleString("en-IN")} not in that report`}
        </p>}
        <div className="mt-5">
          <Suspense fallback={null}>
            <TrackerControls states={states} activeSort={sort} activeState={state} query={query} />
          </Suspense>
        </div>
        {!query && <Section title={`Changed in the ${month} report`}
          note={`${changedCount.toLocaleString("en-IN")} changed overall · ${changed.length} on this page`}>
          {changed.length ? <div className="space-y-2">{changed.map(p => <ProjectRow key={p.project_code} p={p} />)}</div> :
            <p className="bg-paper border border-ink/15 p-4 text-sm">
              No project on this page recorded a cost or completion date change.
            </p>}
        </Section>}
        <Section title={query ? `Results for “${query}”` : "Projects in the latest report"}
          note={resultCount ? `Showing ${offset + 1}–${offset + rows.length} of ${resultCount.toLocaleString("en-IN")}` : "0 results"}>
          {query && resultCount > 0 && <p className="text-sm text-ink/70 mb-3">
            {inReportCount} in the {month} report ({changedCount} with cost or schedule changes) · {identityCount - inReportCount} last reported earlier
          </p>}
          {!query && totalOverrun > 0 && <p className="text-xs text-ink/70 mb-3">
            {formatCrore(totalOverrun)} above sanctioned cost across projects on this page with reported figures.
          </p>}
          {rows.length ? <div className="space-y-2">
            {rows.map(({ project, current }) => current ? <ProjectRow key={project.project_code} p={current} />
              : <HistoricalProjectRow key={project.project_code} p={project} />)}
          </div> : <p className="bg-paper border border-ink/15 p-4 text-sm">
            {query ? "No matching projects. Try another name or code, or reset the filters." : "No projects in the latest report for this selection."}
          </p>}
          {pages > 1 && <nav aria-label="Project result pages" className="mt-4 flex items-center justify-between gap-3 text-sm">
            {page > 1 ? <Link href={pageHref(page - 1)} className="min-h-11 inline-flex items-center underline">Previous page</Link> : <span />}
            <span>Page {page} of {pages}</span>
            {page < pages ? <Link href={pageHref(page + 1)} className="min-h-11 inline-flex items-center underline">Next page</Link> : <span />}
          </nav>}
        </Section>
        <SourcesFooter sources={[SOURCE_MOSPI]}
          crosswalkNote="Cost overrun is revised cost minus originally sanctioned cost. Schedule slip compares the revised commissioning month with the original. Negative values indicate an earlier revised date." />
      </div>
    </div>
  )
}
