'use client'

import { Gamepad2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { usePortfolio } from '@/context/PortfolioContext'
import { profile } from '@/data/profile'
import { projects } from '@/data/projects'

function Key({ children }: { children: ReactNode }) {
  return <kbd className="inline-grid h-6 min-w-6 place-items-center rounded-md border border-white/20 bg-white/5 px-1.5 font-sans text-xs text-text">{children}</kbd>
}

export function HintBar({ gamepad }: { gamepad: boolean }) {
  const { selected, select } = usePortfolio()

  return (
    <div className="flex items-center justify-between gap-6 pt-1 pb-3 lg:pr-8 lg:pl-14">
      {/* Keyboard and controller hints only appear on devices that can use them. */}
      <div data-testid="hints" className="hidden items-center gap-5 text-sm text-muted [@media(hover:hover)_and_(pointer:fine)]:lg:flex">
        {gamepad && <Gamepad2 className="size-5 text-accent-soft" role="img" aria-label="Controller connected" />}
        <span className="flex items-center gap-1.5"><Key>←</Key><Key>→</Key> Navigate</span>
        <span className="flex items-center gap-1.5"><Key>{gamepad ? 'A' : 'Enter'}</Key> Select</span>
        <span className="flex items-center gap-1.5"><Key>{gamepad ? 'B' : 'Esc'}</Key> Back</span>
      </div>
      <div className="ml-auto flex w-full items-center justify-center gap-6 lg:w-auto lg:justify-end">
        <div role="group" aria-label="Choose a project" className="flex items-center">
          {projects.map((p) => {
            const isSelected = p.id === selected.id
            return (
              <button key={p.id} type="button" tabIndex={-1} aria-label={`Show ${p.title}`} aria-current={isSelected ? 'true' : undefined} onClick={() => select(p.id)} className="grid size-6 place-items-center">
                <span className={`block size-[7px] rounded-full transition-all duration-300 ${isSelected ? 'scale-125 bg-accent-soft shadow-[0_0_8px_rgb(127_173_255/0.9)]' : 'bg-white/25'}`} />
              </button>
            )
          })}
        </div>
        <p className="eyebrow hidden whitespace-nowrap xl:block">{profile.tagline}</p>
      </div>
    </div>
  )
}
