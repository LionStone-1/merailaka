import { osmPilot } from "./local-guide-data/osm-jayanagar.ts"
import { spendingPilot } from "./local-guide-data/hemmigepura-works.ts"

export { osmPilot, spendingPilot }
export const pilotLandmarks = osmPilot.landmarks
export const pilotStops = osmPilot.stops

export const southWardDirectory = {
  source: "https://data.opencity.in/dataset/gba-wards-delimitation-2025",
  authority: "https://gba.karnataka.gov.in/",
  checkedOn: "2026-12-02",
  offices: [
    {
      label: "Bengaluru South City Corporation Commissioner’s Office",
      service: "Corporation enquiries",
      address: "2nd Block, 9th Cross, Jayanagara, Bengaluru 560011",
      phone: "9480685704",
      source: "https://bengalurusouth.karnataka.gov.in/home",
      sourceLabel: "Official South City Corporation website",
    },
  ],
} as const

export const bmtcWebsite = "https://mybmtc.karnataka.gov.in/en"
export const procurementPortal = "https://kppp.karnataka.gov.in/"
export const karnatakaRtiPortal = "https://rtionline.karnataka.gov.in/"

type SouthWard = {
  corporation_id: number
  ward_no: number
  ward_name: string
  assembly_constituency: string
}

function normalize(value: string): string {
  return value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim()
}

export function findSouthWards<T extends SouthWard>(wards: readonly T[], value: string): T[] {
  const term = normalize(value)
  if (!term) return []
  const south = wards.filter(ward => ward.corporation_id === 4)
  const numbered = /^(?:south )?(?:ward )?(\d+)$/.exec(term)
  if (numbered) return south.filter(ward => ward.ward_no === Number(numbered[1]))
  if (term === "jayanagar" || term === "jayanagara" || term === "ಜಯನಗರ") {
    return south.filter(ward => ward.assembly_constituency === "Jayanagar")
  }
  const name = term === "jp nagar" ? "j p nagar" : term.replace(/^jayanagara\b/, "jayanagar")
  return south.filter(ward => normalize(ward.ward_name).includes(name))
}

const radians = (degrees: number) => degrees * Math.PI / 180

function straightLineMetres(point: { lat: number; lng: number }, end: { lat: number; lng: number }): number {
  const a = Math.sin(radians(end.lat - point.lat) / 2) ** 2 +
    Math.cos(radians(point.lat)) * Math.cos(radians(end.lat)) * Math.sin(radians(end.lng - point.lng) / 2) ** 2
  return 2 * 6_371_000 * Math.asin(Math.sqrt(a))
}

export function busStopsNear(landmarkId: string) {
  const landmark = pilotLandmarks.find(candidate => candidate.id === landmarkId)
  if (!landmark) return []
  return pilotStops.map(stop => ({ ...stop, distanceM: Math.round(straightLineMetres(landmark, stop) / 10) * 10 }))
    .sort((a, b) => a.distanceM - b.distanceM || a.id - b.id).slice(0, 5)
}

type PilotOrder = (typeof spendingPilot.orders)[number]

export function searchPilotWorkOrders(value: string) {
  const term = normalize(value)
  const orders: readonly PilotOrder[] = spendingPilot.orders
  const exact = term ? orders.filter(row => normalize(row.id) === term) : []
  const named = term.length >= 3 && !exact.length ? orders.filter(row => row.place.some(place => normalize(place).includes(term))) : []
  const areaQuery = term === "hemmigepura" || term === "hemigepura" || term === "ward 198"
  const precise = new Set([...exact, ...named])
  const wardContext = precise.size || areaQuery ? orders.filter(row => !precise.has(row)) : []
  return { exact, named, wardContext }
}

export function spendingRtiDraft(landmarkOrId: string, period: string): string {
  const location = landmarkOrId.trim() || "[street, landmark, or work order ID]"
  const dates = period.trim() || "[financial year or date range]"
  return [
    "To: The Public Information Officer, [confirm the responsible public authority before filing]",
    "Subject: Request for copies of public works records under the Right to Information Act, 2005",
    "",
    `Street, landmark or reference: ${location}`,
    `Period requested: ${dates}`,
    "Please provide copies of records held for the work at the location or reference above:",
    "1. The work order or tender reference, sanction and approved estimate, with the exact limits of the work.",
    "2. Relevant measurement book entries and any completion or inspection certificate held.",
    "3. The corresponding bill or payment statement, including the amount and date recorded.",
    "",
    "If your office does not hold these records, please identify the public authority that holds them, if known.",
    "Applicant: [add your name and contact details only in the official filing]",
  ].join("\n")
}
