export const directorySources = {
  "jayanagar-revenue": {
    label: "Jayanagar revenue office",
    service: "Property tax · Jayanagar and J.P. Nagar subdivisions",
    url: "https://bbmptax.karnataka.gov.in/officialsdetails.aspx",
  },
  "deputy-commissioner": {
    label: "Deputy Commissioner’s office",
    service: "District administration · Bengaluru Urban",
    url: "https://bengaluruurban.nic.in/en/aboutdistrict/whos-who/",
  },
  "south-police": {
    label: "Deputy Commissioner of Police, South Division",
    service: "Division office enquiries · Bengaluru South",
    url: "https://bengaluruurban.nic.in/en/department/police-department/",
  },
  "jayadeva-hospital": {
    label: "Jayadeva Institute of Cardiology",
    service: "Cardiac hospital general enquiries · Jayanagar",
    url: "https://bengaluruurban.nic.in/en/public-utility-category/hospitals/",
  },
} as const

export type DirectoryId = keyof typeof directorySources
export const directoryIds = Object.keys(directorySources) as DirectoryId[]
export const directoryStatuses = ["verified", "source-unavailable", "record-unconfirmed", "phone-review"] as const
export type DirectoryRecord = {
  address: string
  phone: string
  verifiedOn: string
  status: typeof directoryStatuses[number]
}
export type DirectorySnapshot = { version: 1; records: Record<DirectoryId, DirectoryRecord> }

export function validDirectoryPhone(phone: string) {
  return /^(?:[6-9]\d{9}|080[2-9]\d{7})$/.test(phone)
}

export function validDirectoryAddress(id: DirectoryId, address: string) {
  if (id === "south-police") return address === ""
  return address.length >= 15 && address.length <= 240 && !/[<>\u0000-\u001F]/.test(address)
}

export function parseDirectorySnapshot(value: unknown): DirectorySnapshot | null {
  if (!value || typeof value !== "object" || !("version" in value) || value.version !== 1 ||
      !("records" in value) || !value.records || typeof value.records !== "object") return null
  const records = {} as DirectorySnapshot["records"]
  for (const id of directoryIds) {
    const record = (value.records as Record<string, Partial<DirectoryRecord> | undefined>)[id]
    if (!record || typeof record.address !== "string" || !validDirectoryAddress(id, record.address) ||
        typeof record.phone !== "string" || !validDirectoryPhone(record.phone) ||
        typeof record.verifiedOn !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(record.verifiedOn) ||
        Number.isNaN(Date.parse(record.verifiedOn)) || new Date(record.verifiedOn).toISOString().slice(0, 10) !== record.verifiedOn ||
        !record.status || !directoryStatuses.includes(record.status)) return null
    const { address, phone, verifiedOn, status } = record
    records[id] = { address, phone, verifiedOn, status }
  }
  return { version: 1, records }
}

export function directoryDialNumber(phone: string) {
  return `+91${phone.replace(/^0/, "")}`
}
