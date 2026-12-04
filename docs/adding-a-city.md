# Adding a City to Merailaka

## Civic Help

Add your city's verified municipal coverage, supported issues, official complaint and status links, and local-language copy under `apps/web/lib/civic-cities/`. Register it in `apps/web/lib/civic-cities.ts`. Include an official area lookup or helpline where available. Label app links so residents know where filing or tracking takes place.

Registered cities appear in the Civic Help city directory. The **Check Civic Help sources** workflow fetches official complaint, status, and area links daily. Its report records the last reachable date and, where supported, the last time the published phone appeared in the source. Review unreachable pages and phone exceptions before editing routes or changing their verification dates.

## City map

For a street map and Civic Help entry, follow the [shared city map rollout](superpowers/plans/2026-12-04-city-map-rollout.md). The steps below cover adding a map with municipal ward or zone data.

For a joint change to the city page experience, use the [BMAD city page plan](../_bmad-output/plan-interactive-city-pages.md). The shared [BMAD configuration](../_bmad/config.toml) points at the application's design tokens. Install the project's BMAD Method skills in a fresh checkout with `npx bmad-method@7.2.0 install -m method -t codex -y`, then run `bmad setup` from Codex to initialize the local runtime.

You don't need to write code to add a city. You need:
1. Ward/zone boundary GeoJSON
2. A config file describing the city's agencies and jurisdiction
3. A PR

---

## Step 1: Find Ward Boundaries

Your city needs a GeoJSON file with ward/zone polygons. Places to look:

- **[datameet/Municipal_Spatial_Data](https://github.com/datameet/Municipal_Spatial_Data)** — has boundaries for many Indian cities (Bangalore, Chennai, Hyderabad, Pune, Mumbai wards)
- **[OpenCity](https://opencity.in)** — historical civic data for Indian cities
- **State GIS portals** — search "[state name] GIS ward boundary download"
- **RTI the municipal body** — if no public GeoJSON exists, RTI for ward boundary shapefiles

Save as `cities/<your-city>/wards.geojson`.

---

## Step 2: Create config.json

Copy `cities/bengaluru/config.json` as a template. Fill in:

```json
{
  "id": "your-city-slug",
  "name": "Your City",
  "country": "IN",
  "state": "Your State",
  "ward_count": 100,
  "ward_boundary_source": "URL or 'manual'",

  "agencies": {
    "roads_local": {
      "name": "Your Municipal Corporation",
      "short": "XMC",
      "helpline": "1234",
      "rti_address": "Public Information Officer, XMC, City - PINCODE"
    }
  },

  "jurisdiction_resolver": {
    "pothole": "roads_local",
    "water_supply": "water"
  },

  "tender_sources": [],

  "rti": {
    "fee_inr": 10,
    "response_days": 30
  }
}
```

You don't need to fill everything. Partial configs are fine — they show as "limited data" in the UI rather than breaking.

---

## Step 3: Open a PR

```
cities/
  your-city/
    config.json
    wards.geojson    (if you have it)
    README.md        (optional: notes about data sources, known gaps)
```

PR title: `feat: add [City Name]`

We'll review, ask questions if needed, and merge. The city will appear on merailaka.vercel.app once live data is confirmed.

---

## What If I Don't Have All the Data?

Ship what you have. A config with just agency names and helplines is still useful — it answers "who do I call?" even without officer names or tender data.

Mark gaps honestly in `data_notes`. The community will fill them over time.

---

## Cities We'd Love Next

- Mumbai (BMC)
- Delhi (MCD)
- Chennai (GCC)
- Hyderabad (GHMC)
- Pune (PMC)
- Ahmedabad (AMC)
- Kolkata (KMC)
