import type { Metadata } from "next"
import Link from "next/link"
import { BackLink, PageHeader } from "@/components/shared/PageHeader"
import { parseDirectorySnapshot } from "@/lib/local-guide-data/directory"
import bundledDirectory from "@/lib/local-guide-data/directory.json"
import { LocalGuide } from "./LocalGuide"

export const metadata: Metadata = {
  title: "Bengaluru local guide | Merailaka",
  description: "Find public contacts, Bengaluru South wards, Jayanagar bus stops and historical work orders in Hemmigepura.",
}

export const revalidate = 3600

const sections = [
  { id: "contacts", label: "Local contacts" },
  { id: "wards", label: "Wards and offices" },
  { id: "bus-stops", label: "Bus stops" },
  { id: "spending", label: "Historical spending" },
]

async function loadDirectory() {
  try {
    const response = await fetch("https://api.github.com/repos/LionStone-1/merailaka/contents/directory.json?ref=local-directory-data", {
      headers: { Accept: "application/vnd.github.raw+json" },
      next: { revalidate: 3600 },
      redirect: "error",
      signal: AbortSignal.timeout(3_000),
    })
    if (response.ok) {
      const directory = parseDirectorySnapshot(await response.json())
      if (directory) return directory
    }
  } catch {
    // Keep the guide available before the first refresh and during outages.
  }
  const directory = parseDirectorySnapshot(bundledDirectory)
  if (!directory) throw new Error("Invalid bundled Bengaluru directory.")
  return directory
}

export default async function BengaluruLocalGuidePage() {
  const directory = await loadDirectory()
  return (
    <div className="fixed inset-0 overflow-y-auto bg-paper-canvas text-ink">
      <PageHeader surface="city" back={<BackLink href="/" label="Map" ariaLabel="Back to the Bengaluru map" />} width="4xl" />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-10">
        <header>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-ink/70">Bengaluru · Pilot coverage</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">Bengaluru local guide</h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-ink/75">Find local contacts, look up a ward or bus stop, or check what the records say about a public work.</p>
        </header>
        <nav aria-label="On this page" className="flex flex-wrap gap-2">
          {sections.map(section => <a key={section.id} href={`#${section.id}`} className="inline-flex min-h-11 items-center border border-ink/40 px-3 py-2 text-sm font-semibold hover:bg-paper-muted">{section.label}</a>)}
        </nav>
        <LocalGuide directory={directory} />
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link className="text-accent underline" href="/civic-help">Get help with a civic issue</Link>
          <Link className="text-accent underline" href="/bengaluru/projects">Search Bengaluru project records</Link>
        </div>
      </main>
    </div>
  )
}
