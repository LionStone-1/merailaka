import { unstable_cache } from "next/cache"
import { DELHI_ALERT_FEED, parseDelhiAlertIndex, parseDelhiAlertRecord } from "./delhi-alerts"
import { DELHI_NEWS_FEED, parseDelhiNews } from "./delhi-news-feed"
import { DELHI_ALERT_SECONDS, DELHI_NEWS_SECONDS, DELHI_PROFILE_SECONDS, type DelhiAreaCode } from "./delhi-explorer"
import { fetchActivity, fetchAffidavit, fetchConstituency, fetchMplads, fetchSittingMp, fetchTrackedProjects, PC_PROJECTS_LIMIT } from "./india/api"
import { affidavitOfSittingMember } from "./india/affidavit"
import { isFixtureMode } from "./india/fixtures"
import { DELHI_STATE_CODE } from "./delhi-representatives"

// Cache successful parsed results, not failed responses. If an upstream refresh
// throws, Next can continue to serve the previous result with its original timestamp.
async function readText(url: string, signal: AbortSignal) {
  const response = await fetch(url, { cache: "no-store", redirect: "error", signal })
  if (!response.ok) throw new Error("Delhi source unavailable")
  return response.text()
}

export const readDelhiAlerts = unstable_cache(async () => {
  const signal = AbortSignal.timeout(5000)
  const now = Date.now()
  const urls = parseDelhiAlertIndex(await readText(DELHI_ALERT_FEED, signal), now)
  if (!urls) throw new Error("SACHET feed was not RSS")
  const records = await Promise.all(urls.map(async url => {
    const xml = await readText(url, signal)
    if (!/<cap:alert\b/.test(xml)) throw new Error("SACHET record was not CAP")
    const record = parseDelhiAlertRecord(xml, now)
    return record && { ...record, url }
  }))
  const notices = records.filter(record => record !== null).sort((a, b) => b.sent.localeCompare(a.sent)).slice(0, 4)
  return { data: notices, checkedAt: new Date().toISOString() }
}, ["delhi-alerts-v2"], { revalidate: DELHI_ALERT_SECONDS })

export const readDelhiHeadlines = unstable_cache(async () => {
  const xml = await readText(DELHI_NEWS_FEED, AbortSignal.timeout(4500))
  if (!/<rss\b[^>]*>[\s\S]*<channel\b[^>]*>[\s\S]*<\/channel>\s*<\/rss>\s*$/.test(xml)) throw new Error("Delhi news feed was not RSS")
  return { data: parseDelhiNews(xml), checkedAt: new Date().toISOString() }
}, ["delhi-news-v2"], { revalidate: DELHI_NEWS_SECONDS })

export const readDelhiAreaProfile = unstable_cache(async (code: DelhiAreaCode) => {
  if (isFixtureMode() || (await fetchConstituency(code, true))?.st_code !== DELHI_STATE_CODE) throw new Error("No published record for this Delhi seat")
  const [mp, winner, funds] = await Promise.all([fetchSittingMp(code, true), fetchAffidavit(code, true), fetchMplads(code, true)])
  const activity = mp ? await fetchActivity(mp.id, code, true) : []
  return {
    data: {
      mp, activity, affidavit: affidavitOfSittingMember(winner, mp),
      affidavitFiledByPredecessor: Boolean(mp && winner?.mp_id != null && winner.mp_id !== mp.id),
      mplads: funds.filter(row => row.source === "esakshi" && !row.data_source.startsWith("FIXTURE")),
    },
    checkedAt: new Date().toISOString(),
  }
}, ["delhi-area-record-v1"], { revalidate: DELHI_PROFILE_SECONDS })

export const readDelhiProjects = unstable_cache(async () => {
  if (isFixtureMode()) throw new Error("Sample projects are not published Delhi data")
  const data = await fetchTrackedProjects({ stCode: DELHI_STATE_CODE, limit: PC_PROJECTS_LIMIT, strict: true })
  if (!data.rows.length) throw new Error("No published Delhi project list")
  return { data, checkedAt: new Date().toISOString() }
}, ["delhi-projects-v1"], { revalidate: DELHI_PROFILE_SECONDS })
