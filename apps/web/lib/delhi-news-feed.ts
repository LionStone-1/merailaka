export const DELHI_NEWS_QUERY = "Delhi (MCD OR metro OR pollution OR water OR traffic) when:7d"
const NEWS_PARAMS = new URLSearchParams({ q: DELHI_NEWS_QUERY, hl: "en-IN", gl: "IN", ceid: "IN:en" })
export const DELHI_NEWS_URL = `https://news.google.com/search?${NEWS_PARAMS}`
export const DELHI_NEWS_FEED = `https://news.google.com/rss/search?${NEWS_PARAMS}`

type Headline = { title: string; url: string; publisher: string; published: string }
const WEEK = 7 * 24 * 60 * 60 * 1000
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", apos: "'", quot: '"' }

function field(block: string, name: string) {
  return (block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`))?.[1] ?? "")
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1")
    .replace(/&(amp|lt|gt|apos|quot|#\d+|#x[0-9a-f]+);/gi, (entity, value: string) => {
      if (!value.startsWith("#")) return ENTITIES[value] ?? entity
      const hex = value[1].toLowerCase() === "x"
      const code = Number.parseInt(value.slice(hex ? 2 : 1), hex ? 16 : 10)
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity
    })
    .trim()
}

export { field as readFeedField }

export function currentDelhiHeadlines(items: readonly Headline[], now = Date.now()): Headline[] {
  return items.filter(item => {
    const published = Date.parse(item.published)
    return published <= now && published >= now - WEEK
  })
}

export function parseDelhiNews(xml: string, now = Date.now()): Headline[] {
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, block]) => {
    const url = field(block, "link")
    const publisher = field(block, "source")
    const rawTitle = field(block, "title")
    const suffix = ` - ${publisher}`
    const title = rawTitle.endsWith(suffix) ? rawTitle.slice(0, -suffix.length) : rawTitle
    const date = Date.parse(field(block, "pubDate"))
    if (!/^https:\/\/news\.google\.com\/rss\/articles\/[\w-]+(?:\?[^\s]*)?$/.test(url)
      || !title || !publisher || !Number.isFinite(date) || date > now || date < now - WEEK) return []
    return [{ title, url, publisher, published: new Date(date).toISOString() }]
  })
  items.sort((a, b) => b.published.localeCompare(a.published))
  const seen = new Set<string>()
  return items.filter(item => {
    const key = item.url.split("?")[0]
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).slice(0, 6)
}
