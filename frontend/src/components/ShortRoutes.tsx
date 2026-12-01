import { shortRoutes } from '../data/routes'
import { RouteMap } from './RouteMap'

export function ShortRoutes({ onChoose }: { onChoose: (slug: string) => void }) {
  return (
    <section id="kasi" className="bg-pine text-limestone">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <p className="text-sm uppercase tracking-[0.18em] text-copper">Без медал</p>
        <h2 className="mt-3 font-serif text-4xl md:text-5xl">Къси пътеки</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-limestone/85">
          Късите пътеки са без медал и без куриер. Минаваш ги лесно, виждаш маркера и после, ако поискаш, записваш 30 или 50 км.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {shortRoutes.map((route) => (
            <article key={route.slug} className="overflow-hidden rounded-2xl bg-limestone text-stone">
              <RouteMap slug={route.slug} className="h-64" />
              <div className="p-5">
                <p className="text-sm uppercase tracking-[0.16em] text-copper">
                  {route.km} км · {route.region}
                </p>
                <h3 className="mt-2 font-serif text-3xl">{route.title}</h3>
                <p className="mt-2 leading-relaxed text-stone/80">{route.summary}</p>
                <button
                  type="button"
                  className="mt-4 font-semibold text-pine underline-offset-4 hover:underline"
                  onClick={() => onChoose(route.slug)}
                >
                  Избери тази пътека
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
