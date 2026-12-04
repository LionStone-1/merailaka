import type { Metadata } from "next"
import { headers } from "next/headers"
import Link from "next/link"
import { Suspense } from "react"
import { PageHeader } from "@/components/shared/PageHeader"
import { civicCityOptions } from "@/lib/civic-help"
import { delhiContacts } from "@/lib/delhi-civic"
import { DelhiMap } from "./DelhiMap"
import { DelhiToday } from "./DelhiToday"
import { DelhiAreaDetails } from "./DelhiAreaDetails"
import { DelhiProjects } from "./DelhiProjects"
import { DelhiScope, DelhiScopedContent } from "./DelhiScope"

export const metadata: Metadata = {
  title: "Delhi map and civic services | Merailaka",
  description: "Explore Delhi’s map, civic headlines, official service notices, and complaint channels.",
}

export default async function DelhiPage() {
  const host = (await headers()).get("host") ?? ""
  return (
    <div className="fixed inset-0 overflow-y-auto bg-paper-canvas text-ink">
      <main>
        <section id="delhi-civic-services" aria-labelledby="delhi-civic-help" className="border-b border-ink/20 bg-paper">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <div>
              <h1 id="delhi-civic-help" className="text-2xl font-bold">File a civic complaint in Delhi</h1>
              <p className="mt-1 text-sm text-ink/75">Choose an issue and find the official channel. Keep your reference for follow-up.</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Link href="/civic-help?city=delhi#choose-issue" className="inline-flex min-h-11 items-center bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                Start a complaint
              </Link>
              <Link href="/civic-help/cities" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">
                Civic Help in other cities
              </Link>
            </div>
          </div>
        </section>
        <DelhiScope>
        <section aria-labelledby="delhi-map-title" className="relative isolate h-dvh min-h-[34rem] bg-paper-muted">
          <div className="pointer-events-none absolute inset-x-3.5 top-3.5 z-[1010]">
            <PageHeader surface="delhi" host={host} variant="overlay" />
          </div>
          <DelhiMap />
        </section>
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <DelhiScopedContent city={<DelhiAll />} area={<DelhiAreaDetails />} />
        </div>
        </DelhiScope>
      </main>
    </div>
  )
}

function DelhiAll() {
  const { wardMapUrl, wardViewerUrl } = civicCityOptions("delhi")
  return (
    <>
          <DelhiToday />
          <Suspense fallback={<p role="status" className="text-sm">Checking Delhi central projects…</p>}>
            <DelhiProjects />
          </Suspense>
          <section aria-labelledby="other-areas" className="space-y-3">
            <h2 id="other-areas" className="text-xl font-semibold">Other authorities</h2>
            <p>Not sure who owns the service or road? Check the responsible agency before filing. Your Lok Sabha constituency doesn’t tell you who handles your complaint.</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              <li><a className="inline-flex min-h-11 items-center text-accent underline" href={delhiContacts.ndmc.portalUrl}>NDMC complaints</a></li>
              <li><a className="inline-flex min-h-11 items-center text-accent underline" href={delhiContacts.cantonment.portalUrl}>Delhi Cantonment grievances</a></li>
              <li><a className="inline-flex min-h-11 items-center text-accent underline" href={delhiContacts.djb.portalUrl}>Delhi Jal Board</a> for water or sewer services it manages</li>
              <li><a className="inline-flex min-h-11 items-center text-accent underline" href={delhiContacts.pwd.portalUrl}>Public Works Department</a> for roads or assets it maintains</li>
            </ul>
            <p><a className="inline-flex min-h-11 items-center text-accent underline" href="https://rtionline.delhi.gov.in/">Delhi RTI Online</a> for information requests to public authorities listed on the portal, not service complaints.</p>
          </section>
          <section aria-labelledby="delhi-ward-map" className="space-y-2 border-t border-ink/20 pt-4">
            <h2 id="delhi-ward-map" className="text-xl font-semibold">MCD ward maps</h2>
            <p>MCD’s interactive map shows its 250 wards and 12 zones. It is separate from Delhi’s revenue districts and election constituency maps, and does not provide ward lookup for NDMC or Delhi Cantonment.</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              {wardViewerUrl && <a className="inline-flex min-h-11 items-center text-accent underline" href={wardViewerUrl}>Open the interactive MCD ward map</a>}
              {wardMapUrl && <a className="inline-flex min-h-11 items-center text-accent underline" href={wardMapUrl}>View official MCD ward maps</a>}
            </div>
            <p className="text-sm text-ink/70">Merailaka doesn’t yet offer its own interactive Delhi ward lookup or representative directory.</p>
          </section>
    </>
  )
}
