import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import {
  civicContacts, civicIssues, civicWardKey, findCivicWardByKey, readComplaints, resolveCivicWard,
  complaintReminderState,
} from "../apps/web/lib/civic-help.ts"
import { complaintFollowUpDraft } from "../apps/web/lib/complaint-follow-up.ts"

const { wards } = JSON.parse(readFileSync(new URL("../apps/web/lib/gba-ward-identity.json", import.meta.url), "utf8"))
const savedArea = findCivicWardByKey(wards, "4:11")
const oldComplaint = {
  id: "demo", issue: "sewage", agency: "bwssb", reference: "BLR/1916-001.A",
  savedAt: "2026-12-02T00:00:00.000Z", resolved: false,
}

test("saved areas keep corporation and ward together and yield to an explicit link", () => {
  assert.equal(savedArea.ward_name, "Jayanagar East")
  assert.equal(civicWardKey(savedArea), "4:11")
  assert.equal(findCivicWardByKey(wards, "11"), undefined)
  assert.equal(findCivicWardByKey(wards, "4:999"), undefined)
  assert.equal(resolveCivicWard(wards, null, null, savedArea), savedArea)
  assert.equal(civicWardKey(resolveCivicWard(wards, "1", "11", savedArea)), "1:11")
  assert.equal(resolveCivicWard(wards, "1", "999", savedArea), undefined)
})

test("water supply, household power and blocked rain drains have distinct official paths", () => {
  const agencyFor = id => civicIssues.find(issue => issue.id === id)?.agency
  assert.equal(agencyFor("power-cut"), "bescom")
  assert.equal(agencyFor("streetlight"), "municipal")
  assert.equal(agencyFor("no-water"), "bwssb")
  assert.equal(agencyFor("blocked-drain"), "municipal")
  assert.match(civicContacts.bwssb.fileUrl, /^https:\/\/cms\.bwssb\.gov\.in\//)
  assert.match(civicContacts.bwssb.statusUrl, /search_new_complaint$/)
  assert.match(civicContacts.bescom.statusUrl, /^https:\/\/www\.bescom\.co\.in\//)
})

test("old complaints remain readable and newer records validate dates and agency routing", () => {
  const newComplaint = { ...oldComplaint, wardKey: "4:11", followUpOn: "2026-12-03" }
  assert.deepEqual(readComplaints(JSON.stringify([oldComplaint, newComplaint])), [oldComplaint, newComplaint])
  assert.throws(() => readComplaints(JSON.stringify([{ ...newComplaint, followUpOn: "2026-02-31" }])))
  assert.throws(() => readComplaints(JSON.stringify([{ ...newComplaint, agency: "bescom" }])))
  assert.throws(() => readComplaints(JSON.stringify([{ ...newComplaint, wardKey: "Jayanagar" }])))
  assert.match(complaintFollowUpDraft(newComplaint, savedArea), /Ward: Jayanagar East/)
})

test("follow-up dates use Bengaluru local days and resolved complaints are excluded", () => {
  const reminder = { ...oldComplaint, followUpOn: "2026-12-03" }
  assert.equal(complaintReminderState(reminder, new Date("2026-12-02T18:29:59Z")), "upcoming")
  assert.equal(complaintReminderState(reminder, new Date("2026-12-02T18:30:00Z")), "due")
  assert.equal(complaintReminderState(reminder, new Date("2026-12-03T18:30:00Z")), "overdue")
  assert.equal(complaintReminderState({ ...reminder, resolved: true }), null)
  assert.equal(complaintReminderState(oldComplaint), null)
})
