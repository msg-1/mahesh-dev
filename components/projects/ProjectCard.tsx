'use client'

import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { memo, useRef } from 'react'
import { actionLabel, projectHref } from '@/data/projects'
import type { Project } from '@/types'
import { ArtImage } from '../ui/ArtImage'
import { SelectionIndicator } from './SelectionIndicator'

const HOVER_INTENT_MS = 130

interface Props {
  project: Project
  isSelected: boolean
  onSelect: (id: string) => void
  /** Library cards show the description and technologies; row cards stay compact. */
  detailed?: boolean
  /** On touch there is no hover, so in the row the first tap selects and the next one opens. */
  tapToSelect?: boolean
  className?: string
}

export const ProjectCard = memo(function ProjectCard({ project, isSelected, onSelect, detailed, tapToSelect, className = '' }: Props) {
  const hoverTimer = useRef<number | undefined>(undefined)
  const pointerType = useRef('')
  const tags = project.technologies.length ? project.technologies : project.chips.map((c) => c.label)

  return (
    <Link
      href={projectHref(project)}
      id={`card-${project.id}`}
      // Roving tabindex: the group is one tab stop, and arrow keys move within it.
      tabIndex={isSelected ? 0 : -1}
      aria-current={isSelected ? 'true' : undefined}
      data-return-focus={isSelected ? '' : undefined}
      aria-label={`${project.title}, ${project.category}. ${actionLabel(project)}`}
      onPointerDown={(e) => {
        pointerType.current = e.pointerType
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return
        hoverTimer.current = window.setTimeout(() => onSelect(project.id), HOVER_INTENT_MS)
      }}
      onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
      onClick={(e) => {
        window.clearTimeout(hoverTimer.current)
        if (tapToSelect && pointerType.current === 'touch' && !isSelected) {
          e.preventDefault()
          onSelect(project.id)
        }
        pointerType.current = ''
      }}
      className={`project-card relative block overflow-hidden rounded-2xl border border-white/12 bg-surface/90 text-left ${className}`}
    >
      <SelectionIndicator />
      <span className="block aspect-[16/10] overflow-hidden bg-ink-2">
        <ArtImage artwork={project.artwork} variant="card" alt="" accent={project.accent} sizes={detailed ? '(min-width: 1024px) 30vw, 100vw' : '(min-width: 1024px) 248px, 240px'} className="h-full w-full object-cover" />
      </span>
      <span className={`block ${detailed ? 'p-4' : 'px-3.5 py-2.5'}`}>
        <span className="flex items-baseline justify-between gap-2">
          <span className={`truncate font-semibold ${detailed ? 'text-lg' : 'text-[0.95rem]'}`}>{detailed ? project.title : (project.shortTitle ?? project.title)}</span>
          {detailed && project.status && <span className="shrink-0 text-xs text-muted">{project.status}</span>}
        </span>
        <span className="block truncate text-[0.8rem] text-muted">{project.category}</span>
        {detailed && (
          <>
            <span className="mt-2 block text-sm leading-relaxed text-text/85">{project.description}</span>
            <span className="mt-3 flex flex-wrap gap-1.5">
              {tags.map((t) => <span key={t} className="tag !py-0.5 !text-xs">{t}</span>)}
            </span>
          </>
        )}
        <span className={`flex items-center gap-1.5 font-medium text-accent-soft ${detailed ? 'mt-3 text-sm' : 'mt-1 text-[0.78rem]'}`}>
          {actionLabel(project)}
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </span>
      </span>
    </Link>
  )
})
