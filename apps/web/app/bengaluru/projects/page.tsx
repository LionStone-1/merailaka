import type { Metadata } from "next"
import Link from "next/link"
import { BackLink, PageHeader } from "@/components/shared/PageHeader"
import { ProjectRecords } from "./ProjectRecords"

export const metadata: Metadata = {
  title: "Project records — Bengaluru | Mera Elaka",
  description: "Search documented Bengaluru civic projects by name, road or ward. Find the agency, the latest sourced update and the public record.",
}

// Refresh the date used for past-target notices without fetching project data.
export const revalidate = 3600

const bengaluruDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
})

export default function CivicProjectsIndexPage() {
  return (
    <div className="signal-record fixed inset-0 overflow-y-auto bg-paper-canvas text-ink">
      <PageHeader surface="city" back={<BackLink href="/" label="Map" ariaLabel="Back to the map" />} width="4xl" />

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        <h1 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">Project records</h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-ink/75">
          A selection of Bengaluru civic projects backed by public records. These are dated snapshots, not a live or complete list of works.
        </p>

        <ProjectRecords today={bengaluruDate.format(new Date())} />

        <p className="mt-6 text-xs leading-relaxed text-ink/65">
          Records also appear on the ward sheet of every affected ward, and in map search. For ward contacts, bus stops, and historical work orders, open the <Link href="/bengaluru/local-guide" className="text-accent underline">Bengaluru local guide</Link>.
        </p>
      </main>
    </div>
  )
}
