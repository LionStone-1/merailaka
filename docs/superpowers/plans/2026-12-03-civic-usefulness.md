# Civic usefulness implementation plan

**Goal.** A Bengaluru resident can choose who receives their report before entering details, and an association volunteer or reporter can trace a project claim to its dated source.

**Basis.** [Product usefulness review, 3 December 2026](../../product-usefulness-review-2026-12-03.md). Use the existing Next.js, React, Leaflet and Supabase application. The two release slices below can ship independently after the baseline check. The resident journey has first priority.

## 0. Establish the implementation baseline

- [ ] Identify the commit behind the active production deployment using its deployment record. Compare that SHA with the local checkout (`8399e40` at review time) and the recorded upstream release (`d1fbb0d`). Record the SHA and preview URL in the implementation PR. Use a clean checkout of the agreed release base and preserve the three local-only commits and untracked work.
- [ ] On that base, verify the existing eight issue choices, Kannada power-cut handoff, `#choose-issue` anchor, saved complaint schema and report lookup. The recorded release already writes an optional `wardKey` and resolves the saved ward. An earlier checkout lacked this behavior. Treat a release mismatch as a reason to adjust the relevant task.
- [ ] Capture baseline results from root `npm test` and web `npm run typecheck` in `apps/web`. The earlier Windows run had one local database backup permissions failure. Track that separately from regressions introduced in these slices.

## 1. Give residents an explicit choice of recipient

**Touchpoints.** `apps/web/components/HomePage.tsx`, `apps/web/components/shared/ReportSheet.tsx`, `apps/web/app/civic-help/CivicHelp.tsx`, the release’s `apps/web/lib/bengaluru-kannada.ts`, and the existing map UX and civic-help tests.

- [ ] Capture the current failure in a preview walkthrough. Start on the Bengaluru map with the task “There is a pothole near my home. I want the city to repair it.” Record the first action that explains who receives the information. Repeat in Kannada.
- [ ] At the existing report entry, present **Contact the authority** and **Add to the public map** before requesting a pin. Describe the latter as a submission for Mera Elaka moderation. Send the former to the existing civic-help issue selector, retaining the supported ward context and language when available. Keep the direct My area path for returning users.
- [ ] Put the supported city beside issue selection and the suggested recipient. Keep citywide contact lookup usable with GPS denied and ward omitted. Use the existing release language dictionary for the choice, map prompt, cancel action, recipient explanation and confirmation. Have a Kannada speaker check those strings in context.
- [ ] Extend `tests/bengaluru-map-ux.test.mjs` and `tests/civic-help.test.mjs` for both destinations and supported language labels. On a narrow phone viewport, traverse each choice by touch and keyboard, cancel pin placement, and return to the chooser. Verify that opening the official handoff creates no public report. At both exits, the tester should be able to name the recipient and explain whether a complaint has been filed.

## 2. Make shared reports behave consistently through moderation

**Touchpoints.** `apps/web/components/shared/ReportSheet.tsx` (queued receipt), `apps/web/components/HomePage.tsx` (approved-only deep link), and the existing approved-report display. Add a focused report-link regression test if the release has no equivalent.

- [ ] In a preview with isolated fixtures, reproduce a queued receipt offering “Share this report” and an independent browser opening its link to a generic map. Use the same fixture ID before and after approval.
- [ ] Remove the public sharing action from the queued receipt. Explain that the report becomes public after review and retain the official complaint handoff. Offer sharing on the approved report display. Keep the approved-only query and public access rules.
- [ ] For an empty approved lookup, show the same neutral “This report is unavailable” state for pending, rejected and unknown IDs. Include a route back to the map. Distinguish a temporary fetch failure with a retry action. For an approved link, open the specific report or visibly identify it at the selected location, including when another report is nearby.
- [ ] Verify each fixture from a second session. Pending, rejected and unknown links must reveal no report details. The approved link must show the intended report. Retry must recover after a temporary failure. Exercise the existing ward deep link separately to catch regressions in shared map initialization.

## 3. Make one central figure and one local deadline independently checkable

**Touchpoints.** `apps/web/lib/india/api.ts`, `apps/web/app/india/projects/[project_code]/page.tsx`, `scripts/india/load-central-projects.mjs`, `scripts/india/load-mospi-historical.mjs`, `apps/web/app/bengaluru/projects/[slug]/page.tsx`, `ProjectRecords.tsx` in its parent directory, and the Varthur–Gunjur dossier.

- [ ] Select one central project/month with an accessible edition. Open the publication and record its date, table or page, project identifier, field, units and value in a test fixture. Current ingestion can store `source_pdf_url`; mirrored historical releases can have a null URL. Trace the existing edition metadata through `fetchProjectDetail` before choosing any schema change.
- [ ] Render the verified edition and locator beside the matching monthly figure. Test with two months for the same project, one with a verified link and one without. The latter should identify the known edition and disclose that the document link is unavailable. Check that changing months never borrows the other edition’s link.
- [ ] On the Varthur–Gunjur project card and detail page, show the target alongside the date and source of the specific statement that announced it. The existing `latestAsOf` is a dossier review date. Identify the timeline entry or source supporting the target and keep these dates distinct. If several local records use the same display, include a record whose target source date is unknown.
- [ ] Ask a reviewer to reproduce the central figure solely from the displayed citation and explain when the local target was reported. Verify the exact-work-order pilot still distinguishes direct matches, same-ward records and recorded amounts. Expand citation coverage after recording which archive editions have usable sources.

## 4. Run the field pilot and decide the next increment

- [ ] Recruit six Bengaluru residents across English and Kannada preferences, two association volunteers and one local reporter for an opt-in pilot. Give residents an unprompted task from the home page and let them try their usual alternative. Capture the first choice, time to a usable contact, recipient identified and whether they believe a complaint was filed. **Proposed acceptance threshold:** five of six reach the appropriate agency unaided and correctly explain filing status. Investigate every wrong-recipient assumption.
- [ ] Have each volunteer retrieve one of two synthetic cases of the same issue in the same ward after reload. If ward and reference already suffice, close the finding. If retrieval fails, add an optional device-local case label in `apps/web/lib/civic-help.ts` and `CivicHelp.tsx`, alongside the issue and saved ward. Extend the existing parser and civic-help tests for unlabeled legacy records, blank labels, reload and deletion. Repeat the two-case task.
- [ ] For ongoing aggregate measurement, extend `apps/web/lib/analytics-event.ts` and `apps/web/app/api/track/route.ts` with name-only events for explicit issue selection and an official-contact click. Verify the storage contract and rejection of unexpected fields. Count one event per deliberate action, including keyboard activation. Keep references, labels, coordinates and complaint text out of payloads. Report clicks as handoffs. Use consented follow-up for actual reference issuance or resolution.
- [ ] On a budget Android device, capture cold and warm bytes transferred, elapsed time to first usable ward selection, network conditions and device model on the same route. The raw boundary asset was 3.77 MB. Compare the map with the direct civic-help route. If geometry delays task completion, trial the existing versioned-cache approach or simplified geometry and repeat the measurement with ward-boundary regression checks.
- [ ] Use observed results to choose the next investment. A clear resident advantage over usual channels supports expanding verified issue routing. Repeated use of evidence in association meetings supports deeper project citations. Assess any city expansion separately against jurisdiction coverage and directory maintenance. Automated authority status depends on an authoritative feed.

## Release checks

**Implementation checkpoint, 3 December 2026.** The implementation branch is `codex/civic-usefulness`. Its base is `d1fbb0d`, confirmed by the successful build-and-deploy step in [the production workflow](https://github.com/LionStone-1/merailaka/actions/runs/47007034203). The local preview demonstrated the English recipient choice, keyboard cancellation and official handoff, and the Kannada choice and translated pin prompt at 390 px width. An isolated fixture preview demonstrated the unavailable response, a temporary lookup failure, and successful retry to the exact approved report with sharing enabled.

The citation pilot links the April 2026 Gadag–Wadi expenditure of ₹1,539.51 crore to Table 6, row 604. The printed page is 83 and the PDF viewer page is 84. Varthur’s target links to the 11 August 2026 statement. The two civic action metrics accept event names only. The focused checks passed 42/42. The full Windows suite reproduced eight failures also seen on a clean copy of the release. The physical Android benchmark, native-speaker review and opt-in resident, volunteer and reporter sessions are pending. Their results determine whether a case label or geometry change is warranted.

Run `node --test --experimental-strip-types tests/bengaluru-map-ux.test.mjs tests/civic-help.test.mjs tests/civic-projects.test.mjs` on the reconciled release base, then run the added report-link and citation tests, root `npm test`, and web `npm run typecheck` and `npm run build`. Record baseline differences with the preview SHA. Smoke-test English and Kannada navigation, denied location, an approved deep link, a missing link, and both citation cases. Use preview fixtures for moderation. The first two tasks can roll back as UI changes without altering stored reports. Deliver the citation pilot separately so archive availability cannot delay the resident fix.
