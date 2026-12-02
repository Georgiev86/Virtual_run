import { useEffect, useState } from 'react'
import { DistanceChoice } from '../components/DistanceChoice'
import { Hero } from '../components/Hero'
import { HowItWorks } from '../components/HowItWorks'
import { MedalShowcase } from '../components/MedalShowcase'
import { OwnPace } from '../components/OwnPace'
import { RegistrationForm } from '../components/RegistrationForm'
import { RouteSection } from '../components/RouteSection'
import { ShortRoutes } from '../components/ShortRoutes'

export function HomePage() {
  const [slug, setSlug] = useState('haydushki-50')

  useEffect(() => {
    document.title = 'По хайдушките пътеки – 50 км'
  }, [])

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
      <ShortRoutes onChoose={choose} />
      <RegistrationForm slug={slug} onSlug={setSlug} />
    </>
  )
}
