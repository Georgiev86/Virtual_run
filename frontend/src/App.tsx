import { Link, Route, Routes } from 'react-router-dom'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { AdminPage } from './pages/AdminPage'
import { HomePage } from './pages/HomePage'
import { ProgressPage } from './pages/ProgressPage'

function MissingPage() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24">
      <p className="text-sm uppercase tracking-[0.18em] text-copper">404</p>
      <h1 className="mt-3 font-serif text-4xl">Няма такава страница.</h1>
      <Link to="/" className="mt-6 inline-flex font-semibold text-pine underline-offset-4 hover:underline">
        Към началото
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 pt-16">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/my-progress/:code" element={<ProgressPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<MissingPage />} />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  )
}
