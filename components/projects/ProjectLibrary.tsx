'use client'

import { AnimatePresence, m } from 'motion/react'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { usePortfolio } from '@/context/PortfolioContext'
import { libraryProjects, projectCategories, projectHref } from '@/data/projects'
import { useConsoleKeys } from '@/hooks/useConsoleKeys'
import { focusCard } from '@/lib/navigation'
import { ArtImage } from '../ui/ArtImage'
import { Page, PageHeader } from '../ui/Page'
import { QueryParam } from '../ui/QueryParam'
import { ProjectCard } from './ProjectCard'

const ALL = 'All'

export function ProjectLibrary() {
  const router = useRouter()
  const { selected, select } = usePortfolio()
  const [filter, setFilter] = useState(ALL)
  const visible = filter === ALL ? libraryProjects : libraryProjects.filter((p) => p.category === filter)
  const current = visible.find((p) => p.id === selected.id) ?? visible[0]

  // Arriving from "Explore Project" selects that project.
  const onRequested = useCallback(
    (id: string | null) => {
      if (id && libraryProjects.some((p) => p.id === id)) select(id)
    },
    [select],
  )

  useEffect(() => {
    if (current.id !== selected.id) select(current.id)
  }, [current, selected.id, select])

  const moveTo = (id: string) => {
    select(id)
    focusCard(id)
    document.getElementById(`card-${id}`)?.scrollIntoView({ block: 'nearest' })
  }

  const moveBy = (delta: number) => {
    const next = visible[visible.indexOf(current) + delta]
    if (next) moveTo(next.id)
  }

  /** Grid-aware up and down: the nearest card in the row above or below, measured from the real layout. */
  const moveRow = (e: KeyboardEvent, direction: 1 | -1) => {
    const here = document.getElementById(`card-${current.id}`)?.getBoundingClientRect()
    if (!here) return
    let best: string | null = null
    let bestScore = Infinity
    for (const p of visible) {
      const r = document.getElementById(`card-${p.id}`)?.getBoundingClientRect()
      if (!r || p.id === current.id) continue
      const dy = (r.top - here.top) * direction
      if (dy < 10) continue
      const score = dy * 4 + Math.abs(r.left - here.left)
      if (score < bestScore) {
        bestScore = score
        best = p.id
      }
    }
    if (best) {
      e.preventDefault()
      moveTo(best)
    }
  }

  useConsoleKeys({
    ArrowRight: (e) => {
      e.preventDefault()
      moveBy(1)
    },
    ArrowLeft: (e) => {
      e.preventDefault()
      moveBy(-1)
    },
    ArrowDown: (e) => moveRow(e, 1),
    ArrowUp: (e) => moveRow(e, -1),
    Enter: (e) => {
      if (e.target === document.body || (e.target as HTMLElement).id === 'main') router.push(projectHref(current))
    },
  })

  return (
    <>
      {/* The selected project's artwork lights the room, as the selected game does on a console. */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden">
        <AnimatePresence initial={false}>
          <m.div key={current.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 0.34 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
            <ArtImage artwork={current.artwork} variant="hero" alt="" accent={current.accent} sizes="100vw" className="h-full w-full object-cover" />
          </m.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(7_11_22/0.72),#070b16_78%)]" />
      </div>

      <QueryParam name="selected" onChange={onRequested} />
      <Page>
        <PageHeader eyebrow="Library" title="Projects" />
        <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-4 mb-7 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {[ALL, ...projectCategories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
              className={`min-h-10 shrink-0 rounded-full border px-4 text-sm whitespace-nowrap transition-colors focus-visible:rounded-full ${
                filter === c ? 'border-accent-soft bg-accent/20 font-semibold text-text' : 'border-line text-muted hover:border-white/25 hover:text-text'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <ul aria-label="Projects" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} isSelected={project.id === current.id} onSelect={select} detailed className="h-full" />
            </li>
          ))}
        </ul>
      </Page>
    </>
  )
}
