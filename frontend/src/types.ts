export type Sport = 'run' | 'walk' | 'ride'

export type RouteInfo = {
  slug: string
  title: string
  km: number
  has_medal: boolean
  region: string
}

export type RoutePayload = {
  route: RouteInfo
  geojson: GeoJSON.Feature<GeoJSON.LineString>
}

export type Activity = {
  id: number
  sport: Sport
  km: number
  created_at: string
  has_screenshot: boolean
  track?: [number, number][] | null
}

export type Progress = {
  participant: {
    code: string
    name: string
    total_km: number
    courier: string | null
    created_at: string
  }
  route: RouteInfo
  activities: Activity[]
}

export type AdminActivity = Activity

export type AdminParticipant = {
  id: number
  code: string
  name: string
  email: string
  phone: string
  courier: string | null
  total_km: number
  created_at: string
  route: RouteInfo
  activities: AdminActivity[]
}

export const sportLabel: Record<Sport, string> = {
  run: 'Бягане',
  walk: 'Ходене',
  ride: 'Колоездене',
}
