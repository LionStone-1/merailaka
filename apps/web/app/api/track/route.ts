import { createClient } from "@supabase/supabase-js"
import { readAnalyticsBody } from "@/lib/analytics-event"
import { enforceRateLimit, makeAnalyticsLimiter } from "@/lib/ratelimit"

export const runtime = "nodejs"

/** Non-blocking page and pin metrics for the public status dashboard. */
export async function POST(req: Request) {
  const limited = await enforceRateLimit(makeAnalyticsLimiter, req, "Activity tracking")
  if (limited) return limited

  const payload = await readAnalyticsBody(req.body)
  if ("status" in payload) return Response.json({ ok: false }, { status: payload.status })

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) {
      console.error("Tracking database is not configured")
      return Response.json({ ok: false }, { status: 503 })
    }
    const supabase = createClient(url, key)
    const event = payload.event
    const { error } = await supabase.from("analytics_events").insert({
      event: event.event,
      ward_no: event.event === "pin_drop" ? event.ward_no : null,
      ward_name: event.event === "pin_drop" ? event.ward_name : null,
      meta: event.event === "pin_drop" ? event.meta : null,
    })
    if (error) {
      console.error("Tracking insert failed", error.code)
      return Response.json({ ok: false }, { status: 503 })
    }
    return Response.json({ ok: true })
  } catch {
    return Response.json({ ok: false }, { status: 503 })
  }
}
