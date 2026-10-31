'use client'

import { m, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowDown, Briefcase, LayoutGrid } from 'lucide-react'
import Link from 'next/link'
import { useEffect } from 'react'
import { profile } from '@/data/profile'
import { smoothBehavior } from '@/lib/navigation'
import { ArtImage } from '../ui/ArtImage'

const DEPTH = 16

export function HomeHero() {
  const reduced = useReducedMotion()
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const x = useSpring(px, { stiffness: 50, damping: 22 })
  const y = useSpring(py, { stiffness: 50, damping: 22 })
  const { scrollY } = useScroll()
  const drift = useTransform(scrollY, [0, 900], [0, 130])

  useEffect(() => {
    if (reduced || !window.matchMedia('(pointer: fine)').matches) return
    const onMove = (e: PointerEvent) => {
      px.set((e.clientX / window.innerWidth - 0.5) * -DEPTH)
      py.set((e.clientY / window.innerHeight - 0.5) * -DEPTH)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduced, px, py])

  return (
    <section aria-labelledby="home-title" className="relative isolate flex min-h-svh items-center overflow-hidden px-4 pt-20 pb-20 sm:px-8 lg:pr-12 lg:pl-[8.5rem]">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <m.div className="absolute -inset-6" style={reduced ? undefined : { y: drift }}>
          <m.div className="absolute inset-0" style={reduced ? undefined : { x, y }}>
            <ArtImage artwork="home-core" variant="hero" alt="" sizes="100vw" priority className="h-full w-full object-cover object-[80%_50%] lg:object-center" />
          </m.div>
        </m.div>
        <div className="absolute inset-0 bg-ink/60 lg:hidden" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(7_11_22/0.92)_10%,rgb(7_11_22/0.55)_48%,rgb(7_11_22/0)_72%),linear-gradient(0deg,#070b16_2%,rgb(7_11_22/0)_30%)]" />
      </div>
      <div className="mx-auto w-full max-w-[84rem]">
        <div className="max-w-3xl">
          <p className="text-lg font-medium tracking-[0.3em] text-text sm:text-xl">{profile.brand}</p>
          <p className="mt-2 text-base text-accent-soft sm:text-lg">{profile.title}</p>
          <h1 id="home-title" className="mt-6 text-4xl leading-[1.05] font-bold tracking-tight sm:text-6xl lg:text-[clamp(3.25rem,5.2vw,5.25rem)]">
            {profile.home.headline}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-text/85 sm:text-lg">{profile.home.description}</p>
          <div id="hero-actions" className="mt-8 flex flex-wrap gap-3">
            <Link href="/projects" className="btn btn-primary max-sm:flex-1 max-sm:px-3 max-sm:text-[0.9rem]">
              <LayoutGrid className="size-[1.1rem]" aria-hidden="true" />
              Explore Projects
            </Link>
            <Link href="/experience" className="btn btn-ghost max-sm:flex-1 max-sm:px-3 max-sm:text-[0.9rem]">
              <Briefcase className="size-[1.1rem]" aria-hidden="true" />
              View Experience
            </Link>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => document.getElementById('featured')?.scrollIntoView({ behavior: smoothBehavior() })}
        aria-label="Scroll to featured project"
        className="icon-btn absolute bottom-5 left-1/2 -translate-x-1/2 border border-white/20 lg:ml-[3.25rem]"
      >
        <ArrowDown className="size-5 motion-safe:animate-bounce" aria-hidden="true" />
      </button>
    </section>
  )
}
