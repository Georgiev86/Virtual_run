import { useState } from 'react'
import { landmarks } from '../data/landmarks'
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
  return (
    <div id="marshrut" className="bg-limestone pb-8">
      <div className="mx-auto max-w-6xl px-5 pb-8">
        <h2 className="font-serif text-4xl md:text-5xl">Петте точки</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-stone/80">
          От крепостта до върха. 30 км спират след Халката, 50 км стигат до Българка.
        </p>
      </div>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div>
          <ol className="space-y-6">
            {landmarks.map((point) => (
              <li key={point.km} className="overflow-hidden rounded-2xl border border-stone/10 bg-white/40">
                <PointPhoto src={point.photo} alt={point.name} />
                <div className="p-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-copper">
                    {point.km} км · {point.name}
                  </p>
                  <p className="mt-3 leading-relaxed">{point.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="lg:sticky lg:top-24">
          <RouteMap slug="haydushki-50" />
          <p className="mt-3 text-sm text-stone/70">Петте точки по билото над Сливен. Картата е OpenStreetMap.</p>
        </div>
      </div>
    </div>
  )
}
