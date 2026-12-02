export const civicIssues = [
  { id: "streetlight", label: "Broken streetlight", agency: "municipal" },
  { id: "pothole", label: "Pothole or damaged road", agency: "municipal" },
  { id: "garbage", label: "Missed garbage collection", agency: "municipal" },
  { id: "water-leak", label: "Public water leak", agency: "bwssb" },
  { id: "sewage", label: "Sewage overflow", agency: "bwssb" },
] as const

export type CivicIssueId = (typeof civicIssues)[number]["id"]

export const civicContacts = {
  municipal: {
    name: "Bengaluru municipal helpline",
    phone: "1533",
    source: "https://gba.karnataka.gov.in/",
    checkedOn: "2026-12-02",
  },
  bwssb: {
    name: "Bangalore Water Supply and Sewerage Board (BWSSB)",
    phone: "1916",
    source: "https://www.dot.gov.in/static/uploads/2026/04/86eff0d55a21f008033cd75e26c90351.pdf#page=1",
    checkedOn: "2026-12-02",
  },
} as const

export function civicWardHref(corporation?: number | null, ward?: number | null) {
  return corporation && ward ? `/civic-help?gba_corporation=${corporation}&gba_ward=${ward}` : "/civic-help"
}

export type CivicWard = {
  corporation_id: number
  ward_no: number
  corporation: string
  ward_name: string
}

export function findCivicWard(wards: CivicWard[], corporation: string | null, ward: string | null) {
  return wards.find(item => String(item.corporation_id) === corporation && String(item.ward_no) === ward)
}

export type SavedComplaint = {
  id: string
  issue: CivicIssueId
  agency: keyof typeof civicContacts
  reference: string
  savedAt: string
  resolved: boolean
}

export const COMPLAINT_STORAGE_KEY = "merailaka.civic-complaints.v1"

export function readComplaints(value: string | null): SavedComplaint[] {
  if (value === null) return []
  const items: unknown = JSON.parse(value)
  if (!Array.isArray(items)) throw new Error("Invalid saved complaints")
  return items.map(item => {
    if (
      !item || typeof item.id !== "string" ||
      !civicIssues.some(issue => issue.id === item.issue) ||
      (item.agency !== "municipal" && item.agency !== "bwssb") ||
      typeof item.reference !== "string" || !item.reference.trim() ||
      typeof item.savedAt !== "string" || !Number.isFinite(Date.parse(item.savedAt)) ||
      typeof item.resolved !== "boolean"
    ) throw new Error("Invalid saved complaint")
    return item
  })
}
