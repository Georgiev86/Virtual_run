import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, registerParticipant } from '../api/client'
import { allRoutes } from '../data/routes'

const fieldClass =
  'mt-2 w-full rounded-xl border border-stone/15 bg-limestone px-3 py-2.5 text-stone outline-none focus:border-copper'

export function RegistrationForm({
  slug,
  onSlug,
}: {
  slug: string
  onSlug: (slug: string) => void
}) {
  const selected = allRoutes.find((route) => route.slug === slug) ?? allRoutes[0]
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [courier, setCourier] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState<{ code: string; url: string } | null>(null)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      const result = await registerParticipant({
        name,
        email,
        phone,
        route: selected.slug,
        courier: selected.hasMedal ? courier : undefined,
      })
      setDone(result)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Няма връзка със сървъра.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section id="zapisvane" className="bg-limestone">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[0.8fr_1.2fr] md:py-20">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-copper">Записване</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">Резервирай своя медал</h2>
          <p className="mt-4 leading-relaxed text-stone/80">
            За 30 и 50 км пазим офис за медала. За късите пътеки офис не се иска. След записа получаваш личен код.
          </p>
        </div>
        <div className="rounded-3xl border border-stone/10 bg-white/50 p-5 sm:p-7">
          {done ? (
            <div>
              <p className="text-sm uppercase tracking-[0.16em] text-copper">Готово</p>
              <p className="mt-3 text-lg">Кодът ти е</p>
              <p className="mt-2 font-serif text-4xl tracking-[0.18em] sm:text-5xl">{done.code}</p>
              <p className="mt-4 leading-relaxed text-stone/80">
                Пази го. През него се отваря пътеката и се добавят километрите.
              </p>
              <Link
                to={done.url}
                className="mt-6 inline-flex rounded-full bg-copper px-6 py-3 font-semibold text-limestone hover:bg-[#a84f22]"
              >
                Към моята пътека
              </Link>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-5">
              <fieldset>
                <legend className="text-sm font-semibold">Дистанция</legend>
                <div className="mt-3 grid gap-2">
                  {allRoutes.map((route) => (
                    <label
                      key={route.slug}
                      className={`flex cursor-pointer gap-3 rounded-xl border px-3 py-3 ${
                        selected.slug === route.slug ? 'border-copper bg-copper/10' : 'border-stone/10'
                      }`}
                    >
                      <input
                        type="radio"
                        name="route"
                        className="mt-1"
                        checked={selected.slug === route.slug}
                        onChange={() => onSlug(route.slug)}
                      />
                      <span>
                        <span className="block font-semibold">
                          {route.km} км · {route.title}
                          {route.hasMedal ? ' · с медал' : ' · без медал'}
                        </span>
                        <span className="mt-1 block text-sm text-stone/70">
                          {route.region}. {route.summary}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="block text-sm font-semibold">
                Име
                <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required />
              </label>
              <label className="block text-sm font-semibold">
                Имейл
                <input className={fieldClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
              </label>
              <label className="block text-sm font-semibold">
                Телефон
                <input className={fieldClass} type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" required />
              </label>
              {selected.hasMedal && (
                <label className="block text-sm font-semibold">
                  Офис на Еконт или Спиди
                  <input
                    className={fieldClass}
                    value={courier}
                    onChange={(event) => setCourier(event.target.value)}
                    placeholder="напр. Еконт, Сливен, офис Славейков"
                    required
                  />
                </label>
              )}
              {error && <p className="text-sm text-copper">{error}</p>}
              <button
                type="submit"
                disabled={pending}
                className="rounded-full bg-copper px-6 py-3 font-semibold text-limestone hover:bg-[#a84f22] disabled:opacity-60"
              >
                {pending ? 'Записвам…' : selected.hasMedal ? 'Резервирай своя медал' : 'Запиши пътеката'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
