export const DELHI_AREA_CODES = ["7-1", "7-2", "7-3", "7-4", "7-5", "7-6", "7-7"] as const
export type DelhiAreaCode = (typeof DELHI_AREA_CODES)[number]
export const DELHI_ALERT_SECONDS = 300
export const DELHI_NEWS_SECONDS = 900
export const DELHI_PROFILE_SECONDS = 3600
export const DELHI_PLACES_SECONDS = 7 * 24 * 60 * 60
export const DELHI_REFRESH_MS = DELHI_ALERT_SECONDS * 1000

export function isDelhiArea(code: unknown): code is DelhiAreaCode {
  return DELHI_AREA_CODES.some(value => value === code)
}

export function toggleDelhiArea(current: DelhiAreaCode | null, requested: string): DelhiAreaCode | null {
  if (!isDelhiArea(requested)) return current
  return requested === current ? null : requested
}

export function shouldCheckDelhiUpdates(lastCheck: number, now: number, visible: boolean, online: boolean) {
  return visible && online && now - lastCheck >= DELHI_REFRESH_MS
}

export function isDelhiDataStale(checkedAt: string, seconds: number, now = Date.now()) {
  return now - Date.parse(checkedAt) >= seconds * 1000
}

export function currentDelhiAlerts<T extends { expires: string }>(items: readonly T[], now = Date.now()) {
  return items.filter(item => Date.parse(item.expires) > now)
}

export function groupDelhiPlaces<T extends { lat: number; lng: number }>(
  places: readonly T[], locate: (lat: number, lng: number) => string | null,
): Partial<Record<DelhiAreaCode, T[]>> {
  const groups: Partial<Record<DelhiAreaCode, T[]>> = {}
  for (const place of places) {
    const code = locate(place.lat, place.lng)
    if (isDelhiArea(code)) (groups[code] ??= []).push(place)
  }
  return groups
}
