---
title: "Interactive city pages and local services"
type: feature
ticket: ""
created: "2026-12-04"
status: built
baseline_revision: "d771a9254fe3f832421e1d42189becd4c72aa6da"
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: ["docs/superpowers/plans/2026-12-04-city-map-rollout.md"]
---

<frozen-after-approval reason="human-owned intent">

## Intent

Bengaluru and the four newer cities should follow Delhi's resident journey. A resident should be able to start a complaint, interact with the map, and find useful local facilities and daily services. The live Gwalior probe confirmed that a desktop wheel gesture left the map at zoom 12 and a map click selected nothing. A tile-loading check missed these gaps.

Success means a resident can select a map area and reach relevant information with mouse, touch, or a keyboard, and can find healthcare and local services without leaving the city page to search for them.

## Boundaries & Constraints

Preserve Bengaluru ward links, existing map interactions, complaint destinations, and language preferences. Keep Delhi's full complaint routing and area panels working. Use the existing constituency geometry for new selectable areas, explicitly labelled as Lok Sabha constituencies. Service links must come from official sources. Never infer municipal responsibility from constituencies or claim that a reference was filed by Mera Elaka.

## I/O & Edge-Case Matrix

| Scenario | Expected behaviour |
|---|---|
| Visitor drags, zooms, or taps a newer city map | Map moves, zooms, or selects the constituency under the tapped point. A keyboard selector exposes the same areas. |
| Constituency data fails to load | Basemap and complaint route stay available. A status message describes the failure. |
| Visitor opens a Bengaluru ward deep link | Existing ward resolution and ward card continue to work. |
| Visitor opens a translated city page | Main actions and local-service labels follow the city's chosen language. |

</frozen-after-approval>

## Code Map

- `apps/web/components/india/IndiaMapView.tsx` and `apps/web/lib/india/pc-map-scope.ts` supply working map drawing, click selection, zoom controls and the versioned electoral geometry. Extend the regional scope with an allowlist of constituency codes and a city-centred camera option. Preserve national and Delhi defaults.
- `apps/web/lib/city-map-pages.ts` owns four newer cities' centres and labels. `apps/web/public/india-pc.geojson` supplies Chennai 33-2 through 33-4, Mumbai 27-26 through 27-31, Gwalior 23-3 and Indore 23-26. Verify the identifiers against the asset. Prefer canonical labels where asset labels repeat.
- `apps/web/app/delhi/DelhiCivicIntro.tsx` is the complaint-first reference. Extract a shared city intro. Keep the existing Hindi preference.
- `apps/web/components/HomePage.tsx` owns the Bengaluru overlays, selection state and wards. Preserve its existing map root classes and refs inside a viewport-height stage, with a scroll container outside the stage.
- `apps/web/components/city-map/CityMapPage.tsx` uses the street-only component today. Add a city overview with official services and selected constituency details. Reuse existing language storage.

## Tasks & Acceptance

- [x] Add region filtering, click selection, keyboard selection, and wheel zoom to new cities. Keep their city-centred starting camera and add an accessible clear/reset action.
- [x] Build one complaint-first introduction used by Bengaluru, Delhi and the four newer cities. Put sourced healthcare and daily services below the map with an above-map jump link.
- [x] Add a data module for public hospitals and locally useful services. Include Bengaluru's existing local guide and project records, Delhi's verified area tools, and the verified links below. Label every link with its provider or scope. Link the sources rather than making availability or healthcare claims.
- [x] Ship a geometry-filter regression test and verify six routes, browser gestures, keyboard, localization and Bengaluru wards. Run tests, lint and the local production build, with Linux build results checked during deployment.

## Design Notes

The shared order is complaint action, map, local services. Place the choice of city in the existing Maps menu. Keep complaint actions usable before geography loads. Only show the national record for the selected seat and never associate healthcare availability with electoral boundaries.

Keep Bengaluru's map stage full viewport height, its ward sheet a direct child of the map root, and its fixed report and ward overlays. The outer page needs its own vertical scroller because the body is locked. Existing ward/share query URLs should go straight to the map stage once on initial navigation. Provide an above-map local-services jump so users can reach the section without scrolling over the canvas.

Verified local-service sources:

- Chennai: [GCC health centres](https://chennaicorporation.gov.in/gcc/medical-services/uphc-uchc/), [Government General Hospital](https://chennai.nic.in/public-utility/government-general-hospital/), [Government Stanley Hospital](https://chennai.nic.in/public-utility/govt-stanley-hospital/), [CMRL journey planner](https://travelplanner.chennaimetrorail.org/), [GCC Amma Unavagam locations](https://chennaicorporation.gov.in/gcc/citizen-details/location-service/ser_ammaunavagam.jsp).
- Mumbai: [BMC hospitals and clinics](https://bmchealth.in/en/health-facilites), [BMC water billing](https://aquaptax.mcgm.gov.in/aqua/CitizenHome.html), [BEST Prawas Android app](https://play.google.com/store/apps/details?id=com.dimts.best.bestapplication).
- Gwalior: [district hospital directory](https://gwalior.nic.in/en/public-utility-category/hospitals/), [district announcements](https://gwalior.nic.in/en/notice_category/announcements/), [district infrastructure map overview](https://gwalior.nic.in/en/gwalior-gis/).
- Indore: [district government hospitals](https://indore.nic.in/en/public-utility-category/government-hospitals/), [AICTSL route and timings portal](https://aictslportal.infinium.management/BusTiming/ViewBusTiming/1000), [district residence certificate guide](https://indore.nic.in/en/service/residence-certificate/).

## Implementation Notes

- BMAD 7.2.0 installed for Codex. Shared tracked setup is in `_bmad/config.toml` and `skills-lock.json`.
- The complaint band precedes the map and the local services section. The four expanded maps use the shared parliamentary geometry and localized seat labels. Bengaluru keeps its GBA ward routes and Delhi keeps its area and civic data.
- Local services link to official directories and agency tools. Chennai adds Tamil labels and makes the Government General and Government Stanley listings available alongside the health-centre directory.

## Plan Change Log

## Review Triage Log

| Finding | Verdict | Evidence and action |
|---|---|---|
| Bengaluru ward and report sheets could sit below the phone viewport | Medium | The map stage now follows the intro and contains fixed children. Align the stage when opening a sheet if needed. |
| Newly selected constituency details could sit below the viewport | Medium | The details sit at the foot of a viewport-height stage. Reveal the result without moving keyboard focus. |
| Street imagery failure feedback was lost | Medium | Map readiness fires before imagery is available and boundary status is independent. Restore localized tile-failure feedback. |
| New cities inherited Delhi's zoom ceiling | Medium | The original street map used the tile provider's maximum. Preserve that setting for city camera only. |
| Real phone tap hit the SVG group after touching a polygon | Medium | Chrome's emulated touch events hit the polygon, then dispatched click to its parent. Resolve city map clicks against the scoped geometry so touch can select the same seats. |

## Verification

- `npm test` verifies route and dataset invariants.
- From `apps/web`, use `npm run lint` and `npm run build`.
- Chromium desktop and 390×844 phone checks exercised real pointer drag, wheel zoom, taps on constituency geometry, reset, keyboard selection, translated services, and all six local-service directories. The Bengaluru browser check used ordinary ward selection, a corporation-qualified deep link, and the report form to verify that the sheets stay visible.
- An imagery-blocking browser check confirmed localized failure feedback while boundary selection and complaint navigation remain available.
- Full unit suite returned 1,026 passing and 4 skipped. ESLint returned 0 errors and 19 existing warnings, and TypeScript passed.
- The Windows Turbopack build could not start its CSS worker. Local Webpack compiled and typechecked before the existing national share-card prerender timed out. The repository's Linux production workflow builds before promotion.
