---
title: "Find local civic help by location"
type: feature
ticket: ""
created: "2026-12-05"
status: built
baseline_revision: "31eeed616b2604384dfd00e0409be847c3fb21a0"
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: ["_bmad-output/plan-interactive-city-pages.md"]
---

<frozen-after-approval reason="human-owned intent">

## Intent

A resident should be able to get to a complaint, find their mapped area, and call the responsible public service from the city page on a phone. Bengaluru should follow Delhi’s structure and retain its full ward experience.

## Boundaries & Constraints

Keep all existing Bengaluru controls, layers, reports, civic datasets, ward sheets, deep links, Kannada, and links. Ask for device location only on an explicit resident action. Resolve against existing map boundaries in the browser and keep manual choice. Label federal seats, municipal contacts and officer directories by their actual jurisdiction. Record only verified public role or agency contacts.

## I/O & Edge-Case Matrix

| Scenario | Expected |
|---|---|
| User taps location and grants a covered fix | Select and focus the constituency on the newer four maps or Delhi. Bengaluru resolves the current GBA ward and opens its existing record. |
| Denied, unavailable, timed out, or outside the map | Show a localized message and allow manual selection. Do not infer agency ownership or choose a city from electoral boundaries. |
| User chooses manually, resets or navigates during a request | A stale fix cannot overwrite the choice. |
| Visitor needs a number without map or location access | Emergency and essential contacts remain reachable from the intro and use real tap-to-call links. Hospitals and official homepages remain available. |

</frozen-after-approval>

## Code Map

- `apps/web/components/city-map/CityMapPage.tsx` already owns the newer cities’ selections and the `constituencyAt` and `focus` map actions. Reuse `requestDeviceLocation` from `apps/web/lib/ward-location.ts` and add localized controls via `apps/web/lib/city-map-pages.ts`. Match only loaded geometries.
- `apps/web/app/delhi/DelhiMap.tsx` already resolves location. Put its existing action beside the upper selector so it can be seen before scrolling into the full map.
- `apps/web/components/HomePage.tsx` already resolves device location into GBA wards. Use one main landmark for the shared intro, existing full-height map stage, and services at Delhi’s content width. Keep `#city-map`, stage classes and paint containment, ward sheet as direct child, map ref, and overlay controls. Add visible ways into existing map and location interactions. Preserve query and fragment handling when updating layers.
- `apps/web/components/city-map/CityCivicIntro.tsx` and `CityLocalServices.tsx` are shared. Put the contacts jump and 112 in the intro, and sourced municipal, utility, health, support and public-office contacts in the services area. Retain existing entries and translations.

## Tasks & Acceptance

- [x] Implement explicit, localized device location on newer city maps and make Delhi and Bengaluru location controls visible at initial mobile widths.
- [x] Align Bengaluru’s page landmark, width, and feature entry points with Delhi while retaining the existing map and ward tools.
- [x] Add city-specific public-service and official-office contacts alongside national emergency and support. Verify jurisdiction and use stable source links. Include water, electricity, municipal complaints, hospitals, transport where verified, and official directories.
- [x] Verify at 320 and 390 CSS px and on desktop, including granted, denied, outside, and manual selection after a pending fix. Test Bengaluru’s ward capture, report interface and deep links.

## Design Notes

BMAD UX audit of the live baseline on 2026-12-05, Chromium at 320, 390 and 1440 CSS px:

| Dimension | Rating | Evidence and fix |
|---|---|---|
| Usability | Friction | The complaint link appears on the first screen. Contacts are link-only and four city maps have no location action. Put urgent help and location within the first screen. |
| Visual hierarchy | Adequate | Complaint is the dominant action. Keep it first and put contact details in the directory beyond the short entry links. |
| Edge states | Friction | Existing Delhi and Bengaluru permission flows are available. The newer maps need localized permission and no-match states. |
| Accessibility | Adequate | The newer and Delhi maps expose a native selector and readable map labels. Preserve these and announce async location status. Bengaluru’s main landmark currently omits its introduction and services. |
| Responsive fit | Adequate | No horizontal overflow across all six routes at tested widths. On a 390×740 phone, Bengaluru’s location control started at y=792 and Delhi’s at y=877. Move an entry point into the initial screen for both. |
| City consistency | Friction | Bengaluru’s intro and services sit outside its map-only main landmark and use a wider shell than Delhi. Match Delhi’s page frame while keeping ward-specific tools. |

## Implementation Notes

- City maps use the existing browser permission flow and local map geometry. Bengaluru's outer landmark now includes its intro, map, and directory. The existing ward-sheet container, data sources, tools, and deep links are preserved.
- Contact entries identify the public agency or office, show localized labels, and link to official sources. Published phone numbers use tap-to-call links.

## Plan Change Log

## Review Triage Log

| Finding | Verdict | Outcome |
|---|---|---|
| Reopening the same contacts fragment could allow a pending location fix to scroll away | Medium | Added explicit cancellation before contact and other in-page navigation. |
| Delhi's bottom area-details action disappeared | Medium | Restored the action on the result card and kept the new upper action within reach. |
| Delhi camera padding did not reserve space for updated controls | Medium | Increased regional padding and updated its regression assertion. National and newer-city cameras use their existing paths. |
| Implementation verification was missing from the plan at review time | Documentation | Recorded the completed independent Chromium checks and test totals below. |

## Verification

- Run focused map, complaint, ward and contact tests, followed by `npm test`, web lint, and TypeScript.
- Use Chromium at 320/390 px and desktop with real map interaction and controlled geolocation permissions. Do not place calls when testing `tel:` links.
- Chromium verified initial complaint, location, and emergency actions at 320 and 390 CSS px. It exercised all six city lookups, all local-language layouts at 320 px, denied and outside locations, delayed fixes after manual selection, and Bengaluru's ward link, report form, layer fragment, guide, and project records.
- The full unit suite passed with 1,030 passing and 4 skipped. Web lint returned 0 errors and 19 existing warnings. TypeScript passed.
- Final 320 px Chromium checks verified all six locations, visible localized contact controls, Delhi's two details links and clear selected geometry, and Bengaluru's same-fragment cancellation.

## Contact sources

Checked on 2026-12-05. Give every entry a visible English and city-language label. Phone entries need a dial link and a separate official source link. Render the essential groups compactly with accessible headings and the above-map shortcut. Add an independently visible 112 quick dial alongside the contacts shortcut. City contact groups should prioritize municipal, water and power, followed by health and official offices. Existing daily-service links remain.

- National: [Emergency police, fire and ambulance 112](https://www.mha.gov.in/emergency-response-support-system-erss), [child support 1098](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2296048&lang=1&reg=48), [senior support 14567](https://nisd.gov.in/elderline.html), [financial cyber fraud 1930](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2290377&lang=1&reg=3).
- Bengaluru: reuse `civicContacts` for GBA municipal 1533, BWSSB 1916, BESCOM 1912; [Urban district offices including Deputy Commissioner 080-22211292](https://bengaluruurban.nic.in/en/district-administration-contact-numbers/); [Namma Metro 1800-425-12345](https://english.bmrc.co.in/contact/). Include existing Jayadeva directory with general contact only if the source lists it.
- Delhi: [MCD 155305](https://mcdonline.nic.in/portal/contactUs), [MCD zone offices](https://mcdonline.nic.in/portal/zones), [NDMC 1533](https://www.ndmc.gov.in/complaints.aspx), [DJB 1916](https://delhijalboard.delhi.gov.in/jalboard/contact-us), [BSES Rajdhani 19123](https://www.bsesdelhi.com/web/brpl/contact-customer-care), [BSES Yamuna 19122](https://www.bsesdelhi.com/web/bypl/contact-customer-care), [Tata Power-DDL 19124](https://www.tatapower-ddl.com/Editor_UploadedDocuments/Content/Customer_Charter_2025.pdf#page=2), [Delhi Metro 155370](https://delhimetrorail.com/contact-us). Electricity labels should identify the provider to match on the bill.
- Chennai: [GCC civic 1913 and zone and ward offices](https://chennaicorporation.gov.in/gcc/who-is-who), [Metrowater water and sewer 044-45674567](https://www.tnurbantree.tn.gov.in/wp-content/uploads/2022/04/DIPR-TNLA-PN-MAWS-English-Date-07.04.2022.pdf#page=140), [TNPDCL power 9498794987](https://www.tnpdcl.org/en/tnpdcl/reach-us/contact-information/), [General Hospital 044-25305000](https://chennai.nic.in/public-utility/government-general-hospital/), [Stanley Hospital 044-25281347](https://chennai.nic.in/public-utility/govt-stanley-hospital/).
- Mumbai: [BMC civic and water 1916](https://portal.mcgm.gov.in/irj/portal/anonymous?NavigationTarget=navurl%3A%2F%2F292767acb759a47eeb3b07911ad27c98&guest_user=english), [administrative ward offices](https://portal.mcgm.gov.in/irj/portal/anonymous/BMC-on-Map-Wards-Offices?guest_user=english), [Tata Power Mumbai 19123](https://www.tatapower.com/energy-solutions/distribution/mumbai), [Adani Electricity 19122](https://connect.adani.com/annual_report/2025/aesl/social-customers.html), [MSEDCL 1912](https://www.mahadiscom.in/centralized-customer-care/), [BEST island-city electricity area contacts](https://portal.mcgm.gov.in/irj/go/km/docs/documents/HomePage%20Data/BMC_English%20Civic%20Diary_2026.pdf#page=84), [KEM general hospital contact 022-24107000](https://dm.mcgm.gov.in/assets/pdf/Final%20updated%20Final%20Connect%20Diary%202021.07.07.2021.pdf#page=32), [BEST bus 1800-227-550](https://portal.mcgm.gov.in/irj/go/km/docs/documents/HomePage%20Data/FAQ/SANKALAN%20FAQ%20-ENGLISH%20COPY-%20MCGM%20MUMBAI.pdf#page=119).
- Gwalior: [GMC municipal and water complaint portal](https://complaints.gwaliormunicipalcorporation.org/Home/Register_Complaint), [state grievance line 181](https://cmhelpline.mp.gov.in/ContactUs.aspx), [MPCZ electricity 1912](https://portal.mpcz.in/web/contact-us/), [Jaya Arogya Hospital 0751-2321441](https://gwalior.nic.in/en/public-utility/jaya-arogya-hospital/), [municipal commissioner’s office 0751-2438300](https://gwalior.nic.in/en/directory/gwalior-municipal-corporation/), [collector’s office 0751-2446200](https://gwalior.nic.in/en/about-district/whos-who/). Official GMC pages disagree on a separate civic helpline. Use the portal and explicitly label office numbers.
- Indore: [Indore 311 municipal complaint app](https://www.smartcityindore.org/311-app/), [IMC general enquiries including routing for municipal water 0731-4071717](https://www.imcindore.mp.gov.in/?page_id=1671), [MP West electricity 1912](https://www.mpwz.co.in/assets/img/pdf/CCC_IR.pdf#page=1), [M.Y. Hospital 0731-2438100](https://indore.nic.in/en/helpline/), [collector’s office 0731-2449111](https://indore.nic.in/en/divisions/district-head/), [municipal headquarters](https://indore.nic.in/en/public-utility/indore-municipal-corporation-indore/).
- Hospital general enquiries: [Bengaluru Jayadeva 080-26534600](https://bengaluruurban.nic.in/en/public-utility/jayadeva-institute-of-cardiology/) and [Delhi Lok Nayak 011-23236000](https://lnjp.delhi.gov.in/lnjp/contact-us-13).
- Women’s support numbers are local: [Bengaluru 1091](https://bengaluruurban.nic.in/en/helpline/), [Delhi 181](https://wcd.delhi.gov.in/wcd/helplines-women-distress-delhi), [Chennai 181](https://chennai.nic.in/helpline/), [Mumbai 1091](https://mumbaicity.gov.in/en/helpline/), [Gwalior 1090](https://gwalior.nic.in/en/helpline/), and [Indore 1091](https://indore.nic.in/en/helpline/). MP’s 181 is separately labelled as the state grievance line.
