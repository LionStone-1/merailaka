export type DelhiAmenity = { id: string; name: string; kind: "metro" | "hospital"; lat: number; lng: number }
type NearbyPlace = DelhiAmenity & { distanceKm: number }

// Match the documented fixed area in data/delhi/amenities.rq. This is not a legal boundary.
export function inDelhiAmenityCoverage(lat: number, lng: number) {
  return lat >= 28.39 && lat <= 28.89 && lng >= 76.83 && lng <= 77.43
}

function distanceKm(lat: number, lng: number, place: DelhiAmenity) {
  const radians = Math.PI / 180
  const a = Math.sin((place.lat - lat) * radians / 2) ** 2
    + Math.cos(lat * radians) * Math.cos(place.lat * radians) * Math.sin((place.lng - lng) * radians / 2) ** 2
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)))
}

export function nearestDelhiAmenities(places: readonly DelhiAmenity[], lat: number, lng: number) {
  if (!inDelhiAmenityCoverage(lat, lng)) return null
  const groups: Record<DelhiAmenity["kind"], NearbyPlace[]> = { metro: [], hospital: [] }
  for (const place of places) {
    if (!inDelhiAmenityCoverage(place.lat, place.lng)) continue
    const distance = distanceKm(lat, lng, place)
    if (distance <= 10) groups[place.kind].push({ ...place, distanceKm: distance })
  }
  for (const group of Object.values(groups)) {
    group.sort((a, b) => a.distanceKm - b.distanceKm || a.id.localeCompare(b.id))
    group.splice(3)
  }
  return groups
}
