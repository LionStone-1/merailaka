import type { CivicProject } from "@/lib/civic-projects"

export function TargetCitation({ project }: { project: CivicProject }) {
  const source = project.sources.find(item => item.id === project.targetSourceId)
  if (!source?.publishedOn) return null
  const date = new Date(source.publishedOn).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
  return <a href={source.url} className="text-xs font-normal text-ink/75 underline" target="_blank" rel="noreferrer">
    Reported <time dateTime={source.publishedOn}>{date}</time> · {source.publisher}
  </a>
}
