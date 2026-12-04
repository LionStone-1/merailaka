import Link from "next/link"
import type { CivicHelpCity } from "@/lib/civic-cities"
import { cityServices, cityServicesEnglish } from "@/lib/city-services"

export function CityLocalServices({ city, language }: { city: CivicHelpCity; language: string }) {
  const services = cityServices[city]
  const local = language !== "en"
  const labels = local ? services : cityServicesEnglish
  const groups = [
    { title: labels.healthcare, links: services.healthLinks },
    { title: labels.daily, links: services.dailyLinks },
  ]

  return (
    <section id="local-services" lang={language} tabIndex={-1} aria-labelledby="local-services-title"
      className="space-y-3 border-t border-ink/20 pt-4 scroll-mt-20">
      <h2 id="local-services-title" className="text-2xl font-semibold">{labels.title}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {groups.map(({ title, links }) => (
          <div key={title} className="border border-ink/20 bg-paper p-3">
            <h3 className="text-lg font-semibold">{title}</h3>
            <ul className="mt-1 divide-y divide-ink/15">
              {links.map(({ href, label, localLabel, detail, localDetail }) => {
                const name = local ? localLabel : label
                const description = local ? localDetail : detail
                const linkStyle = "inline-flex min-h-11 items-center py-1 font-semibold text-accent underline"
                return (
                  <li key={href}>
                    {href.startsWith("/") ? <Link className={linkStyle} href={href}>{name}</Link>
                      : <a className={linkStyle} href={href}>{name}</a>}
                    {description && <p className="pb-2 text-sm text-ink/75">{description}</p>}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
