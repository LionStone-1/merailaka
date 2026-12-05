import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"
import { requestDeviceLocation } from "../apps/web/lib/ward-location.ts"
import { currentWardFeatureAt, currentWardMeta } from "../apps/web/lib/current-ward.ts"

const { features } = JSON.parse(readFileSync(new URL("../apps/web/public/bengaluru-gba-369.geojson", import.meta.url), "utf8"))

test("a one-shot device location returns coordinates", async () => {
  const device = { geolocation: { getCurrentPosition(success) {
    success({ coords: { latitude: 12.97, longitude: 77.59 } })
  } } }
  assert.deepEqual(await requestDeviceLocation(device), { lat: 12.97, lng: 77.59 })
})

test("blocked permissions and unsupported browsers produce a problem rather than a location", async () => {
  const blocked = {
    geolocation: { getCurrentPosition(_success, failure) { failure({ code: 1 }) } },
    permissions: { async query() { return { state: "denied" } } },
  }
  assert.deepEqual(await requestDeviceLocation(blocked), { problem: "blocked" })
  assert.deepEqual(await requestDeviceLocation({}), { problem: "unsupported" })
})

test("device errors still resolve when the Permissions API throws and ignore a later fix", async () => {
  const device = {
    geolocation: { getCurrentPosition(success, failure) {
      failure({ code: 1 })
      success({ coords: { latitude: 12.97, longitude: 77.59 } })
    } },
    permissions: { query() { throw new Error("Permissions API unavailable") } },
  }
  assert.deepEqual(await requestDeviceLocation(device), { problem: "blocked" })
  for (const [code, problem] of [[2, "unavailable"], [3, "timeout"]]) {
    const geolocation = { getCurrentPosition(_success, failure) { failure({ code }) } }
    assert.deepEqual(await requestDeviceLocation({ geolocation }), { problem })
  }
})

test("Bengaluru polygon lookup identifies both ward and corporation and declines uncovered points", () => {
  const feature = currentWardFeatureAt(features, 12.920864, 77.602676)
  assert.ok(feature)
  const ward = currentWardMeta(feature)
  assert.equal(ward.gba_corporation_id, 4)
  assert.equal(ward.gba_ward_no, 11)
  assert.equal(currentWardFeatureAt(features, 28.61, 77.21), null)
})
