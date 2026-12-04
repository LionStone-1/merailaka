"use client"

/**
 * IndiaMapView — the 543-seat national map.
 *
 * Deliberately the same shape as components/MapView.tsx: dynamically imported
 * with ssr:false because Leaflet needs `window`, no-key OSM basemap, CSS
 * injected after mount, a styleFeature that reads a ref so Leaflet's
 * resetStyle stays valid across layer changes. Anyone who has read the ward
 * map can read this.
 *
 * The differences are the ones the data forces:
 *   - features are keyed by pc_code (string), not a ward number
 *   - clicking a seat NAVIGATES to its constituency page rather than opening a
 *     drawer. The seat page is the canonical object; the map is one way in.
 *   - a state filter, because 543 seats do not fit on one screen legibly
 */

import { useEffect, useRef, useState, type MutableRefObject } from "react"
import type { FitBoundsOptions, LatLngBoundsExpression, Map as LeafletMap, GeoJSON as LeafletGeoJSON, PathOptions } from "leaflet"
import type { Feature, FeatureCollection, Geometry } from "geojson"
import { BASE_TILE_OPTIONS, BASE_TILE_URL } from "@/lib/base-map"
import { INK, PAPER } from "@/lib/design-tokens"
import { colorFor } from "@/lib/map-layers"
import { INDIA_CENTER, INDIA_MAX_ZOOM, INDIA_MIN_ZOOM, INDIA_ZOOM, PC_GEOJSON_URL } from "@/lib/india/constants"
import { NO_DATA_FILL, NO_DATA_STROKE } from "@/lib/india/viz"
import { rampFor, type IndiaLayerMeta } from "@/lib/india/layers"
import type { MapView } from "@/lib/india/map-view-store"
import { uniqueConstituencyAt } from "@/lib/current-ward"
import { regionalMapPadding, scopeConstituencyGeometry } from "@/lib/india/pc-map-scope"

export type ConstituencyMapActions = {
  focus: (pcCode: string) => void
  constituencyAt: (lat: number, lng: number) => PcFeatureProps | null
  reset: () => void
  zoom: (direction: 1 | -1) => void
}

export interface PcFeatureProps {
  pc_code: string
  st_code: number
  pc_no: number
  state_name: string
  pc_name: string
  pc_name_hi?: string
  pc_name_norm: string
  geom_source: string
  /** Representative point [lng, lat], precomputed by the builder. */
  c: [number, number] | null
}

/**
 * The whole country, Kutch to Arunachal and Ladakh to Indira Point, so the
 * Andaman & Nicobar and Lakshadweep seats are in frame too. The map opens
 * fitted to this rather than to a fixed centre and zoom: a fixed zoom is only
 * right for one window shape, and on a phone it cut off the north-east.
 */
const INDIA_BOUNDS: LatLngBoundsExpression = [[6.5, 68.0], [37.2, 97.5]]

/**
 * Fit padding, so the country lands in the part of the map the overlays leave
 * uncovered. Phones (< sm) carry a two-row header, the search box and the
 * state filter over the top ~14rem and the folded layer rail over the bottom;
 * sm and up the top stack is one row plus the search row, and from md the
 * layer panel moves to a corner.
 */
function indiaFitOptions(width: number): FitBoundsOptions {
  if (width < 640) return { paddingTopLeft: [12, 230], paddingBottomRight: [12, 120] }
  if (width < 768) return { paddingTopLeft: [16, 130], paddingBottomRight: [16, 120] }
  return { paddingTopLeft: [24, 130], paddingBottomRight: [24, 32] }
}

/** Flat style when no layer is active — quiet ink on the paper basemap. */
const SEAT_STYLE: PathOptions = {
  color: INK,
  weight: 0.5,
  opacity: 0.45,
  fillColor: INK,
  fillOpacity: 0.025,
}
const SEAT_HOVER_STYLE: PathOptions = { fillOpacity: 0.22, weight: 1.4 }
/** Seats outside the filtered state recede under a wash of the stage tone. */
const DIMMED_STYLE: PathOptions = {
  color: INK, weight: 0.4, opacity: 0.18, fillColor: PAPER.stage, fillOpacity: 0.55,
}

interface Props {
  /** Per-seat values keyed by pc_code. A seat absent here has NO value. */
  values: Record<string, number> | null
  breaks: number[]
  layer: IndiaLayerMeta | null
  /** st_code to zoom to and isolate, or null for all of India. */
  stateFilter: number | null
  /** A fixed scope for a standalone regional map, read once when mounted. */
  region?: {
    stateCode: number
    center: readonly [number, number]
    zoom: number
    constituencyCodes?: readonly string[]
    camera?: "city"
  }
  selectedSeatCode?: string | null
  onSelect: (pc: PcFeatureProps) => void
  /** Set by the parent so the search box can fly to a seat. */
  focusRef?: MutableRefObject<ConstituencyMapActions | null>
  onFeaturesLoaded?: (features: PcFeatureProps[]) => void
  onMapReady?: () => void
  onImageryAvailabilityChange?: (available: boolean) => void
  seatLabel?: (seat: PcFeatureProps) => string
  /**
   * Where to open the map, when the visitor has been here before in this tab.
   * Read once, at map construction; changing it later does nothing.
   */
  initialView?: MapView | null
  /** Fired after every pan and zoom, so the parent can remember the viewport. */
  onViewChange?: (view: MapView) => void
}

export default function IndiaMapView({
  values, breaks, layer, stateFilter: filter, region, selectedSeatCode, onSelect, focusRef, onFeaturesLoaded,
  onMapReady, onImageryAvailabilityChange, seatLabel,
  initialView = null, onViewChange,
}: Props) {
  const stateFilter = region?.stateCode ?? filter
  const cityCamera = region?.camera === "city"
  const selectedRef = useRef(selectedSeatCode)
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LeafletMap | null>(null)
  const geojsonRef = useRef<LeafletGeoJSON | null>(null)
  const valuesRef = useRef(values)
  const breaksRef = useRef(breaks)
  const layerRef = useRef(layer)
  const filterRef = useRef(stateFilter)
  const onSelectRef = useRef(onSelect)
  const seatLabelRef = useRef(seatLabel)
  const onViewChangeRef = useRef(onViewChange)
  const resizeCleanupRef = useRef<(() => void) | null>(null)
  const refitRegionRef = useRef<(() => void) | null>(null)
  /**
   * True while the view is the automatic whole-country fit and the visitor
   * has not touched the map since. While it holds, a container resize re-fits
   * the country instead of keeping a centre chosen for a different size — the
   * difference between a rotated phone showing India and showing a corner.
   */
  const autoFitRef = useRef(false)
  /** The filter the fit effect last saw, to tell "All India" chosen from "boundaries loaded". */
  const prevFilterRef = useRef<number | null>(null)
  const [loading, setLoading] = useState(true)

  /**
   * A restored viewport is the visitor's own last view, and it must survive the
   * one automatic fit that would otherwise run over it: the state-filter effect
   * fires as soon as the boundaries land, and a restored filter would make it
   * re-fit the whole state, throwing away exactly the pan and zoom we came back
   * for. So the first effective run of that effect is skipped — once — when the
   * map opened on a restored view. Every later filter change fits normally.
   */
  const restoredViewRef = useRef(initialView !== null)
  const initialViewRef = useRef(initialView)

  useEffect(() => { onSelectRef.current = onSelect }, [onSelect])
  useEffect(() => {
    seatLabelRef.current = seatLabel
    geojsonRef.current?.eachLayer(layer => {
      const p = propsOf((layer as { feature?: Feature }).feature)
      if (p) layer.setTooltipContent(seatLabel?.(p) ?? p.pc_name)
    })
  }, [seatLabel])
  useEffect(() => { onViewChangeRef.current = onViewChange }, [onViewChange])

  function propsOf(feature?: Feature): PcFeatureProps | null {
    return (feature?.properties as PcFeatureProps | undefined) ?? null
  }

  function styleFeature(feature?: Feature): PathOptions {
    const p = propsOf(feature)
    if (!p) return SEAT_STYLE
    if (filterRef.current !== null && p.st_code !== filterRef.current) return DIMMED_STYLE

    const activeLayer = layerRef.current
    if (!activeLayer || !valuesRef.current) {
      if (p.pc_code === selectedRef.current) return { ...SEAT_STYLE, weight: 2.5, opacity: 1, fillOpacity: 0.34 }
      return region ? { ...SEAT_STYLE, weight: 1.2, opacity: 0.85, fillOpacity: 0.12 } : SEAT_STYLE
    }

    const value = valuesRef.current[p.pc_code]
    if (value === undefined) {
      // No value is a fact, not a zero. Grey, and the legend explains why a
      // seat can legitimately be grey for this particular layer.
      // Drawn unfilled with a dashed edge so it can never be read as the
      // palest ramp step; the legend shows the same dashed, empty swatch.
      return { color: NO_DATA_STROKE, weight: 0.6, opacity: 0.9, dashArray: "2 2", fillColor: NO_DATA_FILL, fillOpacity: 0 }
    }
    return {
      color: INK,
      weight: 0.4,
      opacity: 0.85,
      fillColor: colorFor(value, breaksRef.current, rampFor(activeLayer)),
      fillOpacity: 0.62,
    }
  }

  // Repaint when the layer, its values or the state filter change.
  useEffect(() => {
    valuesRef.current = values
    breaksRef.current = breaks
    layerRef.current = layer
    filterRef.current = stateFilter
    selectedRef.current = selectedSeatCode
    geojsonRef.current?.setStyle(styleFeature)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, breaks, layer, stateFilter, selectedSeatCode, loading])

  /**
   * Fit the whole country. Needs a measured container: fitting a 0×0 map
   * computes a meaningless zoom, and a map built while its container had no
   * size (a hidden tab or pane, a flex column still settling) used to open
   * with India's centre in its top-left corner — the peninsula and the Bay of
   * Bengal, nothing north. Unsized, this only arms the flag, and the resize
   * observer below performs the fit the moment the container has a size.
   */
  function fitIndia(map: LeafletMap, animate: boolean) {
    autoFitRef.current = true
    const size = map.getSize()
    if (size.x === 0 || size.y === 0) return
    map.fitBounds(INDIA_BOUNDS, { ...indiaFitOptions(size.x), animate })
  }

  // Zoom to the filtered state, or back out to the whole country.
  useEffect(() => {
    const map = mapRef.current
    const gj = geojsonRef.current
    if (!map || !gj || region) return
    const previous = prevFilterRef.current
    prevFilterRef.current = stateFilter
    if (restoredViewRef.current) { restoredViewRef.current = false; return }
    if (stateFilter === null) {
      // Choosing "All India" re-fits the country. The boundaries merely
      // finishing their download does not: that would undo a pan or zoom the
      // visitor made while they loaded.
      if (previous !== null || autoFitRef.current) fitIndia(map, true)
      return
    }
    autoFitRef.current = false
    let bounds: ReturnType<LeafletGeoJSON["getBounds"]> | null = null
    gj.eachLayer((l) => {
      const p = propsOf((l as unknown as { feature?: Feature }).feature)
      if (!p || p.st_code !== stateFilter) return
      const b = (l as unknown as { getBounds: () => ReturnType<LeafletGeoJSON["getBounds"]> }).getBounds()
      bounds = bounds ? bounds.extend(b) : b
    })
    if (bounds) map.fitBounds(bounds, { padding: [40, 40], animate: true })
  }, [stateFilter, loading, region])

  // Let the search box fly to a seat and select it.
  useEffect(() => {
    if (!focusRef) return
    focusRef.current = {
      reset: () => {
        if (!region) return
        mapRef.current?.stop().setView([...region.center], region.zoom, { animate: false })
      },
      zoom: direction => {
        const map = mapRef.current
        if (map) map.setZoom(map.getZoom() + direction)
      },
      constituencyAt: (lat, lng) => {
        const features: Feature[] = []
        geojsonRef.current?.eachLayer(layer => {
          const feature = (layer as { feature?: Feature }).feature
          if (feature) features.push(feature)
        })
        const properties = uniqueConstituencyAt(features, lat, lng)
        return properties as PcFeatureProps | null
      },
      focus: (pcCode: string) => {
        const gj = geojsonRef.current
        const map = mapRef.current
        if (!gj || !map) return
        gj.eachLayer((l) => {
          const p = propsOf((l as unknown as { feature?: Feature }).feature)
          if (p?.pc_code !== pcCode) return
          const b = (l as unknown as { getBounds: () => ReturnType<LeafletGeoJSON["getBounds"]> }).getBounds()
          autoFitRef.current = false
          map.fitBounds(b, {
            ...(region && !cityCamera ? regionalMapPadding(map.getSize().y) : { padding: cityCamera ? [40, 40] : [60, 60] }),
            animate: !region,
          })
        })
      },
    }
    return () => { focusRef.current = null }
  }, [focusRef, region, cityCamera])

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    // The map is built inside an async import, so this effect can be cleaned
    // up before the map exists — StrictMode does exactly that in development.
    // Each run gets its own flag; a cancelled run must never touch the
    // container, or two maps end up initialized on the same node.
    let cancelled = false

    const cssHref = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    if (!cityCamera && !document.querySelector(`link[href="${cssHref}"]`)) {
      const link = document.createElement("link")
      link.rel = "stylesheet"
      link.href = cssHref
      document.head.appendChild(link)
    }

    import("leaflet").then((L) => {
      if (cancelled || !containerRef.current || mapRef.current) return
      const restored = initialViewRef.current
      const map = L.map(containerRef.current!, {
        // Coming back from a seat page: open where the visitor left off rather
        // than snapping to the whole country and making them find it again.
        // Otherwise these are only a starting point for the fit just below.
        center: restored?.center ?? (region ? [...region.center] : INDIA_CENTER),
        zoom: restored?.zoom ?? region?.zoom ?? INDIA_ZOOM,
        scrollWheelZoom: !region || cityCamera,
        minZoom: cityCamera ? Math.min(8, BASE_TILE_OPTIONS.maxZoom) : region ? 8 : INDIA_MIN_ZOOM,
        maxZoom: cityCamera ? BASE_TILE_OPTIONS.maxZoom : region ? 16 : INDIA_MAX_ZOOM,
        maxBoundsViscosity: region ? 1 : 0,
        // Fitting India needs a fractional zoom to get Kashmir and Kanyakumari
        // onto one screen at a readable size. Leaflet only honours fractional
        // zoom when zoomSnap is loosened; left at its default of 1 it rounds,
        // and the country either overflows or sits tiny in the middle.
        zoomSnap: 0.25,
        zoomDelta: 0.5,
        zoomControl: false,
        attributionControl: true,
      })
      mapRef.current = map

      // Coming back with a remembered viewport keeps it; anything else opens on
      // the whole country, fitted to this container rather than a fixed zoom.
      if (!restored && !region) fitIndia(map, false)

      // Any direct handling of the map ends the automatic fit, so a resize
      // never yanks away a view the visitor chose. Programmatic moves (state
      // filter, search) clear it where they happen.
      const container = containerRef.current!
      const stopAutoFit = () => { autoFitRef.current = false }
      const interactions = ["pointerdown", "wheel", "keydown"] as const
      for (const type of interactions) container.addEventListener(type, stopAutoFit, { passive: true })

      // The map mounts inside a flex column that is still settling, so Leaflet
      // can measure a container that has not reached its final height and then
      // request tiles for the wrong viewport. Re-measure once after paint, and
      // whenever the CONTAINER changes size — observed directly, because a
      // container can go from hidden to sized without the window resizing.
      let frame = 0
      const remeasure = () => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          map.invalidateSize()
          if (refitRegionRef.current) refitRegionRef.current()
          else if (autoFitRef.current) fitIndia(map, false)
        })
      }
      const t = setTimeout(remeasure, 60)
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(remeasure)
      if (observer) observer.observe(container)
      else window.addEventListener("resize", remeasure)

      // Report the viewport after it settles, never during the gesture — this
      // writes to sessionStorage and Leaflet fires `move` on every frame.
      const reportView = () => {
        const c = map.getCenter()
        onViewChangeRef.current?.({ center: [c.lat, c.lng], zoom: map.getZoom() })
      }
      map.on("moveend", reportView)
      map.on("zoomend", reportView)

      resizeCleanupRef.current = () => {
        clearTimeout(t)
        cancelAnimationFrame(frame)
        observer?.disconnect()
        window.removeEventListener("resize", remeasure)
        for (const type of interactions) container.removeEventListener(type, stopAutoFit)
        map.off("moveend", reportView)
        map.off("zoomend", reportView)
      }
      if (!cityCamera) L.control.zoom({ position: "topright" }).addTo(map)

      const tiles = L.tileLayer(BASE_TILE_URL, {
        ...BASE_TILE_OPTIONS,
        attribution: `${BASE_TILE_OPTIONS.attribution} · boundaries: DataMeet + shijithpk`,
      })
      if (onImageryAvailabilityChange) {
        let displayedTile = false
        tiles.on({
          loading() { displayedTile = false },
          tileload() {
            displayedTile = true
            onImageryAvailabilityChange(true)
          },
          load() { onImageryAvailabilityChange(displayedTile) },
        })
      }
      tiles.addTo(map)
      onMapReady?.()

      fetch(PC_GEOJSON_URL)
        .then(r => {
          if (!r.ok) throw new Error("Constituency boundaries unavailable")
          return r.json() as Promise<FeatureCollection<Geometry, PcFeatureProps>>
        })
        .then((collection) => {
          if (cancelled) return
          const data = scopeConstituencyGeometry(collection, region?.stateCode, region?.constituencyCodes)
          if (region?.constituencyCodes && data.features.length !== region.constituencyCodes.length) {
            throw new Error("Constituency boundaries incomplete")
          }
          const boundaries = L.geoJSON(data, {
            style: styleFeature,
            onEachFeature(feature, lyr) {
              const p = propsOf(feature)
              if (!p) return
              lyr.bindTooltip(seatLabelRef.current?.(p) ?? p.pc_name, { sticky: true, direction: "top", className: "kaun-pc-tooltip" })
              lyr.on({
                mouseover(e) {
                  if (filterRef.current !== null && p.st_code !== filterRef.current) return
                  e.target.setStyle(layerRef.current ? { weight: 1.4, fillOpacity: 0.8 } : SEAT_HOVER_STYLE)
                },
                mouseout() { geojsonRef.current?.resetStyle(lyr) },
              })
              if (!cityCamera) lyr.on("click", () => onSelectRef.current(p))
            },
          }).addTo(map)
          geojsonRef.current = boundaries

          if (cityCamera) {
            // A touch can start on a polygon but dispatch its click to the SVG
            // group. Leaflet still suppresses clicks after drags and pinches.
            const seatByPath = new WeakMap<Element, PcFeatureProps>()
            boundaries.eachLayer(layer => {
              const path = layer instanceof L.Path ? layer.getElement() : undefined
              const seat = propsOf((layer as { feature?: Feature }).feature)
              if (path && seat) seatByPath.set(path, seat)
            })
            let pointerHit: { x: number; y: number; seat: PcFeatureProps } | null = null
            const rememberPointerHit = (event: PointerEvent) => {
              const seat = event.target instanceof Element ? seatByPath.get(event.target) : undefined
              pointerHit = seat ? { x: event.clientX, y: event.clientY, seat } : null
            }
            container.addEventListener("pointerdown", rememberPointerHit, true)
            map.once("unload", () => container.removeEventListener("pointerdown", rememberPointerHit, true))
            map.on("click", ({ latlng, originalEvent }) => {
              const { clientX, clientY } = originalEvent
              const hit = pointerHit
              pointerHit = null
              const hitSeat = hit && Math.hypot(clientX - hit.x, clientY - hit.y) < 5 ? hit.seat : null
              const seat = hitSeat ?? uniqueConstituencyAt(data.features, latlng.lat, latlng.lng)
              if (seat) onSelectRef.current(seat)
            })
          }

          const bounds = boundaries.getBounds()
          if (region && !cityCamera && bounds.isValid()) {
            map.setMaxBounds(bounds.pad(0.5))
            function fitRegion(force = false) {
              if (map.getSize().x === 0 || map.getSize().y === 0) return
              const atOverview = force || map.getZoom() <= map.getMinZoom()
              const padding = regionalMapPadding(map.getSize().y)
              const totalPadding = L.point(padding.paddingTopLeft).add(L.point(padding.paddingBottomRight))
              map.setMinZoom(8) // Recompute from the floor, not from the previous viewport's minimum.
              map.setMinZoom(map.getBoundsZoom(bounds, false, totalPadding))
              if (atOverview) map.fitBounds(bounds, { ...padding, animate: false })
            }
            refitRegionRef.current = fitRegion
            fitRegion(true)
          }
          onFeaturesLoaded?.(data.features.map(f => f.properties))
          setLoading(false)
        })
        .catch(() => {
          if (cancelled) return
          onFeaturesLoaded?.([])
          setLoading(false) // show the basemap even if boundaries fail
        })

    }).catch(() => {
      if (cancelled) return
      onFeaturesLoaded?.([])
      setLoading(false)
    })

    return () => {
      cancelled = true
      resizeCleanupRef.current?.()
      resizeCleanupRef.current = null
      refitRegionRef.current = null
      mapRef.current?.remove()
      mapRef.current = null
      geojsonRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={`relative h-full w-full ${cityCamera ? "" : region ? "delhi-map" : "india-map"}`}>
      {loading && !cityCamera && (
        <div role="status" className="absolute inset-0 z-10 flex items-center justify-center bg-paper-canvas/80
          font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink/70">
          {region ? "Loading constituency boundaries…" : "Loading 543 constituencies…"}
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" style={{ background: PAPER.canvas }} />
    </div>
  )
}
