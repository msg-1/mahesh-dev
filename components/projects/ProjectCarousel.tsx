'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import { usePortfolio } from '@/context/PortfolioContext'
import { projects } from '@/data/projects'
import { smoothBehavior } from '@/lib/navigation'
import { ProjectCard } from './ProjectCard'

const EDGE = 28

export function ProjectCarousel({ onMove }: { onMove: (delta: number) => void }) {
  const { selected, select } = usePortfolio()
  const index = projects.indexOf(selected)
  const scroller = useRef<HTMLUListElement>(null)
  const programmatic = useRef(0)

  // Keep the active card visible. On touch, snapping centers it; elsewhere move only as far as needed.
  useEffect(() => {
    const list = scroller.current
    const card = document.getElementById(`card-${selected.id}`)
    if (!list || !card) return
    const l = list.getBoundingClientRect()
    const c = card.getBoundingClientRect()
    const coarse = window.matchMedia('(pointer: coarse)').matches
    let delta = 0
    if (coarse) delta = c.left + c.width / 2 - (l.left + l.width / 2)
    else if (c.left < l.left + EDGE) delta = c.left - l.left - EDGE
    else if (c.right > l.right - EDGE * 2) delta = c.right - l.right + EDGE * 2
    if (Math.abs(delta) < 2) return
    programmatic.current = performance.now()
    list.scrollBy({ left: delta, behavior: smoothBehavior() })
  }, [selected.id])

  // Swiping on touch screens selects whichever card settles in the center.
  const settle = useRef<number | undefined>(undefined)
  const onScroll = useCallback(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => {
      const list = scroller.current
      if (!list || performance.now() - programmatic.current < 500) return
      const middle = list.getBoundingClientRect().left + list.clientWidth / 2
      let best = projects[0].id
      let bestDistance = Infinity
      for (const p of projects) {
        const r = document.getElementById(`card-${p.id}`)?.getBoundingClientRect()
        if (!r) continue
        const distance = Math.abs(r.left + r.width / 2 - middle)
        if (distance < bestDistance) {
          bestDistance = distance
          best = p.id
        }
      }
      select(best)
    }, 110)
  }, [select])

  return (
    <div role="group" aria-labelledby="selected-work-title" id="selected-work" className="relative">
      <div className="flex items-center justify-between lg:pr-8 lg:pl-14">
        <h2 id="selected-work-title" className="eyebrow">Selected Work</h2>
        <p className="text-xs tracking-widest text-muted tabular-nums lg:hidden" aria-hidden="true">
          {index + 1} / {projects.length}
        </p>
      </div>
      <div className="relative -mx-4 sm:-mx-8 lg:mx-0">
        <ul
          ref={scroller}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-proximity gap-3.5 overflow-x-auto scroll-smooth px-[max(1rem,calc(50vw-7.5rem))] py-4 sm:px-8 lg:gap-4 lg:px-14 lg:pr-24"
        >
          {projects.map((project) => (
            <li key={project.id} className="shrink-0 snap-center lg:snap-start lg:scroll-ml-14">
              <ProjectCard project={project} isSelected={project.id === selected.id} onSelect={select} tapToSelect className="w-[15rem] lg:w-[clamp(11.5rem,min(14.2vw,25svh),15.5rem)]" />
            </li>
          ))}
        </ul>
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-28 bg-gradient-to-l from-ink to-transparent lg:block" />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => onMove(-1)}
          disabled={index === 0}
          aria-label="Previous project"
          className="icon-btn absolute top-1/2 left-1 z-10 hidden size-11 -translate-y-1/2 border border-white/20 bg-ink/70 backdrop-blur disabled:opacity-0 lg:inline-grid"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          tabIndex={-1}
          onClick={() => onMove(1)}
          disabled={index === projects.length - 1}
          aria-label="Next project"
          className="icon-btn absolute top-1/2 right-4 z-10 hidden size-11 -translate-y-1/2 border border-white/20 bg-ink/70 backdrop-blur disabled:opacity-0 lg:inline-grid"
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
