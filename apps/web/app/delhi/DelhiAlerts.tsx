import { DELHI_ALERT_FEED, DELHI_ALERT_PORTAL, parseDelhiAlertIndex, parseDelhiAlertRecord } from "@/lib/delhi-alerts"

type Alert = NonNullable<ReturnType<typeof parseDelhiAlertRecord>> & { url: string }
const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })

async function getAlerts(): Promise<{ notices: Alert[]; incomplete: boolean } | null> {
  const signal = AbortSignal.timeout(5000)
  const now = Date.now()
  async function fetchXml(url: string) {
    const response = await fetch(url, { next: { revalidate: 300 }, redirect: "error", signal })
    if (!response.ok) throw new Error("SACHET unavailable")
    return response.text()
  }
  try {
    const urls = parseDelhiAlertIndex(await fetchXml(DELHI_ALERT_FEED), now)
    if (!urls) return null
    const records = await Promise.allSettled(urls.map(async url => {
      const notice = parseDelhiAlertRecord(await fetchXml(url), now)
      return notice && { ...notice, url }
    }))
    const notices = records.flatMap(record => record.status === "fulfilled" && record.value ? [record.value] : [])
    return {
      notices: notices.sort((a, b) => b.sent.localeCompare(a.sent)).slice(0, 4),
      incomplete: records.some(record => record.status === "rejected"),
    }
  } catch {
    return null
  }
}

export async function DelhiAlerts() {
  const alerts = await getAlerts()
  return (
    <section aria-labelledby="delhi-alerts-heading" className="space-y-2 border border-ink/20 p-3">
      <h3 id="delhi-alerts-heading" className="text-lg font-semibold">Delhi disaster alerts</h3>
      <p className="text-sm text-ink/75">Recent public notices from NDMA SACHET, screened by their published expiry. A notice may have been replaced or cancelled. Check SACHET for the latest status.</p>
      {alerts?.notices.length ? (
        <ul className="divide-y divide-ink/20 border-y border-ink/20">
          {alerts.notices.map(({ url, headline, sender, sent, expires }) => (
            <li key={url} className="space-y-1 py-3">
              <a href={url} className="font-semibold text-accent underline" referrerPolicy="no-referrer">{headline}</a>
              <p className="text-xs text-ink/75">{sender} · Issued <time dateTime={sent}>{date.format(new Date(sent))} IST</time> · Published expiry <time dateTime={expires}>{date.format(new Date(expires))} IST</time></p>
            </li>
          ))}
        </ul>
      ) : !alerts || alerts.incomplete ? (
        <p className="text-sm">Couldn’t verify Delhi notices from SACHET right now.</p>
      ) : (
        <p className="text-sm">No recent unexpired notices were found in this feed. This is not an all-clear.</p>
      )}
      {alerts?.incomplete && alerts.notices.length > 0 && <p className="text-sm">Some alert records could not be checked.</p>}
      <a href={DELHI_ALERT_PORTAL} className="inline-flex min-h-11 items-center text-sm text-accent underline" referrerPolicy="no-referrer">Check official alerts on SACHET</a>
    </section>
  )
}
