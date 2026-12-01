import { Link } from 'react-router-dom'

export function SiteFooter() {
  return (
    <footer className="bg-stone text-limestone">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-serif text-2xl">По хайдушките пътеки</p>
          <p className="mt-2 max-w-md text-sm text-limestone/75">
            Виртуално бягане през Сливенския Балкан. Медалът за 30 и 50 км тръгва към офис на Еконт или Спиди.
          </p>
        </div>
        <Link to="/admin" className="text-sm text-limestone/70 hover:text-limestone">
          Отчет
        </Link>
      </div>
    </footer>
  )
}
