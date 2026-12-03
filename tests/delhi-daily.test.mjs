import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { uniqueConstituencyAt } from '../apps/web/lib/current-ward.ts'
import { scopeConstituencyGeometry } from '../apps/web/lib/india/pc-map-scope.ts'
import { parseDelhiNews } from '../apps/web/lib/delhi-news-feed.ts'

const india = JSON.parse(readFileSync(new URL('../apps/web/public/india-pc.geojson', import.meta.url)))
const delhi = scopeConstituencyGeometry(india, 7).features

test('Delhi location matches only a single seat in the geometry', () => {
  const parliament = [28.6172, 77.2081]
  const match = uniqueConstituencyAt(delhi, ...parliament)
  assert.equal(match?.pc_code, '7-4')
  assert.equal(uniqueConstituencyAt(delhi, 12.97, 77.59), null)
  assert.equal(uniqueConstituencyAt([...delhi, ...delhi], ...parliament), null)
})

test('news shows only fresh, attributed Google News links, newest first and deduplicated', () => {
  const entry = (title, link, date) => `<item><title>${title}</title><link>${link}</link><pubDate>${date}</pubDate><source>Example Press</source><description>not shown</description></item>`
  const a = 'https://news.google.com/rss/articles/a'
  const b = 'https://news.google.com/rss/articles/b'
  const xml = `<rss><channel>${entry('Delhi roads', a, 'Mon, 30 Nov 2026 10:00:00 GMT')}${entry('Water &amp; roads - Example Press', b, 'Tue, 01 Dec 2026 10:00:00 GMT')}${entry('Duplicate', b, 'Mon, 30 Nov 2026 10:00:00 GMT')}${entry('Bad URL', 'javascript:alert(1)', 'Tue, 01 Dec 2026 10:00:00 GMT')}${entry('Stale item', 'https://news.google.com/rss/articles/c', 'Mon, 16 Nov 2026 10:00:00 GMT')}</channel></rss>`
  assert.deepEqual(parseDelhiNews(xml, Date.parse('2026-12-02T12:00Z')), [
    { title: 'Water & roads', url: b, publisher: 'Example Press', published: '2026-12-01T10:00:00.000Z' },
    { title: 'Delhi roads', url: a, publisher: 'Example Press', published: '2026-11-30T10:00:00.000Z' },
  ])
})
