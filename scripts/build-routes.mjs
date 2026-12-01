import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const routesDir = resolve(root, 'routes')

function haversine(a, b) {
  const R = 6371
  const dLat = ((b[1] - a[1]) * Math.PI) / 180
  const dLon = ((b[0] - a[0]) * Math.PI) / 180
  const lat1 = (a[1] * Math.PI) / 180
  const lat2 = (b[1] * Math.PI) / 180
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

function lengthOf(coords) {
  let total = 0
  for (let i = 1; i < coords.length; i += 1) total += haversine(coords[i - 1], coords[i])
  return total
}

function densify(coords, stepKm) {
  const out = [coords[0]]
  for (let i = 1; i < coords.length; i += 1) {
    const d = haversine(coords[i - 1], coords[i])
    const parts = Math.max(1, Math.ceil(d / stepKm))
    for (let s = 1; s <= parts; s += 1) {
      const t = s / parts
      out.push([
        coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * t,
        coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * t,
      ])
    }
  }
  return out
}

function trimTo(coords, targetKm) {
  let left = targetKm
  const out = [coords[0]]
  for (let i = 1; i < coords.length; i += 1) {
    const d = haversine(coords[i - 1], coords[i])
    if (d >= left) {
      const t = d === 0 ? 0 : left / d
      out.push([
        coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * t,
        coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * t,
      ])
      return out
    }
    left -= d
    out.push(coords[i])
  }
  return out
}

function applyWave(coords, amplitudeM, waves) {
  const n = coords.length
  const out = coords.map((point) => point.slice())
  for (let i = 1; i < n - 1; i += 1) {
    const t = i / (n - 1)
    const off = Math.sin(t * Math.PI * waves) * amplitudeM
    const prev = coords[i - 1]
    const next = coords[i + 1]
    const lat = (coords[i][1] * Math.PI) / 180
    const east = (next[0] - prev[0]) * 111320 * Math.cos(lat)
    const north = (next[1] - prev[1]) * 111320
    const len = Math.hypot(east, north) || 1
    const px = -north / len
    const py = east / len
    const dLat = (py * off) / 111320
    const dLon = (px * off) / (111320 * Math.cos(lat))
    out[i] = [coords[i][0] + dLon, coords[i][1] + dLat]
  }
  out[0] = coords[0].slice()
  out[n - 1] = coords[n - 1].slice()
  return out
}

function extendTo(coords, targetKm) {
  const base = lengthOf(coords)
  if (base >= targetKm - 0.01) return { line: coords, amplitude: 0, base }
  let lo = 0
  let hi = 2000
  let best = coords
  let amplitude = 0
  for (let i = 0; i < 28; i += 1) {
    const mid = (lo + hi) / 2
    const waved = applyWave(coords, mid, 3)
    const len = lengthOf(waved)
    best = waved
    amplitude = mid
    if (Math.abs(len - targetKm) < 0.008) break
    if (len < targetKm) lo = mid
    else hi = mid
  }
  best[0] = coords[0].slice()
  best[best.length - 1] = coords[coords.length - 1].slice()
  return { line: best, amplitude, base }
}

function fit(coords, targetKm, lockEnd) {
  const dense = densify(coords, 0.04)
  const base = lengthOf(dense)
  if (base > targetKm + 0.02) {
    if (lockEnd) {
      throw new Error(`Гръбнакът е ${base.toFixed(2)} км при цел ${targetKm} и заключен край.`)
    }
    return { line: trimTo(dense, targetKm), amplitude: 0, base }
  }
  return extendTo(dense, targetKm)
}

function roundLine(coords) {
  return coords.map(([lon, lat]) => [Number(lon.toFixed(6)), Number(lat.toFixed(6))])
}

function writeFeature(file, slug, title, km, coords) {
  const feature = {
    type: 'Feature',
    properties: { slug, title, km },
    geometry: { type: 'LineString', coordinates: roundLine(coords) },
  }
  writeFileSync(resolve(routesDir, file), `${JSON.stringify(feature)}\n`)
  const len = lengthOf(feature.geometry.coordinates)
  const lons = feature.geometry.coordinates.map((c) => c[0])
  const lats = feature.geometry.coordinates.map((c) => c[1])
  console.log(
    `${file} ${len.toFixed(3)} км  bbox ${Math.min(...lats).toFixed(3)},${Math.min(...lons).toFixed(3)} ${Math.max(...lats).toFixed(3)},${Math.max(...lons).toFixed(3)}`,
  )
  return feature
}

function pointAt(coords, km) {
  let left = km
  for (let i = 1; i < coords.length; i += 1) {
    const d = haversine(coords[i - 1], coords[i])
    if (d >= left) {
      const t = d === 0 ? 0 : left / d
      return [
        coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * t,
        coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * t,
      ]
    }
    left -= d
  }
  return coords[coords.length - 1]
}

async function osrm(coords) {
  const path = coords.map(([lon, lat]) => `${lon},${lat}`).join(';')
  const url = `https://router.project-osrm.org/route/v1/foot/${path}?overview=full&geometries=geojson`
  const response = await fetch(url, { headers: { 'User-Agent': 'haydushki-route-check' } })
  if (!response.ok) throw new Error(`OSRM ${response.status}`)
  const body = await response.json()
  const line = body.routes?.[0]?.geometry?.coordinates
  if (!line?.length) throw new Error('OSRM без линия')
  return line
}

function buildHaydushki() {
  const tuida = [26.3278, 42.6794]
  const karandila = [26.375, 42.7167]
  const halkata = [26.352, 42.7215]
  const daulite = [26.338, 42.736]
  const bulgarka = [26.292, 42.748]

  const legs = [
    {
      km: 12,
      points: [
        tuida,
        [26.352, 42.6765],
        [26.378, 42.681],
        [26.386, 42.694],
        [26.368, 42.706],
        [26.358, 42.712],
        [26.368, 42.715],
        karandila,
      ],
    },
    {
      km: 13,
      points: [
        karandila,
        [26.394, 42.72],
        [26.408, 42.732],
        [26.392, 42.746],
        [26.368, 42.748],
        [26.352, 42.74],
        [26.35, 42.73],
        halkata,
      ],
    },
    {
      km: 13,
      points: [
        halkata,
        [26.336, 42.728],
        [26.314, 42.736],
        [26.308, 42.75],
        [26.328, 42.76],
        [26.35, 42.754],
        [26.346, 42.742],
        daulite,
      ],
    },
    {
      km: 12,
      points: [
        daulite,
        [26.32, 42.746],
        [26.302, 42.758],
        [26.278, 42.764],
        [26.264, 42.754],
        [26.274, 42.744],
        bulgarka,
      ],
    },
  ]

  const line = []
  const marks = [
    ['Туида', 0, tuida],
    ['Карандила', 12, karandila],
    ['Халката', 25, halkata],
    ['Даулите', 38, daulite],
    ['Българка', 50, bulgarka],
  ]

  for (const leg of legs) {
    const spine = lengthOf(leg.points)
    const fitted = fit(leg.points, leg.km, true)
    console.log(
      `  крак ${leg.km} гръбнак ${spine.toFixed(2)} вълна ${fitted.amplitude.toFixed(0)} м готови ${lengthOf(fitted.line).toFixed(3)}`,
    )
    for (const point of fitted.line) {
      const prev = line[line.length - 1]
      if (prev && prev[0] === point[0] && prev[1] === point[1]) continue
      line.push(point)
    }
  }

  const feature = writeFeature('haydushki-50.json', 'haydushki-50', 'По хайдушките пътеки', 50, line)
  for (const [name, km, spot] of marks) {
    const at = pointAt(feature.geometry.coordinates, km)
    const miss = haversine(at, spot) * 1000
    console.log(`  ${name} @ ${km} км  отклонение ${miss.toFixed(0)} м`)
  }
}

async function main() {
  const only = process.argv[2] ?? ''
  if (only && only !== 'haydushki' && only !== 'plovdiv' && only !== 'sofia' && only !== 'varna' && only !== 'burgas') {
    throw new Error('Непознато трасе.')
  }
  if (!only || only === 'haydushki') buildHaydushki()
  if (only === 'haydushki') return

  if (!only || only === 'sofia') {
  const sofia = await osrm([
    [23.312, 42.662],
    [23.3189, 42.6848],
    [23.345, 42.676],
    [23.3375, 42.6906],
  ])
  const sofiaFit = fit(sofia, 12, false)
  console.log(`  софия вълна ${sofiaFit.amplitude.toFixed(0)} м от ${sofiaFit.base.toFixed(2)}`)
  writeFeature('sofia-12.json', 'sofia-12', 'Южният парк', 12, sofiaFit.line)
  }

  if (!only || only === 'plovdiv') {
  const plovdiv = [
    [24.698, 42.145],
    [24.717, 42.139],
    [24.734, 42.1555],
    [24.782, 42.1518],
    [24.752, 42.1513],
    [24.7472, 42.1453],
    [24.7382, 42.1445],
  ]
  const plovdivFit = fit(plovdiv, 12, false)
  console.log(`  пловдив вълна ${plovdivFit.amplitude.toFixed(0)} м от ${plovdivFit.base.toFixed(2)}`)
  writeFeature('plovdiv-12.json', 'plovdiv-12', 'Тепета и Марица', 12, plovdivFit.line)
  }

  if (!only || only === 'varna') {
  const varna = await osrm([
    [27.922, 43.1992],
    [27.936, 43.2065],
    [27.95, 43.2125],
    [27.958, 43.2158],
    [27.944, 43.2142],
    [27.928, 43.2075],
  ])
  const varnaFit = fit(varna, 10, false)
  console.log(`  варна вълна ${varnaFit.amplitude.toFixed(0)} м от ${varnaFit.base.toFixed(2)}`)
  writeFeature('varna-10.json', 'varna-10', 'Морската градина', 10, varnaFit.line)
  }

  if (!only || only === 'burgas') {
  const burgas = await osrm([
    [27.4816, 42.4898],
    [27.4824, 42.5092],
    [27.47, 42.522],
    [27.456, 42.532],
    [27.478, 42.534],
    [27.482, 42.5],
  ])
  const burgasFit = fit(burgas, 15, false)
  console.log(`  бургас вълна ${burgasFit.amplitude.toFixed(0)} м от ${burgasFit.base.toFixed(2)}`)
  writeFeature('burgas-15.json', 'burgas-15', 'Край езерото', 15, burgasFit.line)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
