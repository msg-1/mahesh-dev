'use client'

import { useRouter } from 'next/navigation'
import { usePortfolio } from '@/context/PortfolioContext'
import { projectHref, projects } from '@/data/projects'
import { useConsoleKeys } from '@/hooks/useConsoleKeys'
import { focusCard } from '@/lib/navigation'
import { ProjectCarousel } from '../projects/ProjectCarousel'
import { FeaturedProject } from './FeaturedProject'
import { HintBar } from './HintBar'
import { HomeHero } from './HomeHero'

export function HomeScreen() {
  const router = useRouter()
  const { selected, select, gamepad } = usePortfolio()

  const move = (delta: number, focus = false) => {
    const next = projects[projects.indexOf(selected) + delta]
    if (next) select(next.id)
    if (focus) {
      focusCard((next ?? selected).id)
      // A card chosen from the first screen must also come into view.
      const featured = document.getElementById('featured')
      if (featured && featured.getBoundingClientRect().top > window.innerHeight * 0.4) featured.scrollIntoView()
    }
  }

  const inside = (e: KeyboardEvent, selector: string) => Boolean((e.target as HTMLElement).closest?.(selector))

  useConsoleKeys({
    ArrowRight: (e) => {
      e.preventDefault()
      move(1, true)
    },
    ArrowLeft: (e) => {
      e.preventDefault()
      move(-1, true)
    },
    // Up and down move between the rows on this page: hero, featured project, selected work.
    ArrowDown: (e) => {
      if (inside(e, '#selected-work')) return
      e.preventDefault()
      if (inside(e, '#featured-actions')) {
        focusCard(selected.id)
      } else {
        document.getElementById('featured')?.scrollIntoView()
        document.querySelector<HTMLElement>('#featured-actions a')?.focus({ preventScroll: true })
      }
    },
    ArrowUp: (e) => {
      if (inside(e, '#selected-work')) {
        e.preventDefault()
        document.querySelector<HTMLElement>('#featured-actions a')?.focus({ preventScroll: true })
      } else if (inside(e, '#featured-actions')) {
        e.preventDefault()
        window.scrollTo({ top: 0 })
        document.querySelector<HTMLElement>('#hero-actions a')?.focus({ preventScroll: true })
      }
    },
    Enter: (e) => {
      if (e.target === document.body || (e.target as HTMLElement).id === 'main') router.push(projectHref(selected))
    },
  })

  return (
    <>
      <HomeHero />
      <section id="featured" aria-label="Featured project" className="relative isolate flex min-h-svh flex-col overflow-x-clip">
        <FeaturedProject />
        <div className="mt-auto px-4 pt-6 sm:px-8 lg:pt-3 lg:pr-0 lg:pl-[8.5rem]">
          <ProjectCarousel onMove={(d) => move(d)} />
          <HintBar gamepad={gamepad} />
        </div>
      </section>
    </>
  )
}
