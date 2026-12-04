import type { FeatureCollection, Geometry } from "geojson"

export function regionalMapPadding(height: number): {
  paddingTopLeft: [number, number]
  paddingBottomRight: [number, number]
} {
  return height < 640
    ? { paddingTopLeft: [16, 134], paddingBottomRight: [16, 116] }
    : { paddingTopLeft: [24, 152], paddingBottomRight: [24, 136] }
}

export function scopeConstituencyGeometry<Props extends { st_code: number; pc_code: string }>(
  collection: FeatureCollection<Geometry, Props>,
  stateCode: number | undefined,
  constituencyCodes?: readonly string[],
): FeatureCollection<Geometry, Props> {
  if (stateCode === undefined && constituencyCodes === undefined) return collection
  const allowed = constituencyCodes && new Set(constituencyCodes)
  return {
    ...collection,
    features: collection.features.filter(({ properties }) =>
      (stateCode === undefined || properties.st_code === stateCode) &&
      (allowed === undefined || allowed.has(properties.pc_code))),
  }
}
