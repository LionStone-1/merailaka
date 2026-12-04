import type { Metadata } from "next"
import Link from "next/link"
import { BackLink, PageHeader } from "@/components/shared/PageHeader"
import { civicCityHref, civicCityNames, type CivicHelpCity } from "@/lib/civic-cities"

export const metadata: Metadata = {
  title: "Civic Help by city | Mera Elaka",
  description: "Find official civic complaint channels in Bengaluru, Delhi, Chennai, Mumbai, Gwalior and Indore.",
}

export default function CivicHelpCitiesPage() {
  const cities = Object.keys(civicCityNames) as CivicHelpCity[]
  return (
    <div className="fixed inset-0 overflow-y-auto bg-paper-canvas text-ink">
      <PageHeader surface="city" activeSurface={null} context="Civic Help"
        back={<BackLink href="/civic-help" label="Civic Help" ariaLabel="Back to Civic Help" />} />
      <main className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold">Civic Help by city</h1>
        <p>Choose the city where the issue happened to find its official complaint channels.</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {cities.map(city => (
            <li key={city}>
              <Link href={civicCityHref(city)} prefetch={false}
                className="flex min-h-11 items-center border border-ink/30 bg-paper px-4 py-3 font-semibold hover:bg-paper-muted">
                {civicCityNames[city]}
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
