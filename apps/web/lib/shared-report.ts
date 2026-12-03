import { queryOrThrow } from "./supabase.ts"

interface ApprovedReport {
  id: number
  lat: number
  lng: number
  issue_type: string
  description: string | null
  ai_label: string | null
}

export async function fetchSharedReport(id: string) {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) return null
  const [report] = await queryOrThrow<ApprovedReport>("ward_reports", { id: `eq.${id}`, status: "eq.approved" }, {
    select: "id,lat,lng,issue_type,description,ai_label",
    limit: 1,
  })
  return report && Number(report.id) === Number(id) ? report : null
}
