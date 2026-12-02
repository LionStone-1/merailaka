export const civicIssues = [
  { id: "streetlight", label: "Broken streetlight", agency: "municipal" },
  { id: "pothole", label: "Pothole or damaged road", agency: "municipal" },
  { id: "garbage", label: "Missed garbage collection", agency: "municipal" },
  { id: "water-leak", label: "Public water leak", agency: "bwssb" },
  { id: "sewage", label: "Sewage overflow", agency: "bwssb" },
] as const

export type CivicIssueId = (typeof civicIssues)[number]["id"]

export type CivicCity = "bengaluru" | "delhi"

export const civicContacts = {
  mcd: {
    name: "Municipal Corporation of Delhi (MCD)",
    phone: "155305",
    source: "https://mcdonline.nic.in/portal/contactUs",
    checkedOn: "2026-12-02",
  },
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

type CivicCityOptions = {
  label: string
  issues: readonly { id: CivicIssueId; label: string; agency: keyof typeof civicContacts }[]
  storageKey: string
  wardLookupUrl?: string
  wardMapUrl?: string
  wardViewerUrl?: string
  complaintPortalUrl?: string
}

const cities: Record<CivicCity, CivicCityOptions> = {
  bengaluru: {
    label: "Bengaluru",
    issues: civicIssues,
    storageKey: COMPLAINT_STORAGE_KEY,
  },
  delhi: {
    label: "Delhi (MCD)",
    issues: civicIssues
      .filter(({ id }) => id === "streetlight" || id === "pothole" || id === "garbage")
      .map(issue => ({ ...issue, agency: "mcd" })),
    storageKey: "merailaka.civic-complaints.delhi.v1",
    wardLookupUrl: "https://mcdonline.nic.in/portal/zones",
    wardMapUrl: "https://sec.delhi.gov.in/sec/delimitation-order-2022",
    wardViewerUrl: "https://webmap.mcd.gov.in/",
    complaintPortalUrl: "https://mcdonline.nic.in/",
  },
}

export function resolveCivicCity(value: string | null): CivicCity {
  return value === "delhi" ? "delhi" : "bengaluru"
}

export function civicCityOptions(city: CivicCity): CivicCityOptions {
  return cities[city]
}

export function readComplaints(value: string | null, city: CivicCity = "bengaluru"): SavedComplaint[] {
  if (value === null) return []
  const items: unknown = JSON.parse(value)
  if (!Array.isArray(items)) throw new Error("Invalid saved complaints")
  return items.map(item => {
    if (
      !item || typeof item.id !== "string" ||
      !cities[city].issues.some(issue => issue.id === item.issue && (city === "bengaluru" || issue.agency === item.agency)) ||
      (city === "bengaluru" && item.agency !== "municipal" && item.agency !== "bwssb") ||
      typeof item.reference !== "string" || !item.reference.trim() ||
      typeof item.savedAt !== "string" || !Number.isFinite(Date.parse(item.savedAt)) ||
      typeof item.resolved !== "boolean"
    ) throw new Error("Invalid saved complaint")
    return item
  })
}
