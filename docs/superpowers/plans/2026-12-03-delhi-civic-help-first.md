# Delhi Civic Help First Implementation Plan

> **For agentic workers:** After approval, use `subagent-driven-development` or `executing-plans` to implement this plan task by task. This is a proposal; it does not authorize implementation or deployment. Only the first slice is scoped for implementation. Later work needs the pilot evidence and separate approval.

**Goal:** Help someone who arrives on `/delhi` with a civic issue reach the correct official next step without needing to use the electoral map.

**Architecture:** Keep the Delhi map, shared selection and existing feeds. Add one real link in a Delhi-only, in-flow action row above the map and outside the scope-dependent content. Reuse the existing Civic Help route and agency rules; do not build a second complaint flow.

**Tech stack:** Existing Next.js App Router, React, Tailwind, Node test runner, and Orca local browser preview. No new dependencies.

**Inputs:** [Delhi area explorer plan](2026-12-02-delhi-area-explorer.md), [Delhi Civic Help design](../specs/2026-12-02-delhi-civic-help-design.md), and the five hypothetical resident walkthroughs in the product discussion. The walkthroughs are hypotheses, not interviews or evidence of demand.

## Constraints

- Stay on `knowprasad/delhi`; preserve work already in the worktree. No merge, push, deploy, or changes to Bengaluru behavior or the shared India map.
- Keep the existing seven Lok Sabha areas. Constituency selection does not establish municipal or asset ownership. Retain MCD, NDMC, Delhi Cantonment and unknown-authority paths; use DJB and PWD only where supported. Do not import unlicensed ward geometry.
- Never include precise device coordinates, complaint references, or landmarks in URLs, network requests, shared material, or pilot notes. No new analytics or third-party tracking. Filing and official status checks remain external.
- Do not imply live GRAP, water, road or Metro status from a source link or from a directory refresh timestamp. Preserve the current selection across automatic refresh.

## What stays unchanged

The map answers representation and area questions. The primary action answers where to start a complaint. An always-on map overlay was considered and rejected: on a small screen it can cover the map or compete with its existing controls. A larger issue wizard on `/delhi` was also rejected: it would duplicate the existing Civic Help flow before there is evidence that routing itself is the problem.

## Task 1: Make Civic Help visible before the map

**Files:** `apps/web/app/delhi/page.tsx` for the action row; `apps/web/app/civic-help/page.tsx` and `apps/web/app/civic-help/CivicHelp.tsx` for inspection of the return path. Do not change the shared header component.

- [x] In the existing Orca preview, record the baseline at 390px: where Civic Help appears on first load and whether it is visible with an area selected. Verify the resolved destination and exercise the visible back link after arriving at `/civic-help?city=delhi`. The current route wrapper names Bengaluru; confirm what a visitor actually sees before changing it.
- [x] In `DelhiPage`, place an in-flow **Get civic help** link to `/civic-help?city=delhi` before the map and outside `DelhiScope`. Supporting copy: “Find the official channel for a civic issue or follow up on a complaint.” Keep the detailed citywide section and existing map controls. Do not make the new row sticky or pass area or location into the link.
- [x] If the Delhi Civic Help header points to Bengaluru, make the return label and link city-aware using the same city resolution as the complaint flow. A Delhi visit should say **Back to Delhi map** and link to `/delhi`; Bengaluru and default-route behavior must not change.
- [ ] Repeat the baseline browser checks at 390px and desktop. With keyboard only, reach and open the new link before the map; confirm visible focus, no overlap, correct Delhi routing and return path. Select an area, refresh, and then clear it; the action remains available and selection behavior is unchanged. Follow the Bengaluru Civic Help entry and confirm its header, route and complaint choices are unchanged. Check observed URLs for prohibited data.
- [x] Run `node --test --experimental-strip-types tests/delhi-*.test.mjs tests/civic-help.test.mjs tests/host-routing.test.mjs`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web run lint`, `npm --prefix apps/web run build`, and `npm test`. Record actual results and compare full-suite failure names to the 11 known baseline failures. Use the local Orca preview only.

**Implementation checkpoint:** Orca confirmed the 44px action above the map at 390px and 769px, Tab/Enter activation, correct Delhi and default Bengaluru back links, and selection surviving refresh. The browser confirmed keyboard activation but did not expose `:focus-visible` in its background tab, so visual focus still needs a foreground check. Focused tests: 59 passed; full suite: 894 passed, 4 skipped and the same 11 baseline failures. Typecheck and build passed; lint had 20 existing warnings and no errors. The resident pilot has not run.

## Task 2: Test whether action-first helps

- [ ] Recruit 8–12 Delhi residents across at least two channels, such as an RWA and a renter/community group. Include Hindi-preferring participants and people who are less comfortable with maps. Use fictional complaint references and sample locations; do not submit real test complaints.
- [ ] Compare the current and proposed versions on equivalent tasks. Counterbalance version order and use a different but comparable task on each version to reduce memorization. Include missed collection, a water outage without a verified locality notice, and a streetlight whose owner is not known. Before testing, score each task against the documented official routes and identify where “verify the authority first” is the correct outcome.
- [ ] Record unassisted correct next step, time to reach it, where people hesitated, and any confusion between the MP, the municipality and the asset owner. Keep anonymized notes; report raw counts and median times, not conversion or citywide demand estimates.
- [ ] Proposed pilot gate, not a statistical claim: at least three quarters of participants reach the correct next step unassisted on the proposed version; it is faster or improves successful completion versus baseline, with no new wrong-authority paths observed. If the gate is missed, fix the observed blocker and retest before adding features.

## Next work only if the pilot supports it

| If the observed blocker is… | Next slice to propose | Source or privacy gate |
| --- | --- | --- |
| Residents reach Civic Help but cannot distinguish a water notice from reporting a fault | Put **Check official notices** beside **Report a water issue** | No locality outage claim without a verified match |
| Residents cannot use the Local Guide without granting location | Choose an indexed Metro station as a starting point and rank hospital points on-device | No network request; no claims about opening hours or emergency services |
| Station listings are mistaken for Metro operating status | Separate the directory from the official Metro notices link | Inline status only after verifying a reliable official source |
| Community volunteers cannot share the next step without also sharing private details | Copy a public next-step card with the official link and jurisdiction caveat | Exclude references, landmarks, and coordinates; no new storage |

**Not planned now:** new live feeds, ward maps, accounts, public complaint tracking, monetization, rollout to other cities. Test the entry point before widening what Merailaka promises.
