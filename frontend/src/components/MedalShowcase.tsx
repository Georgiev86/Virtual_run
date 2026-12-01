import { useEffect, useRef } from 'react'

function arcText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  radius: number,
  start: number,
  end: number,
) {
  const letters = [...text]
  ctx.save()
  ctx.fillStyle = '#1f3d32'
  ctx.font = `600 ${Math.round(radius * 0.13)}px "Source Sans 3", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  letters.forEach((letter, index) => {
    const t = letters.length === 1 ? 0.5 : index / (letters.length - 1)
    const angle = start + (end - start) * t
    ctx.save()
    ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius)
    ctx.rotate(angle + Math.PI / 2)
    ctx.fillText(letter, 0, 0)
    ctx.restore()
  })
  ctx.restore()
}

function paintMedal(ctx: CanvasRenderingContext2D, size: number, km: number) {
  const cx = size / 2
  const cy = size / 2
  const radius = size * 0.46

  const rim = ctx.createRadialGradient(cx - radius * 0.25, cy - radius * 0.3, radius * 0.15, cx, cy, radius)
  rim.addColorStop(0, '#efc3a4')
  rim.addColorStop(0.42, '#c4622d')
  rim.addColorStop(1, '#7a3914')
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fillStyle = rim
  ctx.fill()

  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = '#f4efe6'
  ctx.globalAlpha = 0.85
  ctx.lineWidth = Math.max(1, size * 0.008)
  for (let i = 0; i < 72; i += 1) {
    const angle = (i / 72) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(Math.cos(angle) * radius * 0.9, Math.sin(angle) * radius * 0.9)
    ctx.lineTo(Math.cos(angle) * radius * 0.97, Math.sin(angle) * radius * 0.97)
    ctx.stroke()
  }
  ctx.restore()

  const disc = radius * 0.8
  const face = ctx.createRadialGradient(cx - disc * 0.35, cy - disc * 0.4, disc * 0.1, cx, cy, disc)
  face.addColorStop(0, '#fbf7f1')
  face.addColorStop(1, '#e5dccb')
  ctx.beginPath()
  ctx.arc(cx, cy, disc, 0, Math.PI * 2)
  ctx.fillStyle = face
  ctx.fill()
  ctx.beginPath()
  ctx.arc(cx, cy, disc * 0.94, 0, Math.PI * 2)
  ctx.strokeStyle = '#1f3d32'
  ctx.lineWidth = Math.max(1.5, size * 0.012)
  ctx.stroke()

  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, disc * 0.88, 0, Math.PI * 2)
  ctx.clip()

  ctx.fillStyle = '#1f3d32'
  ctx.beginPath()
  const ridge = [
    [-1, 0.48],
    [-0.72, 0.12],
    [-0.55, 0.22],
    [-0.28, -0.12],
    [0.0, 0.06],
    [0.22, -0.2],
    [0.42, -0.02],
    [0.68, -0.34],
    [1, 0.16],
    [1, 0.85],
    [-1, 0.85],
  ]
  ridge.forEach(([x, y], index) => {
    const px = cx + x * disc
    const py = cy + y * disc
    if (index === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  })
  ctx.closePath()
  ctx.fill()

  ctx.beginPath()
  ctx.arc(cx + disc * 0.05, cy - disc * 0.16, disc * 0.09, 0, Math.PI * 2)
  ctx.strokeStyle = '#1f3d32'
  ctx.lineWidth = Math.max(2, size * 0.016)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(cx - disc * 0.5, cy + disc * 0.38)
  ctx.quadraticCurveTo(cx - disc * 0.05, cy + disc * 0.08, cx + disc * 0.32, cy - disc * 0.08)
  ctx.strokeStyle = '#c4622d'
  ctx.lineWidth = Math.max(2, size * 0.02)
  ctx.lineCap = 'round'
  ctx.stroke()

  ctx.fillStyle = '#f4efe6'
  const fortX = cx - disc * 0.58
  const fortY = cy + disc * 0.08
  const tooth = Math.max(3, size * 0.016)
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(fortX + i * tooth * 1.7, fortY, tooth, -tooth * 2.3)
  }
  ctx.restore()

  ctx.fillStyle = '#1c1915'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `600 ${Math.round(size * 0.16)}px "Source Serif 4", Georgia, serif`
  ctx.fillText(String(km), cx, cy + disc * 0.28)
  ctx.font = `600 ${Math.round(size * 0.045)}px "Source Sans 3", sans-serif`
  ctx.fillText('КМ', cx, cy + disc * 0.46)

  arcText(ctx, 'ПО ХАЙДУШКИТЕ ПЪТЕКИ', cx, cy, disc * 0.72, Math.PI + 0.55, Math.PI * 2 - 0.55)
}

export function MedalArt({ size = 280, km = 50 }: { size?: number; km?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let alive = true
    const draw = () => {
      if (!alive) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(size * dpr)
      canvas.height = Math.round(size * dpr)
      canvas.style.width = `${size}px`
      canvas.style.height = `${size}px`
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      paintMedal(ctx, size, km)
    }
    draw()
    document.fonts?.ready.then(draw).catch(() => undefined)
    return () => {
      alive = false
    }
  }, [size, km])

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={`Медал за ${km} километра`}
      style={{ filter: 'drop-shadow(0 18px 28px rgba(28, 25, 21, 0.35))' }}
    />
  )
}

export function MedalShowcase() {
  return (
    <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-[auto_1fr] md:py-20">
      <MedalArt size={300} />
      <div>
        <p className="text-sm uppercase tracking-[0.18em] text-copper">Медалът</p>
        <h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">Билото над Сливен, в дланта.</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed">
          Медалът е за хайдушкото било. 30 км минават по същото трасе до Халката. 50 км продължават през Даулите и спират на връх Българка.
        </p>
        <p className="mt-4 max-w-xl leading-relaxed text-stone/80">
          Пратката тръгва към офис на Еконт или Спиди, който си напишеш. Късите градски пътеки са без медал.
        </p>
      </div>
    </div>
  )
}
