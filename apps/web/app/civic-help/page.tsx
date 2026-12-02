import type { Metadata } from "next"
import { Suspense } from "react"
import { BackLink, PageHeader } from "@/components/shared/PageHeader"
import { CivicHelp } from "./CivicHelp"

export const metadata: Metadata = {
  title: "Get help with a civic issue | Merailaka",
  description: "Find official complaint channels for Bengaluru and Delhi (MCD), and keep your reference number on this device.",
}

export default function CivicHelpPage() {
  return (
    <div className="fixed inset-0 overflow-y-auto bg-paper-canvas text-ink">
      <PageHeader surface="city" activeSurface={null} context="Civic Help" back={<BackLink href="/" label="Bengaluru map" ariaLabel="Back to the Bengaluru map" />} width="4xl" />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold sm:text-4xl">Get help with a civic issue</h1>
        <Suspense fallback={<p>Loading civic help…</p>}>
          <CivicHelp />
        </Suspense>
      </main>
    </div>
  )
}
