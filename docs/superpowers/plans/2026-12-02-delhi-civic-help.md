# Delhi (MCD) Civic Help Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Delhi (MCD) option to Civic Help for official ward lookup and complaint filing/tracking, with private browser-only reference saving.

**Architecture:** Extend the existing Civic Help route, not the ward-map city registry. The existing client flow uses a city-specific issue list and storage key and mounts a fresh form when the selected city changes. Delhi ward lookup and complaint filing/tracking stay on official external sites.

**Tech Stack:** Node.js 24, TypeScript, Next.js, React, browser local storage, Node test runner.

**Spec:** [Delhi Civic Help design](../specs/2026-12-02-delhi-civic-help-design.md)

## Global Constraints

- Existing Bengaluru links, issue routing, and stored references keep working. No new dependencies, backend, database migration, automated status synchronization, official filing on a resident's behalf, geolocation, Delhi pin lookup, or change to Bengaluru's city map or host routing.
- Keep the selected-city label **Delhi (MCD)** and coverage warning **MCD areas only**. Only source-backed official links; no water or sewage routing in Delhi.
- Never send complaint references or landmarks to a server or append them to external links. Do not migrate or overwrite the Bengaluru storage format.
- The existing Civic Help implementation is untracked in a dirty worktree. Before execution, coordinate with its owner and integrate the baseline without losing existing changes. A fresh worktree from `HEAD` alone does not contain those files. Do not stage or commit another writer's changes without agreement.

## Review Focus

- Missing or unsupported `city` → Bengaluru; a Delhi link with GBA params must not display a Bengaluru ward (Tasks 1–2).
- Browser switches city with an unsaved reference or landmark → input clears; another city's records never appear (Task 2).
- Existing Bengaluru record without a city field → still reads unchanged; a mismatched issue/agency pair cannot enter a Delhi list (Task 1).
- Corrupt or blocked Delhi storage → official links still work and no corrupted data gets overwritten (Task 2).
- A resident outside MCD coverage or viewing manual status → explicit jurisdiction warning and no claim that local status is official (Task 2).

---

### Task 1: City routing data and complaint validation

**Files:** Modify `apps/web/lib/civic-help.ts`; test in `tests/civic-help.test.mjs`.

**Interfaces:** Add `type CivicCity = "bengaluru" | "delhi"`, `resolveCivicCity(value: string | null): CivicCity`, `civicCityOptions(city: CivicCity)` (returns `label`, `issues`, `storageKey`, and optional `wardLookupUrl` and `complaintPortalUrl`; both URLs are defined only for Delhi), and an optional `city: CivicCity = "bengaluru"` parameter to `readComplaints`. Extend the contact registry with `mcd` and widen `SavedComplaint.agency` accordingly. Keep existing Bengaluru exports used by `WardCard` and `ReportSheet`.

- [ ] Add tests that `resolveCivicCity("delhi")` returns `"delhi"`, while `null` and `"unknown"` return `"bengaluru"`. Assert Delhi has only `streetlight`, `pothole`, and `garbage`, each pointing to `mcd`, whose phone is `155305`; verify the official ward, service, and contact URLs in the model.
- [ ] Add tests that Delhi storage is `merailaka.civic-complaints.delhi.v1` and Bengaluru retains `merailaka.civic-complaints.v1`. With a reference containing punctuation, assert legacy Bengaluru round-trips unchanged; valid Delhi round-trips through `readComplaints(raw, "delhi")`; Delhi rejects Bengaluru agencies, mismatched issue/agency pairs, and corrupt JSON.
- [ ] Run `node --test --experimental-strip-types tests/civic-help.test.mjs`; confirm new assertions fail for the missing city support.
- [ ] Implement the model with the spec's sources. Store Delhi's official lookup and file/track links with its city data and validate Delhi records against that city's issue and agency pairs; preserve Bengaluru parsing compatibility.
- [ ] Rerun the focused command; expect all Civic Help tests to pass.

### Task 2: Add Delhi to the existing page and verify both flows

**Files:** Modify `apps/web/app/civic-help/CivicHelp.tsx`, `apps/web/app/civic-help/page.tsx`; update the Civic Help coverage note in `README.md`. No city registry or route middleware edits.

**Interfaces:** Use Task 1's helpers. `CivicHelp` resolves query city and renders ordinary city links and a form component keyed by `CivicCity`. The form takes the city and the resolved Bengaluru ward if applicable; Delhi ignores both GBA query parameters. Keep the back link labeled **Bengaluru map** so it isn't mistaken for a Delhi map.

- [ ] Start the web app locally with `npm run dev` from `apps/web`. In a disposable browser profile, confirm the present page lacks a Delhi option and record the Bengaluru baseline using `/civic-help?gba_corporation=4&gba_ward=11` and issue selection. Use dummy references only; don't submit any official complaints.
- [ ] Implement city navigation, the standalone Delhi coverage warning with NDMC/Cantonment exclusions, and the official ward link before issue selection. Show the MCD phone and official file/track link for supported issues; on saved Delhi references show the same official tracking link without passing any private values. Label manual status as updated by the user. Preserve the Bengaluru ward search and the storage error behavior. Update page metadata and README to reflect the pilot and its map limitation.
- [ ] In a local browser, verify direct and in-page navigation, keyboard access, narrow viewport, Delhi links and scope, and that `?city=delhi&gba_corporation=4&gba_ward=11` does not show Bengaluru ward controls or data. Verify the existing Bengaluru deep link still selects Jayanagar East after choosing an issue.
- [ ] Using dummy data, save one reference per city, reload, switch cities after typing unsaved data, then copy, mark resolved, reopen, and delete a Delhi record. Confirm city separation, reset of unsaved values, manual status wording, and unchanged Bengaluru storage. Seed invalid Delhi storage and simulate blocked storage separately: official links remain available, saves are disabled, and invalid data is preserved. Confirm no dummy reference or landmark reaches an outgoing URL or network request.
- [ ] Run root `npm test` and, from `apps/web`, `npm run lint`, `npm run typecheck`, and `npm run build`. Expect zero exit codes and report any pre-existing failures separately. Run `git diff --check`; check new files separately if still untracked.
- [ ] Review the scoped diff and save only agreed feature files in a checkpoint commit if authorized. No deployment in this plan.
