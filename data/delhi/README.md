# Delhi ward data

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

## What unlocks interactive ward lookup

Ask MCD for permission to reuse the published 250-ward layer or for the latest authoritative export under a clear reuse license. If MCD refers the request elsewhere, follow up with the State Election Commission or Geospatial Delhi Limited. Ask for the boundary version/effective date, stable ward IDs, names and zone identifiers, and a coordinate reference system. Accept a candidate only after verifying 250 distinct IDs and official names, checking geometry and overlaps, and testing known localities and out-of-MCD locations. Keep jurisdiction coverage and source version visible in the UI. No request has been sent.
