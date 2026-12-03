"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { BackLink, PageHeader } from "@/components/shared/PageHeader"
import wardIdentity from "@/lib/gba-ward-identity.json"
import { bengaluru } from "@/lib/cities/bengaluru"
import { complaintFollowUpDraft, karnatakaGrievances } from "@/lib/complaint-follow-up"
import { currentWardFeatureAt, currentWardMeta } from "@/lib/current-ward"
import { deadlineFetch } from "@/lib/deadline-fetch"
import { locationProblemCopy, requestDeviceLocation } from "@/lib/ward-location"
import { civicCityOptions, civicContacts, civicIssues, findCivicWard, readComplaints, resolveCivicCity, type CivicCity, type CivicIssueId, type CivicWard, type SavedComplaint } from "@/lib/civic-help"
import { delhiAreas, delhiComplaintChannel, delhiContacts, pwdRoadInventoryUrl, resolveDelhiComplaintAgency, type DelhiAssetOwner, type DelhiJurisdiction } from "@/lib/delhi-civic"

const input = "min-h-11 w-full rounded-none border border-ink/30 bg-paper px-3 py-2 text-ink"
const action = "inline-flex min-h-11 items-center border border-ink/40 bg-paper px-3 py-2 text-sm font-semibold hover:bg-paper-muted"
const panel = "space-y-4 border border-ink/20 bg-paper p-4 sm:p-6"
const wardKey = (ward: CivicWard) => `${ward.corporation_id}:${ward.ward_no}`

export function CivicHelpHeader() {
  const isDelhi = resolveCivicCity(useSearchParams().get("city")) === "delhi"
  const mapLabel = isDelhi ? "Delhi map" : "Bengaluru map"
  return (
    <PageHeader surface={isDelhi ? "delhi" : "city"} activeSurface={null} context="Civic Help"
      back={<BackLink href={isDelhi ? "/delhi" : "/"} label={mapLabel} ariaLabel={`Back to the ${mapLabel}`} />} width="4xl" />
  )
}

export function CivicHelp() {
  const params = useSearchParams()
  const city = resolveCivicCity(params.get("city"))
  const corporation = params.get("gba_corporation")
  const wardNo = params.get("gba_ward")
  const initialWard = city === "bengaluru" ? findCivicWard(wardIdentity.wards, corporation, wardNo) : undefined

  return (
    <>
      <nav aria-label="Civic Help cities" className="flex flex-wrap gap-2">
        <Link href="/civic-help" className={action + " aria-[current=page]:underline"} aria-current={city === "bengaluru" ? "page" : undefined}>Bengaluru</Link>
        <Link href="/civic-help?city=delhi" className={action + " aria-[current=page]:underline"} aria-current={city === "delhi" ? "page" : undefined}>{civicCityOptions("delhi").label}</Link>
      </nav>
      <CivicHelpForm
        key={city}
        city={city}
        initialWard={initialWard}
        unmatchedWard={city === "bengaluru" && !initialWard && (corporation !== null || wardNo !== null)}
      />
    </>
  )
}

function CivicHelpForm({ city, initialWard, unmatchedWard }: {
  city: CivicCity
  initialWard?: CivicWard
  unmatchedWard: boolean
}) {
  const { storageKey, wardLookupUrl } = civicCityOptions(city)
  const isBengaluru = city === "bengaluru"
  const [issueId, setIssueId] = useState<CivicIssueId | "">("")
  const [area, setArea] = useState<DelhiJurisdiction>("unknown")
  const [owner, setOwner] = useState<DelhiAssetOwner>("unknown")
  const [wardId, setWardId] = useState<string | null>(null)
  const [wardQuery, setWardQuery] = useState("")
  const [locatingWard, setLocatingWard] = useState(false)
  const [locationMessage, setLocationMessage] = useState("")
  const locationRequest = useRef(0)
  const [landmark, setLandmark] = useState("")
  const [reference, setReference] = useState("")
  const [complaints, setComplaints] = useState<SavedComplaint[]>([])
  const [storage, setStorage] = useState<"loading" | "ready" | "unavailable" | "invalid">("loading")
  const [saveError, setSaveError] = useState("")
  const [status, setStatus] = useState("")

  useEffect(() => {
    function loadSavedComplaints() {
      let raw: string | null
      try {
        raw = window.localStorage.getItem(storageKey)
      } catch {
        setStorage("unavailable")
        return
      }
      try {
        setComplaints(readComplaints(raw, city))
        setStorage("ready")
      } catch {
        setStorage("invalid")
      }
    }
    const frame = requestAnimationFrame(loadSavedComplaints)
    function onStorage(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) loadSavedComplaints()
    }
    window.addEventListener("storage", onStorage)
    return () => {
      cancelAnimationFrame(frame)
      locationRequest.current += 1
      window.removeEventListener("storage", onStorage)
    }
  }, [city, storageKey])

  const issue = civicIssues.find(item => item.id === issueId)
  const ward = wardId === null ? initialWard : wardIdentity.wards.find(item => wardKey(item) === wardId)
  const query = wardQuery.trim().toLowerCase()
  const wardMatches = query ? wardIdentity.wards.filter(item =>
    `${item.ward_name} ${item.corporation} ${item.ward_no}`.toLowerCase().includes(query),
  ).slice(0, 8) : []
  const isWater = issueId === "water-leak" || issueId === "sewage"
  const isRoadOrLight = issueId === "pothole" || issueId === "streetlight"
  const agency = issue && (isBengaluru ? issue.agency : resolveDelhiComplaintAgency(issue.id, area, owner))
  const channel = agency ? delhiComplaintChannel(agency) : undefined
  const contact = agency ? civicContacts[agency] : undefined
  const ownerOptions: { id: DelhiAssetOwner; label: string }[] = isWater ? [
    { id: "unknown", label: "Not sure / another provider" },
    { id: "djb", label: "Delhi Jal Board (DJB)" },
  ] : [
    { id: "unknown", label: "Not sure / another authority" },
    ...(area === "unknown" ? [] : [{ id: "municipality" as const, label: delhiContacts[area].name }]),
    { id: "pwd", label: "Delhi Public Works Department (PWD)" },
  ]
  const details = issue ? [
    issue.label,
    ward && `Ward: ${ward.ward_name}, ${ward.corporation} ${ward.ward_no}`,
    landmark.trim() && `Landmark: ${landmark.trim()}`,
    "Describe the exact location, what happened, and when you noticed it.",
  ].filter(Boolean).join("\n") : ""

  function clearDelhiDraft() {
    setReference("")
    setLandmark("")
    setStatus("")
  }

  function cancelLocationLookup() {
    locationRequest.current += 1
    setLocatingWard(false)
    setLocationMessage("")
  }

  async function locateWard() {
    const request = ++locationRequest.current
    setLocatingWard(true)
    setLocationMessage("Finding your Bengaluru ward…")
    try {
      const location = await requestDeviceLocation(navigator)
      if (request !== locationRequest.current) return
      if ("problem" in location) {
        setLocationMessage(`${locationProblemCopy(location.problem)} You can search by ward name instead.`)
        return
      }
      const response = await deadlineFetch(10_000)(bengaluru.geojsonUrl)
      if (!response.ok) throw new Error("Ward boundaries unavailable")
      const { features }: { features: GeoJSON.Feature[] } = await response.json()
      if (request !== locationRequest.current) return
      if (!Array.isArray(features) || !features.length) throw new Error("Ward boundaries unavailable")
      const feature = currentWardFeatureAt(features, location.lat, location.lng)
      if (!feature) {
        setLocationMessage(`${locationProblemCopy("outside")} You can search by ward name instead.`)
        return
      }
      const meta = currentWardMeta(feature)
      const matched = findCivicWard(wardIdentity.wards, String(meta?.gba_corporation_id), String(meta?.gba_ward_no))
      if (!matched) throw new Error("Ward identity not found")
      setWardId(wardKey(matched))
      setWardQuery("")
      setLocationMessage(`Location matched to ${matched.ward_name}.`)
    } catch {
      if (request === locationRequest.current) setLocationMessage(locationProblemCopy("lookup"))
    } finally {
      if (request === locationRequest.current) setLocatingWard(false)
    }
  }

  function updateComplaints(update: (items: SavedComplaint[]) => SavedComplaint[]) {
    try {
      const items = readComplaints(window.localStorage.getItem(storageKey), city)
      const next = update(items)
      window.localStorage.setItem(storageKey, JSON.stringify(next))
      setComplaints(next)
      setSaveError("")
      return true
    } catch {
      setSaveError("Could not update saved complaints. You can still use the contact details and copy the reference.")
      return false
    }
  }

  async function copy(value: string, message: string) {
    try {
      await navigator.clipboard.writeText(value)
      setStatus(message)
    } catch {
      setStatus("Could not copy automatically. Select and copy the text on this page.")
    }
  }

  return (
    <>
      {wardLookupUrl && (
        <section className={panel} aria-labelledby="delhi-coverage">
          <h2 id="delhi-coverage" className="text-xl font-semibold">Which authority serves the area?</h2>
          <p id="delhi-area-note">Choose the municipal body only if you know it. A Lok Sabha constituency does not establish municipal jurisdiction or who maintains a road, light or pipe.</p>
          <fieldset aria-describedby="delhi-area-note">
            <legend className="sr-only">Delhi municipal area</legend>
            {delhiAreas.map(option => <label key={option.id} className="flex min-h-12 w-fit items-center gap-2">
              <input type="radio" name="delhi-area" checked={area === option.id} onChange={() => {
                setArea(option.id)
                setOwner("unknown")
                clearDelhiDraft()
              }} />
              {option.label}
            </label>)}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <a className={action} href={wardLookupUrl} target="_blank" rel="noreferrer">Check MCD wards and zones</a>
            <a className={action} href={delhiContacts.ndmc.source} target="_blank" rel="noreferrer">Ask NDMC about coverage</a>
            <a className={action} href={delhiContacts.cantonment.source} target="_blank" rel="noreferrer">Check with Delhi Cantonment</a>
          </div>
        </section>
      )}
      <a href="#my-complaints" className="inline-flex min-h-11 items-center text-accent underline">Go to my complaints</a>
      <section className={panel} aria-labelledby="choose-issue">
        <h2 id="choose-issue" className="text-xl font-semibold">What happened?</h2>
        <label className="block space-y-1">
          <span>Issue</span>
          <select className={input} value={issueId} onChange={event => {
            const item = civicIssues.find(candidate => candidate.id === event.target.value)
            setIssueId(item?.id ?? "")
            if (isBengaluru) setStatus("")
            else {
              setOwner("unknown")
              clearDelhiDraft()
            }
          }}>
            <option value="">Choose an issue</option>
            {civicIssues.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        {isBengaluru ? (
          <fieldset className="min-w-0 space-y-3 border-t border-ink/20 pt-2">
            <legend className="pr-2 font-semibold">Where is the issue? <span className="font-normal">(optional)</span></legend>
            <button type="button" className={`${action} disabled:opacity-60`} disabled={locatingWard}
              aria-describedby="civic-location-note" onClick={() => void locateWard()}>
              {locatingWard ? "Finding your ward…" : "Use my location"}
            </button>
            <p id="civic-location-note" className="text-sm text-ink/75">For Bengaluru wards. Your exact location is used in this browser to find your ward.</p>
            <p role="status" className={locationMessage ? "text-sm" : "sr-only"}>{locationMessage}</p>
            {ward && <div className="flex flex-wrap items-center gap-2">
              <p>Ward: {ward.ward_name} ({ward.corporation} {ward.ward_no})</p>
              <button type="button" className={action} onClick={() => { cancelLocationLookup(); setWardId("") }}>Remove ward</button>
            </div>}
            {unmatchedWard && !ward &&
              <p className="text-sm">The ward in this link couldn’t be matched. You can search or continue without it.</p>}
            <label className="block space-y-1">
              <span>Search for a ward</span>
              <input className={input} value={wardQuery} onChange={event => { cancelLocationLookup(); setWardQuery(event.target.value) }} autoComplete="off" spellCheck={false} />
            </label>
            {query && (wardMatches.length ? <ul className="space-y-2">
              {wardMatches.map(item => <li key={wardKey(item)}>
                <button type="button" className={action} onClick={() => { cancelLocationLookup(); setWardId(wardKey(item)); setWardQuery("") }}>
                  {item.ward_name} ({item.corporation} {item.ward_no})
                </button>
              </li>)}
            </ul> : <p>No matching wards. You can use a landmark instead.</p>)}
            <label className="block space-y-1">
              <span>Street or nearby landmark</span>
              <input className={input} value={landmark} maxLength={180} onChange={event => setLandmark(event.target.value)} autoComplete="off" />
            </label>
          </fieldset>
        ) : (
          <>
            {(isRoadOrLight || isWater) && <fieldset className="min-w-0 border-t border-ink/20 pt-2" aria-describedby="delhi-owner-note">
              <legend className="pr-2 font-semibold">Who maintains it?</legend>
              <p id="delhi-owner-note" className="text-sm">Choose only if you know who maintains this asset. Being in a municipal area does not mean that its municipal body maintains every asset there.</p>
              {ownerOptions.map(option => <label key={option.id} className="flex min-h-12 w-fit items-center gap-2">
                <input type="radio" name="delhi-owner" checked={owner === option.id} onChange={() => {
                  setOwner(option.id)
                  clearDelhiDraft()
                }} />
                {option.label}
              </label>)}
            </fieldset>}
            {issue && !contact && <div className="space-y-2 text-sm">
              <p role="status">No agency suggested. {issueId === "garbage" ? "Confirm the municipal area above." : "Confirm who maintains the asset before filing."}</p>
              {isRoadOrLight && <a className="inline-flex min-h-11 items-center text-accent underline" href={pwdRoadInventoryUrl} target="_blank" rel="noreferrer">Check the PWD road inventory</a>}
              {isWater && <a className="inline-flex min-h-11 items-center text-accent underline" href={delhiContacts.djb.source} target="_blank" rel="noreferrer">Check Delhi Jal Board’s water and sewer guidance</a>}
            </div>}
            {contact && <label className="block space-y-1">
              <span>Street or nearby landmark (optional; for your copy only)</span>
              <input className={input} value={landmark} maxLength={180} onChange={event => setLandmark(event.target.value)} autoComplete="off" />
            </label>}
          </>
        )}
      </section>

      {issue && contact && (
        <section className={panel} aria-labelledby="first-contact">
          <h2 id="first-contact" className="text-xl font-semibold">Suggested first contact</h2>
          <p className="font-semibold">{contact.name}</p>
          {isBengaluru && <p className="text-sm font-medium">Citywide helpline, not a ward office</p>}
          <p className="text-sm">{isBengaluru ? "Ask the helpline to confirm who handles the issue at your location and request a complaint reference." : "Confirm that the agency handles this issue at your location. File with the agency directly and keep the reference it gives you."}</p>
          <div className="flex flex-wrap gap-2">
            {contact.phone && <a className={action} href={`tel:${contact.phone}`}>Call {contact.phone}</a>}
            {contact.source !== channel?.portalUrl && <a className={action} href={contact.source} target="_blank" rel="noreferrer">View official contact source</a>}
            {channel && <a className={action} href={channel.portalUrl} target="_blank" rel="noreferrer">{channel.portalLabel}</a>}
          </div>
          <p className="text-sm text-ink/70">Contact source checked {contact.checkedOn}.</p>
          <pre className="whitespace-pre-wrap break-words bg-paper-muted p-3 text-sm">{details}</pre>
          <button type="button" className={action} onClick={() => void copy(details, "Complaint details copied.")}>Copy complaint details</button>
        </section>
      )}

      <section id="my-complaints" className={panel} aria-labelledby="complaints-heading">
        <h2 id="complaints-heading" className="text-xl font-semibold">My complaints</h2>
        <p className="text-sm">File with the authority first, then save its reference here. Saved references stay in this browser and can be removed by clearing site data.{!isBengaluru && " Status changes here are manual and do not update your official complaint."}</p>
        {storage === "unavailable" && <p role="alert">This browser is blocking access to saved complaints.</p>}
        {storage === "invalid" && <p role="alert">Saved complaints could not be read. Their stored data has been preserved.</p>}
        <form className="space-y-2" onSubmit={event => {
          event.preventDefault()
          const value = reference.trim()
          if (!issue || !agency || !value || storage !== "ready") return
          const item = { id: crypto.randomUUID(), issue: issue.id, agency, reference: value, savedAt: new Date().toISOString(), resolved: false }
          if (updateComplaints(items => [item, ...items])) {
            setReference("")
            setStatus("Complaint reference saved on this device.")
          }
        }}>
          {!issue && <p className="text-sm">Choose an issue above to save a new reference.</p>}
          {issue && !agency && <p className="text-sm">Confirm the responsible agency above to save a reference.</p>}
          {!isBengaluru && contact && <p className="text-sm">Save a reference from {contact.name}.</p>}
          <label className="block space-y-1">
            <span>Official reference number</span>
            <input className={input} value={reference} maxLength={120} autoComplete="off" disabled={!isBengaluru && !agency} onChange={event => setReference(event.target.value)} />
          </label>
          <button className={action + " disabled:opacity-50"} disabled={!agency || !reference.trim() || storage !== "ready"}>Save reference</button>
        </form>
        {saveError && <p role="alert">{saveError}</p>}
        {complaints.length > 0 && <ul className="divide-y divide-ink/20">
          {complaints.map(item => {
            const savedIssue = civicIssues.find(candidate => candidate.id === item.issue)!
            const savedChannel = delhiComplaintChannel(item.agency)
            const savedContact = civicContacts[item.agency]
            return (
              <li key={item.id} className="space-y-2 py-4">
                <h3 className="font-semibold">{savedIssue.label}</h3>
                <p className="break-all font-mono">{item.reference}</p>
                <p className="text-sm">{savedContact.name} · {new Date(item.savedAt).toLocaleDateString("en-IN")}</p>
                <p className="text-sm">{item.resolved ? "Resolved" : "Open"} · Updated by you</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={action} onClick={() => void copy(item.reference, "Complaint reference copied.")}>Copy reference</button>
                  {savedContact.phone && <a className={action} href={`tel:${savedContact.phone}`}>Follow up: call {savedContact.phone}</a>}
                  {savedChannel && <a className={action} href={savedChannel.portalUrl} target="_blank" rel="noreferrer">{savedChannel.portalLabel}</a>}
                  <button type="button" className={action} onClick={() => {
                    if (updateComplaints(items => items.map(saved => saved.id === item.id ? { ...saved, resolved: !saved.resolved } : saved))) {
                      setStatus("Complaint status updated.")
                    }
                  }}>{item.resolved ? "Mark open" : "Mark resolved"}</button>
                  <button type="button" className={action} onClick={() => {
                    if (updateComplaints(items => items.filter(saved => saved.id !== item.id))) setStatus("Saved reference deleted.")
                  }}>Delete</button>
                </div>
                {!item.resolved && (
                  <details className="border border-ink/20 px-3">
                    <summary className="cursor-pointer py-3 text-sm font-semibold">{isBengaluru ? "Follow-up message and escalation" : "Follow-up message"}</summary>
                    <div className="space-y-3 pb-3 text-sm">
                      <pre className="whitespace-pre-wrap break-words bg-paper-muted p-3 text-sm">{complaintFollowUpDraft(item)}</pre>
                      <button type="button" className={action} onClick={() => void copy(complaintFollowUpDraft(item), "Follow-up message copied.")}>Copy follow-up message</button>
                      {isBengaluru ? <>
                        <p>If the original agency hasn’t resolved the issue after you follow up, you can raise a separate grievance with the relevant department. The state portal gives its own reference; it does not check the status of the number saved here.</p>
                        <a className="text-accent underline" href={karnatakaGrievances.url} target="_blank" rel="noreferrer">Open the {karnatakaGrievances.label}<span className="sr-only"> (opens in a new tab)</span></a>
                        <p className="text-ink/70">Portal checked {karnatakaGrievances.checkedOn}. Merailaka does not send this message or your reference.</p>
                      </> : <p className="text-ink/70">Use the reference with the agency that issued it. Merailaka does not send this message or your reference.</p>}
                    </div>
                  </details>
                )}
              </li>
            )
          })}
        </ul>}
      </section>
      <p role="status" className="sticky bottom-2 w-fit max-w-full bg-paper px-2 text-sm">{status}</p>
    </>
  )
}
