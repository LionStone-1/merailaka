import type { FeatureCollection, Geometry } from "geojson"

export function scopeConstituencyGeometry<Props extends { st_code: number }>(
  collection: FeatureCollection<Geometry, Props>,
  stateCode: number | undefined,
): FeatureCollection<Geometry, Props> {
  return stateCode === undefined ? collection : {
    ...collection,
    features: collection.features.filter(({ properties }) => properties.st_code === stateCode),
  }
}
