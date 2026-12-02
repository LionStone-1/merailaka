import type { Metadata } from "next"
import Link from "next/link"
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
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold sm:text-4xl">Get help with a civic issue</h1>
        <Suspense fallback={<p>Loading civic help…</p>}>
          <CivicHelp />
        </Suspense>
        <p className="text-sm text-ink/75">Looking for a ward office, a bus stop, or a public work record? <Link className="text-accent underline" href="/bengaluru/local-guide">Open the Bengaluru local guide</Link>.</p>
      </main>
    </div>
  )
}
