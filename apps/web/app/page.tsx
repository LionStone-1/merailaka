import { SITE_URL } from "@/lib/site-url"
import type { Metadata } from "next"
import { Suspense } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { cityMapPaths, isStreetMapCity } from "@/lib/city-map-pages"
import HomePage from "@/components/HomePage"

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }

function positiveInteger(value: string | string[] | undefined): number | null {
  const parsed = typeof value === "string" ? Number.parseInt(value, 10) : NaN
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams
  const wardNo   = typeof params.ward === "string" ? params.ward : undefined
  const reportId = typeof params.report === "string" ? params.report : undefined
  const corporationId = positiveInteger(params.gba_corporation)
  const gbaWardNo = positiveInteger(params.gba_ward)

  if (corporationId && gbaWardNo) {
    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
    const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (SUPABASE_URL && SUPABASE_ANON) {
      try {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/gba_wards?gba_corporation_id=eq.${corporationId}&gba_ward_no=eq.${gbaWardNo}&select=gba_ward_name,gba_corporation,gba_ac,gba_population&limit=1`,
          { headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` }, next: { revalidate: 3600 } },
        )
        const rows = await res.json()
        const ward = Array.isArray(rows) ? rows[0] : null
        if (ward) {
          const title = `${ward.gba_ward_name} — Bengaluru ${ward.gba_corporation}`
          const population = ward.gba_population != null ? ` Population: ${Number(ward.gba_population).toLocaleString("en-IN")}.` : ""
          const description = `Ward ${gbaWardNo}${ward.gba_ac ? ` · ${ward.gba_ac}` : ""}.${population} Explore this ward on Mera Elaka.`
          const image = `${SITE_URL}/api/og?gba_corporation=${corporationId}&gba_ward=${gbaWardNo}`
          return {
            title: `${title} | Mera Elaka`,
            description,
            openGraph: { title, description, images: [{ url: image, width: 1200, height: 630 }], type: "website" },
            twitter: { card: "summary_large_image", title, description, images: [image] },
          }
        }
      } catch { /* fall through to default */ }
    }
  }

  if (reportId) {
    // Dynamic OG for shared reports
    const SUPABASE_URL  = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/ward_reports?id=eq.${reportId}&status=eq.approved&select=issue_type,ward_name,ai_label,ai_person,ai_party,description&limit=1`,
        { headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` }, next: { revalidate: 60 } }
      )
      const rows = await res.json()
      const report = Array.isArray(rows) ? rows[0] : null
      if (report) {
        const desc = report.ai_label ?? report.description ?? report.issue_type
        const shortDesc = desc.length > 80 ? desc.substring(0, 77) + "..." : desc
        const title = report.ai_person
          ? `${report.ai_person} (${report.ai_party ?? ""}) - ${shortDesc}`
          : `${shortDesc} - ${report.ward_name ?? "Bengaluru"}`
        return {
          title: `${title} | Mera Elaka`,
          description: desc.length > 160 ? desc.substring(0, 157) + "..." : desc,
          openGraph: {
            title,
            description: desc.length > 160 ? desc.substring(0, 157) + "..." : desc,
            images: [{ url: `${SITE_URL}/api/report-og?id=${reportId}`, width: 1200, height: 630 }],
            type: "article",
          },
          twitter: {
            card: "summary_large_image",
            title,
            images: [`${SITE_URL}/api/report-og?id=${reportId}`],
          },
        }
      }
    } catch { /* fall through to default */ }
  }

  if (wardNo) {
    // Historic ward links predate the GBA boundaries. Keep them working, but
    // name the historical system so an old number is never presented as a
    // current GBA ward number.
    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
    const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (SUPABASE_URL && SUPABASE_ANON) {
      try {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/wards?ward_no=eq.${encodeURIComponent(wardNo)}&city_id=eq.bengaluru&select=ward_name,assembly_constituency&limit=1`,
          { headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` }, next: { revalidate: 3600 } },
        )
        const rows = await res.json()
        const ward = Array.isArray(rows) ? rows[0] : null
        if (ward) {
          const title = `${ward.ward_name} — Historic BBMP Ward ${wardNo}`
          const description = `${ward.assembly_constituency ? `${ward.assembly_constituency} · ` : ""}Historic BBMP ward data for Bengaluru on Mera Elaka.`
          const image = `${SITE_URL}/api/og?ward_no=${encodeURIComponent(wardNo)}`
          return {
            title: `${title} | Mera Elaka`,
            description,
            openGraph: { title, description, images: [{ url: image, width: 1200, height: 630 }], type: "website" },
            twitter: { card: "summary_large_image", title, description, images: [image] },
          }
        }
      } catch { /* fall through to a clear historical fallback */ }
    }
    return {
      title: `Historic BBMP Ward ${wardNo} | Mera Elaka`,
      openGraph: {
        title: `Historic BBMP Ward ${wardNo}`,
        description: "Historic Bengaluru ward data on Mera Elaka.",
        images: [{ url: `${SITE_URL}/api/og?ward_no=${wardNo}`, width: 1200, height: 630 }],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: `Historic BBMP Ward ${wardNo}`,
        description: "Historic Bengaluru ward data on Mera Elaka.",
        images: [`${SITE_URL}/api/og?ward_no=${wardNo}`],
      },
    }
  }

  // Default — no query params
  return {}
}

export default async function Page({ searchParams }: Props) {
  const { city } = await searchParams
  if (typeof city === "string" && (city === "delhi" || isStreetMapCity(city))) redirect(cityMapPaths[city])
  // The surface switcher needs to know which host served this page: on
  // bengaluru.merailaka.vercel.app the link to the national layer is an absolute URL back
  // to the root domain. This route is already dynamic (generateMetadata reads
  // searchParams), so reading a header costs nothing.
  const host = (await headers()).get("host") ?? ""
  return (
    <Suspense>
      <HomePage host={host} />
    </Suspense>
  )
}
