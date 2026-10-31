'use client'

import { AnimatePresence, m } from 'motion/react'
import { BookOpen, Briefcase, Mail, Play } from 'lucide-react'
import Link from 'next/link'
import { useEffect } from 'react'
import { usePortfolio } from '@/context/PortfolioContext'
import { projects } from '@/data/projects'
import { HERO_SIZES, heroArt } from '@/lib/artwork'
import { ArtImage } from '../ui/ArtImage'

const ease = [0.2, 0.8, 0.2, 1] as const
const small = 'max-sm:flex-1 max-sm:px-3 max-sm:text-[0.9rem]'

/** The cinematic feature: its artwork and copy follow the card selected in the row below. */
export function FeaturedProject() {
  const { selected } = usePortfolio()
  const index = projects.indexOf(selected)
  const isCareer = selected.kind === 'career'
  const words = selected.title.split(' ')
  const accentWord = words.pop()

  // Fetch the neighbors ahead of time so the cross-fade never reveals an empty frame.
  useEffect(() => {
    const id = window.setTimeout(() => {
      for (const p of [projects[index + 1], projects[index - 1]]) {
        if (!p) continue
        const { src, srcSet } = heroArt(p.artwork)
        const img = new Image()
        img.sizes = HERO_SIZES
        img.srcset = srcSet
        img.src = src
      }
    }, 600)
    return () => window.clearTimeout(id)
  }, [index])

  return (
    <>
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[48svh] overflow-hidden sm:h-[52svh] lg:h-full">
        <AnimatePresence initial={false}>
          <m.div
            key={selected.id}
            className="absolute -inset-3"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease }}
          >
            <ArtImage artwork={selected.artwork} variant="hero" alt="" accent={selected.accent} sizes={HERO_SIZES} className="h-full w-full object-cover object-[78%_50%] lg:object-center" />
          </m.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(7_11_22/0.55)_0%,rgb(7_11_22/0)_24%,rgb(7_11_22/0.1)_46%,rgb(7_11_22/0.86)_72%,#070b16_92%)] lg:hidden" />
        <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,#070b16_8%,rgb(7_11_22/0.94)_30%,rgb(7_11_22/0.74)_46%,rgb(7_11_22/0.14)_62%,rgb(7_11_22/0)_72%)] lg:block" />
        <div className="absolute inset-0 hidden bg-[linear-gradient(180deg,rgb(7_11_22/0.8)_0%,rgb(7_11_22/0.25)_12%,rgb(7_11_22/0)_22%,rgb(7_11_22/0)_46%,rgb(7_11_22/0.88)_66%,#070b16_80%)] lg:block" />
      </div>

      <div className="px-4 pt-[33svh] sm:px-8 sm:pt-[34svh] lg:pt-[calc(4.5rem+clamp(1rem,4svh,3rem))] lg:pr-0 lg:pl-[12rem]">
        <div className="max-w-[42rem] lg:min-h-[23rem]">
          <p className="sr-only" aria-live="polite">Now showing {selected.title}, {selected.category}.</p>
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={selected.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }}>
              <p className="eyebrow mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 lg:mb-4">
                <span>{isCareer ? 'Career' : 'Featured Project'}</span>
                <span aria-hidden="true" className="h-px w-5 bg-white/25" />
                <span className="tracking-[0.2em] text-text/80">{selected.category}</span>
              </p>
              <h2 className="text-[2.6rem] leading-[1.04] font-bold tracking-tight sm:text-5xl lg:text-[clamp(2.9rem,4.4vw,4.4rem)]">
                {words.join(' ')}
                <br />
                <span className="bg-gradient-to-r from-cyan to-accent bg-clip-text text-transparent">{accentWord}</span>
              </h2>
              <p className="mt-4 max-w-[33rem] text-base leading-relaxed text-text/85 sm:text-[1.075rem] lg:mt-5">{selected.description}</p>
              <div id="featured-actions" className="mt-5 flex flex-wrap gap-3 lg:mt-6">
                {isCareer ? (
                  <>
                    <Link href="/experience" className={`btn btn-primary ${small}`}>
                      <Briefcase className="size-[1.1rem]" aria-hidden="true" />
                      View Experience
                    </Link>
                    <Link href="/contact" className={`btn btn-ghost ${small}`}>
                      <Mail className="size-[1.1rem]" aria-hidden="true" />
                      Get in Touch
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href={`/projects?selected=${selected.id}`} className={`btn btn-primary ${small}`}>
                      <Play className="size-[1.1rem] fill-current" aria-hidden="true" />
                      Explore Project
                    </Link>
                    <Link href={`/projects/${selected.id}`} className={`btn btn-ghost ${small}`}>
                      <BookOpen className="size-[1.1rem]" aria-hidden="true" />
                      View Case Study
                    </Link>
                  </>
                )}
              </div>
              <ul aria-label="Capabilities" className="no-scrollbar -mx-4 mt-5 flex gap-x-5 gap-y-2.5 overflow-x-auto px-4 whitespace-nowrap sm:mx-0 sm:flex-wrap sm:px-0 lg:mt-6 [@media(min-width:1024px)_and_(max-height:700px)]:hidden">
                {selected.chips.map(({ label, icon: Icon }) => (
                  <li key={label} className="chip">
                    <span className="chip-icon"><Icon className="size-3.5" aria-hidden="true" /></span>
                    {label}
                  </li>
                ))}
              </ul>
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </>
  )
}
