import { useState } from 'react'
import { MedalArt } from './MedalShowcase'

export function Hero() {
  const [video, setVideo] = useState<'wait' | 'on' | 'off'>('wait')

  return (
    <section className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden bg-stone text-limestone">
      <div className="absolute inset-0" aria-hidden>
        <svg className="h-full w-full" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
          <rect width="1200" height="800" fill="#1c1915" />
          <circle cx="980" cy="150" r="46" fill="#c4622d" />
          <path d="M0 560 L160 430 L280 500 L470 320 L640 450 L830 260 L1040 390 L1200 250 L1200 800 L0 800 Z" fill="#1f3d32" />
          <path d="M0 660 L220 540 L390 620 L590 470 L790 600 L1000 480 L1200 560 L1200 800 L0 800 Z" fill="#163028" />
        </svg>
      </div>
      {video !== 'off' && (
        <video
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${video === 'on' ? 'opacity-100' : 'opacity-0'}`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedData={() => setVideo('on')}
          onError={() => setVideo('off')}
        >
          <source src="/media/hero.mp4" type="video/mp4" />
        </video>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-stone via-stone/75 to-stone/40" />
      <div className="relative z-10 mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl flex-col justify-end gap-10 px-5 pb-16 pt-16 md:flex-row md:items-center md:justify-between md:pb-20">
        <div className="max-w-xl">
          <p className="text-sm uppercase tracking-[0.2em] text-copper">Сливенски Балкан</p>
          <h1 className="mt-4 font-serif text-[clamp(2.6rem,5.2vw,4.6rem)] leading-[1.02]">
            <span className="block">По хайдушките пътеки</span>
            <span className="block">– 50 км</span>
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-limestone/85">
            Бягаш или ходиш, където ти е удобно. Маркерът тръгва от крепостта Туида, минава през Сините камъни и спира на връх Българка.
          </p>
          <a
            href="#zapisvane"
            className="mt-8 inline-flex rounded-full bg-copper px-6 py-3 text-base font-semibold text-limestone hover:bg-[#a84f22]"
          >
            Резервирай своя медал
          </a>
        </div>
        <div className="shrink-0 self-start md:self-center">
          <MedalArt size={260} />
        </div>
      </div>
    </section>
  )
}
