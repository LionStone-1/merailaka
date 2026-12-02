"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import wardIdentity from "@/lib/gba-ward-identity.json"
import { bengaluru } from "@/lib/cities/bengaluru"
import { currentWardFeatureAt, currentWardMeta } from "@/lib/current-ward"
import { deadlineFetch } from "@/lib/deadline-fetch"
import { locationProblemCopy, requestDeviceLocation } from "@/lib/ward-location"
import {
  bescomMithraUrl, CIVIC_AREA_STORAGE_KEY, civicContacts, civicIssues, civicWardKey, COMPLAINT_STORAGE_KEY,
  complaintReminderState, findCivicWard, findCivicWardByKey, isFollowUpDate, readComplaints, resolveCivicWard,
  type CivicIssueId, type CivicWard, type SavedComplaint,
} from "@/lib/civic-help"
import { complaintFollowUpDraft, karnatakaGrievances } from "@/lib/complaint-follow-up"

const input = "min-h-11 w-full rounded-none border border-ink/30 bg-paper px-3 py-2 text-ink"
const action = "inline-flex min-h-11 items-center border border-ink/40 bg-paper px-3 py-2 text-sm font-semibold hover:bg-paper-muted"
const panel = "space-y-4 border border-ink/20 bg-paper p-4 sm:p-6"
const officialServiceLinks: Partial<Record<CivicIssueId, { url: string; label: string }>> = {
  garbage: { url: "https://apps.bbmpgov.in/SWM/Home/Forms/swmplan.aspx?Page=Dry", label: "Find a dry-waste collection centre" },
  "power-cut": { url: bescomMithraUrl, label: "Check power disruption information in BESCOM Mithra" },
  "blocked-drain": { url: "https://mausam.imd.gov.in/bengalurums/district_nowcast_bngums.php", label: "Check official Bengaluru rain warnings" },
}
const shortcutIssues = ["no-water", "power-cut", "garbage"] as const
const reminderLabels = { due: "Follow-up due today", overdue: "Follow-up overdue", upcoming: "Follow-up scheduled" }
const followUpDateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" })

export function CivicHelp() {
  const params = useSearchParams()
  const corporation = params.get("gba_corporation")
  const wardNumber = params.get("gba_ward")
  const [issueId, setIssueId] = useState<CivicIssueId | "">("")
  const [wardId, setWardId] = useState<string | null>(null)
  const [savedArea, setSavedArea] = useState<CivicWard>()
  const [areaError, setAreaError] = useState("")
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
    function loadSavedArea() {
      try {
        setSavedArea(findCivicWardByKey(wardIdentity.wards, window.localStorage.getItem(CIVIC_AREA_STORAGE_KEY)))
        setAreaError("")
      } catch {
        setAreaError("This browser is blocking access to your saved area.")
      }
    }

    function loadSavedComplaints() {
      let raw: string | null
      try {
        raw = window.localStorage.getItem(COMPLAINT_STORAGE_KEY)
      } catch {
        setStorage("unavailable")
        return
      }
      try {
        setComplaints(readComplaints(raw))
        setStorage("ready")
      } catch {
        setStorage("invalid")
      }
    }
    const frame = requestAnimationFrame(() => {
      loadSavedArea()
      loadSavedComplaints()
    })
    function onStorage(event: StorageEvent) {
      if (event.key === CIVIC_AREA_STORAGE_KEY || event.key === null) loadSavedArea()
      if (event.key === COMPLAINT_STORAGE_KEY || event.key === null) loadSavedComplaints()
    }
    window.addEventListener("storage", onStorage)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  const issue = civicIssues.find(item => item.id === issueId)
  const defaultWard = resolveCivicWard(wardIdentity.wards, corporation, wardNumber, savedArea)
  const ward = wardId === null ? defaultWard : findCivicWardByKey(wardIdentity.wards, wardId)
  const selectedAreaIsSaved = Boolean(ward && savedArea && civicWardKey(ward) === civicWardKey(savedArea))
  const query = wardQuery.trim().toLowerCase()
  const wardMatches = query ? wardIdentity.wards.filter(item =>
    `${item.ward_name} ${item.corporation} ${item.ward_no}`.toLowerCase().includes(query),
  ).slice(0, 8) : []
  const contact = issue && civicContacts[issue.agency]
  const serviceLink = issue && officialServiceLinks[issue.id]
  const now = new Date()
  const dueCount = complaints.filter(item => {
    const reminder = complaintReminderState(item, now)
    return reminder === "due" || reminder === "overdue"
  }).length
  const details = issue ? [
    issue.label,
    ward && `Ward: ${ward.ward_name}, ${ward.corporation} ${ward.ward_no}`,
    landmark.trim() && `Landmark: ${landmark.trim()}`,
    "Describe the exact location, what happened, and when you noticed it.",
  ].filter(Boolean).join("\n") : ""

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
      setWardId(civicWardKey(matched))
      setWardQuery("")
      setLocationMessage(`Location matched to ${matched.ward_name}.`)
    } catch {
      if (request === locationRequest.current) setLocationMessage(locationProblemCopy("lookup"))
    } finally {
      if (request === locationRequest.current) setLocatingWard(false)
    }
  }

  function updateSavedArea(next?: CivicWard) {
    try {
      if (next) window.localStorage.setItem(CIVIC_AREA_STORAGE_KEY, civicWardKey(next))
      else window.localStorage.removeItem(CIVIC_AREA_STORAGE_KEY)
      setSavedArea(next)
      setAreaError("")
      setStatus(next ? `${next.ward_name} saved as your area.` : "Saved area removed from this browser.")
    } catch {
      setAreaError("Could not change your saved area. You can still choose a ward for this visit.")
    }
  }

  function updateComplaints(update: (items: SavedComplaint[]) => SavedComplaint[]) {
    try {
      const items = readComplaints(window.localStorage.getItem(COMPLAINT_STORAGE_KEY))
      const next = update(items)
      window.localStorage.setItem(COMPLAINT_STORAGE_KEY, JSON.stringify(next))
      setComplaints(next)
      setSaveError("")
      return true
    } catch {
      setSaveError("Could not update saved complaints. You can still use the contact details and copy the reference.")
      return false
    }
  }

  function saveFollowUpDate(id: string, date: string) {
    if (date && !isFollowUpDate(date)) return
    if (updateComplaints(items => items.map(saved => saved.id === id
      ? { ...saved, followUpOn: date || undefined }
      : saved))) setStatus(date ? "Follow-up date saved." : "Follow-up date removed.")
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
      <div className="flex flex-wrap gap-x-4">
        <a href="#choose-issue" className="inline-flex min-h-11 items-center text-accent underline">Choose an issue</a>
        <a href="#my-complaints" className="inline-flex min-h-11 items-center text-accent underline">
          Go to my complaints{dueCount > 0 && ` (${dueCount} to follow up)`}
        </a>
      </div>
      <section id="my-area" className={panel} aria-labelledby="my-area-heading">
        <h2 id="my-area-heading" className="text-xl font-semibold">My area</h2>
        <p className="text-sm text-ink/75">Save a Bengaluru ward on this device to return to it next time. A ward link opens the area it names.</p>
        {savedArea && <div className="flex flex-wrap items-center gap-x-3">
          <p className="text-sm">Saved area: <strong>{savedArea.ward_name}</strong></p>
          {!selectedAreaIsSaved && <button type="button" className={action} onClick={() => {
            cancelLocationLookup()
            setWardId(civicWardKey(savedArea))
            setWardQuery("")
          }}>Use saved area</button>}
          <button type="button" className={action} onClick={() => updateSavedArea()}>Forget saved area</button>
        </div>}
        {areaError && <p role="alert" className="text-sm">{areaError}</p>}
        <fieldset className="min-w-0 space-y-3 border-t border-ink/20 pt-2">
          <legend className="pr-2 font-semibold">Choose a ward <span className="font-normal">(optional)</span></legend>
          <button type="button" className={`${action} disabled:opacity-60`} disabled={locatingWard}
            aria-describedby="civic-location-note" onClick={() => void locateWard()}>
            {locatingWard ? "Finding your ward…" : "Use my location"}
          </button>
          <p id="civic-location-note" className="text-sm text-ink/75">For Bengaluru wards. Your exact location is used in this browser to find your ward.</p>
          <p role="status" className={locationMessage ? "text-sm" : "sr-only"}>{locationMessage}</p>
          {ward && <div className="flex flex-wrap items-center gap-2">
            <p>Ward: {ward.ward_name} ({ward.corporation} {ward.ward_no})</p>
            {!selectedAreaIsSaved && <button type="button" className={action} onClick={() => updateSavedArea(ward)}>Save as my area</button>}
            <button type="button" className={action} onClick={() => { cancelLocationLookup(); setWardId("") }}>Remove ward</button>
          </div>}
          {!defaultWard && (corporation !== null || wardNumber !== null) && !ward &&
            <p className="text-sm">The ward in this link couldn’t be matched. You can search or continue without it.</p>}
          <label className="block space-y-1">
            <span>Search for a ward</span>
            <input className={input} value={wardQuery} onChange={event => { cancelLocationLookup(); setWardQuery(event.target.value) }} autoComplete="off" spellCheck={false} />
          </label>
          {query && (wardMatches.length ? <ul className="space-y-2">
            {wardMatches.map(item => <li key={civicWardKey(item)}>
              <button type="button" className={action} onClick={() => { cancelLocationLookup(); setWardId(civicWardKey(item)); setWardQuery("") }}>
                {item.ward_name} ({item.corporation} {item.ward_no})
              </button>
            </li>)}
          </ul> : <p>No matching wards. You can use a landmark instead.</p>)}
        </fieldset>
      </section>
      <section className={panel} aria-labelledby="choose-issue">
        <h2 id="choose-issue" className="text-xl font-semibold">What happened?</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Common issues">
          {civicIssues.filter(item => shortcutIssues.some(id => id === item.id)).map(item =>
            <button key={item.id} type="button" className={`${action} aria-pressed:border-ink aria-pressed:bg-paper-muted`}
              aria-pressed={issueId === item.id} onClick={() => { setIssueId(item.id); setStatus("") }}>{item.label}</button>
          )}
        </div>
        <label className="block space-y-1">
          <span>Issue</span>
          <select className={input} value={issueId} onChange={event => {
            const item = civicIssues.find(candidate => candidate.id === event.target.value)
            setIssueId(item?.id ?? "")
            setStatus("")
          }}>
            <option value="">Choose an issue</option>
            {civicIssues.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        {issue && <label className="block space-y-1">
          <span>Street or nearby landmark (optional)</span>
          <input className={input} value={landmark} maxLength={180} onChange={event => setLandmark(event.target.value)} autoComplete="off" />
        </label>}
      </section>

      {issue && contact && (
        <section className={panel} aria-labelledby="first-contact">
          <h2 id="first-contact" className="text-xl font-semibold">Suggested first contact</h2>
          <p className="font-semibold">{contact.name}</p>
          <p className="text-sm font-medium">Citywide helpline, not a ward office</p>
          <p className="text-sm">Ask the helpline to confirm who handles the issue at your location and request a complaint reference.</p>
          <div className="flex flex-wrap gap-2">
            <a className={action} href={`tel:${contact.phone}`}>Call {contact.phone}</a>
            <a className={action} href={contact.fileUrl} target="_blank" rel="noreferrer">
              {issue.agency === "municipal" ? "Find the official municipal app" : "Open official complaint form"}
            </a>
            {contact.source !== contact.fileUrl && <a className={action} href={contact.source} target="_blank" rel="noreferrer">View official contact source</a>}
          </div>
          {serviceLink && <p className="text-sm"><a className="text-accent underline" href={serviceLink.url} target="_blank" rel="noreferrer">{serviceLink.label}</a></p>}
          <p className="text-sm text-ink/70">Contact source checked {contact.checkedOn}.</p>
          <pre className="whitespace-pre-wrap break-words bg-paper-muted p-3 text-sm">{details}</pre>
          <button type="button" className={action} onClick={() => void copy(details, "Complaint details copied.")}>Copy complaint details</button>
        </section>
      )}

      <section id="my-complaints" className={panel} aria-labelledby="complaints-heading">
        <h2 id="complaints-heading" className="text-xl font-semibold">My complaints</h2>
        <p className="text-sm">File with the authority first, then save its reference here. References and follow-up dates stay in this browser.</p>
        {dueCount > 0 && <p className="text-sm font-semibold">{dueCount} {dueCount === 1 ? "complaint needs" : "complaints need"} follow-up.</p>}
        {storage === "unavailable" && <p role="alert">This browser is blocking access to saved complaints.</p>}
        {storage === "invalid" && <p role="alert">Saved complaints could not be read. Their stored data has been preserved.</p>}
        <form className="space-y-2" onSubmit={event => {
          event.preventDefault()
          const value = reference.trim()
          if (!issue || !value || storage !== "ready") return
          const item: SavedComplaint = {
            id: crypto.randomUUID(), issue: issue.id, agency: issue.agency, reference: value,
            savedAt: new Date().toISOString(), resolved: false, ...(ward && { wardKey: civicWardKey(ward) }),
          }
          if (updateComplaints(items => [item, ...items])) {
            setReference("")
            setStatus("Complaint reference saved on this device.")
          }
        }}>
          {!issue && <p className="text-sm">Choose an issue above to save a new reference.</p>}
          <label className="block space-y-1">
            <span>Official reference number</span>
            <input className={input} value={reference} maxLength={120} autoComplete="off" onChange={event => setReference(event.target.value)} />
          </label>
          <button className={action + " disabled:opacity-50"} disabled={!issue || !reference.trim() || storage !== "ready"}>Save reference</button>
        </form>
        {saveError && <p role="alert">{saveError}</p>}
        {complaints.length > 0 && <ul className="divide-y divide-ink/20">
          {complaints.map(item => {
            const savedIssue = civicIssues.find(candidate => candidate.id === item.issue)!
            const agency = civicContacts[item.agency]
            const savedWard = findCivicWardByKey(wardIdentity.wards, item.wardKey ?? null)
            const reminder = complaintReminderState(item, now)
            const draft = complaintFollowUpDraft(item, savedWard)
            return (
              <li key={item.id} className="space-y-2 py-4">
                <h3 className="font-semibold">{savedIssue.label}</h3>
                <p className="break-all font-mono">{item.reference}</p>
                <p className="text-sm">{agency.name} · {new Date(item.savedAt).toLocaleDateString("en-IN")}</p>
                {savedWard && <p className="text-sm">Ward: {savedWard.ward_name} ({savedWard.corporation} {savedWard.ward_no})</p>}
                <p className="text-sm">{item.resolved ? "Resolved" : "Open"} · Updated by you</p>
                {reminder && item.followUpOn && <p className="text-sm font-semibold">{reminderLabels[reminder]} · <time dateTime={item.followUpOn}>{followUpDateFormat.format(new Date(item.followUpOn))}</time></p>}
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={action} onClick={() => void copy(item.reference, "Complaint reference copied.")}>Copy reference</button>
                  <a className={action} href={agency.statusUrl} target="_blank" rel="noreferrer">
                    {item.agency === "municipal" ? "Track via the municipal app" : "Check official status"}
                  </a>
                  <a className={action} href={`tel:${agency.phone}`}>Follow up: call {agency.phone}</a>
                  <button type="button" className={action} onClick={() => {
                    if (updateComplaints(items => items.map(saved => saved.id === item.id ? { ...saved, resolved: !saved.resolved } : saved))) {
                      setStatus("Complaint status updated.")
                    }
                  }}>{item.resolved ? "Mark open" : "Mark resolved"}</button>
                  <button type="button" className={action} onClick={() => {
                    if (updateComplaints(items => items.filter(saved => saved.id !== item.id))) setStatus("Saved reference deleted.")
                  }}>Delete</button>
                </div>
                {!item.resolved && <form key={item.followUpOn ?? "no-date"} className="space-y-2" onSubmit={event => {
                  event.preventDefault()
                  saveFollowUpDate(item.id, String(new FormData(event.currentTarget).get("follow-up") ?? ""))
                }}>
                  <label className="block w-fit space-y-1 text-sm">
                    <span className="block">Follow-up date</span>
                    <input className={input} type="date" name="follow-up" defaultValue={item.followUpOn ?? ""} />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button className={action}>Save follow-up date</button>
                    {item.followUpOn && <button type="button" className={action} onClick={() => saveFollowUpDate(item.id, "")}>Remove follow-up date</button>}
                  </div>
                  <p className="text-xs text-ink/75">Due dates appear here when you return.</p>
                </form>}
                {!item.resolved && (
                  <details className="border border-ink/20 px-3">
                    <summary className="cursor-pointer py-3 text-sm font-semibold">Follow-up message and escalation</summary>
                    <div className="space-y-3 pb-3 text-sm">
                      <pre className="whitespace-pre-wrap break-words bg-paper-muted p-3 text-sm">{draft}</pre>
                      <button type="button" className={action} onClick={() => void copy(draft, "Follow-up message copied.")}>Copy follow-up message</button>
                      <p>If the original agency hasn’t resolved the issue after you follow up, you can raise a separate grievance with the relevant department. The state portal gives its own reference; it does not check the status of the number saved here.</p>
                      <a className="text-accent underline" href={karnatakaGrievances.url} target="_blank" rel="noreferrer">Open the {karnatakaGrievances.label}<span className="sr-only"> (opens in a new tab)</span></a>
                      <p className="text-ink/70">Portal checked {karnatakaGrievances.checkedOn}. Merailaka does not send this message or your reference.</p>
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
