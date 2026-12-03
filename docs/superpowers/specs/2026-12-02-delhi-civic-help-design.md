# Delhi (MCD) Civic Help pilot

## Goal

Help a resident in a Municipal Corporation of Delhi (MCD) area find their ward or zone, file or track a municipal complaint with MCD, and privately save its official reference on the same browser. Expand Civic Help without implying that Merailaka has a Delhi ward map or handles official complaints.

## Approaches

1. **Chosen: add Delhi (MCD) alongside Bengaluru on `/civic-help`.** Reuse the complaint-reference workflow and send Delhi residents to official tools. This proves a narrow second-city experience without depending on an unverified boundary dataset.
2. **Separate Delhi landing page with links only.** Even smaller, but no reusable complaint tracker and no discoverable way to switch cities from Civic Help.
3. **Full Delhi ward map and pin lookup.** More capable, but depends on finding, validating, and confirming redistribution terms for a polygon dataset consistent with the final delimitation. Defer.

## Scope and behavior

- `/civic-help` and existing Bengaluru ward deep links keep their current behavior. `/civic-help?city=delhi` opens Delhi (MCD); the city can be changed using ordinary links. GBA ward parameters never affect Delhi. Unrecognized city values fall back to Bengaluru.
- Delhi shows **MCD areas only** before any complaint action. It explicitly excludes NDMC and Delhi Cantonment and tells residents to confirm jurisdiction before filing. This is guidance, not automated jurisdiction verification.
- Point to [MCD's ward and zone finder](https://mcdonline.nic.in/portal/zones) and display the [official MCD contact](https://mcdonline.nic.in/portal/contactUs), **155305**, plus the [MCD portal](https://mcdonline.nic.in/) for filing or tracking through MCD 311. Use conservative issue categories: broken streetlight, damaged road, and missed garbage collection. Present MCD as a suggested first contact, not a guarantee of responsibility for every road or light. Do not route water or sewage complaints in this pilot.
- Delhi references support the existing copy, manual open/resolved, and delete actions. An official tracking link is separate from Merailaka's manual status. City changes reset unsaved form values, including the reference and landmark. Delhi and Bengaluru use different browser storage keys; do not migrate or rewrite Bengaluru's existing records. Neither reference numbers nor landmarks are sent to servers or put in outgoing URLs.
- No new dependencies, backend, database migration, automated status synchronization, official filing on a resident's behalf, geolocation, Delhi pin lookup, or change to Bengaluru's city map or host routing. The [final delimitation order](https://sec.delhi.gov.in/sec/delimitation-order-2022) is a future map reference, not permission to ship a polygon dataset.
