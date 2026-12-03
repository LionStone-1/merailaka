import { readFeedField } from "./delhi-news-feed.ts"

const origin = "https://sachet.ndma.gov.in"
export const DELHI_ALERT_PORTAL = `${origin}/`
export const DELHI_ALERT_FEED = `${origin}/cap_public_website/rss/rss_delhi.xml`
const recentWindow = 48 * 60 * 60 * 1000

export function parseDelhiAlertIndex(xml: string, now: number): string[] | null {
  if (!/<rss\b[^>]*>[\s\S]*<channel\b[^>]*>[\s\S]*<\/channel>\s*<\/rss>\s*$/.test(xml)) return null
  const items = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g), ([, block]) => ({
    url: readFeedField(block, "link"),
    published: Date.parse(readFeedField(block, "pubDate")),
  })).filter(({ url, published }) =>
    /^https:\/\/sachet\.ndma\.gov\.in\/cap_public_website\/FetchXMLFile\?identifier=[0-9]{1,24}$/.test(url)
    && published <= now && published >= now - recentWindow,
  ).sort((a, b) => b.published - a.published)
  return [...new Set(items.map(item => item.url))].slice(0, 8)
}

function capTime(value: string) {
  return /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value) ? Date.parse(value) : NaN
}

export function parseDelhiAlertRecord(xml: string, now: number) {
  if (!/<cap:alert(?:\s[^>]*)?>[\s\S]*<\/cap:alert>\s*$/.test(xml)) return null
  const field = (name: string, content = xml) => readFeedField(content, `cap:${name}`)
  const msgType = field("msgType")
  if (field("status") !== "Actual" || field("scope") !== "Public" || (msgType !== "Alert" && msgType !== "Update")) return null
  const sent = capTime(field("sent"))
  if (!(sent <= now)) return null
  const info = Array.from(xml.matchAll(/<cap:info>([\s\S]*?)<\/cap:info>/g), ([, block]) => block)
  // Prefer English, but still show an official notice if SACHET supplies it only in another language.
  const block = info.find(entry => /^en(?:-|$)/i.test(field("language", entry))) ?? info[0]
  if (!block) return null
  const effective = capTime(field("effective", block) || field("sent"))
  const onset = capTime(field("onset", block) || field("effective", block) || field("sent"))
  const expires = capTime(field("expires", block))
  const headline = field("headline", block)
  const sender = field("senderName", block) || field("sender")
  if (!(effective <= now && onset <= now && expires > now) || !headline || !sender) return null
  return { headline, sender, sent: new Date(sent).toISOString(), expires: new Date(expires).toISOString() }
}
