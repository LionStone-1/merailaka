import { test } from "node:test"
import assert from "node:assert/strict"
import { fetchSharedReport } from "../apps/web/lib/shared-report.ts"
import { parseAnalyticsEvent } from "../apps/web/lib/analytics-event.ts"
import { projectCitation } from "../apps/web/lib/india/project-citation.ts"
import { FIXTURE_SNAPSHOTS } from "../apps/web/lib/india/fixtures.ts"
import { CIVIC_PROJECTS } from "../apps/web/lib/civic-projects.ts"
import { kannada } from "../apps/web/lib/bengaluru-kannada.ts"

test("the recipient choices, public pin prompt and queued receipt have Kannada copy", () => {
  for (const key of ["Contact the authority", "Add to the public map", "Tap on the map where the issue is", "Report queued for review"]) {
    assert.match(kannada[key], /[\u0c80-\u0cff]/)
  }
})

test("an approved-only report link distinguishes unavailable rows from an interrupted read", async t => {
  const reports = [
    { id: 21, lat: 12.9, lng: 77.6, status: "pending", issue_type: "garbage" },
    { id: 22, lat: 12.9, lng: 77.6, status: "approved", issue_type: "pothole" },
  ]
  let offline = false
  const fetch = t.mock.method(globalThis, "fetch", async input => {
    const params = new URL(input).searchParams
    assert.equal(params.get("status"), "eq.approved")
    if (offline) throw new Error("offline")
    return Response.json(reports.filter(r => "eq." + r.id === params.get("id") && r.status === "approved"))
  })
  for (const id of ["", "nonnumeric", "-1"]) assert.equal(await fetchSharedReport(id), null)
  assert.equal(fetch.mock.callCount(), 0)
  assert.equal(await fetchSharedReport("21"), null)
  reports[0].status = "rejected"
  assert.equal(await fetchSharedReport("21"), null)
  assert.equal(await fetchSharedReport("23"), null)
  offline = true
  await assert.rejects(fetchSharedReport("21"))
  offline = false
  reports[0].status = "approved"
  assert.equal((await fetchSharedReport("21")).issue_type, "garbage")
})

test("civic handoff events accept only the event name", () => {
  for (const event of ["civic_issue_selected", "official_contact_clicked"]) {
    assert.deepEqual(parseAnalyticsEvent({ event }), { event })
    for (const key of ["reference", "coordinates", "meta", "ward_name", "case_label", "description"]) {
      assert.equal(parseAnalyticsEvent({ event, [key]: "private value" }), null)
    }
  }
})

test("Gadag–Wadi April expenditure links to row 604 only for that project and edition", () => {
  const april = FIXTURE_SNAPSHOTS.find(row => row.project_code === "705490" && row.report_month === "2026-04-01")
  assert.equal(april.cumulative_expenditure_cr, 1539.51)
  const citation = projectCitation(april.project_code, april.report_month)
  assert.match(citation.href, /Flash_Report_April_2026\.pdf#page=84$/)
  assert.match(citation.label, /printed page 83, row 604/)
  assert.equal(projectCitation("705490", "2026-05-01"), null)
  assert.equal(projectCitation("400023", "2026-04-01"), null)
  const source = { report_month: "2026-05-01", source_page: 8, source_pdf_url: "https://example.org/may.pdf" }
  assert.equal(projectCitation("400023", source.report_month, source).href, "https://example.org/may.pdf#page=8")
  assert.equal(projectCitation("400023", "2026-04-01", source), null)
})

test("the Varthur target cites the published deadline independently of a later dossier review", () => {
  const project = CIVIC_PROJECTS.find(item => item.slug === "varthur-gunjur-road")
  const source = project.sources.find(item => item.id === project.targetSourceId)
  assert.equal(source.publishedOn, "2026-08-11")
  assert.match(source.title, /December 2026 deadline/)
  assert.ok(CIVIC_PROJECTS.some(item => !item.targetSourceId))
})
