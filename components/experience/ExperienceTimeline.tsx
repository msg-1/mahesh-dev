'use client'

import { m } from 'motion/react'
import { ArrowRight, Building2, Handshake, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { experience } from '@/data/experience'
import type { ExperienceEntry } from '@/types'
import { Missing, Page, PageHeader, Reveal } from '../ui/Page'

export function ExperienceTimeline() {
  return (
    <Page>
      <PageHeader eyebrow="Career Journey" title="Experience" />
      <ol className="relative space-y-8 pl-7 md:pl-11">
        <m.span
          aria-hidden="true"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
          className="absolute top-3 bottom-0 left-[0.45rem] w-px origin-top bg-gradient-to-b from-accent via-accent-2/50 to-transparent"
        />
        {experience.map((entry) => (
          <li key={entry.id} className="relative">
            <span aria-hidden="true" className="absolute top-8 -left-7 grid size-[0.95rem] place-items-center md:-left-11">
              <span className="absolute size-full animate-ping rounded-full bg-accent/40 motion-reduce:hidden" />
              <span className="relative size-full rounded-full border-2 border-accent-soft bg-ink shadow-[0_0_14px_rgb(79_140_255/0.8)]" />
            </span>
            <Reveal><ExperienceCard entry={entry} /></Reveal>
          </li>
        ))}
      </ol>
    </Page>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-2.5 font-semibold">{title}</h3>
      {children}
    </div>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-text/85">
      {items.map((r) => (
        <li key={r} className="flex gap-3">
          <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-accent" />
          {r}
        </li>
      ))}
    </ul>
  )
}

function ExperienceCard({ entry }: { entry: ExperienceEntry }) {
  return (
    <article className="panel p-6 sm:p-9">
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{entry.title}</h2>
      <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-text/90">
        <div className="flex items-center gap-2.5">
          <dt><Building2 className="size-4 text-accent-soft" role="img" aria-label="Company" /></dt>
          <dd>{entry.company}</dd>
        </div>
        <div className="flex items-center gap-2.5">
          <dt><Handshake className="size-4 text-accent-soft" role="img" aria-label="Client" /></dt>
          <dd>Client: {entry.client}</dd>
        </div>
      </dl>
      <div className="mt-3">
        {entry.period ? <p className="text-muted">{entry.period}</p> : <Missing>Employment dates.</Missing>}
      </div>
      <div className="mt-7 grid gap-8 md:grid-cols-2">
        <div className="md:col-span-2">
          <Block title="Project overview"><p className="max-w-3xl leading-relaxed text-text/85">{entry.overview}</p></Block>
        </div>
        <Block title="Responsibilities"><Bullets items={entry.responsibilities} /></Block>
        <Block title="Contributions"><Bullets items={entry.contributions} /></Block>
        <Block title="Technologies">
          <ul className="flex flex-wrap gap-2">
            {entry.technologies.map((t) => <li key={t} className="tag">{t}</li>)}
          </ul>
        </Block>
        <Block title="Key achievements">
          {entry.achievements.length ? <Bullets items={entry.achievements} /> : <Missing>Verified, shareable achievements only.</Missing>}
        </Block>
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
        <p className="flex items-center gap-2 text-sm text-muted">
          <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
          Described at a high level. Client code, screens, and data remain confidential.
        </p>
        {entry.caseStudyHref && (
          <Link href={entry.caseStudyHref} className="btn btn-ghost min-h-10 px-4 text-sm">
            View case study
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  )
}
