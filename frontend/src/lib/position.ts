import { along, length, lineSliceAlong } from '@turf/turf'

const turf = { along, length, lineSliceAlong }

export function clipLine(line: GeoJSON.Feature<GeoJSON.LineString>, km: number) {
  const total = turf.length(line, { units: 'kilometers' })
  if (km >= total - 0.03) return line
  return turf.lineSliceAlong(line, 0, km, { units: 'kilometers' })
}

export function pointAtKm(line: GeoJSON.Feature<GeoJSON.LineString>, km: number): [number, number] {
  const total = turf.length(line, { units: 'kilometers' })
  const clamped = Math.min(Math.max(km, 0), total)
  const point = turf.along(line, clamped, { units: 'kilometers' })
  const [lng, lat] = point.geometry.coordinates
  return [lat, lng]
}

export function sliceLine(
  line: GeoJSON.Feature<GeoJSON.LineString>,
  fromKm: number,
  toKm: number,
) {
  const total = turf.length(line, { units: 'kilometers' })
  const from = Math.min(Math.max(fromKm, 0), total)
  const to = Math.min(Math.max(toKm, 0), total)
  if (to - from < 0.02) return null
  return turf.lineSliceAlong(line, from, to, { units: 'kilometers' })
}

export function toLatLngs(line: GeoJSON.Feature<GeoJSON.LineString>): [number, number][] {
  return line.geometry.coordinates.map(([lng, lat]) => [lat, lng])
}
