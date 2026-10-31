'use client'

import { ArrowLeft, ArrowRight, Globe, Info } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePortfolio } from '@/context/PortfolioContext'
import { libraryProjects, projectHref } from '@/data/projects'
import type { CaseStudySection } from '@/types'
import { ArtImage } from '../ui/ArtImage'
import { GitHubIcon } from '../ui/BrandIcons'
import { ResourceRow } from '../ui/LinkStates'
import { Missing, Reveal } from '../ui/Page'

export function CaseStudyLayout({ slug }: { slug: string }) {
  const { select } = usePortfolio()
  const index = libraryProjects.findIndex((p) => p.id === slug)
  const project = libraryProjects[index]
  const next = libraryProjects[(index + 1) % libraryProjects.length]
  const [activeId, setActiveId] = useState(project.caseStudy[0]?.id)

  useEffect(() => select(project.id), [project.id, select])

  // Highlight the section being read in the contents list.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActiveId(e.target.id)
      },
      { rootMargin: '-30% 0px -60% 0px' },
    )
    project.caseStudy.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [project])

  return (
    <article>
      <header className="relative isolate overflow-hidden">
        <ArtImage artwork={project.artwork} variant="hero" alt={project.artworkAlt} accent={project.accent} sizes="100vw" priority className="absolute inset-0 -z-10 h-full w-full object-cover object-[78%_50%]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(7_11_22/0.9),rgb(7_11_22/0)_34%),linear-gradient(90deg,rgb(7_11_22/0.95)_16%,rgb(7_11_22/0.72)_52%,rgb(7_11_22/0.2)_85%),linear-gradient(0deg,#070b16,rgb(7_11_22/0)_60%)]" />
        <div className="px-4 pt-24 pb-10 sm:px-8 lg:pt-32 lg:pr-12 lg:pl-[8.5rem]">
          <div className="mx-auto max-w-[84rem]">
            <Link href="/projects" className="mb-6 inline-flex min-h-10 items-center gap-2 text-sm text-muted hover:text-text">
              <ArrowLeft className="size-4" aria-hidden="true" />
              All projects
            </Link>
            <p className="eyebrow mb-3">Case Study <span aria-hidden="true">/</span> {project.category}</p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{project.title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-text/90">{project.description}</p>
            {project.status && <p className="mt-4"><span className="tag">{project.status}</span></p>}
          </div>
        </div>
      </header>

      <div className="px-4 pb-16 sm:px-8 lg:pr-12 lg:pl-[8.5rem]">
        <div className="mx-auto grid max-w-[84rem] gap-10 pt-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <nav aria-label="On this page" className="hidden self-start lg:sticky lg:top-24 lg:block">
            <p className="eyebrow mb-3">Contents</p>
            <ul className="space-y-0.5 border-l border-line text-sm">
              {project.caseStudy.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} aria-current={activeId === s.id ? 'location' : undefined} className={`-ml-px block border-l-2 py-1.5 pl-3 transition-colors ${activeId === s.id ? 'border-accent font-semibold text-text' : 'border-transparent text-muted hover:text-text'}`}>
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 max-w-4xl space-y-10">
            {project.notice && (
              <p className="flex items-start gap-2.5 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm">
                <Info className="mt-0.5 size-4 shrink-0 text-accent-soft" aria-hidden="true" />
                {project.notice}
              </p>
            )}
            {project.caseStudy.map((section) => <SectionBlock key={section.id} section={section} />)}

            <Reveal className="grid gap-2 border-t border-line pt-8 sm:grid-cols-2">
              <ResourceRow href={project.links.github} label="GitHub repository" icon={<GitHubIcon />} pending="Not published" />
              <ResourceRow href={project.links.demo} label="Live demo" icon={<Globe />} pending="Not available" />
            </Reveal>
            <Link href={projectHref(next)} className="panel group flex items-center justify-between gap-4 p-5 transition-colors hover:border-accent/60">
              <span>
                <span className="eyebrow block">Next project</span>
                <span className="mt-1 block text-xl font-semibold">{next.title}</span>
              </span>
              <ArrowRight className="size-5 text-accent-soft transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

function SectionBlock({ section }: { section: CaseStudySection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-24">
      <Reveal>
        <h2 id={`${section.id}-title`} className="mb-3 text-2xl font-semibold tracking-tight">{section.title}</h2>
        <div className="space-y-4">
          {section.body?.map((p) => <p key={p} className="leading-relaxed text-text/85">{p}</p>)}
          {section.items && (
            <ul className="space-y-2 text-text/85">
              {section.items.map((item) => (
                <li key={item} className="flex gap-3 leading-relaxed">
                  <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-accent" />
                  {item}
                </li>
              ))}
            </ul>
          )}
          {section.steps && (
            <ol className="flex flex-wrap items-center gap-y-2 text-sm">
              {section.steps.map((step, i) => (
                <li key={step} className="flex items-center">
                  {i > 0 && <ArrowRight className="mx-2 size-4 text-accent-soft" aria-hidden="true" />}
                  <span className="rounded-lg border border-line bg-surface px-3 py-2 font-medium">{step}</span>
                </li>
              ))}
            </ol>
          )}
          {section.tags && (
            <ul className="flex flex-wrap gap-2">
              {section.tags.map((t) => <li key={t} className="tag">{t}</li>)}
            </ul>
          )}
          {section.image && (
            <figure>
              <img src={section.image.src} alt={section.image.alt} loading="lazy" className="w-full rounded-xl border border-line" />
              <figcaption className="mt-2 text-sm text-muted">{section.image.caption}</figcaption>
            </figure>
          )}
          {section.missing && <Missing>{section.missing}</Missing>}
        </div>
      </Reveal>
    </section>
  )
}
