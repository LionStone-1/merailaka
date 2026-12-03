import Link from "next/link"
import { ProjectRow } from "@/components/india/ProjectRow"
import snapshot from "@/lib/delhi-area-snapshot.json"
import { readDelhiProjects } from "@/lib/delhi-live-server"
import { DELHI_PROFILE_SECONDS } from "@/lib/delhi-explorer"
import { SOURCE_MOSPI } from "@/lib/india/constants"
import { formatMonth } from "@/lib/india/format"
import { indiaHref } from "@/lib/host-routing"
import { DelhiFreshness } from "./DelhiFreshness"

export async function DelhiProjects() {
  const result = await readDelhiProjects().catch(() => null)
  return (
    <section className="space-y-3 border-t border-ink/20 pt-4" aria-labelledby="delhi-projects-heading">
      <h3 id="delhi-projects-heading" className="text-lg font-semibold">Central projects across Delhi</h3>
      <p className="text-sm text-ink/75">
        <a href={SOURCE_MOSPI.url ?? undefined} referrerPolicy="no-referrer" className="text-accent underline">MoSPI</a> reports these projects at Delhi-wide level, not by constituency.
      </p>
      {result ? <>
        <DelhiFreshness checkedAt={result.checkedAt} interval={DELHI_PROFILE_SECONDS} />
        <p className="text-sm">{result.data.rows.length} of {result.data.total} tracked projects{result.data.reportMonth ? ` · ${formatMonth(result.data.reportMonth)} report` : ""}.</p>
        <div className="space-y-2">{result.data.rows.map(project => <ProjectRow key={project.project_code} p={project} />)}</div>
      </> : <>
        <p className="text-xs text-ink/75">Current project list unavailable. Showing the dated {snapshot.projects.report} MoSPI snapshot.</p>
        <ul className="divide-y divide-ink/20 border-y border-ink/20">
          {snapshot.projects.rows.map(project => <li key={project.projectCode} className="space-y-1 py-2">
            <Link className="text-sm font-semibold text-accent underline" href={indiaHref(`/projects/${project.projectCode}`)}>{project.title}</Link>
            <p className="text-xs text-ink/75">{project.ministry} · Latest reported cost: {project.cost} · Progress: {project.progress}</p>
          </li>)}
        </ul>
      </>}
    </section>
  )
}
