"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { requestDeviceLocation, type LocationProblem } from "@/lib/ward-location"

type Coordinates = { lat: number; lng: number }
type ResolveLocation = (fix: Coordinates, signal: AbortSignal) => LocationProblem | void | Promise<LocationProblem | void>

export function useMapLocation() {
  const request = useRef<AbortController | null>(null)
  const [locating, setLocating] = useState(false)
  const [problem, setProblem] = useState<LocationProblem | null>(null)

  const cancel = useCallback(() => {
    request.current?.abort()
    request.current = null
    setLocating(false)
    setProblem(null)
  }, [])

  useEffect(() => {
    window.addEventListener("pagehide", cancel)
    window.addEventListener("popstate", cancel)
    window.addEventListener("hashchange", cancel)
    return () => {
      request.current?.abort()
      window.removeEventListener("pagehide", cancel)
      window.removeEventListener("popstate", cancel)
      window.removeEventListener("hashchange", cancel)
    }
  }, [cancel])

  const locate = useCallback(async (resolve: ResolveLocation) => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    const { signal } = controller
    setLocating(true)
    setProblem(null)

    try {
      const fix = await requestDeviceLocation(navigator)
      if (signal.aborted) return
      const result = "problem" in fix ? fix.problem : await resolve(fix, signal)
      if (!signal.aborted) setProblem(result ?? null)
    } catch {
      if (!signal.aborted) setProblem("lookup")
    } finally {
      if (!signal.aborted) {
        request.current = null
        setLocating(false)
      }
    }
  }, [])

  return { locate, cancel, locating, problem }
}
