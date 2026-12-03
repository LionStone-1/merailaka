# Delhi city experience — first release

## Goal

Make Delhi a first-class Merailaka city: a resident can find their area, learn who is responsible, and act on a civic issue. Delhi has its own entry in the shared navigation and a `/delhi` home. This expands the committed MCD Civic Help pilot without breaking its links or stored records.

## Approach

- **Chosen: one app, phased Delhi coverage.** Reuse the navigation and complaint workflow. Put Delhi-specific jurisdiction, issue, and record data behind a clearly labeled Delhi surface. Cover MCD, NDMC, and Delhi Cantonment for civic help, starting ward and representative records in MCD.
- A separate Delhi app would duplicate shared UX and complaint storage. Waiting for full map and spending coverage would delay useful official handoffs. Neither is needed for the first release.

## First release

1. **Find Delhi.** Add a keyboard-accessible **Delhi** option beside Bengaluru and India. `/delhi` is a city home, not a claim of full map coverage. Keep `/civic-help?city=delhi` working. Check both root-host modes and narrow screens.
2. **Find the proper authority.** Ask residents to confirm **MCD**, **NDMC**, or **Delhi Cantonment** before routing a municipality-specific issue. Include **Not sure** with official ways to check jurisdiction, not an MCD default. Route water/sewer and road issues to Delhi Jal Board or Delhi PWD only where the published remit and known owner support that suggestion. Show source and review date; never promise resolution or make an official filing.
3. **Find MCD ward and representative records.** Use the official 250-ward delimitation as the baseline. Search by verified Hindi and English names or locality aliases. A shared or ambiguous alias shows matching choices; it never silently picks a ward. Show councillor, MLA, and MP separately, and only where the correct link and current roster are supported. Flag missing or unverified entries and check by-elections before calling anyone current. Do not apply MCD ward or officeholder identity to NDMC or Cantonment.
4. **Keep follow-up private.** Existing MCD and Bengaluru complaint references remain readable in their current storage keys. Record the selected Delhi authority on new entries, and present official follow-up links from that entry. Manual status is not official status. Never put reference numbers, landmarks, or precise coordinates into a link, analytics payload, or backend request.

## Sources and release gates

- MCD: [official zone finder](https://mcdonline.nic.in/portal/zones), [contact and MCD 311](https://mcdonline.nic.in/), [final ward maps](https://sec.delhi.gov.in/sec/delimitation-order-2022), [councillor election and by-election results](https://sec.delhi.gov.in/sec/list-elected-councilors-2022).
- Other channels: [NDMC](https://www.ndmc.gov.in/complaints.aspx), [Delhi Cantonment](https://delhi.cantt.gov.in/public-grievance-redressal/), [Delhi Jal Board](https://delhijalboard.delhi.gov.in/jalboard/contact-us), [Delhi PWD](https://www.pwddelhi.gov.in/grievance-redress). Confirm each channel's coverage and applicable locality/issue before recommending it.
- Verify publication date, provenance, and applicable redistribution terms before importing any dataset. Boundary geometry additionally needs a matching version, stable IDs, geographic checks, and ward-by-ward reconciliation to the official version. Until then use official lookup and text records; do not use older ward polygons as current.

## Next phases

Add verified locality and pin lookup, then Delhi local guidance and authority-specific RTI assistance. Add tenders, awards, budget estimates, actual expenditure, projects, and ward meetings incrementally as independently sourced record types. Keep gaps explicit. No deployment is authorized by this plan.
