import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError, clearRouteCache, connectStrava, fetchProgress } from '../api/client'
import { AddActivityForm } from '../components/AddActivityForm'
import { MedalArt } from '../components/MedalShowcase'
import { PointPhoto } from '../components/RouteSection'
import { RouteMap } from '../components/RouteMap'
import { allRoutes } from '../data/routes'
import { landmarksFor } from '../data/landmarks'
import { formatKm, formatWhen } from '../lib/format'
import type { Progress } from '../types'
import { sportLabel } from '../types'

export function ProgressPage() {
  const { code = '' } = useParams()
  const [data, setData] = useState<Progress | null>(null)
  const [error, setError] = useState('')
  const [fromKm, setFromKm] = useState<number | null>(null)
  const [token, setToken] = useState(0)
  const [stravaNote, setStravaNote] = useState('')

  useEffect(() => {
    document.title = `Пътека ${code}`
  }, [code])

  useEffect(() => {
    let cancel = false
    setError('')
    setData(null)
    fetchProgress(code)
      .then((payload) => {
        if (!cancel) setData(payload)
      })
      .catch((caught: unknown) => {
        if (!cancel) setError(caught instanceof ApiError ? caught.message : 'Няма връзка със сървъра.')
      })
    return () => {
      cancel = true
    }
  }, [code])

  async function onAdded(totalKm: number, routeSaved = false) {
    if (!data) return
    if (routeSaved) clearRouteCache(data.route.slug)
    const previous = data.participant.total_km
    try {
      const fresh = await fetchProgress(code)
      setFromKm(previous)
      setToken((value) => value + 1)
      setData(fresh)
    } catch {
      setFromKm(previous)
      setToken((value) => value + 1)
      setData({ ...data, participant: { ...data.participant, total_km: totalKm } })
    }
  }

  async function onStrava() {
    setStravaNote('')
    try {
      await connectStrava()
    } catch (caught) {
      setStravaNote(caught instanceof ApiError ? caught.message : 'Strava още не е включена.')
    }
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20">
        <h1 className="font-serif text-4xl">{error}</h1>
        <Link to="/" className="mt-6 inline-flex font-semibold text-pine underline-offset-4 hover:underline">
          Към началото
        </Link>
      </div>
    )
  }

  if (!data) {
    return <p className="px-5 py-20 text-center text-stone/70">Зареждам пътеката</p>
  }

  const { participant, route, activities } = data
  const tracks = activities.flatMap((activity) => (activity.track && activity.track.length > 1 ? [activity.track] : []))
  const doneKm = Math.min(participant.total_km, route.km)
  const finished = participant.total_km + 0.001 >= route.km
  const cards = landmarksFor(route.slug).filter((item) => item.km <= route.km + 0.01)
  const shownPhoto = [...cards].reverse().find((point) => point.photo && participant.total_km + 0.01 >= point.km)

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <p className="text-sm uppercase tracking-[0.18em] text-copper">
        {route.region} · код {participant.code}
      </p>
      <h1 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">
        {route.title}, {formatKm(route.km)} км
      </h1>
      <p className="mt-3 text-lg">Здравей, {participant.name}.</p>
      <p className="mt-2 max-w-2xl leading-relaxed text-stone/80">
        {finished
          ? `Готово. Тези ${formatKm(route.km)} км са целият път и тук спира.`
          : `Още ${formatKm(Math.max(0, route.km - participant.total_km))} км до края.`}
      </p>
      {participant.courier && (
        <p className="mt-3 text-sm text-stone/80">Офис за медала: {participant.courier}</p>
      )}

      {finished && route.has_medal && (
        <div className="mt-8 flex flex-col items-center gap-6 rounded-3xl bg-stone px-6 py-8 text-limestone sm:flex-row sm:items-center">
          <MedalArt size={150} km={route.km} />
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-copper">Финал</p>
            <h2 className="mt-2 font-serif text-3xl">Медалът е заслужен.</h2>
            <p className="mt-3 max-w-xl leading-relaxed text-limestone/80">
              {participant.courier
                ? `Пратката е към офиса, който си написал: ${participant.courier}.`
                : 'Пратката тръгва към офиса от записа.'}
            </p>
          </div>
        </div>
      )}

      <div className="mt-8">
        <RouteMap
          slug={route.slug}
          progressKm={doneKm}
          animateFromKm={fromKm}
          animateToken={token}
          showRunner
          showProgress
          tracks={tracks}
        />
        {tracks.length > 0 && (
          <p className="mt-3 text-sm text-stone/70">Пунктирът е трасето от качения файл.</p>
        )}
      </div>

      {shownPhoto && (
        <article className="mt-8 overflow-hidden rounded-3xl border border-copper/40 bg-white/70">
          <PointPhoto src={shownPhoto.photo} alt={shownPhoto.name} />
          <div className="p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-copper">
              {formatKm(shownPhoto.km)} км · {shownPhoto.name}
            </p>
            <p className="mt-3 leading-relaxed">{shownPhoto.text}</p>
            {shownPhoto.credit && <p className="mt-3 text-xs text-stone/60">{shownPhoto.credit}</p>}
          </div>
        </article>
      )}

      {cards.length > 0 && (
        <div className="mt-10">
          <h2 className="font-serif text-3xl">Картички по пътеката</h2>
          <div className="mt-5 grid items-start gap-4 md:grid-cols-2">
            {cards.map((point) => {
              const open = participant.total_km + 0.01 >= point.km
              return (
                <article key={`${point.km}-${point.name}`} className={`overflow-hidden rounded-2xl border ${open ? 'border-copper/40 bg-white/60' : 'border-stone/10 bg-stone/5'}`}>
                  {open && point.photo && <PointPhoto src={point.photo} alt={point.name} />}
                  <div className="p-5">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-copper">
                      {formatKm(point.km)} км · {point.name}
                    </p>
                    {open ? (
                      <p className="mt-3 leading-relaxed">{point.text}</p>
                    ) : (
                      <p className="mt-3 text-stone/60">Още напред. Картичката се отключва, когато минеш този километър.</p>
                    )}
                    {open && point.credit && <p className="mt-3 text-xs text-stone/60">{point.credit}</p>}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          {finished ? (
            <div className="rounded-3xl bg-stone px-6 py-7 text-limestone">
              <p className="text-sm uppercase tracking-[0.18em] text-copper">Изпълнена</p>
              <h2 className="mt-2 font-serif text-3xl">Стигна края на {formatKm(route.km)} км.</h2>
              <p className="mt-3 leading-relaxed text-limestone/80">
                Повече километри за тази пътека не се добавят. Избери следващата.
              </p>
              <ul className="mt-5 space-y-2">
                {allRoutes
                  .filter((item) => item.slug !== route.slug)
                  .map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={`/?patea=${item.slug}#zapisvane`}
                        className="font-semibold text-limestone underline-offset-4 hover:underline"
                      >
                        {item.km} км · {item.title}
                        <span className="font-normal text-limestone/70"> · {item.region}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ) : (
            <>
              <AddActivityForm code={participant.code} onAdded={onAdded} />
              <div className="rounded-3xl border border-stone/10 p-5">
                <button
                  type="button"
                  onClick={onStrava}
                  className="rounded-full border border-stone/20 px-5 py-2.5 font-semibold hover:border-copper"
                >
                  Свържи Strava
                </button>
                <p className="mt-3 text-sm leading-relaxed text-stone/70">
                  Ръчното записване работи сега. Strava е следващата стъпка.
                </p>
                {stravaNote && <p className="mt-2 text-sm">{stravaNote}</p>}
              </div>
            </>
          )}
        </div>
        <div>
          <h2 className="font-serif text-3xl">Тренировки</h2>
          {finished && participant.total_km > route.km + 0.01 && (
            <p className="mt-2 text-sm text-stone/70">
              За пътеката се броят {formatKm(route.km)} км. По-късните записи не я удължават.
            </p>
          )}
          {activities.length === 0 ? (
            <p className="mt-3 text-stone/70">Все още няма записана тренировка. Първият километър мести маркера от старта.</p>
          ) : (
            <ul className="mt-4 divide-y divide-stone/10">
              {activities.map((activity) => (
                <li key={activity.id} className="py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">{sportLabel[activity.sport] ?? activity.sport}</p>
                      <p className="text-sm text-stone/60">{formatWhen(activity.created_at)}</p>
                    </div>
                    <p className="font-serif text-2xl">{formatKm(activity.km)} км</p>
                  </div>
                  {activity.track && activity.track.length > 1 && (
                    <p className="mt-2 text-sm text-pine">Трасето от файла е на картата.</p>
                  )}
                  {activity.has_screenshot && (
                    <a href={`/api/progress/${participant.code}/screenshot/${activity.id}`} className="mt-3 block">
                      <img
                        src={`/api/progress/${participant.code}/screenshot/${activity.id}`}
                        alt={`Снимка от ${sportLabel[activity.sport] ?? activity.sport}, ${formatKm(activity.km)} км`}
                        className="max-h-80 w-full rounded-2xl object-cover"
                      />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
