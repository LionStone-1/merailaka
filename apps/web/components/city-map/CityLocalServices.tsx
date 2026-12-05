import Link from "next/link"
import type { CivicHelpCity } from "@/lib/civic-cities"
import { cityContacts, contactDialHref, contactLabels, nationalContactsFor, type CityContact } from "@/lib/city-contacts"
import { cityServices, cityServicesEnglish } from "@/lib/city-services"

type DirectoryLink = CityContact & { detail?: string; localDetail?: string }

const linkStyle = "text-accent underline"

export function CityLocalServices({ city, language }: { city: CivicHelpCity; language: string }) {
  const services = cityServices[city]
  const contacts = cityContacts[city]
  const local = language !== "en"
  const labels = local ? services : cityServicesEnglish
  const actions = contactLabels[local ? contacts.language : "en"]
  const groups = [
    { id: "support", title: actions.support, links: [...nationalContactsFor(contacts.language), contacts.women] },
    { id: "utilities", title: actions.utilities, links: contacts.utilities, hint: contacts.electricityHint ? actions.electricityHint : undefined },
    { id: "health", title: labels.healthcare, links: [
      ...contacts.health,
      ...services.healthLinks.filter(link => !contacts.health.some(contact => contact.href === link.href)),
    ] },
    { id: "offices", title: actions.offices, links: contacts.offices },
    { id: "daily", title: labels.daily, links: [...(contacts.transport ?? []), ...services.dailyLinks] },
  ]

  return (
    <section id="local-services" lang={language} tabIndex={-1} aria-labelledby="local-services-title"
      className="space-y-3 border-t border-ink/20 pt-4 scroll-mt-20">
      <h2 id="local-services-title" className="text-2xl font-semibold">{labels.title}</h2>
      <div className="grid items-start gap-3 sm:grid-cols-2">
        {groups.map(({ id, title, links, hint }) => (
          <section key={id} aria-labelledby={`local-services-${id}`} className="border border-ink/20 bg-paper p-3">
            <h3 id={`local-services-${id}`} className="text-lg font-semibold">{title}</h3>
            {hint && <p className="text-sm text-ink/75">{hint}</p>}
            <ul className="mt-1 divide-y divide-ink/15">
              {links.map((link: DirectoryLink) =>
                <ServiceEntry key={link.label} link={link} localLanguage={contacts.language} local={local}
                  call={actions.call} source={actions.source} />)}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}

function ServiceEntry({ link, localLanguage, local, call, source }: {
  link: DirectoryLink
  localLanguage: string
  local: boolean
  call: string
  source: string
}) {
  const { href, label, localLabel, phone, detail, localDetail } = link
  const name = local ? localLabel : label
  const nameLanguage = local ? localLanguage : "en"
  const description = local ? localDetail : detail
  const names = <>
    <span lang={nameLanguage} className="block font-semibold">{name}</span>
    <span lang={local ? "en" : localLanguage} className="block text-sm">{local ? label : localLabel}</span>
  </>
  const directoryLinkStyle = `block min-h-11 py-1 ${linkStyle}`
  const actionsStyle = `inline-flex min-h-11 items-center ${linkStyle}`

  return (
    <li className="py-1">
      {phone ? <>
        <p className="pt-1">{names}</p>
        <div className="flex flex-wrap gap-x-4 text-sm">
          <a className={actionsStyle + " font-semibold tabular-nums"} href={contactDialHref(phone)}
            aria-label={`${call} ${name} ${phone}`}>{call} {phone}</a>
          <a className={actionsStyle} href={href}>
            {source}<span className="sr-only"> <span lang={nameLanguage}>{name}</span></span>
          </a>
        </div>
      </> : href.startsWith("/")
        ? <Link className={directoryLinkStyle} href={href}>{names}</Link>
        : <a className={directoryLinkStyle} href={href}>{names}</a>}
      {description && <p className="pb-2 text-sm text-ink/75">{description}</p>}
    </li>
  )
}
