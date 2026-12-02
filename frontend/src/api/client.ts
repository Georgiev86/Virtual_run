import type { Activity, AdminParticipant, Progress, RoutePayload, Sport } from '../types'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

const routeCache = new Map<string, RoutePayload>()
const routePending = new Map<string, Promise<RoutePayload>>()

async function parse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    const message =
      body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : 'Нещо се обърка.'
    throw new ApiError(message, response.status)
  }
  return body as T
}

export function fetchRoute(slug: string): Promise<RoutePayload> {
  const cached = routeCache.get(slug)
  if (cached) return Promise.resolve(cached)
  const pending = routePending.get(slug)
  if (pending) return pending
  const job = fetch(`/api/route?slug=${encodeURIComponent(slug)}`, {
    headers: { Accept: 'application/json' },
  })
    .then((response) => parse<RoutePayload>(response))
    .then((payload) => {
      routeCache.set(slug, payload)
      routePending.delete(slug)
      return payload
    })
    .catch((error: unknown) => {
      routePending.delete(slug)
      throw error
    })
  routePending.set(slug, job)
  return job
}

export function registerParticipant(input: {
  name: string
  email: string
  phone: string
  route: string
  courier?: string
}) {
  return fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(input),
  }).then((response) => parse<{ code: string; url: string }>(response))
}

export function fetchProgress(code: string) {
  return fetch(`/api/progress/${encodeURIComponent(code)}`, {
    headers: { Accept: 'application/json' },
  }).then((response) => parse<Progress>(response))
}

export function clearRouteCache(slug?: string) {
  if (!slug) {
    routeCache.clear()
    routePending.clear()
    return
  }
  routeCache.delete(slug)
  routePending.delete(slug)
}

export function addActivity(input: { code: string; sport: Sport; km?: number; file?: File }) {
  const body = new FormData()
  body.set('code', input.code)
  body.set('sport', input.sport)
  if (input.km !== undefined) body.set('km', String(input.km))
  if (input.file) body.set('file', input.file)
  return fetch('/api/add-activity', {
    method: 'POST',
    body,
    headers: { Accept: 'application/json' },
  }).then((response) => parse<{ total_km: number; route_saved: boolean; activity: Activity }>(response))
}

export function connectStrava() {
  return fetch('/api/strava/exchange', {
    method: 'POST',
    headers: { Accept: 'application/json' },
  }).then((response) => parse<{ error?: string }>(response))
}

export function adminLogin(password: string) {
  return fetch('/api/admin/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ password }),
  }).then((response) => parse<{ ok: boolean }>(response))
}

export function adminLogout() {
  return fetch('/api/admin/logout', {
    method: 'POST',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  }).then((response) => parse<{ ok: boolean }>(response))
}

export function fetchParticipants() {
  return fetch('/api/admin/participants', {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  }).then((response) => parse<{ participants: AdminParticipant[] }>(response))
}

export function addAdminKm(id: number, km: number, sport: Sport) {
  return fetch(`/api/admin/participants/${id}/km`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ km, sport }),
  }).then((response) => parse<{ total_km: number }>(response))
}
