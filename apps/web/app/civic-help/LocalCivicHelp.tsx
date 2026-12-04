"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { CivicCityPicker } from "./CivicCityPicker"
import { trackCivicAction } from "@/lib/civic-metrics"
import Link from "next/link"
import { useBengaluruLanguage } from "@/lib/use-bengaluru-language"
import wardIdentity from "@/lib/gba-ward-identity.json"
import { bengaluru } from "@/lib/cities/bengaluru"
import { currentWardFeatureAt, currentWardMeta } from "@/lib/current-ward"
import { deadlineFetch } from "@/lib/deadline-fetch"
import { locationProblemCopy, requestDeviceLocation } from "@/lib/ward-location"
import {
  bescomMithraUrl, CIVIC_AREA_STORAGE_KEY, civicContacts, civicWardKey,
  complaintReminderState, findCivicWard, findCivicWardByKey, isFollowUpDate, resolveCivicWard,
  type CivicIssueId, type CivicWard, type SavedComplaint,
} from "@/lib/civic-help"
import {
  civicCityDetails, civicCityIssues, civicCityNames, civicCityStorageKey,
  readCivicCityComplaints, type LocalCivicCity,
} from "@/lib/civic-cities"
import { complaintFollowUpDraft, karnatakaGrievances } from "@/lib/complaint-follow-up"

const input = "min-h-11 w-full rounded-none border border-ink/30 bg-paper px-3 py-2 text-ink"
const action = "inline-flex min-h-11 max-w-full items-center border border-ink/40 bg-paper px-3 py-2 text-sm font-semibold hover:bg-paper-muted"
const panel = "min-w-0 space-y-4 border border-ink/20 bg-paper p-4 sm:p-6"
const officialServiceLinks: Partial<Record<CivicIssueId, { url: string; label: string }>> = {
  "power-cut": { url: bescomMithraUrl, label: "Check power disruption information in BESCOM Mithra" },
  "blocked-drain": { url: "https://mausam.imd.gov.in/bengalurums/district_nowcast_bngums.php", label: "Check official Bengaluru rain warnings" },
}
const shortcutIssues = ["no-water", "power-cut", "garbage"] as const
const reminderLabels = { due: "Follow-up due today", overdue: "Follow-up overdue", upcoming: "Follow-up scheduled" }
export function LocalCivicHelp({ city }: { city: LocalCivicCity }) {
  const params = useSearchParams()
  const corporation = params.get("gba_corporation")
  const wardNumber = params.get("gba_ward")
  const isBengaluru = city === "bengaluru"
  const detailsForCity = civicCityDetails(city)
  const locale = detailsForCity?.locale
  const bengaluruLanguage = useBengaluruLanguage(isBengaluru)
  const [useLocalLanguage, setUseLocalLanguage] = useState(false)
  const languageKey = `merailaka.civic-help-language.${city}`
  const language = locale ? (useLocalLanguage ? locale.id : "en") : bengaluruLanguage.language
  const localLanguage = locale ?? { id: "kn", label: "ಕನ್ನಡ" }
  const t = (message: string) => locale
    ? (useLocalLanguage ? locale.messages[message] ?? message : message)
    : bengaluruLanguage.t(message)
  const dateFormat = new Intl.DateTimeFormat(`${language}-IN`, { dateStyle: "medium", timeZone: "Asia/Kolkata" })
  const issues = civicCityIssues(city)
  const storageKey = civicCityStorageKey(city)
  const cityName = t(civicCityNames[city])

  useEffect(() => {
    if (!locale) return
    function syncLanguage() {
      try {
        setUseLocalLanguage(window.localStorage.getItem(languageKey) === locale?.id)
      } catch {
        // The language can still be selected for this visit.
      }
    }
    const frame = requestAnimationFrame(syncLanguage)
    function onStorage(event: StorageEvent) {
      if (event.key === languageKey || event.key === null) syncLanguage()
    }
    window.addEventListener("storage", onStorage)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("storage", onStorage)
    }
  }, [languageKey, locale])

  function changeLanguage(useLocal: boolean) {
    if (!locale) {
      bengaluruLanguage.changeLanguage(useLocal ? "kn" : "en")
      return
    }
    setUseLocalLanguage(useLocal)
    try {
      window.localStorage.setItem(languageKey, useLocal ? locale.id : "en")
    } catch {
      // The language still applies for this visit.
    }
  }
  const [issueId, setIssueId] = useState<CivicIssueId | "">("")
  function chooseIssue(id: CivicIssueId | "") {
    setIssueId(id)
    setStatus("")
    if (id && id !== issueId) trackCivicAction("civic_issue_selected")
  }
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
      if (!isBengaluru) return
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
        raw = window.localStorage.getItem(storageKey)
      } catch {
        setStorage("unavailable")
        return
      }
      try {
        setComplaints(readCivicCityComplaints(city, raw))
        setStorage("ready")
      } catch {
        setComplaints([])
        setStorage("invalid")
      }
    }
    const frame = requestAnimationFrame(() => {
      loadSavedArea()
      loadSavedComplaints()
    })
    function onStorage(event: StorageEvent) {
      if (event.key === CIVIC_AREA_STORAGE_KEY || event.key === null) loadSavedArea()
      if (event.key === storageKey || event.key === null) loadSavedComplaints()
    }
    window.addEventListener("storage", onStorage)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("storage", onStorage)
    }
  }, [city, isBengaluru, storageKey])

  const issue = issues.find(item => item.id === issueId)
  const defaultWard = isBengaluru ? resolveCivicWard(wardIdentity.wards, corporation, wardNumber, savedArea) : undefined
  const ward = !isBengaluru ? undefined : wardId === null ? defaultWard : findCivicWardByKey(wardIdentity.wards, wardId)
  const selectedAreaIsSaved = Boolean(ward && savedArea && civicWardKey(ward) === civicWardKey(savedArea))
  const query = wardQuery.trim().toLowerCase()
  const wardMatches = query ? wardIdentity.wards.filter(item =>
    `${item.ward_name} ${item.corporation} ${item.ward_no}`.toLowerCase().includes(query),
  ).slice(0, 8) : []
  const contact = issue && (detailsForCity?.contact ?? civicContacts[issue.agency])
  const serviceLink = isBengaluru && issue && officialServiceLinks[issue.id]
  const now = new Date()
  const dueCount = complaints.filter(item => {
    const reminder = complaintReminderState(item, now)
    return reminder === "due" || reminder === "overdue"
  }).length
  const details = issue ? [
    t(issue.label),
    ward && `${t("Ward:")} ${ward.ward_name}, ${ward.corporation} ${ward.ward_no}`,
    landmark.trim() && `${t("Landmark:")} ${landmark.trim()}`,
    t("Describe the exact location, what happened, and when you noticed it."),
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
        setLocationMessage(`${t(locationProblemCopy(location.problem))} ${t("You can search by ward name instead.")}`)
        return
      }
      const response = await deadlineFetch(10_000)(bengaluru.geojsonUrl)
      if (!response.ok) throw new Error("Ward boundaries unavailable")
      const { features }: { features: GeoJSON.Feature[] } = await response.json()
      if (request !== locationRequest.current) return
      if (!Array.isArray(features) || !features.length) throw new Error("Ward boundaries unavailable")
      const feature = currentWardFeatureAt(features, location.lat, location.lng)
      if (!feature) {
        setLocationMessage(`${t(locationProblemCopy("outside"))} ${t("You can search by ward name instead.")}`)
        return
      }
      const meta = currentWardMeta(feature)
      const matched = findCivicWard(wardIdentity.wards, String(meta?.gba_corporation_id), String(meta?.gba_ward_no))
      if (!matched) throw new Error("Ward identity not found")
      setWardId(civicWardKey(matched))
      setWardQuery("")
      setLocationMessage(t("Location matched to {ward}.").replace("{ward}", matched.ward_name))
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
      setStatus(next ? t("{ward} saved as your area.").replace("{ward}", next.ward_name) : "Saved area removed from this browser.")
    } catch {
      setAreaError("Could not change your saved area. You can still choose a ward for this visit.")
    }
  }

  function updateComplaints(update: (items: SavedComplaint[]) => SavedComplaint[]) {
    try {
      const items = readCivicCityComplaints(city, window.localStorage.getItem(storageKey))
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
    <main lang={language} className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="space-y-4">
        <h1 className="break-words text-3xl font-bold sm:text-4xl">{t("Get help with a civic issue")}</h1>
        <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,16rem)_1fr]">
          <CivicCityPicker city={city} t={t} />
          <div role="group" aria-label={t("Language")} className="flex flex-wrap gap-2">
            <button type="button" lang="en" aria-pressed={language === "en"} className={action + " aria-pressed:bg-paper-muted"} onClick={() => changeLanguage(false)}>English</button>
            <button type="button" lang={localLanguage.id} aria-pressed={language === localLanguage.id} className={action + " aria-pressed:bg-paper-muted"} onClick={() => changeLanguage(true)}>{localLanguage.label}</button>
          </div>
        </div>
        {detailsForCity && <p className="text-sm text-ink/75">{t(detailsForCity.scope)}</p>}
      </div>
      <div className="flex flex-wrap gap-x-4">
        <a href="#choose-issue" className="inline-flex min-h-11 items-center text-accent underline">{t("Choose an issue")}</a>
        {isBengaluru && <a href="#my-area" className="inline-flex min-h-11 items-center text-accent underline">{t("My area")}</a>}
        <a href="#my-complaints" className="inline-flex min-h-11 items-center text-accent underline">
          {t("Go to my complaints")}{dueCount > 0 && (language === "kn" ? ` (${dueCount} ಮತ್ತೆ ವಿಚಾರಿಸಲು)` : ` (${t("{count} to follow up").replace("{count}", String(dueCount))})`)}
        </a>
      </div>
      <section className={panel} aria-labelledby="choose-issue">
        <h2 id="choose-issue" className="text-xl font-semibold">{t("What happened?")}</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("Common issues")}>
          {(isBengaluru ? issues.filter(item => shortcutIssues.some(id => id === item.id)) : issues.slice(0, 3)).map(item =>
            <button key={item.id} type="button" className={`${action} aria-pressed:border-ink aria-pressed:bg-paper-muted`}
              aria-pressed={issueId === item.id} onClick={() => chooseIssue(item.id)}>{t(item.label)}</button>
          )}
        </div>
        <label className="block space-y-1">
          <span>{t("Issue")}</span>
          <select className={input} value={issueId} onChange={event => {
            const item = issues.find(candidate => candidate.id === event.target.value)
            chooseIssue(item?.id ?? "")
          }}>
            <option value="">{t("Choose an issue")}</option>
            {issues.map(item => <option key={item.id} value={item.id}>{t(item.label)}</option>)}
          </select>
        </label>
        {issue && <label className="block space-y-1">
          <span>{t("Street or nearby landmark (optional)")}</span>
          <input className={input} value={landmark} maxLength={180} onChange={event => setLandmark(event.target.value)} autoComplete="off" />
        </label>}
      </section>

      {issue && contact && (
        <section className={panel} aria-labelledby="first-contact">
          <h2 id="first-contact" className="text-xl font-semibold">{t("Suggested first contact")} · {cityName}</h2>
          <p className="font-semibold">{t(contact.name)}</p>
          {isBengaluru && <p className="text-sm font-medium">{t("Citywide helpline, not a ward office")}</p>}
          <p className="text-sm">{t(isBengaluru
            ? "Ask the helpline to confirm who handles the issue at your location and request a complaint reference."
            : "Ask the authority to confirm who handles this issue at your location and request a complaint reference.")}</p>
          {isBengaluru && issue.id === "garbage" && <p className="text-sm">{t("For dry-waste drop-off, ask the municipal helpline which centre serves your area, what it accepts, and when you can visit.")}</p>}
          <div className="flex flex-wrap gap-2">
            {contact.phone && <a className={action} onClick={() => trackCivicAction("official_contact_clicked")} href={`tel:${contact.phone}`}>{t("Call")} {contact.phone}</a>}
            <a className={action} onClick={() => trackCivicAction("official_contact_clicked")} href={contact.fileUrl} target="_blank" rel="noreferrer">
              {t(detailsForCity?.contact.fileLabel ?? (isBengaluru && issue.agency === "municipal" ? "Find Sahaaya on Google Play" : "Open official complaint form"))}
            </a>
            {contact.source !== contact.fileUrl && <a className={action} href={contact.source} target="_blank" rel="noreferrer">{t("View official contact source")}</a>}
          </div>
          {serviceLink && <p className="text-sm"><a className="text-accent underline" href={serviceLink.url} target="_blank" rel="noreferrer">{t(serviceLink.label)}</a></p>}
          <p className="text-sm text-ink/70">{t("Contact source checked")} {contact.checkedOn}.</p>
          <pre className="whitespace-pre-wrap break-words bg-paper-muted p-3 text-sm">{details}</pre>
          <button type="button" className={action} onClick={() => void copy(details, "Complaint details copied.")}>{t("Copy complaint details")}</button>
        </section>
      )}

      {isBengaluru ? <section id="my-area" className={panel} aria-labelledby="my-area-heading">
        <h2 id="my-area-heading" className="text-xl font-semibold">{t("My area")}</h2>
        <p className="text-sm text-ink/75">{t("Save a Bengaluru ward on this device to return to it next time. A ward link opens the area it names.")}</p>
        {savedArea && <div className="flex flex-wrap items-center gap-x-3">
          <p className="text-sm">{t("Saved area:")} <strong>{savedArea.ward_name}</strong></p>
          {!selectedAreaIsSaved && <button type="button" className={action} onClick={() => {
            cancelLocationLookup()
            setWardId(civicWardKey(savedArea))
            setWardQuery("")
          }}>{t("Use saved area")}</button>}
          <button type="button" className={action} onClick={() => updateSavedArea()}>{t("Forget saved area")}</button>
        </div>}
        {areaError && <p role="alert" className="text-sm">{t(areaError)}</p>}
        <fieldset className="min-w-0 space-y-3 border-t border-ink/20 pt-2">
          <legend className="pr-2 font-semibold">{t("Choose a ward")} <span className="font-normal">{t("(optional)")}</span></legend>
          <button type="button" className={`${action} disabled:opacity-60`} disabled={locatingWard}
            aria-describedby="civic-location-note" onClick={() => void locateWard()}>
            {locatingWard ? t("Finding your ward…") : t("Use my location")}
          </button>
          <p id="civic-location-note" className="text-sm text-ink/75">{t("For Bengaluru wards. Your exact location is used in this browser to find your ward.")}</p>
          <p role="status" className={locationMessage ? "text-sm" : "sr-only"}>{t(locationMessage)}</p>
          {ward && <div className="flex flex-wrap items-center gap-2">
            <p>{t("Ward:")} {ward.ward_name} ({ward.corporation} {ward.ward_no})</p>
            {!selectedAreaIsSaved && <button type="button" className={action} onClick={() => updateSavedArea(ward)}>{t("Save as my area")}</button>}
            <button type="button" className={action} onClick={() => { cancelLocationLookup(); setWardId("") }}>{t("Remove ward")}</button>
          </div>}
          {!defaultWard && (corporation !== null || wardNumber !== null) && !ward &&
            <p className="text-sm">{t("The ward in this link couldn’t be matched. You can search or continue without it.")}</p>}
          <label className="block space-y-1">
            <span>{t("Search for a ward")}</span>
            <input className={input} value={wardQuery} onChange={event => { cancelLocationLookup(); setWardQuery(event.target.value) }} autoComplete="off" spellCheck={false} />
          </label>
          {query && (wardMatches.length ? <ul className="space-y-2">
            {wardMatches.map(item => <li key={civicWardKey(item)}>
              <button type="button" className={action} onClick={() => { cancelLocationLookup(); setWardId(civicWardKey(item)); setWardQuery("") }}>
                {item.ward_name} ({item.corporation} {item.ward_no})
              </button>
            </li>)}
          </ul> : <p>{t("No matching wards. You can use a landmark instead.")}</p>)}
        </fieldset>
      </section> : detailsForCity && <section id="my-area" className={panel} aria-labelledby="my-area-heading">
        <h2 id="my-area-heading" className="text-xl font-semibold">{t("Find your area")}</h2>
        <p className="text-sm text-ink/75">{t(detailsForCity.areaDescription)}</p>
        {detailsForCity.areaLink && <a className={action} href={detailsForCity.areaLink.url} target="_blank" rel="noreferrer">{t(detailsForCity.areaLink.label)}</a>}
      </section>}
      <section id="my-complaints" className={panel} aria-labelledby="complaints-heading">
        <h2 id="complaints-heading" className="text-xl font-semibold">{t("My complaints")}</h2>
        <p className="text-sm">{t("File with the authority first, then save its reference here. References and follow-up dates stay in this browser.")}</p>
        {dueCount > 0 && <p className="text-sm font-semibold">{language === "kn" ? `${dueCount} ದೂರುಗಳ ಬಗ್ಗೆ ಮತ್ತೆ ವಿಚಾರಿಸಿ.` :
          t(dueCount === 1 ? "{count} complaint needs follow-up." : "{count} complaints need follow-up.").replace("{count}", String(dueCount))}</p>}
        {storage === "unavailable" && <p role="alert">{t("This browser is blocking access to saved complaints.")}</p>}
        {storage === "invalid" && <p role="alert">{t("Saved complaints could not be read. Their stored data has been preserved.")}</p>}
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
          {!issue && <p className="text-sm">{t("Choose an issue above to save a new reference.")}</p>}
          <label className="block space-y-1">
            <span>{t("Official reference number")}</span>
            <input className={input} value={reference} maxLength={120} autoComplete="off" onChange={event => setReference(event.target.value)} />
          </label>
          <button className={action + " disabled:opacity-50"} disabled={!issue || !reference.trim() || storage !== "ready"}>{t("Save reference")}</button>
        </form>
        {saveError && <p role="alert">{t(saveError)}</p>}
        {complaints.length > 0 && <ul className="divide-y divide-ink/20">
          {complaints.map(item => {
            const savedIssue = issues.find(candidate => candidate.id === item.issue)!
            const agency = detailsForCity?.contact ?? civicContacts[item.agency]
            const savedWard = isBengaluru ? findCivicWardByKey(wardIdentity.wards, item.wardKey ?? null) : undefined
            const reminder = complaintReminderState(item, now)
            const draft = !isBengaluru ? [
              `${t("To:")} ${t(agency.name)}`,
              `${t("Subject:")} ${t("Follow-up on {issue}.").replace("{issue}", t(savedIssue.label))}`,
              "",
              `${t("Official reference:")} ${item.reference}`,
              t("Please tell me the current status, the office handling this complaint, and the next step. If another agency is responsible, please tell me whom to contact."),
              "",
              t("Thank you."),
            ].join("\n") : language === "kn" ? [
              `${t("To:")} ${t(agency.name)}`,
              `${t("Subject:")} ${t(savedIssue.label)} ದೂರಿನ ಬಗ್ಗೆ ವಿಚಾರಣೆ`,
              "",
              `${t("Official reference:")} ${item.reference}`,
              ...(savedWard ? [`${t("Ward:")} ${savedWard.ward_name}, ${savedWard.corporation} ${savedWard.ward_no}`] : []),
              "ದೂರಿನ ಸದ್ಯದ ಸ್ಥಿತಿ, ಅದನ್ನು ನೋಡಿಕೊಳ್ಳುತ್ತಿರುವ ಕಚೇರಿ ಮತ್ತು ಮುಂದಿನ ಕ್ರಮವನ್ನು ದಯವಿಟ್ಟು ತಿಳಿಸಿ. ಇದು ಬೇರೆ ಇಲಾಖೆಗೆ ಸೇರಿದ್ದರೆ ಯಾರನ್ನು ಸಂಪರ್ಕಿಸಬೇಕು ಎಂದು ತಿಳಿಸಿ.",
              "",
              t("Thank you."),
            ].join("\n") : complaintFollowUpDraft(item, savedWard)
            return (
              <li key={item.id} className="space-y-2 py-4">
                <h3 className="font-semibold">{t(savedIssue.label)}</h3>
                <p className="break-all font-mono">{item.reference}</p>
                <p className="text-sm">{t(agency.name)} · {dateFormat.format(new Date(item.savedAt))}</p>
                {savedWard && <p className="text-sm">{t("Ward:")} {savedWard.ward_name} ({savedWard.corporation} {savedWard.ward_no})</p>}
                <p className="text-sm">{item.resolved ? t("Resolved") : t("Open")} · {t("Updated by you")}</p>
                {reminder && item.followUpOn && <p className="text-sm font-semibold">{t(reminderLabels[reminder])} · <time dateTime={item.followUpOn}>{dateFormat.format(new Date(item.followUpOn))}</time></p>}
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={action} onClick={() => void copy(item.reference, "Complaint reference copied.")}>{t("Copy reference")}</button>
                  <a className={action} onClick={() => trackCivicAction("official_contact_clicked")} href={agency.statusUrl} target="_blank" rel="noreferrer">
                    {t(detailsForCity?.contact.statusLabel ?? (isBengaluru && item.agency === "municipal" ? "Find Sahaaya to track your complaint" : "Check official status"))}
                  </a>
                  {agency.phone && <a className={action} onClick={() => trackCivicAction("official_contact_clicked")} href={`tel:${agency.phone}`}>{t("Follow up: call")} {agency.phone}</a>}
                  <button type="button" className={action} onClick={() => {
                    if (updateComplaints(items => items.map(saved => saved.id === item.id ? { ...saved, resolved: !saved.resolved } : saved))) {
                      setStatus("Complaint status updated.")
                    }
                  }}>{item.resolved ? t("Mark open") : t("Mark resolved")}</button>
                  <button type="button" className={action} onClick={() => {
                    if (updateComplaints(items => items.filter(saved => saved.id !== item.id))) setStatus("Saved reference deleted.")
                  }}>{t("Delete")}</button>
                </div>
                {!item.resolved && <form key={item.followUpOn ?? "no-date"} className="space-y-2" onSubmit={event => {
                  event.preventDefault()
                  saveFollowUpDate(item.id, String(new FormData(event.currentTarget).get("follow-up") ?? ""))
                }}>
                  <label className="block w-fit space-y-1 text-sm">
                    <span className="block">{t("Follow-up date")}</span>
                    <input className={input} type="date" name="follow-up" defaultValue={item.followUpOn ?? ""} />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button className={action}>{t("Save follow-up date")}</button>
                    {item.followUpOn && <button type="button" className={action} onClick={() => saveFollowUpDate(item.id, "")}>{t("Remove follow-up date")}</button>}
                  </div>
                  <p className="text-xs text-ink/75">{t("Due dates appear here when you return.")}</p>
                </form>}
                {!item.resolved && (
                  <details className="border border-ink/20 px-3">
                    <summary className="cursor-pointer py-3 text-sm font-semibold">{t(isBengaluru ? "Follow-up message and escalation" : "Follow-up message")}</summary>
                    <div className="space-y-3 pb-3 text-sm">
                      <pre className="whitespace-pre-wrap break-words bg-paper-muted p-3 text-sm">{draft}</pre>
                      <button type="button" className={action} onClick={() => void copy(draft, "Follow-up message copied.")}>{t("Copy follow-up message")}</button>
                      {isBengaluru && <>
                        <p>{t("If the original agency hasn’t resolved the issue after you follow up, you can raise a separate grievance with the relevant department. The state portal gives its own reference; it does not check the status of the number saved here.")}</p>
                        <a className="text-accent underline" onClick={() => trackCivicAction("official_contact_clicked")} href={karnatakaGrievances.url} target="_blank" rel="noreferrer">{t("Open the Karnataka public grievance portal")}<span className="sr-only">{t(" (opens in a new tab)")}</span></a>
                        <p className="text-ink/70">{t("Portal checked")} {karnatakaGrievances.checkedOn}. Merailaka does not send this message or your reference.</p>
                      </>}
                    </div>
                  </details>
                )}
              </li>
            )
          })}
        </ul>}
      </section>
      <p role="status" className="sticky bottom-2 w-fit max-w-full bg-paper px-2 text-sm">{t(status)}</p>
      {isBengaluru && <p className="text-sm text-ink/75">{t("Looking for a ward office, a bus stop, or a public work record?")} <Link className="text-accent underline" href="/bengaluru/local-guide">{t("Open the Bengaluru local guide")}</Link>.</p>}
    </main>
  )
}
