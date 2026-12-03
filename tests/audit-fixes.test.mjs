import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { test } from "node:test"

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")

test("public health exposes question counts, not question content", () => {
  const health = read("apps/web/app/api/health/route.ts")
  const status = read("apps/web/app/status/page.tsx")
  assert.match(health, /questions_7d: find\("ask_kaun_logs"\)/)
  assert.doesNotMatch(health, /recent_questions|\.select\("ward_name,question/)
  assert.doesNotMatch(status, /recent_questions|q\.question/)
})

test("confirmation requires a successful HTTP response and an acknowledged count", async () => {
  const { readReportConfirmation } = await import("../apps/web/lib/report-confirmation.ts")
  for (const status of [429, 503]) {
    await assert.rejects(readReportConfirmation(Response.json({ ok: false }, { status })))
  }
  await assert.rejects(readReportConfirmation(Response.json({ ok: true })))
  assert.deepEqual(
    await readReportConfirmation(Response.json({ ok: true, upvotes: 4 })),
    { upvotes: 4 },
  )
})

test("only the newest map selection can finish, and close invalidates it", async () => {
  const { createLatestSelection } = await import("../apps/web/lib/latest-selection.ts")
  const selections = createLatestSelection()
  const first = selections.start()
  let resolveFirst
  const slow = new Promise(resolve => { resolveFirst = resolve }).then(() => first())
  const second = selections.start()
  assert.equal(second(), true)
  resolveFirst()
  assert.equal(await slow, false)
  selections.cancel()
  assert.equal(second(), false)
})

test("tracker reads fail explicitly and present a retry without a false empty result", () => {
  const tracker = read("apps/web/app/india/projects/(tracker)/page.tsx")
  const api = read("apps/web/lib/india/api.ts")
  assert.match(tracker, /fetchProjectStates\(true\)/)
  assert.match(api, /cachedQueryAll<CentralProject>\("in_central_projects", params, true\)/)
  assert.match(api, /fetchLatestReportMonth\(true\)/)
  assert.match(tracker, /Tracker unavailable/)
  assert.match(tracker, /const retryHref = pageHref\(requestedPage\)/)
  assert.match(tracker, /href=\{retryHref\}/)
})

test("tracking accepts only the events sent by the app", async () => {
  const { parseAnalyticsEvent } = await import("../apps/web/lib/analytics-event.ts")
  assert.deepEqual(parseAnalyticsEvent({ event: "page_view" }), { event: "page_view" })
  const pin = {
    event: "pin_drop", ward_no: null, ward_name: "Jayanagar East",
    meta: { boundary_system: "gba-369-2025", gba_corporation_id: 4, gba_ward_no: 14 },
  }
  assert.deepEqual(parseAnalyticsEvent(pin), pin)
  assert.equal(parseAnalyticsEvent({ ...pin, event: "custom" }), null)
  assert.equal(parseAnalyticsEvent({ ...pin, ward_no: "14" }), null)
  assert.equal(parseAnalyticsEvent({ ...pin, ward_name: "a".repeat(161) }), null)
  assert.equal(parseAnalyticsEvent({ ...pin, meta: { ...pin.meta, extra: true } }), null)
  assert.equal(parseAnalyticsEvent({ event: "page_view", meta: { bad: true } }), null)
})

test("tracking rejects an oversized streamed body without a content-length header", async () => {
  const { readAnalyticsBody } = await import("../apps/web/lib/analytics-event.ts")
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(2049))
      controller.close()
    },
  })
  assert.equal((await readAnalyticsBody(body)).status, 413)
})

test("contractor seeding is offline and does not overwrite reviewed flags", () => {
  assert.equal(existsSync(new URL("../apps/web/app/api/seed-contractors/route.ts", import.meta.url)), false)
  assert.doesNotMatch(read("scripts/seed-work-orders-full.mjs"), /blacklist_flags:\s*\[/)
})
