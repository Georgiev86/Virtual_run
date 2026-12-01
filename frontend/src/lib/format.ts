export function formatKm(value: number): string {
  const digits = Number.isInteger(value) ? 0 : 1
  return value.toLocaleString('bg-BG', {
    minimumFractionDigits: digits,
    maximumFractionDigits: 1,
  })
}

export function formatWhen(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('bg-BG', {
    timeZone: 'Europe/Sofia',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
