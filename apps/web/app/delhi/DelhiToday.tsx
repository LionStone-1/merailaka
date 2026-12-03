import { Suspense } from "react"
import { currentDelhiHeadlines, DELHI_NEWS_URL } from "@/lib/delhi-news-feed"
import { DELHI_NEWS_SECONDS, isDelhiDataStale } from "@/lib/delhi-explorer"
import { readDelhiHeadlines } from "@/lib/delhi-live-server"
import { DelhiAlerts } from "./DelhiAlerts"
import { DelhiFreshness } from "./DelhiFreshness"
import { DelhiNearbyData } from "./DelhiPlaces"

const UPDATES = [
  ["Air quality · वायु गुणवत्ता", "Station readings from CPCB", "https://airquality.cpcb.gov.in/AQI_India/"],
  ["GRAP restrictions", "Read current orders from CAQM", "https://caqm.nic.in/landingpage/pages/grap/grap-orders"],
  ["Metro updates · मेट्रो", "Check Delhi Metro service notices", "https://www.delhimetrorail.com/"],
  ["Traffic · यातायात", "Check Delhi Traffic Police advisories", "https://traffic.delhipolice.gov.in/"],
  ["Water supply · जल आपूर्ति", "Check Delhi Jal Board notices", "https://delhijalboard.delhi.gov.in/jalboard/press-release"],
] as const

const GUIDE = [
  ["Metro network map", "Find stations and interchanges", "https://www.delhimetrorail.com/network_map"],
  ["Delhi buses", "Check routes and services from DTC", "https://dtc.delhi.gov.in/"],
  ["Government hospitals", "Find a hospital in the Delhi Health Department directory", "https://health.delhi.gov.in/health/delhi-government-hospitals"],
  ["Municipal services", "Browse the MCD service portal", "https://mcdonline.nic.in/"],
  ["Parks and places to visit", "Explore Delhi Tourism’s directory", "https://delhitourism.gov.in/"],
] as const

function SourceList({ links }: { links: readonly (readonly [string, string, string])[] }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {links.map(([title, detail, url]) => (
        <li key={url}>
          <a className="block h-full border border-ink/20 p-3 hover:bg-paper-muted" href={url}>
            <span className="font-semibold text-accent underline">{title}</span>
            <span className="block text-sm text-ink/75">{detail}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })

async function DelhiHeadlines() {
  const result = await readDelhiHeadlines().catch(() => null)
  const headlines = currentDelhiHeadlines(result?.data ?? [])
  return (
    <div className="space-y-2">
      {result && <DelhiFreshness checkedAt={result.checkedAt} interval={DELHI_NEWS_SECONDS} />}
      {headlines.length ? (
        <ul className="divide-y divide-ink/20 border-y border-ink/20">
          {headlines.map(item => (
            <li key={item.url} className="py-3">
              <a href={item.url} className="font-semibold text-accent underline" referrerPolicy="no-referrer">{item.title}</a>
              <p className="mt-1 text-xs text-ink/75">{item.publisher} via Google News · <time dateTime={item.published}>{date.format(new Date(item.published))} IST</time></p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm">{result && !isDelhiDataStale(result.checkedAt, DELHI_NEWS_SECONDS) ? "No recent headlines are available." : "Couldn’t verify recent headlines right now."}</p>
      )}
      <a className="inline-flex min-h-11 items-center text-sm text-accent underline" href={DELHI_NEWS_URL} referrerPolicy="no-referrer">Browse more Delhi civic news</a>
    </div>
  )
}

export function DelhiToday() {
  return (
    <>
      <section id="delhi-today" aria-labelledby="delhi-today-heading" className="space-y-4">
        <h2 id="delhi-today-heading" className="text-2xl font-semibold">Delhi Today <span lang="hi" className="text-lg font-normal">दिल्ली आज</span></h2>
        <a href="#delhi-local-guide" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">Jump to the Local Guide ↓</a>
        <h3 className="text-lg font-semibold">Official updates</h3>
        <Suspense fallback={<p role="status" className="text-sm">Checking NDMA SACHET for Delhi alerts…</p>}>
          <DelhiAlerts />
        </Suspense>
        <p className="text-sm text-ink/75">For restrictions or service outages, check the issuing agencies directly. Merailaka does not infer current GRAP stages or outages.</p>
        <SourceList links={UPDATES} />
        <h3 className="text-lg font-semibold">Delhi civic news</h3>
        <p className="text-sm text-ink/75">Headlines from the last seven days, not official advisories.</p>
        <Suspense fallback={<p role="status" className="text-sm">Loading Delhi headlines…</p>}>
          <DelhiHeadlines />
        </Suspense>
      </section>
      <section id="delhi-local-guide" aria-labelledby="delhi-local-guide-heading" className="space-y-3 border-t border-ink/20 pt-4">
        <h2 id="delhi-local-guide-heading" className="text-2xl font-semibold">Delhi Local Guide</h2>
        <Suspense fallback={<p role="status" className="text-sm">Loading the nearby places index…</p>}>
          <DelhiNearbyData />
        </Suspense>
        <p className="text-sm text-ink/75">Official directories for getting around and finding services. These links don’t use your device location.</p>
        <SourceList links={GUIDE} />
      </section>
    </>
  )
}
