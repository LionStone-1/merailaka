import { DELHI_ALERT_PORTAL } from "@/lib/delhi-alerts"
import { DELHI_ALERT_SECONDS, currentDelhiAlerts, isDelhiDataStale } from "@/lib/delhi-explorer"
import { readDelhiAlerts } from "@/lib/delhi-live-server"
import { DelhiFreshness } from "./DelhiFreshness"

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })

export async function DelhiAlerts() {
  const result = await readDelhiAlerts().catch(() => null)
  const notices = result ? currentDelhiAlerts(result.data) : []
  return (
    <section aria-labelledby="delhi-alerts-heading" className="space-y-2 border border-ink/20 p-3">
      <h3 id="delhi-alerts-heading" className="text-lg font-semibold">Delhi disaster alerts</h3>
      <p className="text-sm text-ink/75">Recent public notices from NDMA SACHET, screened by their published expiry. A notice may have been replaced or cancelled. Check SACHET for the latest status.</p>
      {result && <DelhiFreshness checkedAt={result.checkedAt} interval={DELHI_ALERT_SECONDS} />}
      {notices.length ? (
        <ul className="divide-y divide-ink/20 border-y border-ink/20">
          {notices.map(({ url, headline, sender, sent, expires }) => (
            <li key={url} className="space-y-1 py-3">
              <a href={url} className="font-semibold text-accent underline" referrerPolicy="no-referrer">{headline}</a>
              <p className="text-xs text-ink/75">{sender} · Issued <time dateTime={sent}>{date.format(new Date(sent))} IST</time> · Published expiry <time dateTime={expires}>{date.format(new Date(expires))} IST</time></p>
            </li>
          ))}
        </ul>
      ) : !result || isDelhiDataStale(result.checkedAt, DELHI_ALERT_SECONDS) ? (
        <p className="text-sm">No current notices could be verified here. This is not an all-clear.</p>
      ) : (
        <p className="text-sm">No recent unexpired notices were found in this feed. This is not an all-clear.</p>
      )}
      <a href={DELHI_ALERT_PORTAL} className="inline-flex min-h-11 items-center text-sm text-accent underline" referrerPolicy="no-referrer">Check official alerts on SACHET</a>
    </section>
  )
}
