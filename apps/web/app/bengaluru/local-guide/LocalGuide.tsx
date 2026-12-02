"use client"

import Link from "next/link"
import { useState, type ReactNode } from "react"
import wardIdentity from "@/lib/gba-ward-identity.json"
import { directoryDialNumber, directoryIds, directorySources, type DirectorySnapshot } from "@/lib/local-guide-data/directory"
import {
  bmtcWebsite, busStopsNear, findSouthWards, karnatakaRtiPortal, osmPilot, pilotLandmarks,
  procurementPortal, searchPilotWorkOrders, spendingPilot, spendingRtiDraft, southWardDirectory,
} from "@/lib/bengaluru-local-guide"

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
const input = `min-h-11 w-full min-w-0 border border-ink/40 bg-paper px-3 py-2 text-base ${focus}`
const action = `inline-flex min-h-11 items-center border border-ink/40 px-3 py-2 text-sm font-semibold hover:bg-paper-muted ${focus}`
const link = `text-accent underline underline-offset-4 ${focus}`
const panel = "scroll-mt-4 space-y-4 border border-ink/20 bg-paper px-4 py-5 sm:p-6"
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className={link}>
    {children}<span className="sr-only"> (opens in a new tab)</span>
  </a>
}

function WardDirectory() {
  const [query, setQuery] = useState("")
  const wards = findSouthWards(wardIdentity.wards, query)
  const searching = query.trim().length > 0
  const { offices } = southWardDirectory

  return (
    <section id="wards" aria-labelledby="ward-heading" className={panel}>
      <h2 id="ward-heading" className="text-xl font-bold">Find a ward and public office</h2>
      <p className="text-sm text-ink/75">This pilot covers Bengaluru South. A locality can span ward boundaries; check the map before choosing a ward for a specific address.</p>
      <search aria-label="Bengaluru South ward directory" className="space-y-2">
        <label htmlFor="south-ward-query" className="block text-sm font-semibold">Ward name, locality, or ward number</label>
        <input id="south-ward-query" type="search" value={query} maxLength={120} autoComplete="off"
          onChange={event => setQuery(event.target.value)} aria-describedby="south-ward-hint" className={input} />
        <p id="south-ward-hint" className="text-sm text-ink/70">Try Jayanagara, <span lang="kn">ಜಯನಗರ</span>, J.P. Nagar, or South ward 11.</p>
      </search>
      <div role="status" className="text-sm text-ink/75">
        {searching && (wards.length > 0 ? `${wards.length} candidate ${wards.length === 1 ? "ward" : "wards"} in Bengaluru South.` : "No Bengaluru South wards matched. Try a ward name or check the city map.")}
      </div>
      {wards.length > 0 && (
        <ul className="grid gap-x-4 sm:grid-cols-2">
          {wards.map(ward => <li key={ward.ward_no} className="border-b border-ink/15">
            <Link href={`/?gba_corporation=4&gba_ward=${ward.ward_no}`} className={`block py-2.5 text-sm ${link}`}>
              {ward.ward_name} · South Ward {ward.ward_no}
            </Link>
          </li>)}
        </ul>
      )}
      <p className="text-sm"><SourceLink href={southWardDirectory.source}>Ward boundary source</SourceLink>{" · "}<SourceLink href={southWardDirectory.authority}>Greater Bengaluru Authority</SourceLink></p>
      <div className="grid gap-4 border-t border-ink/20 pt-4 text-sm sm:grid-cols-2">
        {offices.map(office => <div key={office.phone}>
          <h3 className="font-semibold">{office.label}</h3>
          <p className="mt-1">{office.service}</p>
          <address className="mt-1 not-italic text-ink/75">{office.address}</address>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
            <a href={`tel:+91${office.phone}`} className={action}>Call {office.phone}</a>
            <SourceLink href={office.source}>{office.sourceLabel}</SourceLink>
          </div>
        </div>)}
      </div>
      <p className="text-xs text-ink/70">Corporation office checked {southWardDirectory.checkedOn}. Confirm before visiting.</p>
    </section>
  )
}

const directoryNotes = {
  "source-unavailable": "The latest check could not reach the official source. Confirm before calling or visiting.",
  "record-unconfirmed": "The latest check could not confirm this entry. Check the official source for current details.",
  "phone-review": "The published number changed and is awaiting review. Check the official source for contact details.",
} as const

function ContactDirectory({ directory }: { directory: DirectorySnapshot }) {
  return (
    <section id="contacts" aria-labelledby="contacts-heading" className={panel}>
      <h2 id="contacts-heading" className="text-xl font-bold">Local contacts and facilities</h2>
      <p className="text-sm text-ink/75">Selected contacts for Jayanagar and Bengaluru South. Confirm office hours before visiting.</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <a href="tel:112" className={action}>Police emergency · Call 112</a>
        <SourceLink href="https://bengaluruurban.nic.in/en/">District emergency information</SourceLink>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {directoryIds.map(id => {
          const source = directorySources[id]
          const { address, phone, verifiedOn, status } = directory.records[id]
          return (
            <li key={id} className="space-y-2 border-t border-ink/20 pt-3 text-sm">
              <h3 className="font-semibold">{source.label}</h3>
              <p>{source.service}</p>
              {address && <address className="not-italic text-ink/75">{address}</address>}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {(status === "verified" || status === "source-unavailable") &&
                  <a href={`tel:${directoryDialNumber(phone)}`} className={action}>Call {phone}</a>}
                {address && (status === "verified" || status === "source-unavailable") &&
                  <SourceLink href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${source.label}, ${address}`)}`}>Find on map</SourceLink>}
                <SourceLink href={source.url}>Official source</SourceLink>
              </div>
              <p className="text-xs text-ink/70">Last verified <time dateTime={verifiedOn}>{verifiedOn}</time>.</p>
              {status !== "verified" && <p className="text-xs text-ink/75">{directoryNotes[status]}</p>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function BusStopFinder() {
  const [landmark, setLandmark] = useState("")
  const stops = busStopsNear(landmark)

  return (
    <section id="bus-stops" aria-labelledby="bus-heading" className={panel}>
      <h2 id="bus-heading" className="text-xl font-bold">Find a bus stop near Jayanagar 4th Block</h2>
      <p id="stop-hint" className="text-sm text-ink/75">Distances are approximate straight-line distances from a selected landmark. They are not walking distances, route advice, or live service information.</p>
      <div className="space-y-2">
        <label htmlFor="bus-landmark" className="block text-sm font-semibold">Choose a landmark</label>
        <select id="bus-landmark" value={landmark} onChange={event => setLandmark(event.target.value)} aria-describedby="stop-hint" className={input}>
          <option value="">Select a landmark</option>
          {pilotLandmarks.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      <p role="status" className="text-sm text-ink/75">{landmark && `${stops.length} mapped stops near the selected landmark.`}</p>
      {stops.length > 0 && (
        <ol className="divide-y divide-ink/20">
          {stops.map(stop => (
            <li key={stop.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 py-3 text-sm">
              <span className="font-semibold">{stop.name} · about {stop.distanceM} m</span>
              <SourceLink href={`https://www.openstreetmap.org/node/${stop.id}`}>View stop on the map</SourceLink>
            </li>
          ))}
        </ol>
      )}
      <p className="text-sm"><SourceLink href={bmtcWebsite}>Check current service with BMTC</SourceLink></p>
      <p className="text-xs text-ink/70">Small map snapshot retrieved {osmPilot.checkedOn}. © <SourceLink href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</SourceLink>, ODbL.</p>
    </section>
  )
}

type WorkOrder = (typeof spendingPilot.orders)[number]

function SpendingGroup({ label, records }: { label: string; records: WorkOrder[] }) {
  if (records.length === 0) return null
  return (
    <div className="border-t border-ink/20 pt-3">
      <h3 className="font-semibold">{label}</h3>
      <ul className="mt-1 divide-y divide-ink/15">
        {records.map(record => <li key={record.id} className="py-2.5 text-sm">
          <p>{record.title}</p>
          <p className="mt-1 text-ink/75">{record.id} · {currency.format(record.amount)} recorded amount</p>
        </li>)}
      </ul>
    </div>
  )
}

function SpendingFinder() {
  const [query, setQuery] = useState("")
  const [period, setPeriod] = useState("")
  const [copyStatus, setCopyStatus] = useState("")
  const { exact, named, wardContext } = searchPilotWorkOrders(query)
  const matches = exact.length + named.length
  const searching = query.trim().length > 0
  const draft = spendingRtiDraft(query, period)

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopyStatus("RTI draft copied.")
    } catch {
      setCopyStatus("Automatic copying was unavailable. Select the draft text and copy it manually.")
    }
  }

  return (
    <section id="spending" aria-labelledby="spending-heading" className={panel}>
      <h2 id="spending-heading" className="text-xl font-bold">Look up historical work orders</h2>
      <p className="text-sm text-ink/75">The pilot contains nine historical work orders from {spendingPilot.area}. A listed amount is not proof of payment, and a ward match does not show work on your street.</p>
      <search aria-label="Historical spending search" className="space-y-2">
        <label htmlFor="work-order-query" className="block text-sm font-semibold">Street, landmark, or work order ID</label>
        <input id="work-order-query" type="search" value={query} onChange={event => { setQuery(event.target.value); setCopyStatus("") }}
          maxLength={160} autoComplete="off" aria-describedby="work-order-hint" className={input} />
        <p id="work-order-hint" className="text-sm text-ink/70">Try Judicial Layout, Hemmigepura, or 198-14-000002.</p>
      </search>
      <p role="status" className="text-sm text-ink/75">
        {searching && (matches ? `${matches} direct ${matches === 1 ? "match" : "matches"} in the pilot.` : "No direct match in this sample. This does not mean no work was ordered.")}
      </p>
      <SpendingGroup label="Exact work order ID" records={exact} />
      <SpendingGroup label="Location named in the work description" records={named} />
      {wardContext.length > 0 && <details className="border-t border-ink/20 pt-3">
        <summary className={`cursor-pointer py-2 text-sm font-semibold ${focus}`}>Same historical ward only ({wardContext.length})</summary>
        <p className="mb-2 text-sm text-ink/75">These work orders are ward context, not street matches or distance-based results.</p>
        <SpendingGroup label="Other historical records" records={wardContext} />
      </details>}
      <p className="text-sm"><SourceLink href={spendingPilot.source}>Historical BBMP work-order source</SourceLink></p>
      <p className="text-sm text-ink/75">Current and corporation-wide tenders are not included here. <SourceLink href={procurementPortal}>Search official Karnataka procurement records</SourceLink>.</p>
      <details className="border-t border-ink/20 pt-3">
        <summary className={`cursor-pointer py-2 font-semibold ${focus}`}>Draft an RTI request for missing records</summary>
        <div className="mt-2 space-y-3 text-sm">
          <p>Use this draft to ask for records, not to report a problem. Confirm the authority and date range before filing. The draft stays on this page unless you copy it.</p>
          <label htmlFor="spending-period" className="block font-semibold">Date range or financial year</label>
          <input id="spending-period" value={period} onChange={event => { setPeriod(event.target.value); setCopyStatus("") }}
            maxLength={80} autoComplete="off" className={input} />
          <pre className="whitespace-pre-wrap break-words bg-paper-muted p-3 text-sm">{draft}</pre>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={action} onClick={() => void copyDraft()}>Copy RTI draft</button>
            <SourceLink href={karnatakaRtiPortal}>Open Karnataka RTI Online</SourceLink>
          </div>
          <p role="status">{copyStatus}</p>
        </div>
      </details>
    </section>
  )
}

export function LocalGuide({ directory }: { directory: DirectorySnapshot }) {
  return <div className="space-y-6"><ContactDirectory directory={directory} /><WardDirectory /><BusStopFinder /><SpendingFinder /></div>
}
