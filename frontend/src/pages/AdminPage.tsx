import { useEffect, useState } from 'react'
import { addAdminKm, adminLogin, adminLogout, ApiError, fetchParticipants } from '../api/client'
import { formatKm, formatWhen } from '../lib/format'
import type { AdminParticipant, Sport } from '../types'
import { sportLabel } from '../types'

const fieldClass =
  'w-full rounded-xl border border-stone/15 bg-limestone px-3 py-2 outline-none focus:border-copper'

export function AdminPage() {
  const [password, setPassword] = useState('')
  const [phase, setPhase] = useState<'load' | 'login' | 'in'>('load')
  const [error, setError] = useState('')
  const [people, setPeople] = useState<AdminParticipant[]>([])

  useEffect(() => {
    document.title = 'Отчет'
  }, [])

  useEffect(() => {
    let cancel = false
    fetchParticipants()
      .then((payload) => {
        if (cancel) return
        setPeople(payload.participants)
        setPhase('in')
      })
      .catch((caught: unknown) => {
        if (cancel) return
        if (caught instanceof ApiError && caught.status === 401) {
          setPhase('login')
          return
        }
        setError(caught instanceof ApiError ? caught.message : 'Няма връзка със сървъра.')
        setPhase('login')
      })
    return () => {
      cancel = true
    }
  }, [])

  async function onLogin(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    try {
      await adminLogin(password)
      const payload = await fetchParticipants()
      setPeople(payload.participants)
      setPhase('in')
      setPassword('')
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Няма връзка със сървъра.')
    }
  }

  async function onLogout() {
    await adminLogout().catch(() => undefined)
    setPhase('login')
    setPeople([])
  }

  async function reload() {
    const payload = await fetchParticipants()
    setPeople(payload.participants)
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-copper">Служебно</p>
          <h1 className="mt-2 font-serif text-4xl">Отчет</h1>
        </div>
        {phase === 'in' && (
          <button type="button" onClick={onLogout} className="text-sm font-semibold text-pine underline-offset-4 hover:underline">
            Излез
          </button>
        )}
      </div>

      {phase === 'load' && <p className="mt-8 text-stone/70">Проверявам входа</p>}

      {phase === 'login' && (
        <form onSubmit={onLogin} className="mt-8 max-w-sm space-y-4">
          <label className="block text-sm font-semibold">
            Парола
            <input
              className={`${fieldClass} mt-2`}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {error && <p className="text-sm text-copper">{error}</p>}
          <button type="submit" className="rounded-full bg-copper px-5 py-2.5 font-semibold text-limestone">
            Влез
          </button>
        </form>
      )}

      {phase === 'in' && people.length === 0 && <p className="mt-8 text-stone/70">Още няма записани.</p>}

      {phase === 'in' && people.length > 0 && (
        <div className="mt-8 space-y-4">
          {people.map((person) => (
            <ParticipantCard key={person.id} person={person} onSaved={reload} />
          ))}
        </div>
      )}
    </div>
  )
}

function ParticipantCard({
  person,
  onSaved,
}: {
  person: AdminParticipant
  onSaved: () => Promise<void>
}) {
  const [km, setKm] = useState('')
  const [sport, setSport] = useState<Sport>('run')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    const amount = Number(km.replace(',', '.'))
    if (!Number.isFinite(amount) || amount < 0.1 || amount > 200) {
      setError('Километрите трябва да са между 0.1 и 200.')
      return
    }
    setPending(true)
    setError('')
    try {
      await addAdminKm(person.id, amount, sport)
      setKm('')
      await onSaved()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не успях да запиша.')
    } finally {
      setPending(false)
    }
  }

  return (
    <article className="rounded-2xl border border-stone/10 bg-white/40 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-2xl">{person.name}</h2>
        <p className="font-semibold">
          {formatKm(person.total_km)} / {formatKm(person.route.km)} км
        </p>
      </div>
      <p className="mt-1 text-sm text-stone/70">
        {person.route.title} · {person.route.region} · код {person.code}
      </p>
      <p className="mt-2 text-sm">
        {person.email} · {person.phone}
      </p>
      {person.courier && <p className="mt-1 text-sm">Офис: {person.courier}</p>}
      <p className="mt-1 text-sm text-stone/60">{formatWhen(person.created_at)}</p>
      {person.activities.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm text-stone/80">
          {person.activities.map((activity) => (
            <li key={activity.id}>
              {formatWhen(activity.created_at)} · {sportLabel[activity.sport] ?? activity.sport} · {formatKm(activity.km)} км
              {activity.has_screenshot && (
                <>
                  {' '}
                  <a className="text-pine underline-offset-4 hover:underline" href={`/api/admin/screenshot/${activity.id}`}>
                    снимка
                  </a>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <select className={fieldClass} value={sport} onChange={(event) => setSport(event.target.value as Sport)} aria-label="Спорт">
          {(Object.keys(sportLabel) as Sport[]).map((key) => (
            <option key={key} value={key}>
              {sportLabel[key]}
            </option>
          ))}
        </select>
        <input
          className={fieldClass}
          inputMode="decimal"
          value={km}
          onChange={(event) => setKm(event.target.value)}
          placeholder="километри"
          aria-label="Километри"
        />
        <button
          type="submit"
          disabled={pending}
          className="whitespace-nowrap rounded-full bg-pine px-4 py-2 font-semibold text-limestone disabled:opacity-60"
        >
          {pending ? 'Записвам…' : 'Добави км'}
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-copper">{error}</p>}
    </article>
  )
}
