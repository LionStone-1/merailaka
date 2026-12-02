import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { nearestDelhiAmenities } from '../apps/web/lib/delhi-amenities.ts'

const snapshot = JSON.parse(readFileSync(new URL('../apps/web/lib/delhi-amenities-snapshot.json', import.meta.url), 'utf8'))

test('the reusable Delhi snapshot has distinct source IDs and usable coordinates for both categories', () => {
  assert.match(snapshot.retrievedOn, /^\d{4}-\d{2}-\d{2}$/)
  assert.equal(new Set(snapshot.places.map(place => place.id)).size, snapshot.places.length)
  assert.ok(snapshot.places.filter(place => place.kind === 'metro').length > 100)
  assert.ok(snapshot.places.filter(place => place.kind === 'hospital').length > 20)
  for (const place of snapshot.places) {
    assert.match(place.id, /^Q\d+$/)
    assert.ok(place.name.trim() && Number.isFinite(place.lat) && Number.isFinite(place.lng))
    assert.ok(nearestDelhiAmenities([place], place.lat, place.lng)?.[place.kind]?.length)
  }
})

test('Delhi amenity lookup ranks short straight-line distances by category and rejects unsupported positions', () => {
  const places = [
    { id: 'Q1', name: 'Further metro', kind: 'metro', lat: 28.66, lng: 77.20 },
    { id: 'Q2', name: 'Closer metro', kind: 'metro', lat: 28.64, lng: 77.20 },
    { id: 'Q3', name: 'Hospital here', kind: 'hospital', lat: 28.63, lng: 77.20 },
    { id: 'Q4', name: 'Out of reach metro', kind: 'metro', lat: 28.82, lng: 77.20 },
  ]
  const result = nearestDelhiAmenities(places, 28.63, 77.20)
  assert.deepEqual(result.metro.map(place => place.id), ['Q2', 'Q1'])
  assert.equal(result.hospital[0].distanceKm, 0)
  assert.ok(result.metro[0].distanceKm > 1 && result.metro[0].distanceKm < 1.2)
  assert.equal(nearestDelhiAmenities(places, 13, 77.6), null)
  assert.equal(nearestDelhiAmenities(places, NaN, 77.2), null)
  assert.deepEqual(nearestDelhiAmenities([], 28.63, 77.20), { metro: [], hospital: [] })
})
