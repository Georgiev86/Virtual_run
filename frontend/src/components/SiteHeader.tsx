import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const links = [
  { href: '#kak-raboti', label: 'Как работи' },
  { href: '#distancii', label: 'Дистанции' },
  { href: '#marshrut', label: 'Маршрут' },
  { href: '#kasi', label: 'Къси пътеки' },
  { href: '#zapisvane', label: 'Записване' },
]

export function SiteHeader() {
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const target = (hash: string) => (location.pathname === '/' ? hash : `/${hash}`)

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-limestone/10 bg-stone/90 text-limestone backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
        <Link to="/" className="font-serif text-xl tracking-tight">
          Хайдушки пътеки
        </Link>
        <nav className="ml-auto hidden items-center gap-6 text-sm md:flex">
          {links.map((link) => (
            <a key={link.href} href={target(link.href)} className="hover:text-copper">
              {link.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="ml-auto rounded-full border border-limestone/30 px-3 py-1.5 text-sm md:hidden"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          Меню
        </button>
      </div>
      {open && (
        <nav className="border-t border-limestone/10 px-5 py-3 md:hidden">
          {links.map((link) => (
            <a
              key={link.href}
              href={target(link.href)}
              className="block py-2"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
