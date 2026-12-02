import { readFile, writeFile } from "node:fs/promises"
import { pathToFileURL } from "node:url"
import {
  directoryIds, directorySources, parseDirectorySnapshot, validDirectoryAddress, validDirectoryPhone,
} from "../apps/web/lib/local-guide-data/directory.ts"

const seedFile = new URL("../apps/web/lib/local-guide-data/directory.json", import.meta.url)

function plainText(markup) {
  return markup.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:nbsp|#160);/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#(?:39|x27);|&apos;/gi, "'")
    .replace(/\s+/g, " ").trim()
}

function tableRows(html) {
  return Array.from(html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi), ([, row]) =>
    Array.from(row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi), ([, cell]) => plainText(cell)))
}

function exactlyOne(matches) {
  return matches.length === 1 ? matches[0] : undefined
}

export function readSourceRecord(id, html) {
  let address = ""
  let phone = ""
  if (id === "jayadeva-hospital") {
    const blocks = Array.from(html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>\s*<ul\b[^>]*>([\s\S]*?)<\/ul>/gi))
    const block = exactlyOne(blocks.filter(([, title]) => plainText(title) === "Jayadeva Institute of Cardiology"))
    if (!block) return null
    const items = Array.from(block[2].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi), ([, item]) => plainText(item))
    address = exactlyOne(items.filter(item => /\bjayanagar(?:a)?\b/i.test(item) && /\b560069\b/.test(item))) ?? ""
    phone = exactlyOne(items.filter(item => /^Phone\s*:/i.test(item)))?.replace(/^Phone\s*:\s*/i, "") ?? ""
  } else {
    const rows = tableRows(html)
    if (id === "jayanagar-revenue") {
      const row = exactlyOne(rows.filter(cells => cells.length === 6 && cells[0] === "Jayanagar" &&
        /^ARO\s*-\s*(?:J\.P\. NAGAR, JAYANAGAR|JAYANAGAR, J\.P\. NAGAR)$/i.test(cells[5])))
      if (!row) return null
      address = row[2]
      phone = row[3]
    } else if (id === "deputy-commissioner") {
      const row = exactlyOne(rows.filter(cells => cells.length === 6 &&
        cells[1] === "Deputy Commissioner & District Magistrate" && cells[2] === "dcurban[at]nic[dot]in"))
      if (!row) return null
      address = row[5]
      phone = row[3]
    } else if (id === "south-police") {
      const row = exactlyOne(rows.filter(cells => cells.length === 7 && cells[0] === "DCP South" && cells[1] === "DCP"))
      if (!row) return null
      phone = /^\d{8}$/.test(row[4]) ? `080${row[4]}` : row[4]
    }
  }
  if (!/^[0-9() -]+$/.test(phone)) return null
  phone = phone.replace(/[() -]/g, "")
  return validDirectoryAddress(id, address) && validDirectoryPhone(phone) ? { address, phone } : null
}

async function fetchSource(url) {
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(12_000) })
  if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
    throw new Error(`Unexpected source response (HTTP ${response.status})`)
  }
  return response.text()
}

export async function refreshDirectory(previous, {
  checkedOn, readSource = fetchSource, approvedId, approvedPhone,
}) {
  if ((approvedId || approvedPhone) && (!directoryIds.includes(approvedId) || !validDirectoryPhone(approvedPhone ?? ""))) {
    throw new Error("Specify a valid record ID and exact new phone number together.")
  }
  const results = await Promise.allSettled(directoryIds.map(async id => readSourceRecord(id, await readSource(directorySources[id].url))))
  const reviews = []
  const records = {}
  for (const [index, id] of directoryIds.entries()) {
    const existing = previous.records[id]
    const result = results[index]
    const candidate = result.status === "fulfilled" ? result.value : null
    if (!candidate) {
      const reason = result.status === "rejected" ? "source-unavailable" : "record-unconfirmed"
      const status = existing.status === "phone-review" ||
        (existing.status === "record-unconfirmed" && reason === "source-unavailable") ? existing.status : reason
      records[id] = { ...existing, status }
      reviews.push({ id, reason })
    } else if (candidate.phone !== existing.phone && !(approvedId === id && approvedPhone === candidate.phone)) {
      records[id] = { ...existing, status: "phone-review" }
      reviews.push({ id, reason: "phone-review", previousPhone: existing.phone, proposedPhone: candidate.phone })
    } else {
      records[id] = { ...candidate, verifiedOn: checkedOn, status: "verified" }
    }
  }
  if (approvedId && (records[approvedId].phone !== approvedPhone ||
      records[approvedId].status !== "verified" || previous.records[approvedId].phone === approvedPhone)) {
    throw new Error("The requested approval does not match a current source change.")
  }
  const snapshot = parseDirectorySnapshot({ version: 1, records })
  if (!snapshot) throw new Error("Invalid directory snapshot.")
  return { snapshot, reviews }
}

async function main() {
  const [output, previousFile = seedFile] = process.argv.slice(2)
  if (!output) throw new Error("Usage: node scripts/refresh-local-directory.mjs OUTPUT [PREVIOUS_SNAPSHOT]")
  const previous = parseDirectorySnapshot(JSON.parse(await readFile(previousFile, "utf8")))
  if (!previous) throw new Error("Invalid previous directory snapshot.")
  const { snapshot, reviews } = await refreshDirectory(previous, {
    checkedOn: new Date().toISOString().slice(0, 10),
    approvedId: process.env.DIRECTORY_APPROVED_ID,
    approvedPhone: process.env.DIRECTORY_APPROVED_PHONE,
  })
  await writeFile(output, `${JSON.stringify(snapshot, null, 2)}\n`)
  const summary = [
    "## Bengaluru directory refresh", "",
    ...directoryIds.map(id => `- ${id}: ${snapshot.records[id].status} · last verified ${snapshot.records[id].verifiedOn}`),
    "", ...reviews.map(({ id, reason, previousPhone, proposedPhone }) => proposedPhone
      ? `- Review ${id}: published phone ${previousPhone}; official source now shows ${proposedPhone}.`
      : `- Review ${id}: ${reason}.`),
  ].join("\n")
  console.log(summary)
  if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`, { flag: "a" })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main()
}
