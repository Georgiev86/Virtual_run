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
  onAdded: (totalKm: number, routeSaved: boolean) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [sport, setSport] = useState<Sport>('run')
  const [km, setKm] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [trackName, setTrackName] = useState('')

  function rememberPreview(next: string | null) {
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current)
      return next
    })
  }

  function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      rememberPreview(null)
      setTrackName('')
      return
    }
    if (isTrackFile(file)) {
      rememberPreview(null)
      setTrackName(file.name)
      return
    }
    setTrackName('')
    rememberPreview(URL.createObjectURL(file))
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    const file = fileRef.current?.files?.[0]
    const typed = km.trim()
    const amount = Number(typed.replace(',', '.'))
    const track = file ? isTrackFile(file) : false
    if (typed === '' && !track) {
      setError('Напиши километрите.')
      return
    }
    if (typed !== '' && (!Number.isFinite(amount) || amount < 0.1 || amount > 200)) {
      setError('Километрите трябва да са между 0.1 и 200.')
      return
    }
    if (file && file.size > 8 * 1024 * 1024) {
      setError('Файлът е над 8 MB.')
      return
    }
    setError('')
    setPending(true)
    try {
      const result = await addActivity({
        code,
        sport,
        km: typed === '' ? undefined : amount,
        file,
      })
      setKm('')
      setTrackName('')
      if (fileRef.current) fileRef.current.value = ''
      rememberPreview(null)
      onAdded(result.total_km, result.route_saved)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Няма връзка със сървъра.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="rounded-3xl border border-stone/10 bg-white/50 p-5">
      <h2 className="font-serif text-3xl">Добави тренировка</h2>
      <p className="mt-2 text-sm text-stone/70">
        Стигат спорт и километри. Файл не е нужен. Ако имаш GPX, можеш да го прикачиш: трасето се пази, а ако пътеката още няма линия, записва се и за нея.
      </p>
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
          required={!trackName}
        />
      </label>
      <label className="mt-4 block text-sm font-semibold">
        Файл, ако имаш
        <input
          ref={fileRef}
          className={`${fieldClass} bg-transparent`}
          type="file"
          accept="image/jpeg,image/png,image/webp,.gpx,.json,.geojson,application/gpx+xml"
          onChange={onFile}
        />
      </label>
      {trackName && <p className="mt-3 text-sm text-pine">Трасе: {trackName}</p>}
      {preview && (
        <img src={preview} alt="Избраната снимка" className="mt-3 max-h-64 w-full rounded-2xl object-cover" />
      )}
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

function isTrackFile(file: File) {
  const name = file.name.toLowerCase()
  return name.endsWith('.gpx') || name.endsWith('.json') || name.endsWith('.geojson')
}
