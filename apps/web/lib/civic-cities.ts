import { chennaiCivicCity } from "./civic-cities/chennai.ts"
import { gwaliorCivicCity } from "./civic-cities/gwalior.ts"
import { indoreCivicCity } from "./civic-cities/indore.ts"
import { mumbaiCivicCity } from "./civic-cities/mumbai.ts"
import { COMPLAINT_STORAGE_KEY, civicIssues, readComplaints, type CivicIssueId } from "./civic-help.ts"

type CivicCityDetails = {
  name: string
  scope: string
  areaDescription: string
  areaLink?: { url: string; label: string }
  issueIds: readonly CivicIssueId[]
  contact: {
    name: string
    phone?: string
    source: string
    checkedOn: string
    fileUrl: string
    statusUrl: string
    fileLabel?: string
    statusLabel?: string
  }
  locale: { id: "hi" | "mr" | "ta"; label: string; messages: Readonly<Record<string, string>> }
}

const cityDetails = {
  chennai: chennaiCivicCity,
  mumbai: mumbaiCivicCity,
  gwalior: gwaliorCivicCity,
  indore: indoreCivicCity,
} satisfies Record<string, CivicCityDetails>

export type LocalCivicCity = "bengaluru" | keyof typeof cityDetails
export type CivicHelpCity = LocalCivicCity | "delhi"

export const civicCityNames = {
  bengaluru: "Bengaluru",
  delhi: "Delhi",
  chennai: cityDetails.chennai.name,
  mumbai: cityDetails.mumbai.name,
  gwalior: cityDetails.gwalior.name,
  indore: cityDetails.indore.name,
} satisfies Record<CivicHelpCity, string>

export function resolveCivicHelpCity(value: string | null): CivicHelpCity {
  return value && Object.hasOwn(civicCityNames, value) ? value as CivicHelpCity : "bengaluru"
}

export function civicCityHref(city: CivicHelpCity) {
  return city === "bengaluru" ? "/civic-help" : `/civic-help?city=${city}`
}

export function civicCityDetails(city: LocalCivicCity): CivicCityDetails | undefined {
  return city === "bengaluru" ? undefined : cityDetails[city]
}

export function civicCityIssues(city: LocalCivicCity) {
  const details = civicCityDetails(city)
  if (!details) return civicIssues
  return civicIssues.filter(issue => details.issueIds.includes(issue.id)).map(issue => ({ ...issue, agency: "municipal" } as const))
}

export function civicCityStorageKey(city: LocalCivicCity) {
  return city === "bengaluru" ? COMPLAINT_STORAGE_KEY : `merailaka.civic-complaints.${city}.v1`
}

export function readCivicCityComplaints(city: LocalCivicCity, value: string | null) {
  return readComplaints(value, civicCityIssues(city))
}
