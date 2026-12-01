import { useRef, useState } from 'react'
import { addActivity, ApiError } from '../api/client'
import type { Sport } from '../types'
import { sportLabel } from '../types'

const fieldClass =
  'mt-2 w-full rounded-xl border border-stone/15 bg-limestone px-3 py-2.5 outline-none focus:border-copper'

export function AddActivityForm({
  code,
  onAdded,
}: {
  code: string
  onAdded: (totalKm: number) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [sport, setSport] = useState<Sport>('run')
  const [km, setKm] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    const file = fileRef.current?.files?.[0]
    const amount = Number(km.replace(',', '.'))
    if (!file) {
      setError('Прикачи снимка на тренировката.')
      return
    }
    if (!Number.isFinite(amount) || amount < 0.1 || amount > 200) {
      setError('Километрите трябва да са между 0.1 и 200.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Снимката е над 8 MB.')
      return
    }
    setError('')
    setPending(true)
    try {
      const result = await addActivity({ code, sport, km: amount, screenshot: file })
      setKm('')
      if (fileRef.current) fileRef.current.value = ''
      onAdded(result.total_km)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Няма връзка със сървъра.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="rounded-3xl border border-stone/10 bg-white/50 p-5">
      <h2 className="font-serif text-3xl">Добави тренировка</h2>
      <p className="mt-2 text-sm text-stone/70">Снимката остава на диска, не в базата. Спорт, километри и файл стигат.</p>
      <label className="mt-4 block text-sm font-semibold">
        Спорт
        <select className={fieldClass} value={sport} onChange={(event) => setSport(event.target.value as Sport)}>
          {(Object.keys(sportLabel) as Sport[]).map((key) => (
            <option key={key} value={key}>
              {sportLabel[key]}
            </option>
          ))}
        </select>
      </label>
      <label className="mt-4 block text-sm font-semibold">
        Километри
        <input
          className={fieldClass}
          inputMode="decimal"
          value={km}
          onChange={(event) => setKm(event.target.value)}
          placeholder="5.5"
          required
        />
      </label>
      <label className="mt-4 block text-sm font-semibold">
        Скрийншот
        <input ref={fileRef} className={`${fieldClass} bg-transparent`} type="file" accept="image/jpeg,image/png,image/webp" required />
      </label>
      {error && <p className="mt-3 text-sm text-copper">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="mt-5 rounded-full bg-copper px-5 py-2.5 font-semibold text-limestone hover:bg-[#a84f22] disabled:opacity-60"
      >
        {pending ? 'Записвам…' : 'Запиши километрите'}
      </button>
    </form>
  )
}
