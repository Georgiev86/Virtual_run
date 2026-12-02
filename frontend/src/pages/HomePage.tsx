import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { allRoutes } from '../data/routes'
import { DistanceChoice } from '../components/DistanceChoice'
import { ElenovoSection } from '../components/ElenovoSection'
import { Hero } from '../components/Hero'
import { HowItWorks } from '../components/HowItWorks'
import { MedalShowcase } from '../components/MedalShowcase'
import { OwnPace } from '../components/OwnPace'
import { RegistrationForm } from '../components/RegistrationForm'
import { RouteSection } from '../components/RouteSection'
import { ShortRoutes } from '../components/ShortRoutes'

export function HomePage() {
  const [params] = useSearchParams()
  const asked = params.get('patea')
  const [slug, setSlug] = useState(allRoutes.some((route) => route.slug === asked) ? asked ?? 'haydushki-50' : 'haydushki-50')

  useEffect(() => {
    document.title = 'По хайдушките пътеки – 50 км'
  }, [])

  useEffect(() => {
    if (!asked || !allRoutes.some((route) => route.slug === asked)) return
    setSlug(asked)
    document.getElementById('zapisvane')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [asked])

  function choose(next: string) {
    setSlug(next)
    document.getElementById('zapisvane')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <Hero />
      <HowItWorks />
      <OwnPace />
      <MedalShowcase />
      <DistanceChoice slug={slug} onChoose={choose} />
      <RouteSection />
      <ElenovoSection slug={slug} onChoose={choose} />
      <ShortRoutes onChoose={choose} />
      <RegistrationForm slug={slug} onSlug={setSlug} />
    </>
  )
}
