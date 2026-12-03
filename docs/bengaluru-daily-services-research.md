# Bengaluru daily services research

Sources checked 2 December 2026.

Respondents in the 2026 IMD survey for Bengaluru selected road congestion (63.9%) and basic amenities including water and waste (41.8%) among their priorities. Janaagraha’s Bengaluru budget consultations also recorded demand for roads, footpaths and drains. These results help choose pilot tasks. They do not measure demand in individual wards. [IMD Smart City Index 2026](https://www.imd.org/wp-content/uploads/2026/03/20260325-SmartCityIndex-2026.pdf#page=42) · [Janaagraha’s Bengaluru budget consultation report](https://www.janaagraha.org/wp-content/uploads/2023/12/MCMB-2023-24-Bengaluru-Report.pdf)

| Resident’s question | Verified source | Feasible feature |
| --- | --- | --- |
| Is there a planned power cut, and how do I report an outage? | BESCOM’s Mithra listing describes scheduled and unscheduled outage information, complaint registration and status tracking. It lists 1912. [BESCOM Mithra](https://play.google.com/store/apps/details?hl=en_US&id=com.bescom.consumerengagementmasters) | Put home electricity loss on a separate Civic Help path from a broken streetlight. Link to BESCOM and show its contact. Offer a timestamped locality notice only after validating a publishing source. |
| Who can help with no water, a public pipe leak or an overflowing sewer? | DoT confirms the 1916 BWSSB shortcode for Bengaluru. BWSSB has filing and status pages. Status search requires a CAPTCHA. [DoT shortcode order](https://www.dot.gov.in/static/uploads/2026/04/86eff0d55a21f008033cd75e26c90351.pdf) · [File a BWSSB complaint](https://cms.bwssb.gov.in/module/complain/new_complaint.php) · [View a BWSSB complaint](https://cms.bwssb.gov.in/module/complain/view/search_new_complaint) | Add a no-water path, link the existing leak and sewer paths to official filing and status, and keep the user’s saved reference on their device. Route rainwater pooling and blocked roadside drains separately, with an official municipal first contact. |
| Who handles missed garbage collection, and where do I take dry waste? | GBA names Sahaaya as its official grievance system. Municipal sources list 1533 and describe filing and status tracking. The legacy municipal waste portal provides a ward Dry Waste Collection Centre finder. [GBA policy](https://gba.karnataka.gov.in/privacy-policy.html) · [Municipal contacts](https://site.bbmp.gov.in/contact.html) · [Municipal app directory](https://site.bbmp.gov.in/departmentwebsites/BBMPIT/mobileapps.html) · [Dry Waste Collection Centres](https://apps.bbmpgov.in/SWM/Home/Forms/swmplan.aspx?Page=Dry) | Add a missed-pickup action and a tested drop-off card with accepted materials, hours and contact. Confirm physical location and current service with the corporation before mapping a legacy directory entry. Publish collection windows only where the responsible office or route operator provides them. |
| Which office is responsible for this road, footpath or drain, and what happened to my complaint? | Official [GBA ward delimitation](https://gba.karnataka.gov.in/gba-corporations-delimitation-2025/) can identify a corporation and ward. The [Karnataka public grievance system](https://ipgrs.karnataka.gov.in/) provides a separate escalation channel. | Use corporation and ward to prepare a complaint with a landmark and show a verified agency contact where available. A boundary identifies the ward, while asset ownership requires independent evidence. When ownership is unconfirmed, label the suggested first contact and offer the official handoff. Show a saved complaint and the resident’s next step. |

## Pilot

Use two localities with different service conditions, starting with the existing Jayanagar area and an East Bengaluru locality selected after contact verification. Prioritize repair of the existing complaint handoff, then a verified waste drop-off guide and locality notices. Confirm with residents whether they can pick the right channel and find their saved reference quickly. Compare common tasks in Kannada and English on low-bandwidth mobile connections.

Ward polygons and some dated service records can support stable discovery today. Public machine-readable feeds for street-level utility interruptions, pickup rounds and official complaint status weren’t confirmed. A data update should carry its source, coverage, time and expiry. An area without a confirmed notice should show that information is unavailable and link to the operator.

### Facility candidates

Kadugodi is a candidate for the East Bengaluru pilot because municipal sources identify both a clinic and a dry-waste collection location there. The records below are for verification before publication.

| Area and facility | Published location | Confirmation needed |
| --- | --- | --- |
| Jayanagar, Byrasandra Namma Clinic | The two municipal directories place it on 18th Main in Jayanagar 4th T Block. One gives No. 44 and the other describes the ward office at 13th Cross. [Health department directory](https://site.bbmp.gov.in/departmentwebsites/Health/nammaclinic/index.html) · [Municipal clinic directory](https://site.bbmp.gov.in/nammaclinic/) | Confirm the public entrance, map pin and visiting hours with the clinic. |
| Jayanagar dry-waste collection centre | Hasiru Dala documents dry-waste centre operations in Jayanagar division. [Hasiru Dala case study](https://hasirudala.in/wp-content/uploads/2023/11/GHG-V9-Pages.pdf#page=30) | Confirm which centre accepts household drop-offs from Jayanagar East, its address, accepted materials and hours. |
| Kadugodi Namma Clinic | Old Anganwadi centre, A.K.J. Colony 1st Cross, near Ganesh Temple. [Health department directory](https://site.bbmp.gov.in/departmentwebsites/Health/nammaclinic/index.html) | Confirm the public entrance, map pin and visiting hours with the clinic. |
| Kadugodi dry-waste collection centre | Kadugodi Santhe Maidan appears in the municipal Mahadevapura zone list. [Municipal facility list](https://site.bbmp.gov.in/documents/Dry%20waste%20collection%20Center.pdf#page=4) | Confirm current operations, public drop-off access, accepted materials, entrance and hours with the operator. |

After confirming each entrance, match its coordinates to the current ward polygons before attaching the facility to a saved ward. Use the directory’s legacy ward identifiers only to locate source records.

### Advisory source checks

On 2 December 2026, the IMD district nowcast API returned HTTP 401 and reported a missing API key. The reference documents an issue time and a validity end time at district scope. The public RSS responded, but the sampled batch contained no Bengaluru entry, so it did not establish Bengaluru coverage or an expiry format. Keep the official Bengaluru nowcast link available. Before publishing an in-app notice, verify Bengaluru coverage and validity against a live record. [IMD API reference](https://api.imd.gov.in/public/api_reference.html) · [Public IMD RSS](https://mausam.imd.gov.in/imd_latest/contents/dist_nowcast_rss.php)

## Related daily needs

- Find a nearby public clinic through the [municipal Namma Clinics directory](https://site.bbmp.gov.in/nammaclinic/). Geocode verified addresses and match them against current ward polygons because the directory contains legacy ward identifiers. Confirm public visiting hours before showing them.
- Link rain and thunderstorm notices to the [IMD Bengaluru district nowcast](https://mausam.imd.gov.in/bengalurums/district_nowcast_bngums.php). Show district-level notices at the published scope. Historical flooding locations can provide context if clearly dated.
- Link bus passengers to [Namma BMTC 2.0](https://play.google.com/store/apps/details?hl=en_US&id=com.bmtc.bmtcavls.two) for live information. An independently displayed stop directory can start with verified locations and useful walking directions.
