import { appendFile, readFile, writeFile } from "node:fs/promises"
import { pathToFileURL } from "node:url"
import { civicCityDetails, civicCityNames } from "../apps/web/lib/civic-cities.ts"
import { civicCityOptions, civicContacts } from "../apps/web/lib/civic-help.ts"
import { delhiContacts } from "../apps/web/lib/delhi-civic.ts"

export function civicHelpSourceChecks() {
  const checks = new Map()
  function add(city, url, phone) {
    if (!url) return
    // The configured sites are public. Remove fragments, which are never sent to the server.
    const endpoint = new URL(url)
    if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password) throw Error("Invalid public civic source")
    endpoint.hash = ""
    const key = JSON.stringify([city, endpoint.href, phone ?? null])
    checks.set(key, { city, url: endpoint.href, ...(phone ? { phone } : {}) })
  }
  function addContact(city, contact) {
    add(city, contact.source, contact.phone)
    for (const url of new Set([contact.fileUrl, contact.statusUrl, contact.portalUrl])) {
      if (url !== contact.source) add(city, url)
    }
  }
  for (const city of Object.keys(civicCityNames)) {
    if (city === "bengaluru") {
      Object.values(civicContacts).forEach(contact => addContact(city, contact))
    } else if (city === "delhi") {
      Object.values(delhiContacts).forEach(contact => addContact(city, contact))
      const { wardLookupUrl, wardMapUrl, wardViewerUrl } = civicCityOptions("delhi")
      for (const url of [wardLookupUrl, wardMapUrl, wardViewerUrl]) add(city, url)
    } else {
      const details = civicCityDetails(city)
      addContact(city, details.contact)
      add(city, details.areaLink?.url)
    }
  }
  return [...checks.values()]
}

async function readEndpoint(url, readPhone) {
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(12_000) })
  if (!response.ok || !readPhone || !response.headers.get("content-type")?.startsWith("text/") || !response.body) {
    await response.body?.cancel()
    return { status: response.status, text: null }
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let bytes = 0
  let text = ""
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) return { status: response.status, text: text + decoder.decode() }
      bytes += value.byteLength
      if (bytes > 1024 * 1024) return { status: response.status, text: null }
      text += decoder.decode(value, { stream: true })
    }
  } finally {
    await reader.cancel()
  }
}

function containsPhone(markup, phone) {
  const text = markup.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ")
  const digits = phone.replace(/\D/g, "")
  return digits.length > 0 && new RegExp(`(?<!\\d)${digits.split("").join("[\\s().-]*")}(?!\\d)`).test(text)
}

const checkKey = ({ city, url, phone }) => JSON.stringify([city, url, phone ?? null])

export async function refreshCivicHelpSources(checks, { checkedAt, previous, read = readEndpoint }) {
  const history = new Map((previous?.results ?? []).map(check => [checkKey(check), check]))
  const endpoints = new Map()
  for (const { url, phone } of checks) endpoints.set(url, Boolean(phone) || endpoints.get(url))
  const reads = new Map()
  const queue = [...endpoints.entries()]
  while (queue.length) {
    const batch = queue.splice(0, 6)
    await Promise.all(batch.map(async ([url, needsPhone]) => {
      try { reads.set(url, await read(url, needsPhone)) }
      catch { reads.set(url, null) }
    }))
  }
  const results = checks.map(check => {
    const response = reads.get(check.url)
    const prior = history.get(checkKey(check))
    const reachable = response?.status >= 200 && response.status < 300
    const matched = typeof response?.text === "string" && check.phone && containsPhone(response.text, check.phone)
    const status = !reachable ? "unreachable" : !check.phone || matched ? "reachable" :
      typeof response.text === "string" ? "phone-review" : "phone-unchecked"
    return {
      ...check,
      status,
      httpStatus: response?.status ?? null,
      lastReachableAt: reachable ? checkedAt : prior?.lastReachableAt ?? null,
      ...(check.phone ? { lastPhoneMatchAt: matched && reachable ? checkedAt : prior?.lastPhoneMatchAt ?? null } : {}),
    }
  })
  return { checkedAt, results }
}

async function main() {
  const [output, previousFile] = process.argv.slice(2)
  if (!output) throw Error("Usage: node scripts/refresh-civic-help-sources.mjs OUTPUT [PREVIOUS_REPORT]")
  const previous = previousFile && JSON.parse(await readFile(previousFile, "utf8"))
  const report = await refreshCivicHelpSources(civicHelpSourceChecks(), { checkedAt: new Date().toISOString(), previous })
  await writeFile(output, JSON.stringify(report, null, 2) + "\n")
  const issues = report.results.filter(check => check.status !== "reachable")
  const summary = [
    "## Civic Help source checks", "",
    `Checked ${report.results.length} routes across ${Object.keys(civicCityNames).length} cities. ${issues.length} checks need attention.`,
    "",
    ...issues.map(({ city, url, status, httpStatus, lastReachableAt }) =>
      `- ${city} — ${status}${httpStatus ? ` (HTTP ${httpStatus})` : ""} — ${url} — last reachable ${lastReachableAt ?? "unknown"}`),
    "",
    "A reachable page does not verify jurisdiction. Review phone exceptions and redirects before editing the published route.",
  ].join("\n")
  console.log(summary)
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary + "\n")
  if (process.env.GITHUB_ACTIONS && issues.length) console.log("::warning::Some Civic Help sources need review. See the workflow summary.")
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
