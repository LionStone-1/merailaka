# Delhi data sources

## Source review

The [Delhi State Election Commission’s 2022 final delimitation order](https://sec.delhi.gov.in/sec/delimitation-order-2022) is the reference for the **250 Municipal Corporation of Delhi (MCD) wards**. It links to individual ward maps and [the full map](https://sec.delhi.gov.in/sites/default/files/SEC/circulars-orders/delhi_map.pdf). Use the [official MCD zone finder](https://mcdonline.nic.in/portal/zones) for current resident lookup. Neither source should be presented as a ward directory for NDMC or Delhi Cantonment.

| Candidate | Evidence | Decision |
| --- | --- | --- |
| Election Commission final maps | The full PDF returned HTTP 200, was readable using `pdftotext` and credits Geospatial Delhi Limited, with a written-permission notice. The [Commission website terms](https://sec.delhi.gov.in/sec/terms-use) limit reproduction and exclude third-party material from their reproduction permission. | Link to the official maps. Don't host, trace, or convert those PDFs for redistribution without permission covering that use. |
| [MCD interactive GIS map](https://webmap.mcd.gov.in/), linked from [MCD’s colony finder](https://info.mcd.gov.in/) | The public ward layer has 250 MultiPolygons, exactly one of each ward number 1–250 and 250 distinct names; the zone layer has 12 features. The ward file was served with a May 2023 last-modified date; this is server metadata, not a verified boundary effective date. The viewer sends frame restrictions. | Link out now. Strong candidate for a native municipal layer, but no reuse grant was found. Check full names, boundary version, geography, and current zone labels against authoritative records before import. Do not embed the viewer. |
| [MCD-hosted North DMC map](https://mcdonline.nic.in/map_ndmc/) | The ward layer linked by the page contains **106 MultiPolygon features**. It does not cover the 250-ward MCD baseline. | Reject as a current citywide layer. |
| [DataMeet Delhi ward data](https://github.com/datameet/Municipal_Spatial_Data/issues/57) | DataMeet’s open issue flags the current file as outdated and points to the official 2022 ward maps. | Reject as current. |
| [Esri India Ward Boundaries](https://www.arcgis.com/home/item.html?id=9ebf199936d24f4bb05ed913aa3bd19d) | The item terms explicitly prohibit exporting data for offline use and describe account requirements. The separate public [Delhi Ward Map](https://www.arcgis.com/home/item.html?id=7c4f1b9be6cc4cecbcd28ee5136898f7) was last modified in 2013. | Neither is a redistributable match. |

## Which divisions matter

- Municipal service routing starts with the responsible body: MCD, NDMC, or Delhi Cantonment. Within MCD, wards and zones serve different purposes; a road or utility can still have a separate owner.
- For land and revenue matters, Delhi’s [25 December 2025 notification](https://revenue.delhi.gov.in/revenue/notification-no-f223sdm-iihqland2025285-dated-25122025-creation-39-sub-divisions-13-areas) defines 13 revenue districts and 39 subdivisions. Do not assume old zone labels or reuse a district as a ward.
- For elected representatives, the [Election Commission describes 70 Assembly and seven Lok Sabha constituencies](https://sec.delhi.gov.in/sec/delimitation-wards-municipal-corporation-delhi). The repo contains all seven Delhi Lok Sabha features in `apps/web/public/india-pc.geojson`. The native `/delhi` map draws just those features, with the same attribution as the India map. The selected-seat card uses the [checked-in constituency records](../../wiki/docs/india/constituencies/index.md) to link to official 18th Lok Sabha biographies, not a live roster. The shapes are not municipal wards.

No candidate geometry was imported or committed. This is a source review, not an assertion that no usable dataset exists.

## Official complaint channels

Reviewed public pages on **2 December 2026**. No complaints were filed and no logged-in tracking was tested. These are handoffs to the original authority, not a shared Delhi tracker.

| Authority | Use only for | Verified public handoff |
| --- | --- | --- |
| MCD | Municipal garbage collection in a confirmed MCD area; roads or lights only if MCD maintains them. | [MCD contact page](https://mcdonline.nic.in/portal/contactUs) lists **155305**; the [MCD portal](https://mcdonline.nic.in/portal) exposes MCD 311 lodge and track options. Use the [MCD zone finder](https://mcdonline.nic.in/portal/zones) for area checks, not asset ownership. |
| NDMC | Municipal garbage collection in a confirmed NDMC area; roads or lights only if NDMC maintains them. | [NDMC complaints](https://www.ndmc.gov.in/complaints.aspx) lists **1533**, the NDMC 311 app and a complaint dashboard. The dashboard is not presented as a verified individual status lookup. |
| Delhi Cantonment Board | Municipal garbage collection in a confirmed Cantonment area; roads or lights only if the board maintains them. | The [board site](https://delhi.cantt.gov.in/) links sanitation, roads, streetlights and the [eChhawani citizen portal](https://echhawani.gov.in/citizen/). [DGDE](https://dgde.gov.in/en/service/echhawani/) describes public grievances and tracking via eChhawani. The older board grievance URL now redirects to the home page. No phone is shown for this route. |
| Delhi PWD | Damaged roads and streetlights that PWD maintains. | [Grievance redress](https://www.pwddelhi.gov.in/grievance-redress) lists **1908** and links to [PWD SEWA](https://www.pwddelhi.gov.in/sewa). The [road inventory](https://www.pwddelhi.gov.in/maintenance-inventory/roads-with-pwd) helps residents check a road; absence from the list does not identify another owner. |
| Delhi Jal Board | Water leaks and sewer issues on DJB-managed systems. | [Grievance mechanism](https://delhijalboard.delhi.gov.in/jalboard/grievance-redressal-mechanism) covers water leaks and sewer blockages; [DJB contact](https://delhijalboard.delhi.gov.in/jalboard/contact-us) lists **1916** and official complaint options. |

“Not sure” does not default to a municipal body. A confirmed PWD or DJB asset can route even if its municipal area is unknown. Delhi and Bengaluru retain separate browser storage keys. Older MCD entries keep their MCD actions; all new follow-up links depend only on the agency stored with the reference. The draft, landmark and reference are not added to outgoing links or submitted by Merailaka.

## Alerts and nearby places

- **Disaster alerts:** [NDMA SACHET](https://sachet.ndma.gov.in/CapFeed) provides a public-domain [Delhi RSS feed](https://sachet.ndma.gov.in/cap_public_website/rss/rss_delhi.xml). Its RSS dates are publication dates, not expiry dates; the linked CAP records provide effective, onset and expiry times. On 2 December 2026 the sampled feed and CAP record returned HTTP 200, but the latest sampled items were old. Merailaka reads recent items server-side, shows only public, actual alerts with valid times, and does not resolve cancellation or replacement chains. No displayed notices is not an all-clear. [CAQM GRAP orders](https://caqm.nic.in/landingpage/pages/grap/grap-orders), AQI, Metro, traffic and DJB remain official links, not inferred status feeds.
- **Nearby places:** [Wikidata structured data (CC0)](https://www.wikidata.org/wiki/Wikidata:Licensing). The 2 December 2026 snapshot contains 260 metro-station entries and 60 hospital entries, restricted to the fixed Delhi-area box in the [shared query](../../apps/web/lib/delhi-amenities-source.ts). The box includes some neighboring NCR areas and is not a jurisdiction boundary. English labels, source item IDs and coordinates only; records may be missing, stale, planned or misclassified. Spot checks found Rajiv Chowk and AIIMS New Delhi in the expected areas. Distances are straight-line estimates to indexed locations, not entrances or routing. Merailaka rechecks the fixed Wikidata query weekly and uses the dated snapshot when it cannot. The client ranks data locally; it does not send the device location or save it to persistent storage.

Refresh the amenity snapshot from the repository root with Node 24:

```sh
node scripts/build-delhi-amenities.mjs --query > delhi-amenities.rq
curl --fail --silent --show-error --get \
  -H 'Accept: application/sparql-results+json' \
  -A 'Merailaka/1.0 (Delhi Local Guide; https://github.com/lionstone-1/merailaka)' \
  --data-urlencode 'query@delhi-amenities.rq' \
  'https://query.wikidata.org/sparql' -o delhi-amenity-results.json
node scripts/build-delhi-amenities.mjs delhi-amenity-results.json YYYY-MM-DD > delhi-amenities-next.json
```

Review counts, spot-check changed records, then replace `apps/web/lib/delhi-amenities-snapshot.json` with the reviewed output. Use the date the source was retrieved. Do not commit the raw response.

## Constituency details and update cadence

The seven Delhi Lok Sabha areas use the [ECI seat-to-Assembly crosswalk](../pc-crosswalk/METHODOLOGY.md). The app renders each area’s Merailaka India profile in place: roster, matched election affidavit, parliamentary activity and official eSAKSHI MPLADS aggregates. MoSPI projects stay under All Delhi because the source reports them by state. Metro and hospital records are linked to an area only where their public point matches exactly one of the checked-in Lok Sabha polygons; the area is not a municipal jurisdiction.

`node scripts/build-delhi-area-snapshot.mjs > apps/web/lib/delhi-area-snapshot.json` derives the displayed fallback from the checked-in India wiki and Assembly crosswalk. It preserves publication/report dates and leaves out unofficial MPLADS rows. Regenerate after a verified wiki/crosswalk update; the fallback is not a live roster.

The visible, online Delhi tab re-requests data every five minutes without adding the selected area to the request. Independent server caches are eligible for refresh after five minutes (SACHET), 15 minutes (headlines), one hour (reading the India tables), and seven days (the fixed Wikidata query). This is request-driven checking, not a guarantee that the upstream publisher or India ingestion job has produced new data. Successful cached results keep their original check time on upstream failure; the UI flags old data and never displays a cached alert past its expiry.

## What unlocks interactive ward lookup

Ask MCD for permission to reuse the published 250-ward layer or for the latest authoritative export under a clear reuse license. If MCD refers the request elsewhere, follow up with the State Election Commission or Geospatial Delhi Limited. Ask for the boundary version/effective date, stable ward IDs, names and zone identifiers, and a coordinate reference system. Accept a candidate only after verifying 250 distinct IDs and official names, checking geometry and overlaps, and testing known localities and out-of-MCD locations. Keep jurisdiction coverage and source version visible in the UI. No request has been sent.
