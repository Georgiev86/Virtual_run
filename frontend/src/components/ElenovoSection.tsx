import { useEffect, useState } from 'react'
import { landmarksFor } from '../data/landmarks'
import { elenovoRoutes } from '../data/routes'
import { formatKm } from '../lib/format'
import { PointPhoto } from './RouteSection'
import { RouteMap } from './RouteMap'

export function ElenovoSection({
  slug,
  onChoose,
}: {
  slug: string
  onChoose: (slug: string) => void
}) {
  const [selected, setSelected] = useState(elenovoRoutes.some((route) => route.slug === slug) ? slug : 'elenovo-21')
  const route = elenovoRoutes.find((item) => item.slug === selected) ?? elenovoRoutes[elenovoRoutes.length - 1]
  const points = landmarksFor(route.slug)
  const [km, setKm] = useState(0)
  const active = [...points].reverse().find((point) => km + 0.01 >= point.km) ?? points[0]

  useEffect(() => {
    if (elenovoRoutes.some((item) => item.slug === slug)) setSelected(slug)
  }, [slug])

  useEffect(() => {
    setKm(0)
  }, [route.slug])

  function jump(next: number) {
    setKm(next)
  }

  return (
    <section id="elenovo" className="bg-limestone">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <p className="text-sm uppercase tracking-[0.18em] text-copper">Еленово</p>
        <h2 className="mt-3 font-serif text-4xl md:text-5xl">Три трасета от Кара дере</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-stone/80">
          Линиите са от Еленово трейл. Плъзни километрите: когато минеш място със снимка, тя се показва до картата.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          {elenovoRoutes.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => setSelected(item.slug)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                item.slug === route.slug ? 'border-copper bg-copper text-limestone' : 'border-stone/15 hover:border-copper'
              }`}
            >
              {formatKm(item.km)} км
            </button>
          ))}
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div>
            <RouteMap slug={route.slug} progressKm={km} showRunner showProgress />
            <label className="mt-4 block">
              <span className="flex items-baseline justify-between text-sm font-semibold">
                <span>Преглед на трасето</span>
                <span className="font-serif text-2xl">{formatKm(km)} км</span>
              </span>
              <input
                className="mt-3 w-full accent-copper"
                type="range"
                min={0}
                max={route.km}
                step={0.1}
                value={Math.min(km, route.km)}
                aria-valuemin={0}
                aria-valuemax={route.km}
                aria-valuenow={km}
                aria-label="Километър по Еленово трейл"
                onChange={(event) => setKm(Number(event.target.value))}
              />
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              {points.map((point) => (
                <button
                  key={`${point.km}-${point.name}`}
                  type="button"
                  onClick={() => jump(point.km)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    point.km === active.km ? 'border-copper bg-copper text-limestone' : 'border-stone/15 hover:border-copper'
                  }`}
                >
                  {formatKm(point.km)} · {point.name}
                </button>
              ))}
            </div>
          </div>
          <article className="overflow-hidden rounded-3xl border border-copper/30 bg-white/70 lg:sticky lg:top-24">
            {active.photo ? (
              <PointPhoto src={active.photo} alt={active.name} />
            ) : (
              <div className="grid aspect-[4/3] place-items-center bg-pine px-6 text-center text-limestone">
                <p className="font-serif text-3xl">{active.name}</p>
              </div>
            )}
            <div className="p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-copper">
                {formatKm(active.km)} км · {active.name}
              </p>
              <p className="mt-3 leading-relaxed">{active.text}</p>
              {active.credit && <p className="mt-3 text-xs text-stone/60">{active.credit}</p>}
              <button
                type="button"
                onClick={() => onChoose(route.slug)}
                className="mt-5 font-semibold text-pine underline-offset-4 hover:underline"
              >
                Избери това трасе
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
