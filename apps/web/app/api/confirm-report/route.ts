import { createClient } from "@supabase/supabase-js"
import { enforceRateLimit, makeReportLimiter } from "@/lib/ratelimit"

export const runtime = "nodejs"

export async function POST(req: Request) {
  const limited = await enforceRateLimit(makeReportLimiter, req, "Report confirmation")
  if (limited) return limited

  const body = await req.json().catch(() => null)
  const id = body?.id
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1) {
    return Response.json({ error: "A valid report id is required" }, { status: 400 })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const unavailable = () => Response.json({ error: "Report confirmation is unavailable" }, { status: 503 })
  if (!url || !key) return unavailable()

  try {
    const supabase = createClient(url, key)
    const { data: upvotes, error } = await supabase.rpc("confirm_pending_ward_report", { p_report_id: id })
    if (error) {
      console.error("Report confirmation failed", error.code)
      return unavailable()
    }
    if (upvotes == null) {
      return Response.json({ error: "No pending report found" }, { status: 404 })
    }
    return Response.json({ ok: true, upvotes })
  } catch {
    return unavailable()
  }
}
