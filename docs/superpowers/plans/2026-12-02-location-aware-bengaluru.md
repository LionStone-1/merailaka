# Location-aware Bengaluru Implementation Plan

> **For agentic workers:** Use the executing-plans workflow. Keep changes local; do not commit, push or deploy as part of this plan.

**Goal:** When a resident explicitly shares their location, take them to relevant Bengaluru services without losing their task.

**Architecture:** Both surfaces request a one-shot browser location and match it against the versioned Bengaluru ward polygons. The map opens Local services only for a GPS selection; Civic Help updates its ward in place and labels supported official helplines as citywide. Exact GPS coordinates are not sent to a lookup service or put in the URL. Map record lookups may use the published ward centre, as on a shared ward link.

**Scope:** No background tracking, city guessing, generic nearby directory, or official complaint filing on the resident’s behalf. Manual search and shared ward links keep their defaults. Missing or denied location does not replace an existing selection. A manual choice wins over an in-flight result.

- [x] Test the shared device-location result and corporation-qualified polygon match, including refusal and outside coverage.
- [x] Implement the map’s GPS-only default tab and leave other selection paths on Representatives.
- [x] Move ward selection into an independent Civic Help group and use the existing issue/contact flow without resetting it.
- [x] Exercise the flows in local Chromium at 390px and 320px: keyboard activation and focus, outside coverage, permission refusal, failed map download and retry, manual override, and fixture tracker search and Back.
- [ ] Before rollout: validate the live MoSPI catalogue with read-only data access, run a full accessibility review (including zoom and assistive technology), and observe first-time residents using the flow.
