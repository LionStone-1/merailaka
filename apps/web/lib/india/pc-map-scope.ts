import type { FeatureCollection, Geometry } from "geojson"

export function regionalMapPadding(height: number): {
  paddingTopLeft: [number, number]
  paddingBottomRight: [number, number]
} {
  return height < 640
    ? { paddingTopLeft: [16, 134], paddingBottomRight: [16, 116] }
    : { paddingTopLeft: [24, 152], paddingBottomRight: [24, 136] }
}

export function scopeConstituencyGeometry<Props extends { st_code: number }>(
  collection: FeatureCollection<Geometry, Props>,
  stateCode: number | undefined,
): FeatureCollection<Geometry, Props> {
  return stateCode === undefined ? collection : {
    ...collection,
    features: collection.features.filter(({ properties }) => properties.st_code === stateCode),
  }
}
