const points = [
  {
    title: 'Няма час на старта',
    text: 'Пътеката не чака неделя в 9. Тръгваш, когато имаш час, и спираш, когато тялото каже.',
  },
  {
    title: 'Бягане, ходене, колело',
    text: 'Влиза всеки километър от тези три. Темпото не се мери. Мери се пътят, който маркерът е минал.',
  },
  {
    title: 'Картичка, после медал',
    text: 'На всяка точка се отключва разказ. Медалът тръгва към куриера едва когато маркерът стигне края на избраните километри.',
  },
]

export function OwnPace() {
  return (
    <section id="tempo" className="bg-stone text-limestone">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <p className="text-sm uppercase tracking-[0.18em] text-copper">Твоето темпо</p>
        <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-tight md:text-5xl">
          Сам си решаваш кога и как. Пътеката само брои километрите.
        </h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {points.map((point) => (
            <li key={point.title} className="rounded-2xl border border-limestone/15 p-5">
              <h3 className="font-serif text-2xl">{point.title}</h3>
              <p className="mt-3 leading-relaxed text-limestone/80">{point.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
