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

export const elenovoRoutes: DistanceOption[] = [
  {
    slug: 'elenovo-4',
    title: 'Еленово трейл',
    km: 4.1,
    hasMedal: false,
    region: 'Светиилийски възвишения',
    summary: 'Късата обиколка от язовир Кара дере до Острия чатал и обратно.',
  },
  {
    slug: 'elenovo-10',
    title: 'Еленово трейл',
    km: 9.8,
    hasMedal: false,
    region: 'Светиилийски възвишения',
    summary: 'По билото покрай Нишани и Каракая. Линията от организатора е 9.8 км.',
  },
  {
    slug: 'elenovo-21',
    title: 'Еленово трейл',
    km: 20.7,
    hasMedal: false,
    region: 'Светиилийски възвишения',
    summary: 'До тюрбето на Кадемли баба и обратно покрай Каракая. Линията е 20.7 км.',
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

export const allRoutes = [...medalRoutes, ...elenovoRoutes, ...shortRoutes]
