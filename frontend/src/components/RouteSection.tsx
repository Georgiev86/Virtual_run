import { useState } from 'react'
import { landmarks } from '../data/landmarks'
import { formatKm } from '../lib/format'
import { RouteMap } from './RouteMap'

export function PointPhoto({ src, alt }: { src: string; alt: string }) {
  const [state, setState] = useState<'in' | 'ok' | 'off'>('in')
  return (
    <div className="aspect-[4/3] bg-pine">
      {state !== 'off' && (
        <img
          src={src}
          alt={alt}
          className={state === 'ok' ? 'h-full w-full object-cover' : 'hidden'}
          onLoad={() => setState('ok')}
          onError={() => setState('off')}
        />
      )}
    </div>
  )
}

export function RouteSection() {
  const [km, setKm] = useState(0)
  const active = [...landmarks].reverse().find((point) => km + 0.01 >= point.km) ?? landmarks[0]

  function jump(next: number) {
    setKm(next)
    document.getElementById(`point-${next}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div id="marshrut" className="bg-limestone pb-8">
      <div className="mx-auto max-w-6xl px-5 pb-8">
        <h2 className="font-serif text-4xl md:text-5xl">Петте точки</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-stone/80">
          Плъзни километрите и виж къде стои маркерът. След записа той се мести само от твоите тренировки. 30 км спират след Халката, 50 км стигат до Българка.
        </p>
      </div>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div>
          <ol className="space-y-6">
            {landmarks.map((point) => {
              const current = point.km === active.km
              return (
                <li
                  key={point.km}
                  id={`point-${point.km}`}
                  className={`overflow-hidden rounded-2xl border bg-white/40 ${current ? 'border-copper' : 'border-stone/10'}`}
                >
                  <PointPhoto src={point.photo} alt={point.name} />
                  <div className="p-5">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-copper">
                      {point.km} км · {point.name}
                    </p>
                    <p className="mt-3 leading-relaxed">{point.text}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
        <div className="lg:sticky lg:top-24">
          <RouteMap slug="haydushki-50" progressKm={km} showRunner showProgress />
          <label className="mt-4 block">
            <span className="flex items-baseline justify-between text-sm font-semibold">
              <span>Преглед на пътеката</span>
              <span className="font-serif text-2xl">{formatKm(km)} км</span>
            </span>
            <input
              className="mt-3 w-full accent-copper"
              type="range"
              min={0}
              max={50}
              step={0.5}
              value={km}
              aria-valuemin={0}
              aria-valuemax={50}
              aria-valuenow={km}
              aria-label="Километър по хайдушката пътека"
              onChange={(event) => setKm(Number(event.target.value))}
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            {landmarks.map((point) => (
              <button
                key={point.km}
                type="button"
                onClick={() => jump(point.km)}
                className={`rounded-full border px-3 py-1.5 text-sm ${
                  point.km === active.km ? 'border-copper bg-copper text-limestone' : 'border-stone/15 hover:border-copper'
                }`}
              >
                {point.km} · {point.name}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-stone/70">
            Сега си при {active.name}. Картата е OpenStreetMap. Това е само преглед, не записан прогрес.
          </p>
        </div>
      </div>
    </div>
  )
}
