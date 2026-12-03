import type { Metadata } from "next"
import { Suspense } from "react"
import { PageHeader } from "@/components/shared/PageHeader"
import { CivicHelp, CivicHelpHeader } from "./CivicHelp"

export const metadata: Metadata = {
  title: "Get help with a civic issue | Mera Elaka",
  description: "Find official complaint channels for Bengaluru and Delhi, and keep your reference number on this device.",
}

export default function CivicHelpPage() {
  return (
    <div className="fixed inset-0 overflow-y-auto bg-paper-canvas text-ink">
      <Suspense fallback={<PageHeader surface="city" activeSurface={null} context="Civic Help" width="4xl" />}>
        <CivicHelpHeader />
      </Suspense>
      <Suspense fallback={<p className="mx-auto max-w-4xl px-4 py-8">Loading civic help…</p>}>
        <CivicHelp />
      </Suspense>
    </div>
  )
}
