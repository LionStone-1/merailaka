export type SnapshotSource = { report_month: string; source_pdf_url: string | null; source_page: number | null }

// Independently checked against the printed page 83, Table 6, row 604.
// The PDF includes a cover page before printed page 1.
const aprilReport = "https://mospi.gov.in/uploads/publications_reports/publications_reports1779688125413_332125c5-1fb9-4d23-87ca-dd89fc14cd15_Flash_Report_April_2026.pdf"

export function projectCitation(projectCode: string, month: string, source?: SnapshotSource) {
  if (projectCode === "705490" && month === "2026-04-01") {
    return { href: aprilReport + "#page=84", label: "MoSPI · Table 6, printed page 83, row 604" }
  }
  if (source?.report_month !== month || !source.source_pdf_url) return null
  let url: URL
  try { url = new URL(source.source_pdf_url) } catch { return null }
  if (url.protocol !== "https:") return null
  const page = source.source_page
  if (page && Number.isInteger(page) && page > 0) {
    url.hash = "page=" + page
    return { href: url.href, label: "MoSPI · PDF page " + page }
  }
  return { href: url.href, label: "MoSPI · monthly edition" }
}
