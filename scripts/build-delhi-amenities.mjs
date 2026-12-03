import { readFileSync } from "node:fs"
import { compileDelhiAmenities, DELHI_AMENITIES_QUERY } from "../apps/web/lib/delhi-amenities-source.ts"

const [input, retrievedOn] = process.argv.slice(2)
if (input === "--query") {
  process.stdout.write(`${DELHI_AMENITIES_QUERY}\n`)
} else {
  if (!input || !/^\d{4}-\d\d-\d\d$/.test(retrievedOn ?? "")) throw new Error("Usage: node scripts/build-delhi-amenities.mjs <SPARQL results JSON> <YYYY-MM-DD>")
  const places = compileDelhiAmenities(JSON.parse(readFileSync(input, "utf8")))
  process.stdout.write(`{\n  "retrievedOn": ${JSON.stringify(retrievedOn)},\n  "places": [\n${places.map(place => `    ${JSON.stringify(place)}`).join(",\n")}\n  ]\n}\n`)
}
