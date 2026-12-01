import { PENDING_REPORT_PHOTOS, pendingPhotoPath, publishReportPhoto, reportPhotoForReview } from "@/lib/report-photos"
import { createClient } from "@supabase/supabase-js"

export const runtime = "nodejs"

function isAuthorized(req: Request): boolean {
  const cronSecret = process.env.CRON_SECRET?.trim()
  if (!cronSecret) return false
  return req.headers.get("authorization") === `Bearer ${cronSecret}`
}

// GET /api/admin/reports?status=pending
export async function GET(req: Request) {
  if (!isAuthorized(req)) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get("status")

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  let query = supabase
    .from("ward_reports")
    .select("id, ward_name, issue_type, description, ai_label, status, photo_url, upvotes, reported_at")
    .order("reported_at", { ascending: false })
    .limit(100)

  if (status && status !== "all") {
    query = query.eq("status", status)
  }

  const { data, error } = await query
  if (error) return Response.json({ error: error.message }, { status: 500 })

  const reports = await Promise.all(data.map(async report => ({
    ...report, photo_url: await reportPhotoForReview(supabase, report.photo_url),
  })))
  return Response.json({ reports })
}

// POST /api/admin/reports { id, action: "approve" }
export async function POST(req: Request) {
  if (!isAuthorized(req)) return Response.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { id, action } = await req.json() as { id: number; action: string }
    if (!id || action !== "approve") return Response.json({ error: "Invalid" }, { status: 400 })

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: report, error: readError } = await supabase.from("ward_reports")
      .select("id, status, photo_url").eq("id", id).maybeSingle()
    if (readError) return Response.json({ error: "Could not load report" }, { status: 500 })
    if (!report) return Response.json({ error: "Report not found" }, { status: 404 })
    if (report.status === "approved") return Response.json({ ok: true, updated: { id, status: report.status } })

    const photoUrl = await publishReportPhoto(supabase, report.photo_url)
    const { data, error } = await supabase.from("ward_reports")
      .update({ status: "approved", moderated_at: new Date().toISOString(), photo_url: photoUrl })
      .eq("id", id).select("id, status").single()
    if (error) return Response.json({ error: "Could not approve report" }, { status: 500 })
    const pending = pendingPhotoPath(report.photo_url)
    if (pending) await supabase.storage.from(PENDING_REPORT_PHOTOS).remove([pending])

    return Response.json({ ok: true, updated: data })
  } catch {
    return Response.json({ error: "Could not approve report" }, { status: 500 })
  }
}
