import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { toggleDelhiArea, shouldCheckDelhiUpdates, isDelhiDataStale, currentDelhiAlerts, groupDelhiPlaces } from '../apps/web/lib/delhi-explorer.ts'

import { compileDelhiAmenities } from '../apps/web/lib/delhi-amenities-source.ts'
import { currentDelhiHeadlines } from '../apps/web/lib/delhi-news-feed.ts'

const snapshotPath = new URL('../apps/web/lib/delhi-area-snapshot.json', import.meta.url)

test('same polygon toggles off, different polygon changes selection', () => {
  assert.equal(toggleDelhiArea(null, '7-4'), '7-4')
  assert.equal(toggleDelhiArea('7-4', '7-3'), '7-3')
  assert.equal(toggleDelhiArea('7-4', '7-4'), null)
  assert.equal(toggleDelhiArea('7-4', '29-1'), '7-4')
})

test('the dated fallback covers all 70 verified Assembly segments and preserves area scope', () => {
  const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8'))
  assert.deepEqual(Object.keys(snapshot.areas), Array.from({ length: 7 }, (_, index) => `7-${index + 1}`))
  const areas = Object.values(snapshot.areas)
  const segments = areas.flatMap(area => area.assembly)
  assert.equal(segments.length, 70)
  assert.equal(new Set(segments.map(segment => segment.number)).size, 70)
  assert.ok(areas.every(area => area.mp.name && area.sourceDate && !('projects' in area)))
  assert.equal(snapshot.areas['7-4'].mp.name, 'Bansuri Swaraj')
  assert.equal(snapshot.areas['7-4'].declared.cases, 'none declared')
  assert.ok(snapshot.projects.rows.length)
})

test('refresh is due only for visible online tabs and stale alerts never reappear', () => {
  const now = Date.parse('2026-12-02T12:00:00Z')
  assert.equal(shouldCheckDelhiUpdates(now - 300_000, now, true, true), true)
  assert.equal(shouldCheckDelhiUpdates(now - 299_999, now, true, true), false)
  assert.equal(shouldCheckDelhiUpdates(now - 500_000, now, false, true), false)
  assert.equal(shouldCheckDelhiUpdates(now - 500_000, now, true, false), false)
  assert.equal(isDelhiDataStale('2026-12-02T11:54:59Z', 300, now), true)
  assert.equal(isDelhiDataStale('2026-12-02T11:56:00Z', 300, now), false)
  assert.deepEqual(currentDelhiAlerts([{ expires: '2026-12-02T12:00:00Z' }, { expires: '2026-12-02T12:00:01Z' }], now), [{ expires: '2026-12-02T12:00:01Z' }])
})

test('only explicitly matched Delhi places are grouped', () => {
  const places = [{ kind: 'metro', lat: 1, lng: 2 }, { kind: 'hospital', lat: 3, lng: 4 }, { kind: 'hospital', lat: 5, lng: 6 }]
  const result = groupDelhiPlaces(places, lat => lat === 1 ? '7-4' : lat === 3 ? '29-1' : null)
  assert.deepEqual(result, { '7-4': [places[0]] })
})

test('cached Delhi headlines age out independently of upstream refresh', () => {
  const now = Date.parse('2026-12-02T12:00:00Z')
  const rows = ['2026-11-25T11:59:59Z', '2026-11-25T12:00:00Z', '2026-12-02T12:00:01Z'].map(published => ({ published }))
  assert.deepEqual(currentDelhiHeadlines(rows, now), [rows[1]])
})

test('invalid or partial Wikidata replies cannot replace the saved index', () => {
  assert.throws(() => compileDelhiAmenities({ error: 'timeout' }), /Invalid Wikidata results/)
  assert.throws(() => compileDelhiAmenities({ results: { bindings: [] } }), /Incomplete Delhi amenity index/)
})
