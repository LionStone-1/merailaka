# City map rollout

Residents should be able to open a map for every Civic Help city, switch language, and reach the official complaint flow from the city page. The shared header keeps the brand, one Maps disclosure, and the controls needed for the current page.

- Preserve the India constituency map, Bengaluru ward map, and Delhi constituency map at their existing addresses.
- Add `/chennai`, `/mumbai`, `/gwalior`, and `/indore`. Use one city-map component, the existing Leaflet basemap configuration and attribution, and the corresponding Civic Help routes.
- Use Tamil in Chennai, Marathi in Mumbai, Hindi in Gwalior and Indore, and the existing Kannada preference for Bengaluru. City map controls share the Civic Help language preference. Basemap labels come from the tile provider.
- Municipal ward overlays and project layers require city-specific evidence. Verify current geometry, IDs, ownership, and reuse terms before enabling those layers. Never route a complaint by inferring municipal jurisdiction from a basemap or electoral boundary.
- Check every route, map controls, complaint links, language switching, and navigation at phone and desktop widths.

## How another agent can extend this

- City map centers and application translations live in `apps/web/lib/city-map-pages.ts`. Explicit city routes under `apps/web/app/` share rendering under `apps/web/components/city-map/`.
- Civic coverage and complaint source data remain in `apps/web/lib/civic-cities/`. The language storage utility is shared by the new map pages and Civic Help.
- Global map navigation lives in `apps/web/components/shared/SurfaceSwitcher.tsx`. The shared brand mark is in `apps/web/components/shared/BrandMark.tsx`, including the browser and home-screen icons.
- The basemap is OpenStreetMap by default. Chennai and Mumbai coordinates are starting views, informed by the OSM city maps. Gwalior and Indore centers are map camera positions, not boundaries or jurisdiction data.

## Verification and remaining data

- The browser smoke test opened the Maps menu from India at 320 px, verified real basemap tiles in the four new cities, and checked that Tamil and Hindi preferences carry into Civic Help. It also checked both PNG icon routes and the Bengaluru header at desktop width.
- Bengaluru keeps its Kannada ward experience. Delhi supports Hindi for the map controls and complaint entry and uses existing source text for records. Its map still shows Lok Sabha constituencies.
- Chennai and Mumbai link to the official municipal area finders. Gwalior and Indore show the street basemap and link into local Civic Help. Validated reusable ward overlays and the associated civic datasets are the next parity milestone for all four cities.
