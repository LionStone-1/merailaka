# Civic Help hackathon rehearsal

Civic Help routes eight Bengaluru issues to a suggested first contact. Residents file and check official status with the agency. The saved ward, references and follow-up dates stay in the current browser. A selected ward and public landmark give the agency location context.

## Local walkthrough

Start `npm --prefix apps/web run dev` from the repo root if no preview is already running. Use the port shown by the dev server.

1. At phone width, open the map with `/?gba_corporation=4&gba_ward=11`. In the Jayanagar East record, choose **Get help in this ward**, then open Civic Help from **Contacts & help**. Choose **Save as my area**. Open **My area** from the homepage and confirm that Jayanagar East appears again. Open a link for a different ward and confirm the two selections remain distinct.
2. Choose **Broken streetlight**. Confirm the ward is prefilled and the municipal helpline is suggested. Enter a public landmark and copy the complaint details. Show the handoff to the official channel, but do not call or submit a real complaint during the rehearsal.
3. Save the fictional reference `DEMO-1533-001` and set a past follow-up date. Reload and look for **Follow-up overdue**. Open **Follow-up message and escalation** and confirm that the draft includes the reference and ward. Mark it resolved and check that the due count clears. Delete the reference and reload to confirm removal. Keep demo references in the local browser.
4. Choose **No water supply** and confirm BWSSB and its complaint form appear. Switch to **Home power cut** and check the BESCOM channel and Mithra link. With an invalid ward link or browser storage disabled, the contact actions should remain available.

## Before the demo

- Open the official sources from the demo network and confirm the published numbers and issue coverage. GBA lists 1533, the Department of Telecommunications assigned 1916 to BWSSB, and BESCOM lists 1912. Refer residents to the agencies for ownership and response times.
- Rehearse with a keyboard and on a real phone. Check the ward-to-help path as well as the direct `/civic-help` path. Local ward evidence panels can separately depend on the existing data configuration.

## Optional second walkthrough: Bengaluru project records

1. Open `/bengaluru/projects` and search for `Ejipura`. The result should show the flyover's agency, last review, last reported target and the source of the latest update. A passed target with no newer update in the record does not confirm a delay or completion today.
2. Try `SH-35` for a road and `HSR Layout` for a ward. Try an unknown name, then clear the search to return to all six records. This is a curated Bengaluru list, separate from the national tracker.
