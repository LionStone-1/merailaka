# Delhi Daily Tools Implementation Plan

**Goal:** Add the Bengaluru-style location action and a Delhi equivalent of City Pulse and the Local Guide.

- [x] Test and implement local coordinate-to-constituency lookup against the existing scoped geometry. Do not call a geocoder, move the map to precise coordinates, or imply ward coverage.
- [x] Test and implement a Delhi-only, server-fetched headline feed using the same Google News RSS source as Bengaluru. Show source, publication date, and outbound link only; keep this separate from official notices and handle empty or unavailable feeds.
- [x] Add Delhi Today and a Local Guide alongside existing civic help. Link to official data for AQI, GRAP, Metro, traffic and water; no live badge or real-time claims without a verified feed. Keep MCD, NDMC, and Cantonment separate.
- [x] Verify focused tests, type checking, production build, and the mobile map controls. No push or deployment.

**Verification:** 65 focused tests pass, targeted lint and the production build pass, and the full suite has the same 11 failures as baseline. At 390px in Orca, simulated Delhi coordinates selected New Delhi without changing the URL, simulated Bengaluru coordinates showed the no-match state, and six attributed headlines rendered.

**Still open:** Live alert ingestion, nearest-amenity lookup, and licensed municipal ward boundaries. The Local Guide and official notices currently open verified source pages; they do not claim real-time or ward-level coverage. Agency-aware complaint follow-up was completed separately in [Delhi City Task 2](2026-12-02-delhi-city.md#task-2-delhi-authority-routing-and-complaint-follow-up).
