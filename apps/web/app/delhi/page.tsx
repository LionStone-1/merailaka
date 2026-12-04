import type { Metadata } from "next"
import { headers } from "next/headers"
import { Suspense } from "react"
import { PageHeader } from "@/components/shared/PageHeader"
import { civicCityOptions } from "@/lib/civic-help"
import { delhiContacts } from "@/lib/delhi-civic"
import { DelhiMap } from "./DelhiMap"
import { DelhiCivicIntro } from "./DelhiCivicIntro"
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
        <DelhiScope>
        <DelhiCivicIntro />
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
