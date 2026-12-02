import type { CivicIssueId } from "./civic-help.ts"

export const delhiAreas = [
  { id: "unknown", label: "Not sure" },
  { id: "mcd", label: "Municipal Corporation of Delhi (MCD)" },
  { id: "ndmc", label: "New Delhi Municipal Council (NDMC)" },
  { id: "cantonment", label: "Delhi Cantonment" },
] as const

export type DelhiJurisdiction = (typeof delhiAreas)[number]["id"]
export type DelhiAssetOwner = "unknown" | "municipality" | "pwd" | "djb"

type DelhiContact = {
  name: string
  phone?: string
  source: string
  checkedOn: string
  portalUrl: string
  portalLabel: string
}

const checkedOn = "2026-12-02"

export const delhiContacts = {
  mcd: {
    name: delhiAreas[1].label,
    phone: "155305",
    source: "https://mcdonline.nic.in/portal/contactUs",
    checkedOn,
    portalUrl: "https://mcdonline.nic.in/portal",
    portalLabel: "Open MCD 311 complaint options",
  },
  ndmc: {
    name: delhiAreas[2].label,
    phone: "1533",
    source: "https://www.ndmc.gov.in/complaints.aspx",
    checkedOn,
    portalUrl: "https://www.ndmc.gov.in/complaints.aspx",
    portalLabel: "Open NDMC complaint options",
  },
  cantonment: {
    name: "Delhi Cantonment Board",
    phone: undefined,
    source: "https://delhi.cantt.gov.in/",
    checkedOn,
    portalUrl: "https://echhawani.gov.in/citizen/",
    portalLabel: "Open eChhawani citizen portal",
  },
  pwd: {
    name: "Delhi Public Works Department (PWD)",
    phone: "1908",
    source: "https://www.pwddelhi.gov.in/grievance-redress",
    checkedOn,
    portalUrl: "https://www.pwddelhi.gov.in/sewa",
    portalLabel: "Open PWD SEWA",
  },
  djb: {
    name: "Delhi Jal Board (DJB)",
    phone: "1916",
    source: "https://delhijalboard.delhi.gov.in/jalboard/grievance-redressal-mechanism",
    checkedOn,
    portalUrl: "https://delhijalboard.delhi.gov.in/jalboard/contact-us",
    portalLabel: "Open Delhi Jal Board complaint contacts",
  },
} as const satisfies Record<string, DelhiContact>

export type DelhiComplaintAgency = keyof typeof delhiContacts

const municipalIssues: readonly CivicIssueId[] = ["garbage", "pothole", "streetlight"]
const supportedIssues: Record<DelhiComplaintAgency, readonly CivicIssueId[]> = {
  mcd: municipalIssues,
  ndmc: municipalIssues,
  cantonment: municipalIssues,
  pwd: ["pothole", "streetlight"],
  djb: ["water-leak", "sewage"],
}

function isDelhiAgency(agency: unknown): agency is DelhiComplaintAgency {
  return typeof agency === "string" && Object.hasOwn(delhiContacts, agency)
}

export function isDelhiComplaint(agency: unknown, issue: CivicIssueId): boolean {
  return isDelhiAgency(agency) && supportedIssues[agency].includes(issue)
}

export function resolveDelhiComplaintAgency(
  issue: CivicIssueId,
  area: DelhiJurisdiction,
  owner: DelhiAssetOwner,
): DelhiComplaintAgency | undefined {
  const agency = issue === "garbage" || owner === "municipality" ? area : owner
  return isDelhiAgency(agency) && supportedIssues[agency].includes(issue) ? agency : undefined
}

// Accept only the stored agency, never a reference, landmark, or location.
export function delhiComplaintChannel(agency: string): DelhiContact | undefined {
  return isDelhiAgency(agency) ? delhiContacts[agency] : undefined
}

export const pwdRoadInventoryUrl = "https://www.pwddelhi.gov.in/maintenance-inventory/roads-with-pwd"
