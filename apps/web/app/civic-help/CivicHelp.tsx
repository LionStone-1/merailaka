"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useCityLanguage } from "@/lib/use-city-language"
import { delhiHindi } from "@/lib/delhi-hindi"
import { BackLink, PageHeader } from "@/components/shared/PageHeader"
import { civicCityOptions } from "@/lib/civic-help"
import { civicCityNames, resolveCivicHelpCity } from "@/lib/civic-cities"
import { cityMapPaths } from "@/lib/city-map-pages"
import { CivicCityPicker } from "./CivicCityPicker"
import { delhiAreas, delhiContacts, delhiFollowUpDraft, delhiIssues, pwdRoadInventoryUrl, readDelhiComplaints, resolveDelhiComplaintAgency, type DelhiAssetOwner, type DelhiIssueId, type DelhiJurisdiction, type DelhiSavedComplaint } from "@/lib/delhi-civic"
import { LocalCivicHelp } from "./LocalCivicHelp"

const input = "min-h-11 w-full rounded-none border border-ink/30 bg-paper px-3 py-2 text-ink"
const action = "inline-flex min-h-11 items-center border border-ink/40 bg-paper px-3 py-2 text-sm font-semibold hover:bg-paper-muted"
const panel = "space-y-4 border border-ink/20 bg-paper p-4 sm:p-6"
export function CivicHelpHeader() {
  const city = resolveCivicHelpCity(useSearchParams().get("city"))
  const mapLabel = `${civicCityNames[city]} map`
  return (
    <PageHeader surface={city === "delhi" ? "delhi" : "city"} activeSurface={null} context="Civic Help"
      back={<BackLink href={cityMapPaths[city]} label="Map" ariaLabel={`Back to the ${mapLabel}`} />} width="4xl" />
  )
}

export function CivicHelp() {
  const city = resolveCivicHelpCity(useSearchParams().get("city"))

  return city === "delhi" ? <DelhiCivicHelp /> : <LocalCivicHelp key={city} city={city} />
}

function DelhiCivicHelp() {
  const { useLocalLanguage: hindi, changeLocalLanguage } = useCityLanguage("delhi", "hi")
  const t = (text: string) => hindi ? delhiHindi[text] ?? text : text
  const { storageKey, wardLookupUrl } = civicCityOptions("delhi")
  const [issueId, setIssueId] = useState<DelhiIssueId | "">("")
  const [area, setArea] = useState<DelhiJurisdiction>("unknown")
  const [owner, setOwner] = useState<DelhiAssetOwner>("unknown")
  const [landmark, setLandmark] = useState("")
  const [reference, setReference] = useState("")
  const [complaints, setComplaints] = useState<DelhiSavedComplaint[]>([])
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
        setComplaints(readDelhiComplaints(raw))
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
      window.removeEventListener("storage", onStorage)
    }
  }, [storageKey])

  const issue = delhiIssues.find(item => item.id === issueId)
  const isWater = issueId === "water-leak" || issueId === "sewage"
  const isRoadOrLight = issueId === "pothole" || issueId === "streetlight"
  const agency = issue && resolveDelhiComplaintAgency(issue.id, area, owner)
  const contact = agency ? delhiContacts[agency] : undefined
  const ownerOptions: { id: DelhiAssetOwner; label: string }[] = isWater ? [
    { id: "unknown", label: "Not sure / another provider" },
    { id: "djb", label: "Delhi Jal Board (DJB)" },
  ] : [
    { id: "unknown", label: "Not sure / another authority" },
    ...(area === "unknown" ? [] : [{ id: "municipality" as const, label: delhiContacts[area].name }]),
    { id: "pwd", label: "Delhi Public Works Department (PWD)" },
  ]
  const details = issue ? [
    t(issue.label),
    landmark.trim() && `Landmark: ${landmark.trim()}`,
    t("Describe the exact location, what happened, and when you noticed it."),
  ].filter(Boolean).join("\n") : ""

  function clearDelhiDraft() {
    setReference("")
    setLandmark("")
    setStatus("")
  }

  function updateComplaints(update: (items: DelhiSavedComplaint[]) => DelhiSavedComplaint[]) {
    try {
      const items = readDelhiComplaints(window.localStorage.getItem(storageKey))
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
    <main lang={hindi ? "hi" : "en"} className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold sm:text-4xl">{t("Get help with a civic issue")}</h1>
      <div className="flex flex-wrap items-start gap-3">
        <div className="w-full max-w-xs"><CivicCityPicker city="delhi" t={t} /></div>
        <div role="group" aria-label={t("Language")} className="flex gap-2 self-start pt-6">
          <button type="button" lang="en" aria-pressed={!hindi} className={action + " aria-pressed:bg-paper-muted"} onClick={() => changeLocalLanguage(false)}>English</button>
          <button type="button" lang="hi" aria-pressed={hindi} className={action + " aria-pressed:bg-paper-muted"} onClick={() => changeLocalLanguage(true)}>हिन्दी</button>
        </div>
      </div>
      <a href="#my-complaints" className="inline-flex min-h-11 items-center text-accent underline">{t("Go to my complaints")}</a>
      <section className={panel} aria-labelledby="choose-issue">
        <h2 id="choose-issue" className="text-xl font-semibold">{t("What happened?")}</h2>
        <label className="block space-y-1">
          <span>{t("Issue")}</span>
          <select className={input} value={issueId} onChange={event => {
            const item = delhiIssues.find(candidate => candidate.id === event.target.value)
            setIssueId(item?.id ?? "")
            setOwner("unknown")
            clearDelhiDraft()
          }}>
            <option value="">{t("Choose an issue")}</option>
            {delhiIssues.map(item => <option key={item.id} value={item.id}>{t(item.label)}</option>)}
          </select>
        </label>
        {issue && !isWater && wardLookupUrl && (
          <div className="space-y-2 border-t border-ink/20 pt-2" aria-labelledby="delhi-coverage">
            <h3 id="delhi-coverage" className="font-semibold">{t("Which authority serves the area?")}</h3>
            <p id="delhi-area-note">{t("Choose the municipal body only if you know it. A Lok Sabha constituency does not establish municipal jurisdiction or who maintains a road, light or pipe.")}</p>
            <fieldset aria-describedby="delhi-area-note">
              <legend className="sr-only">{t("Delhi municipal area")}</legend>
              {delhiAreas.map(option => <label key={option.id} className="flex min-h-12 w-fit items-center gap-2">
                <input type="radio" name="delhi-area" checked={area === option.id} onChange={() => {
                  setArea(option.id)
                  setOwner("unknown")
                  clearDelhiDraft()
                }} />
                {t(option.label)}
              </label>)}
            </fieldset>
            <details>
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">{t("Help finding the municipal area")}</summary>
              <div className="flex flex-wrap gap-2">
                <a className={action} href={wardLookupUrl} target="_blank" rel="noreferrer">{t("Check MCD wards and zones")}</a>
                <a className={action} href={delhiContacts.ndmc.source} target="_blank" rel="noreferrer">{t("Ask NDMC about coverage")}</a>
                <a className={action} href={delhiContacts.cantonment.source} target="_blank" rel="noreferrer">{t("Check with Delhi Cantonment")}</a>
              </div>
            </details>
          </div>
        )}
        {(isRoadOrLight || isWater) && <fieldset className="min-w-0 border-t border-ink/20 pt-2" aria-describedby="delhi-owner-note">
          <legend className="pr-2 font-semibold">{t("Who maintains it?")}</legend>
          <p id="delhi-owner-note" className="text-sm">{t("Choose only if you know who maintains this asset. Being in a municipal area does not mean that its municipal body maintains every asset there.")}</p>
          {ownerOptions.map(option => <label key={option.id} className="flex min-h-12 w-fit items-center gap-2">
            <input type="radio" name="delhi-owner" checked={owner === option.id} onChange={() => {
              setOwner(option.id)
              clearDelhiDraft()
            }} />
            {t(option.label)}
          </label>)}
        </fieldset>}
        {issue && !contact && <div className="space-y-2 text-sm">
          <p role="status">{t("No agency suggested.")} {t(issueId === "garbage" ? "Choose the municipal area to find the official channel." : "Confirm who maintains the asset before filing.")}</p>
          {isRoadOrLight && <a className="inline-flex min-h-11 items-center text-accent underline" href={pwdRoadInventoryUrl} target="_blank" rel="noreferrer">{t("Check the PWD road inventory")}</a>}
          {isWater && <a className="inline-flex min-h-11 items-center text-accent underline" href={delhiContacts.djb.source} target="_blank" rel="noreferrer">{t("Check Delhi Jal Board’s water and sewer guidance")}</a>}
        </div>}
        {contact && <label className="block space-y-1">
          <span>{t("Street or nearby landmark (optional; for your copy only)")}</span>
          <input className={input} value={landmark} maxLength={180} onChange={event => setLandmark(event.target.value)} autoComplete="off" />
        </label>}
      </section>

      {issue && contact && (
        <section className={panel} aria-labelledby="first-contact">
          <h2 id="first-contact" className="text-xl font-semibold">{t("Suggested first contact")}</h2>
          <p className="font-semibold">{t(contact.name)}</p>
          <p className="text-sm">{t("Confirm that the agency handles this issue at your location. File with the agency directly and keep the reference it gives you.")}</p>
          <div className="flex flex-wrap gap-2">
            {contact.phone && <a className={action} href={`tel:${contact.phone}`}>{t("Call")} {contact.phone}</a>}
            {contact.source !== contact.portalUrl && <a className={action} href={contact.source} target="_blank" rel="noreferrer">{t("View official contact source")}</a>}
            <a className={action} href={contact.portalUrl} target="_blank" rel="noreferrer">{t(contact.portalLabel)}</a>
          </div>
          <p className="text-sm text-ink/70">{t("Contact source checked")} {contact.checkedOn}.</p>
          <pre className="whitespace-pre-wrap break-words bg-paper-muted p-3 text-sm">{details}</pre>
          <button type="button" className={action} onClick={() => void copy(details, "Complaint details copied.")}>{t("Copy complaint details")}</button>
        </section>
      )}

      <section id="my-complaints" className={panel} aria-labelledby="complaints-heading">
        <h2 id="complaints-heading" className="text-xl font-semibold">{t("My complaints")}</h2>
        <p className="text-sm">File with the authority first, then save its reference here. Saved references stay in this browser and can be removed by clearing site data. Status changes here are manual and do not update your official complaint.</p>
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
          {contact && <p className="text-sm">Save a reference from {t(contact.name)}.</p>}
          <label className="block space-y-1">
            <span>{t("Official reference number")}</span>
            <input className={input} value={reference} maxLength={120} autoComplete="off" disabled={!agency} onChange={event => setReference(event.target.value)} />
          </label>
          <button className={action + " disabled:opacity-50"} disabled={!agency || !reference.trim() || storage !== "ready"}>{t("Save reference")}</button>
        </form>
        {saveError && <p role="alert">{saveError}</p>}
        {complaints.length > 0 && <ul className="divide-y divide-ink/20">
          {complaints.map(item => {
            const savedIssue = delhiIssues.find(candidate => candidate.id === item.issue)
            const savedContact = delhiContacts[item.agency]
            return (
              <li key={item.id} className="space-y-2 py-4">
                <h3 className="font-semibold">{savedIssue?.label ?? "Civic issue"}</h3>
                <p className="break-all font-mono">{item.reference}</p>
                <p className="text-sm">{t(savedContact.name)} · {new Date(item.savedAt).toLocaleDateString(hindi ? "hi-IN" : "en-IN")}</p>
                <p className="text-sm">{t(item.resolved ? "Resolved" : "Open")} · {t("Updated by you")}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={action} onClick={() => void copy(item.reference, "Complaint reference copied.")}>{t("Copy reference")}</button>
                  {savedContact.phone && <a className={action} href={`tel:${savedContact.phone}`}>{t("Follow up: call")} {savedContact.phone}</a>}
                  <a className={action} href={savedContact.portalUrl} target="_blank" rel="noreferrer">{t(savedContact.portalLabel)}</a>
                  <button type="button" className={action} onClick={() => {
                    if (updateComplaints(items => items.map(saved => saved.id === item.id ? { ...saved, resolved: !saved.resolved } : saved))) {
                      setStatus("Complaint status updated.")
                    }
                  }}>{t(item.resolved ? "Mark open" : "Mark resolved")}</button>
                  <button type="button" className={action} onClick={() => {
                    if (updateComplaints(items => items.filter(saved => saved.id !== item.id))) setStatus("Saved reference deleted.")
                  }}>{t("Delete")}</button>
                </div>
                {!item.resolved && (
                  <details className="border border-ink/20 px-3">
                    <summary className="cursor-pointer py-3 text-sm font-semibold">{t("Follow-up message")}</summary>
                    <div className="space-y-3 pb-3 text-sm">
                      <pre className="whitespace-pre-wrap break-words bg-paper-muted p-3 text-sm">{delhiFollowUpDraft(item)}</pre>
                      <button type="button" className={action} onClick={() => void copy(delhiFollowUpDraft(item), "Follow-up message copied.")}>{t("Copy follow-up message")}</button>
                      <p className="text-ink/70">Use the reference with the agency that issued it. Mera Elaka does not send this message or your reference.</p>
                    </div>
                  </details>
                )}
              </li>
            )
          })}
        </ul>}
      </section>
      <p role="status" className="sticky bottom-2 w-fit max-w-full bg-paper px-2 text-sm">{status}</p>
    </main>
  )
}
