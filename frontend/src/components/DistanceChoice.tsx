import { MedalArt } from './MedalShowcase'
import { medalRoutes } from '../data/routes'

export function DistanceChoice({
  slug,
  onChoose,
}: {
  slug: string
  onChoose: (slug: string) => void
}) {
  return (
    <section id="distancii" className="bg-limestone">
      <div className="mx-auto max-w-6xl px-5 pb-4 pt-4 md:pb-8">
        <p className="text-sm uppercase tracking-[0.18em] text-copper">Две дистанции, един медал</p>
        <h2 className="mt-3 font-serif text-4xl md:text-5xl">Избери докъде стига пътеката</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-stone/80">
          И двете минават от крепостта Туида нагоре. 30 км спират след Халката. 50 км продължават до връх Българка.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {medalRoutes.map((route) => {
            const selected = slug === route.slug
            const stops = route.km === 30 ? 'Туида, Карандила и Халката' : 'петте точки, до връх Българка'
            return (
              <article
                key={route.slug}
                className={`flex flex-col items-start rounded-3xl border p-6 ${
                  selected ? 'border-copper bg-white/70' : 'border-stone/10 bg-white/40'
                }`}
              >
                <MedalArt size={168} km={route.km} />
                <h3 className="mt-4 font-serif text-3xl">{route.km} км</h3>
                <p className="mt-2 leading-relaxed text-stone/80">{route.summary}</p>
                <ul className="mt-4 space-y-1 text-sm leading-relaxed text-stone/80">
                  <li>Карта с маркер по записаните километри</li>
                  <li>Картички за {stops}</li>
                  <li>Медал към офис на Еконт или Спиди</li>
                </ul>
                <button
                  type="button"
                  onClick={() => onChoose(route.slug)}
                  className="mt-6 rounded-full bg-copper px-5 py-2.5 font-semibold text-limestone hover:bg-[#a84f22]"
                >
                  Избери {route.km} км
                </button>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
