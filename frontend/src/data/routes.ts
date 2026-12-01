export type DistanceOption = {
  slug: string
  title: string
  km: number
  hasMedal: boolean
  region: string
  summary: string
}

export const medalRoutes: DistanceOption[] = [
  {
    slug: 'haydushki-50',
    title: 'По хайдушките пътеки',
    km: 50,
    hasMedal: true,
    region: 'Сливенски Балкан',
    summary: 'Цялото било: от Туида до връх Българка.',
  },
  {
    slug: 'haydushki-30',
    title: 'По хайдушките пътеки',
    km: 30,
    hasMedal: true,
    region: 'Сливенски Балкан',
    summary: 'Същото трасе, отрязано до Халката.',
  },
]

export const shortRoutes: DistanceOption[] = [
  {
    slug: 'sofia-12',
    title: 'Южният парк',
    km: 12,
    hasMedal: false,
    region: 'София',
    summary: 'Южният парк и Борисовата градина. Градска обиколка без медал.',
  },
  {
    slug: 'plovdiv-12',
    title: 'Тепета и Марица',
    km: 12,
    hasMedal: false,
    region: 'Пловдив',
    summary: 'Хълмовете на стария град и брегът на Марица.',
  },
  {
    slug: 'varna-10',
    title: 'Морската градина',
    km: 10,
    hasMedal: false,
    region: 'Варна',
    summary: 'Алеята на Морската градина, с морето отстрани.',
  },
  {
    slug: 'burgas-15',
    title: 'Край езерото',
    km: 15,
    hasMedal: false,
    region: 'Бургас',
    summary: 'Морската градина и брегът към езерото.',
  },
]

export const allRoutes = [...medalRoutes, ...shortRoutes]
