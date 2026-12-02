# Delhi ward data

## Source review

The [Delhi State Election Commission’s 2022 final delimitation order](https://sec.delhi.gov.in/sec/delimitation-order-2022) is the reference for the **250 Municipal Corporation of Delhi (MCD) wards**. It links to individual ward maps and [the full map](https://sec.delhi.gov.in/sites/default/files/SEC/circulars-orders/delhi_map.pdf). Use the [official MCD zone finder](https://mcdonline.nic.in/portal/zones) for current resident lookup. Neither source should be presented as a ward directory for NDMC or Delhi Cantonment.

| Candidate | Evidence | Decision |
| --- | --- | --- |
| Election Commission final maps | The full PDF returned HTTP 200, was readable using `pdftotext` and credits Geospatial Delhi Limited, with a written-permission notice. The [Commission website terms](https://sec.delhi.gov.in/sec/terms-use) limit reproduction and exclude third-party material from their reproduction permission. | Link to the official maps. Don't host, trace, or convert those PDFs for redistribution without permission covering that use. |
| [MCD-hosted North DMC map](https://mcdonline.nic.in/map_ndmc/) | The ward layer linked by the page contains **106 MultiPolygon features**. It does not cover the 250-ward MCD baseline. | Reject as a current citywide layer. |
| [DataMeet Delhi ward data](https://github.com/datameet/Municipal_Spatial_Data/issues/57) | DataMeet’s open issue flags the current file as outdated and points to the official 2022 ward maps. | Reject as current. |
| [Esri India Ward Boundaries](https://www.arcgis.com/home/item.html?id=9ebf199936d24f4bb05ed913aa3bd19d) | The item terms explicitly prohibit exporting data for offline use and describe account requirements. The separate public [Delhi Ward Map](https://www.arcgis.com/home/item.html?id=7c4f1b9be6cc4cecbcd28ee5136898f7) was last modified in 2013. | Neither is a redistributable match. |

No candidate geometry was imported or committed. This is a source review, not an assertion that no usable dataset exists.

## What unlocks interactive ward lookup

Request the final, machine-readable 250-ward layer from MCD, the State Election Commission, or Geospatial Delhi Limited, together with written reuse terms if an open dataset license isn't supplied. Ask for the boundary version/effective date, stable ward IDs, names and zone identifiers, and a coordinate reference system. Accept a candidate only after verifying 250 distinct IDs and official names, checking geometry and overlaps, and testing known localities and out-of-MCD locations. Keep jurisdiction coverage and source version visible in the UI. No request has been sent.
