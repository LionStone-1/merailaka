import type { Metadata } from "next"
import { Suspense } from "react"
import { BackLink, PageHeader } from "@/components/shared/PageHeader"
import { CivicHelp } from "./CivicHelp"

export const metadata: Metadata = {
  title: "Get help with a civic issue | Merailaka",
  description: "Save your Bengaluru ward, find the right civic complaint channel and keep track of your follow-ups on this device.",
}

export default function CivicHelpPage() {
  return (
    <div className="fixed inset-0 overflow-y-auto bg-paper-canvas text-ink">
      <PageHeader surface="city" back={<BackLink href="/" label="Map" ariaLabel="Back to the Bengaluru map" />} width="4xl" />
      <Suspense fallback={<p className="mx-auto max-w-4xl px-4 py-8">Loading civic help…</p>}>
        <CivicHelp />
      </Suspense>
    </div>
  )
}
