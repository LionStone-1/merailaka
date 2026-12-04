export const civicIssues = [
  { id: "streetlight", label: "Broken streetlight", agency: "municipal" },
  { id: "pothole", label: "Pothole or damaged road", agency: "municipal" },
  { id: "garbage", label: "Missed garbage collection", agency: "municipal" },
  { id: "water-leak", label: "Public water leak", agency: "bwssb" },
  { id: "sewage", label: "Sewage overflow", agency: "bwssb" },
  { id: "no-water", label: "No water supply", agency: "bwssb" },
  { id: "power-cut", label: "Home power cut", agency: "bescom" },
  { id: "blocked-drain", label: "Blocked rainwater drain or waterlogging", agency: "municipal" },
] as const

export type CivicIssueId = (typeof civicIssues)[number]["id"]

type CivicAgency = (typeof civicIssues)[number]["agency"]
type CivicContact = {
  name: string
  phone: string
  source: string
  checkedOn: string
  fileUrl: string
  statusUrl: string
}

const sahaayaAppUrl = "https://play.google.com/store/apps/details?id=com.nammabengaluruNew.org"

export const civicContacts: Record<CivicAgency, CivicContact> = {
  municipal: {
    name: "Bengaluru municipal helpline",
    phone: "1533",
    source: "https://gba.karnataka.gov.in/",
    checkedOn: "2026-12-02",
    fileUrl: sahaayaAppUrl,
    statusUrl: sahaayaAppUrl,
  },
  bwssb: {
    name: "Bangalore Water Supply and Sewerage Board (BWSSB)",
    phone: "1916",
    source: "https://www.dot.gov.in/static/uploads/2026/04/86eff0d55a21f008033cd75e26c90351.pdf#page=1",
    checkedOn: "2026-12-02",
    fileUrl: "https://cms.bwssb.gov.in/module/complain/new_complaint",
    statusUrl: "https://cms.bwssb.gov.in/module/complain/view/search_new_complaint",
  },
  bescom: {
    name: "Bangalore Electricity Supply Company (BESCOM)",
    phone: "1912",
    source: "https://bescom.co.in/bescom/dashboard/consumer-dashboard/complaints",
    checkedOn: "2026-12-02",
    fileUrl: "https://bescom.co.in/bescom/dashboard/consumer-dashboard/complaints",
    statusUrl: "https://www.bescom.co.in/bescom/dashboard/consumer-dashboard/track-service-request",
  },
}

export const bescomMithraUrl = "https://play.google.com/store/apps/details?hl=en_US&id=com.bescom.consumerengagementmasters"

export function civicWardHref(corporation?: number | null, ward?: number | null) {
  return corporation && ward ? `/civic-help?gba_corporation=${corporation}&gba_ward=${ward}` : "/civic-help"
}

export type CivicWard = {
  corporation_id: number
  ward_no: number
  corporation: string
  ward_name: string
}

export const CIVIC_AREA_STORAGE_KEY = "merailaka.bengaluru-area.v1"
const wardKeyPattern = /^([1-9]\d*):([1-9]\d*)$/

export function civicWardKey(ward: CivicWard) {
  return `${ward.corporation_id}:${ward.ward_no}`
}

export function findCivicWardByKey(wards: CivicWard[], key: string | null) {
  const parts = key?.match(wardKeyPattern)
  return parts ? findCivicWard(wards, parts[1], parts[2]) : undefined
}

export function findCivicWard(wards: CivicWard[], corporation: string | null, ward: string | null) {
  return wards.find(item => String(item.corporation_id) === corporation && String(item.ward_no) === ward)
}

export function resolveCivicWard(wards: CivicWard[], corporation: string | null, ward: string | null, saved?: CivicWard) {
  return corporation === null && ward === null ? saved : findCivicWard(wards, corporation, ward)
}

export type SavedComplaint = {
  id: string
  issue: CivicIssueId
  agency: CivicAgency
  reference: string
  savedAt: string
  resolved: boolean
  wardKey?: string
  followUpOn?: string
}

export const COMPLAINT_STORAGE_KEY = "merailaka.civic-complaints.v1"

export type CivicCity = "bengaluru" | "delhi"

type CivicCityOptions = {
  label: string
  storageKey: string
  wardLookupUrl?: string
  wardMapUrl?: string
  wardViewerUrl?: string
}

const cities: Record<CivicCity, CivicCityOptions> = {
  bengaluru: {
    label: "Bengaluru",
    storageKey: COMPLAINT_STORAGE_KEY,
  },
  delhi: {
    label: "Delhi",
    storageKey: "merailaka.civic-complaints.delhi.v1",
    wardLookupUrl: "https://mcdonline.nic.in/portal/zones",
    wardMapUrl: "https://sec.delhi.gov.in/sec/delimitation-order-2022",
    wardViewerUrl: "https://webmap.mcd.gov.in/",
  },
}

export function resolveCivicCity(value: string | null): CivicCity {
  return value === "delhi" ? "delhi" : "bengaluru"
}

export function civicCityOptions(city: CivicCity): CivicCityOptions {
  return cities[city]
}

export function isFollowUpDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
}

const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" })

export function complaintReminderState(item: SavedComplaint, now = new Date()) {
  if (!item.followUpOn || item.resolved) return null
  const today = localDay.format(now)
  if (item.followUpOn < today) return "overdue"
  return item.followUpOn === today ? "due" : "upcoming"
}

export function readComplaints(
  value: string | null,
  issues: readonly { id: CivicIssueId; agency: CivicAgency }[] = civicIssues,
): SavedComplaint[] {
  if (value === null) return []
  const items: unknown = JSON.parse(value)
  if (!Array.isArray(items)) throw new Error("Invalid saved complaints")
  return items.map(item => {
    if (
      !item || typeof item.id !== "string" ||
      !issues.some(issue => issue.id === item.issue && issue.agency === item.agency) ||
      (item.wardKey !== undefined && (typeof item.wardKey !== "string" || !wardKeyPattern.test(item.wardKey))) ||
      (item.followUpOn !== undefined && (typeof item.followUpOn !== "string" || !isFollowUpDate(item.followUpOn))) ||
      typeof item.reference !== "string" || !item.reference.trim() ||
      typeof item.savedAt !== "string" || !Number.isFinite(Date.parse(item.savedAt)) ||
      typeof item.resolved !== "boolean"
    ) throw new Error("Invalid saved complaint")
    return item
  })
}
