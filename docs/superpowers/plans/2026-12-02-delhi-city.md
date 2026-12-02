# Delhi City First Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give Delhi a visible city home, useful civic-help handoffs in all three municipal areas, and verified MCD ward and representative records.

**Architecture:** Use the existing Next.js app and shared header. `/delhi` is a stable city entry; it does not replace either India or Bengaluru routing. Store Delhi-specific civic routes and reviewed ward data separately from shared complaint logic. Do not reuse Bengaluru-specific ward identifiers for Delhi.

**Tech Stack:** Node.js 24, Next.js, React, TypeScript, browser storage, Node test runner.

**Spec:** [Delhi city experience — first release](../specs/2026-12-02-delhi-city-design.md)

## Global Constraints

- Keep all Delhi code, documentation, and data work on `knowprasad/delhi`, based on pilot checkpoint `2800f89`. Keep unrelated changes in their own branches. No push or deploy.
- Preserve existing Bengaluru deep links and stored references as well as `/civic-help?city=delhi` and existing MCD browser records.
- Do not assert a responsible agency for an unknown location or unknown asset owner. Do not ship unverified boundary geometry, officer links, or data with unclear reuse rights.
- Do not send complaint references, landmarks, or exact coordinates to outside links, a backend, or analytics.

## Review Focus

- Host/flag combinations must not rewrite or redirect `/delhi` incorrectly (Task 1).
- Unknown jurisdiction or road ownership must not silently route to MCD or PWD (Task 2).
- Old records must stay readable without appearing under the wrong authority, and links must not include private data (Task 2).
- An alias that matches several wards must show choices; a missing or out-of-date representative must not be reported as current (Task 3).
- Delhi must be reachable at phone width without going through Bengaluru, and Delhi controls must not appear in its ward flow (Tasks 1 and 4).

### Task 1: Give Delhi a first-class entry

**Files:** `apps/web/app/delhi/page.tsx`, `apps/web/lib/host-routing.ts`, `apps/web/components/shared/PageHeader.tsx`, `apps/web/components/shared/SurfaceSwitcher.tsx`, `tests/host-routing.test.mjs`.

- [x] Add failing routing cases for `/delhi` pass-through on the root and Bengaluru hosts before and after the India-root cutover, and an expected **Delhi** entry in the shared switcher.
- [x] Implement the Delhi city landing and shared navigation using `/delhi` as the destination. Mark Delhi active only on its own city surface and link to the existing Civic Help entry. Keep the existing switcher links working.
- [x] Run the routing tests. At 390px, verify keyboard navigation to Delhi from the Bengaluru and India surfaces, check active labeling, and confirm the links do not overflow or loop.

**Task 1 checkpoint:** The first routing run failed in three places for the missing Delhi option; all 41 routing and Civic Help checks passed afterwards. Web lint completed with 20 existing warnings and no errors, and typecheck and production build passed. Browser checks at 390px found no horizontal overflow on the two map surfaces and confirmed that Civic Help keeps its own city selector without highlighting Bengaluru in the global nav. The full suite had 857 passes, 4 skips, and the same 11 baseline failures. NDMC and Cantonment are official links only until Task 2.

### Task 2: Delhi authority routing and complaint follow-up

**Files:** create `apps/web/lib/delhi-civic.ts`; update `apps/web/lib/civic-help.ts`, `apps/web/app/civic-help/CivicHelp.tsx`, and `tests/civic-help.test.mjs`.

- [x] Record reviewed official sources and their applicable areas. Model `DelhiJurisdiction` as `"mcd" | "ndmc" | "cantonment" | "unknown"` and use explicit confirmed asset ownership for PWD/DJB. Test that unknown cases return no agency; test that a municipal issue in each confirmed area returns only that area's approved contact.
- [x] Add red tests for preserving existing Bengaluru and MCD records, validating new city/authority combinations, and keeping references out of official follow-up URLs.
- [x] Implement supported issue-to-agency mappings, an explicit **Not sure** path, and agency-aware saved record actions. Keep old files readable without rewriting on load. Label save status as local.
- [x] Run Civic Help tests and browser checks for the three jurisdictions, uncertain cases, old records, and city switching. File no real complaints.

**Task 2 checkpoint:** [Official handoffs and limits](../../../data/delhi/README.md#official-complaint-channels) were verified from public pages. At 390px in Orca, all three municipal routes, PWD/DJB ownership, unknown ownership, legacy MCD storage, new NDMC follow-up, manual status and switching to Bengaluru and back were exercised with dummy data. The dummy reference and landmark stayed out of links, the page URL and observed requests. No complaint was filed and no authenticated portal status was checked. Focused tests: 49 passed. Full suite: 871 passed, 4 skipped, the same 11 failures as the untouched `7ce8911` baseline.

### Task 3: Verified MCD ward directory and representative links

**Files:** new `data/delhi/README.md`, MCD ward dataset and `apps/web/lib/delhi-wards.ts` after the source gate, `apps/web/app/delhi/page.tsx`, and `tests/delhi-wards.test.mjs`.

- [ ] Verify source version and redistribution terms; reconcile 250 unique MCD ward IDs against the final delimitation. Record source, dates, review method, and known gaps. Link out instead of redistributing if terms are unclear. Do not ship unresolved datasets as ready.
- [ ] Add failing fixtures for duplicate IDs, ambiguous Hindi/English aliases, stale or missing officeholders, and records outside MCD. Verified constituency IDs may link to existing India records; do not match people or seats by name alone.
- [ ] Add source-backed search and ward cards. Keep MCD ward, assembly constituency, and Lok Sabha constituency identities distinct. Render unsupported fields as unavailable with a source or explanation where possible.
- [ ] Run the focused directory tests and sample official ward IDs and by-election records against the rendered result. If the data gate is not met, ship the official lookup rather than inferred matches and record the remaining gap.

### Task 4: Verify the combined first release locally

- [ ] Smoke-test both city surfaces, bookmarked URLs, keyboard navigation, narrow layouts, city storage isolation, and fallback routes. Check that no test reference or landmark appears in outgoing links or requests. Use only dummy complaint data.
- [ ] Run `npm test`, `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web run build`, and `git diff --check`. Compare any suite failures with the untouched baseline and report new failures separately.
- [ ] Commit scoped checkpoints locally. Record data coverage and what still blocks a Delhi map or spending feature. Do not merge, push, or deploy as part of this plan.
