import assert from "node:assert/strict"
import { test } from "node:test"
import { FIXTURE_PROJECTS } from "../apps/web/lib/india/fixtures.ts"
import { trackerPage, trackerPageNumber } from "../apps/web/lib/india/tracker.ts"

const base = FIXTURE_PROJECTS[0]
const catalogue = Array.from({ length: 228 }, (_, index) => ({
  ...base,
  project_code: `test-${index}`,
  project_name: `Rail corridor package ${index}`,
  legacy_ocms_code: null,
  pmgid: null,
  is_ongoing: index < 227,
  last_seen_month: index < 227 ? "2026-05-01" : "2026-03-01",
}))
const ranked = catalogue.slice(0, 227).map((project, index) => ({
  ...project, cost_revised: index === 0, schedule_changed: index === 226,
}))

for (const query of ["  RAIL CORRIDOR PACKAGE 226 ", "test-226"]) {
  test(`search finds a project beyond the old 200-row limit by ${query.trim()}`, () => {
    const result = trackerPage(catalogue, ranked, query, 1)
    assert.equal(result.resultCount, 1)
    assert.equal(result.rows[0].current.project_code, "test-226")
  })
}

test("a project absent from the latest report keeps its last reporting month without current metrics", () => {
  const result = trackerPage(catalogue, ranked, "test-227", 1)
  assert.equal(result.resultCount, 1)
  assert.equal(result.inReportCount, 0)
  assert.equal(result.rows[0].project.last_seen_month, "2026-03-01")
  assert.equal(result.rows[0].current, null)
})

test("the last search page keeps catalogue counts and report changes outside the visible rows", () => {
  const result = trackerPage(catalogue, ranked, "rail corridor", trackerPageNumber("999"))
  assert.deepEqual(
    [result.page, result.pages, result.offset, result.resultCount, result.inReportCount, result.changedCount],
    [10, 10, 225, 228, 227, 2],
  )
  assert.deepEqual(result.rows.map(({ project }) => project.project_code), ["test-225", "test-226", "test-227"])
})

test("without a search the overview only lists ongoing projects in the latest report", () => {
  const result = trackerPage(catalogue, ranked, "", 10)
  assert.equal(result.identityCount, 227)
  assert.deepEqual(result.rows.map(({ project }) => project.project_code), ["test-225", "test-226"])
})
