export type LocationProblem = "blocked" | "dismissed" | "unavailable" | "timeout" | "unsupported" | "outside" | "lookup"

export function locationProblem(code: number, permission: string | null, elapsedMs: number): LocationProblem {
  if (code === 1) return permission === "denied" || elapsedMs < 600 ? "blocked" : "dismissed"
  if (code === 3) return "timeout"
  return "unavailable"
}

export function locationProblemCopy(problem: LocationProblem): string {
  switch (problem) {
    case "blocked": return "Location is blocked in your browser or phone settings. Allow it for this site."
    case "dismissed": return "Location wasn’t shared."
    case "unavailable": return "Your device couldn’t find a location. Check that location is on."
    case "timeout": return "Finding your location took too long."
    case "unsupported": return "This browser can’t share location."
    case "outside": return "This location is outside the Bengaluru ward map."
    case "lookup": return "We couldn’t check the Bengaluru ward map. Try again or search by ward name."
  }
}

/** Called only after an explicit request. Ignore callbacks delivered after the deadline. */
export function requestDeviceLocation(device: Partial<Pick<Navigator, "geolocation" | "permissions">>): Promise<
  { lat: number; lng: number } | { problem: LocationProblem }
> {
  const geolocation = device.geolocation
  if (!geolocation) return Promise.resolve({ problem: "unsupported" })
  return new Promise(resolve => {
    const started = Date.now()
    const timer = setTimeout(() => resolve({ problem: "timeout" }), 12_000)
    function finish(result: { lat: number; lng: number } | { problem: LocationProblem }) {
      clearTimeout(timer)
      resolve(result)
    }
    try {
      geolocation.getCurrentPosition(({ coords }) => {
        finish({ lat: coords.latitude, lng: coords.longitude })
      }, async error => {
        const elapsed = Date.now() - started
        let permission: string | null = null
        if (error.code === 1) {
          try {
            permission = (await device.permissions?.query({ name: "geolocation" }))?.state ?? null
          } catch {
            // Geolocation errors are still usable if the Permissions API is unavailable.
          }
        }
        finish({ problem: locationProblem(error.code, permission, elapsed) })
      }, { timeout: 10_000, maximumAge: 0 })
    } catch {
      finish({ problem: "unavailable" })
    }
  })
}
