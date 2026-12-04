import assert from "node:assert/strict"
import test from "node:test"
import { civicHelpSourceChecks, refreshCivicHelpSources } from "../scripts/refresh-civic-help-sources.mjs"

test("every Civic Help city contributes official sources and filing links", () => {
  const checks = civicHelpSourceChecks()
  assert.deepEqual([...new Set(checks.map(check => check.city))].sort(), ["bengaluru", "chennai", "delhi", "gwalior", "indore", "mumbai"])
  assert.ok(checks.every(check => new URL(check.url).protocol === "https:"))
  assert.ok(checks.some(check => check.city === "delhi" && check.phone === "155305"))
  assert.ok(checks.some(check => check.city === "chennai" && check.url.includes("/pgr/citizen/")))
})

test("the same URL is fetched once and matching phone numbers never replace published routes", async () => {
  const url = "https://agency.example/contact"
  const checks = [{ city: "delhi", url, phone: "18001234567" }, { city: "mumbai", url }]
  let requests = 0
  const report = await refreshCivicHelpSources(checks, { checkedAt: "2026-12-04T02:00:00Z", read: async () => {
    requests++
    return { status: 200, text: "Call us on 1800-123-4567." }
  } })
  assert.equal(requests, 1)
  assert.deepEqual(report.results.map(({ status }) => status), ["reachable", "reachable"])
})

test("failures preserve the last success and a missing phone is flagged for review", async () => {
  const url = "https://agency.example/contact"
  const checks = [{ city: "delhi", url, phone: "155305" }]
  const checkedAt = "2026-12-04T02:00:00Z"
  const previous = await refreshCivicHelpSources(checks, { checkedAt, read: async () => ({ status: 200, text: "Call 155305." }) })
  const now = "2026-12-05T02:00:00Z"
  const unavailable = await refreshCivicHelpSources(checks, { checkedAt: now, previous, read: async () => { throw Error("down") } })
  assert.deepEqual(unavailable.results.map(({ status, lastReachableAt }) => [status, lastReachableAt]), [["unreachable", checkedAt]])
  const changed = await refreshCivicHelpSources(checks, { checkedAt: now, previous, read: async () => ({ status: 200, text: "Call 155306." }) })
  assert.deepEqual(changed.results.map(({ status, lastReachableAt, lastPhoneMatchAt }) => [status, lastReachableAt, lastPhoneMatchAt]), [["phone-review", now, checkedAt]])
})
