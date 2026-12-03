import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { regionalMapPadding, scopeConstituencyGeometry } from "../apps/web/lib/india/pc-map-scope.ts"
import { DELHI_STATE_CODE, delhiRepresentative } from "../apps/web/lib/delhi-representatives.ts"

const data = JSON.parse(readFileSync(new URL("../apps/web/public/india-pc.geojson", import.meta.url), "utf8"))

test("Delhi map draws only the seven committed Lok Sabha constituencies", () => {
  const scoped = scopeConstituencyGeometry(data, DELHI_STATE_CODE)
  assert.equal(scoped.type, "FeatureCollection")
  assert.deepEqual(scoped.features.map(feature => feature.properties.pc_code).sort(), ["7-1", "7-2", "7-3", "7-4", "7-5", "7-6", "7-7"])
  assert.ok(scoped.features.every(feature => feature.properties.pc_name_hi && feature.geometry))
  assert.equal(data.features.length, 543)
})

test("each Delhi seat links to its checked-in Sansad representative record", () => {
  const wiki = new URL("../wiki/docs/india/constituencies/", import.meta.url)
  const sources = ["chandni-chowk", "north-east-delhi", "east-delhi", "new-delhi", "north-west-delhi", "west-delhi", "south-delhi"]
  for (const [index, name] of sources.entries()) {
    const code = `7-${index + 1}`
    const record = delhiRepresentative(code)
    const text = readFileSync(new URL(`${code}-${name}.md`, wiki), "utf8")
    assert.ok(record)
    assert.ok(text.includes(`| Name | ${record.name} |`))
    assert.ok(text.includes(`| Official profile | [sansad.in](${record.profileUrl}) |`))
  }
  assert.equal(delhiRepresentative("29-25"), undefined)
})

test("the regional fit leaves room for the map controls and selection card", () => {
  assert.deepEqual(regionalMapPadding(550), { paddingTopLeft: [16, 134], paddingBottomRight: [16, 116] })
  assert.deepEqual(regionalMapPadding(900), { paddingTopLeft: [24, 152], paddingBottomRight: [24, 136] })
})

test("the shared map keeps all India features when no scope is specified", () => {
  assert.equal(scopeConstituencyGeometry(data, undefined), data)
})
