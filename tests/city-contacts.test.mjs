import assert from "node:assert/strict"
import test from "node:test"
import { civicCityNames } from "../apps/web/lib/civic-cities.ts"
import { cityContacts, contactDialHref, nationalContactsFor, nationalEmergency } from "../apps/web/lib/city-contacts.ts"
import { civicContacts } from "../apps/web/lib/civic-help.ts"

test("all city directories have localized, sourced entries and callable emergency and utility contacts", () => {
  assert.deepEqual(Object.keys(cityContacts).sort(), Object.keys(civicCityNames).sort())
  assert.equal(contactDialHref(nationalEmergency.phone), "tel:112")
  for (const { language, utilities, health, offices, transport, women } of Object.values(cityContacts)) {
    const national = nationalContactsFor(language)
    assert.deepEqual(national.map(contact => contact.phone), ["112", "1098", "14567", "1930"])
    for (const contact of [...national, ...utilities, ...health, ...offices, ...transport ?? [], women]) {
      assert.ok(contact.label)
      assert.match(contact.localLabel, /[^\x00-\x7F]/)
      assert.equal(new URL(contact.href).protocol, "https:")
      if (contact.phone) assert.match(contactDialHref(contact.phone), /^tel:\d{3,12}$/)
    }
  }
  assert.deepEqual(cityContacts.bengaluru.utilities.map(contact => [contact.phone, contact.href]),
    Object.values(civicContacts).map(contact => [contact.phone, contact.source]))
  assert.equal(contactDialHref("080-26534600"), "tel:08026534600")
})

test("city-specific women’s support is separate from the MP state grievance line", () => {
  assert.deepEqual(Object.fromEntries(Object.entries(cityContacts).map(([city, { women }]) => [city, women.phone])),
    { bengaluru: "1091", delhi: "181", chennai: "181", mumbai: "1091", gwalior: "1090", indore: "1091" })
  assert.match(cityContacts.gwalior.utilities.find(contact => contact.phone === "181").label, /state grievance/)
  assert.equal(cityContacts.gwalior.utilities.find(contact => contact.href.includes("Register_Complaint")).phone, undefined)
})
