const steps = [
  {
    title: 'Избираш дистанция',
    text: 'Къса пътека от 10 до 15 км без медал, или хайдушкото било на 30 или 50 км.',
    icon: (
      <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <circle cx="8" cy="22" r="2.2" />
        <circle cx="24" cy="8" r="2.2" />
        <path d="M10 21 C14 18 14 12 22 9" />
        <path d="M10 21 C16 16 18 20 24 16" />
      </svg>
    ),
  },
  {
    title: 'Бягаш или ходиш',
    text: 'Всеки километър, където и да е направен, мести маркера по картата. Колоезденето също влиза.',
    icon: (
      <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <circle cx="9" cy="22" r="4" />
        <circle cx="23" cy="22" r="4" />
        <path d="M9 22 L16 12 L23 22" />
        <path d="M16 12 L20 12" />
      </svg>
    ),
  },
  {
    title: 'Получаваш медал по куриер',
    text: 'За 30 и 50 км медалът тръгва към офис на Еконт или Спиди. Късите пътеки са без медал и без куриер.',
    icon: (
      <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <circle cx="16" cy="13" r="5" />
        <path d="M8 27 V22 H24 V27" />
        <path d="M11 22 L16 18 L21 22" />
      </svg>
    ),
  },
]

export function HowItWorks() {
  return (
    <section id="kak-raboti" className="bg-limestone">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <p className="text-sm uppercase tracking-[0.18em] text-copper">Трите стъпки</p>
        <h2 className="mt-3 font-serif text-4xl md:text-5xl">Как работи</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="border-t border-stone/15 pt-5">
              <div className="flex items-center justify-between text-pine">
                {step.icon}
                <span className="font-serif text-2xl text-copper">0{index + 1}</span>
              </div>
              <h3 className="mt-4 font-serif text-2xl leading-snug">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-stone/80">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
