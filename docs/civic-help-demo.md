# Civic Help hackathon rehearsal

Civic Help routes five common Bengaluru issues to a suggested first contact. It does not file a complaint or retrieve official status. References and their user-managed status stay in the current browser; no account or new backend is needed. Ward and landmark details help describe the location, not determine asset ownership.

## Local walkthrough

Start `npm --prefix apps/web run dev` from the repo root if no preview is already running. Use the port shown by the dev server.

1. At phone width, open the map with `/?gba_corporation=4&gba_ward=11`. In the Jayanagar East record, choose **Get help in this ward**, then open Civic Help from **Contacts & help**. Also check that Civic Help is available directly from the homepage.
2. Choose **Broken streetlight**. Confirm the ward is prefilled and the municipal helpline is suggested. Enter a public landmark and copy the complaint details. Show the handoff to the official channel, but do not call or submit a real complaint during the rehearsal.
3. Save the fictional reference `DEMO-1533-001`, reload, then copy it or mark it resolved. Confirm the status says **Updated by you**. Delete the reference and reload again to check that it is gone. Open **Follow-up message and escalation** before marking it resolved and check that the draft includes the reference. Never send the fictional reference to an agency.
4. Choose **Public water leak** and confirm BWSSB is suggested. Try an invalid ward link and a browser with local storage disabled: the page should explain the limitation and keep contact actions usable.

## Before the demo

- Open both source links from the actual demo network and confirm the published numbers and issue coverage. The municipal source is now the GBA website, whose published helpline is 1533. The previous BBMP link timed out. The BWSSB source is the Department of Telecommunications assignment for 1916. Do not present the suggested first contact as a guaranteed owner or response deadline.
- Rehearse with a keyboard and on a real phone. Check the ward-to-help path as well as the direct `/civic-help` path. Local ward evidence panels can separately depend on the existing data configuration.

## Optional second walkthrough: Bengaluru project records

1. Open `/bengaluru/projects` and search for `Ejipura`. The result should show the flyover's agency, last review, last reported target and the source of the latest update. A passed target with no newer update in the record does not confirm a delay or completion today.
2. Try `SH-35` for a road and `HSR Layout` for a ward. Try an unknown name, then clear the search to return to all six records. This is a curated Bengaluru list, separate from the national tracker.
