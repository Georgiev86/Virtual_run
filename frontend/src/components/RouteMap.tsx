import { useEffect, useMemo, useRef, useState } from 'react'
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import { fetchRoute } from '../api/client'
import { landmarksFor } from '../data/landmarks'
import { formatKm } from '../lib/format'
import { clipLine, pointAtKm, sliceLine, toLatLngs } from '../lib/position'
import type { RoutePayload } from '../types'

type RouteMapProps = {
  slug: string
  progressKm?: number
  animateFromKm?: number | null
  animateToken?: number
  showRunner?: boolean
  showProgress?: boolean
  tracks?: [number, number][][]
  className?: string
}

function isLine(value: unknown): value is GeoJSON.Feature<GeoJSON.LineString> {
  if (!value || typeof value !== 'object') return false
  const feature = value as GeoJSON.Feature
  return feature.type === 'Feature' && feature.geometry?.type === 'LineString'
}

function FitLine({ positions }: { positions: [number, number][] }) {
  const map = useMap()
  const fitted = useRef(false)
  useEffect(() => {
    if (fitted.current || positions.length < 2) return
    map.fitBounds(positions, { padding: [28, 28] })
    fitted.current = true
  }, [map, positions])
  return null
}

export function RouteMap({
  slug,
  progressKm = 0,
  animateFromKm = null,
  animateToken = 0,
  showRunner = false,
  showProgress = false,
  tracks = [],
  className = 'h-[340px] md:h-[460px]',
}: RouteMapProps) {
  const [payload, setPayload] = useState<RoutePayload | null>(null)
  const [error, setError] = useState('')
  const [shownKm, setShownKm] = useState(progressKm)

  useEffect(() => {
    let cancel = false
    setError('')
    setPayload(null)
    fetchRoute(slug)
      .then((data) => {
        if (!cancel) setPayload(data)
      })
      .catch(() => {
        if (!cancel) setError('Картата не се зареди.')
      })
    return () => {
      cancel = true
    }
  }, [slug])

  useEffect(() => {
    if (!animateToken) {
      setShownKm(progressKm)
      return
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const from = animateFromKm ?? progressKm
    const to = progressKm
    if (reduce || Math.abs(to - from) < 0.05) {
      setShownKm(to)
      return
    }
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 1600)
      const eased = 1 - (1 - t) ** 3
      setShownKm(from + (to - from) * eased)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [animateFromKm, animateToken, progressKm])

  const line = useMemo(() => {
    if (!payload || !isLine(payload.geojson)) return null
    return clipLine(payload.geojson, payload.route.km)
  }, [payload])

  const routeKm = payload?.route.km ?? 0
  const alongKm = Math.min(Math.max(shownKm, 0), routeKm)
  const positions = useMemo(() => (line ? toLatLngs(line) : []), [line])
  const trackLines = useMemo(
    () =>
      tracks
        .filter((line) => line.length > 1)
        .map((line) => line.map(([lng, lat]) => [lat, lng] as [number, number])),
    [tracks],
  )
  const fitPositions = useMemo(() => [...positions, ...trackLines.flat()], [positions, trackLines])
  const done = useMemo(() => (line && showRunner ? sliceLine(line, 0, alongKm) : null), [alongKm, line, showRunner])
  const rest = useMemo(() => {
    if (!line) return null
    if (!showRunner || alongKm <= 0.02) return line
    return sliceLine(line, alongKm, routeKm)
  }, [alongKm, line, routeKm, showRunner])
  const runner = useMemo(() => (line && showRunner ? pointAtKm(line, alongKm) : null), [alongKm, line, showRunner])
  const points = landmarksFor(slug).filter((item) => item.km <= routeKm + 0.01)

  if (error) {
    return (
      <div className={`grid place-items-center rounded-2xl bg-pine/10 px-6 text-center text-pine ${className}`}>
        {error}
      </div>
    )
  }
  if (!line || !payload) {
    return (
      <div className={`grid place-items-center rounded-2xl bg-stone/5 text-stone/70 ${className}`}>
        Зареждам картата
      </div>
    )
  }

  return (
    <div className={`relative z-0 overflow-hidden rounded-2xl border border-stone/10 ${className}`}>
      <MapContainer
        center={positions[0] ?? [42.7, 26.33]}
        zoom={12}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitLine positions={fitPositions.length > 1 ? fitPositions : positions} />
        {rest && (
          <Polyline positions={toLatLngs(rest)} pathOptions={{ color: '#1f3d32', weight: 4, opacity: 0.85 }} />
        )}
        {done && (
          <Polyline positions={toLatLngs(done)} pathOptions={{ color: '#c4622d', weight: 5, opacity: 0.95 }} />
        )}
        {points.map((point) => {
          const reached = showProgress && progressKm + 0.01 >= point.km
          return (
            <CircleMarker
              key={`${point.km}-${point.name}`}
              center={[point.lat, point.lng]}
              radius={reached ? 7 : 5}
              pathOptions={{
                color: '#f4efe6',
                weight: 2,
                fillColor: reached || !showProgress ? '#c4622d' : '#1f3d32',
                fillOpacity: 1,
              }}
            >
              <Popup>
                <strong>
                  {point.km} км · {point.name}
                </strong>
                {point.photo && (reached || !showProgress) && (
                  <img src={point.photo} alt={point.name} style={{ display: 'block', width: 220, marginTop: 8 }} />
                )}
              </Popup>
            </CircleMarker>
          )
        })}
        {trackLines.map((line, index) => (
          <Polyline
            key={`track-${index}`}
            positions={line}
            pathOptions={{ color: '#c4622d', weight: 4, opacity: 0.95, dashArray: '7 6' }}
          />
        ))}
        {runner && (
          <CircleMarker
            center={runner}
            radius={8}
            pathOptions={{ color: '#f4efe6', weight: 3, fillColor: '#c4622d', fillOpacity: 1 }}
          >
            <Popup>Тук си по записаните километри.</Popup>
          </CircleMarker>
        )}
      </MapContainer>
      {showRunner && (
        <p className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full bg-stone/85 px-3 py-1 text-sm text-limestone">
          {formatKm(alongKm)} от {formatKm(routeKm)} км
        </p>
      )}
    </div>
  )
}
