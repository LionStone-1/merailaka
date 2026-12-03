import { civicContacts, civicIssues, type CivicWard, type SavedComplaint } from "./civic-help.ts"

export const karnatakaGrievances = {
  url: "https://ipgrs.karnataka.gov.in/",
  label: "Karnataka public grievance portal",
  checkedOn: "2026-12-02",
} as const

const savedDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
})

export function complaintFollowUpDraft(complaint: SavedComplaint, ward?: CivicWard): string {
  const issue = civicIssues.find(item => item.id === complaint.issue)
  return formatComplaintFollowUp(civicContacts[complaint.agency].name, issue?.label ?? "Civic issue", complaint, ward)
}

export function formatComplaintFollowUp(contactName: string, issueLabel: string, complaint: Pick<SavedComplaint, "reference" | "savedAt">, ward?: CivicWard): string {
  return [
    `To: ${contactName}`,
    `Subject: Follow-up on ${issueLabel.toLowerCase()} — reference ${complaint.reference}`,
    "",
    `I am following up on this complaint: ${issueLabel}.`,
    `Official reference: ${complaint.reference} (saved on ${savedDate.format(new Date(complaint.savedAt))}).`,
    ...(ward ? [`Ward: ${ward.ward_name}, ${ward.corporation} ${ward.ward_no}`] : []),
    "Please confirm the current status, the office handling it, and the next expected action. If this is with another authority, please tell me who to contact.",
    "",
    "Thank you.",
  ].join("\n")
}
