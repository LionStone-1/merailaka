"use client"

import { TargetCitation } from "@/components/TargetCitation"
import Link from "next/link"
import { useRef, useState } from "react"
import {
  CIVIC_PROJECTS,
  hasPassedTargetWithoutUpdate,
  isBehindSchedule,
  projectWardLabels,
  searchCivicProjects,
  sourceMap,
  type CivicProject,
} from "@/lib/civic-projects"

const CITY = "bengaluru"
const bundledProjects = CIVIC_PROJECTS.filter(project => project.cityId === CITY)
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
const LABEL = "text-[11px] font-medium uppercase tracking-[0.12em] text-ink/70"
const formatReviewDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })

function wardSummary(project: CivicProject): string {
  if (project.affectedWards.length === 0) return "Not attached to wards"
  if (project.affectedWards.length <= 3) return projectWardLabels(project).join(" · ")
  const corporations = [...new Set(project.affectedWards.map(ward => ward.corporation))].sort().join(", ")
  return `${project.affectedWards.length} wards · ${corporations}`
}

function ProjectRecord({ project, today }: { project: CivicProject; today: string }) {
  const latest = project.records.at(-1)
  const sources = sourceMap(project)
  const href = `/bengaluru/projects/${project.slug}`

  return (
    <li className="border-b border-ink/20 py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className={LABEL}>{project.projectType} · {project.road}</p>
        <p className={`font-mono text-xs ${isBehindSchedule(project.status) ? "text-danger" : "text-ink/75"}`}>
          {project.status} at last review
        </p>
      </div>
      <h2 className="mt-1 text-xl font-bold leading-snug">
        <Link href={href} className={`inline-block py-1 underline decoration-accent/55 underline-offset-4 hover:decoration-accent ${FOCUS}`}>
          {project.title}
        </Link>
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-ink/75">{project.statusNote}</p>
      <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
        <div>
          <dt className={LABEL}>Agency</dt>
          <dd className="font-semibold">{project.ownerAgencyShort}</dd>
        </div>
        <div>
          <dt className={LABEL}>Last reviewed</dt>
          <dd><time dateTime={project.latestAsOf}>{formatReviewDate.format(new Date(project.latestAsOf))}</time></dd>
        </div>
        <div>
          <dt className={LABEL}>Last reported target</dt>
          <dd className="font-semibold">{project.nextTarget}<div><TargetCitation project={project} /></div></dd>
        </div>
        <div>
          <dt className={LABEL}>Affected wards</dt>
          <dd>{wardSummary(project)}</dd>
        </div>
      </dl>
      {hasPassedTargetWithoutUpdate(project, today) && (
        <p className="mt-3 text-sm font-semibold text-warning">The target window has passed. No newer update is in this record.</p>
      )}
      {latest && (
        <div className="mt-4 border-l-2 border-ink/20 pl-3 text-sm">
          <p className={LABEL}>Latest sourced update · <time dateTime={latest.date}>{latest.dateLabel}</time></p>
          <p className="mt-1 text-ink/80">{latest.title}</p>
          <ul className="mt-1 flex flex-wrap gap-x-4">
            {latest.sourceIds.map(id => {
              const source = sources.get(id)
              return source && (
                <li key={id}>
                  <a href={source.url} target="_blank" rel="noreferrer" className={`inline-block py-2 underline decoration-accent/55 underline-offset-4 hover:decoration-accent ${FOCUS}`}>
                    {source.publisher} <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </li>
  )
}

export function ProjectRecords({ today }: { today: string }) {
  const [query, setQuery] = useState("")
  const searchInput = useRef<HTMLInputElement>(null)
  const searching = query.trim().length > 0
  const results = searching ? searchCivicProjects(query, CITY) : bundledProjects

  return (
    <>
      <search aria-label="Bengaluru project records" className="mt-6">
        <label htmlFor="project-records-query" className="block text-sm font-semibold">Search by project, road, or ward</label>
        <div className="mt-2 flex gap-2">
          <input
            ref={searchInput}
            id="project-records-query"
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            aria-describedby="project-records-hint"
            autoComplete="off"
            className={`min-h-11 min-w-0 flex-1 border border-ink/40 bg-paper px-3 py-2 text-base ${FOCUS}`}
          />
          <button
            type="button"
            disabled={!query}
            onClick={() => { setQuery(""); searchInput.current?.focus() }}
            className={`min-h-11 border border-ink/40 px-3 py-2 text-sm font-semibold enabled:hover:bg-ink/5 disabled:opacity-50 ${FOCUS}`}
          >
            Clear search
          </button>
        </div>
        <p id="project-records-hint" className="mt-2 text-sm text-ink/70">Try Ejipura, SH-35, or HSR Layout.</p>
      </search>
      <p role="status" className="mt-5 text-sm text-ink/75">
        {searching ? `${results.length} of ${bundledProjects.length} project records` : `${bundledProjects.length} project records`}
      </p>
      {results.length > 0 ? (
        <ul className="mt-2 border-t-2 border-ink">
          {results.map(project => <ProjectRecord key={project.slug} project={project} today={today} />)}
        </ul>
      ) : (
        <p className="mt-2 border-t-2 border-ink py-5 text-sm">No matching project records. Try a shorter project, road, or ward name. This list covers only the projects we&apos;ve documented.</p>
      )}
    </>
  )
}
