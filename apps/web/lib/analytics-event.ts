type GbaMeta = {
  boundary_system: "gba-369-2025"
  gba_corporation_id: number
  gba_ward_no: number
}
type AnalyticsEvent =
  | { event: "page_view" | "civic_issue_selected" | "official_contact_clicked" }
  | { event: "pin_drop"; ward_no: number | null; ward_name: string; meta: GbaMeta | null }

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null
}

function positiveInt(value: unknown, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0 && value <= max
}

export function parseAnalyticsEvent(value: unknown): AnalyticsEvent | null {
  const body = record(value)
  if (!body) return null
  if (body.event === "page_view" || body.event === "civic_issue_selected" || body.event === "official_contact_clicked") {
    return Object.keys(body).length === 1 ? { event: body.event } : null
  }
  if (body.event !== "pin_drop" || Object.keys(body).some(key => !["event", "ward_no", "ward_name", "meta"].includes(key))) {
    return null
  }

  const wardNo = body.ward_no ?? null
  if (wardNo !== null && !positiveInt(wardNo, 32767)) return null
  if (typeof body.ward_name !== "string" || body.ward_name.length > 160 || /[\u0000-\u001f\u007f]/.test(body.ward_name)) return null
  const wardName = body.ward_name.trim()
  if (!wardName) return null

  let meta: GbaMeta | null = null
  if (body.meta != null) {
    const data = record(body.meta)
    if (!data || Object.keys(data).length !== 3 || data.boundary_system !== "gba-369-2025"
      || !positiveInt(data.gba_corporation_id, 5) || !positiveInt(data.gba_ward_no, 369)) return null
    meta = {
      boundary_system: "gba-369-2025",
      gba_corporation_id: data.gba_corporation_id,
      gba_ward_no: data.gba_ward_no,
    }
  }
  if (wardNo === null && meta === null) return null
  return { event: "pin_drop", ward_no: wardNo, ward_name: wardName, meta }
}

export async function readAnalyticsBody(body: ReadableStream<Uint8Array> | null): Promise<
  { event: AnalyticsEvent } | { status: 400 | 413 }
> {
  if (!body) return { status: 400 }
  const reader = body.getReader()
  const decoder = new TextDecoder("utf-8", { fatal: true })
  let size = 0
  let json = ""
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 2048) {
        void reader.cancel().catch(() => {})
        return { status: 413 }
      }
      json += decoder.decode(value, { stream: true })
    }
    const event = parseAnalyticsEvent(JSON.parse(json + decoder.decode()))
    return event ? { event } : { status: 400 }
  } catch {
    void reader.cancel().catch(() => {})
    return { status: 400 }
  } finally {
    reader.releaseLock()
  }
}
