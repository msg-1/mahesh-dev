'use client'

import { m } from 'motion/react'
import type { ReactNode } from 'react'

/** Standard page frame: clears the fixed header and sidebar. */
export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative px-4 pt-24 pb-16 sm:px-8 lg:pt-28 lg:pr-12 lg:pl-[8.5rem] ${className}`}>
      <div className="mx-auto max-w-[84rem]">{children}</div>
    </div>
  )
}

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-9 md:mb-11">
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.08]">{title}</h1>
      {children}
    </header>
  )
}

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </m.div>
  )
}

/** Marks content that has not been supplied yet, so a gap never reads as a finished claim. */
export function Missing({ children }: { children: ReactNode }) {
  return (
    <p data-missing className="rounded-xl border border-dashed border-white/25 bg-white/[0.03] px-4 py-3 text-sm text-muted">
      <span className="font-semibold text-text">To be added: </span>
      {children}
    </p>
  )
}
