'use client'

import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import dynamic from 'next/dynamic'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { PortfolioProvider, usePortfolio } from '@/context/PortfolioContext'
import { isEditable, parentPath, prefersReducedMotion } from '@/lib/navigation'
import { BootOverlay } from '../ui/BootOverlay'
import { Footer } from '../ui/Footer'
import { SidebarNavigation } from './SidebarNavigation'
import { TopNavigation } from './TopNavigation'

const SearchDialog = dynamic(() => import('../search/SearchDialog'), { ssr: false })
const ControlsDialog = dynamic(() => import('./ControlsDialog'), { ssr: false })

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <PortfolioProvider>
          <Shell>{children}</Shell>
        </PortfolioProvider>
      </LazyMotion>
    </MotionConfig>
  )
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [dialog, setDialog] = useState<'search' | 'controls' | null>(null)
  const { gamepad } = usePortfolio()
  const trail = useRef<string[]>([])
  const returning = useRef(false)

  // The trail of pages in this visit: Esc only goes "back" when that stays inside the site.
  useEffect(() => {
    const t = trail.current
    const isFirst = t.length === 0
    if (t.at(-2) === pathname) t.pop()
    else if (t.at(-1) !== pathname) t.push(pathname)
    if (isFirst) return
    // After navigation, put focus somewhere sensible: the card we came from, or the new page.
    // The router may still be settling focus for a few frames, so hold the target until it sticks.
    const wantCard = returning.current || location.search.includes('selected=')
    returning.current = false
    let frames = 0
    let frame = 0
    const settle = () => {
      const target = (wantCard && document.querySelector<HTMLElement>('[data-return-focus]')) || document.getElementById('main')
      if (target && document.activeElement !== target) target.focus({ preventScroll: true })
      if (++frames < 20) frame = requestAnimationFrame(settle)
    }
    frame = requestAnimationFrame(settle)
    const stop = () => cancelAnimationFrame(frame)
    window.addEventListener('keydown', stop, { once: true })
    window.addEventListener('pointerdown', stop, { once: true })
    return () => {
      stop()
      window.removeEventListener('keydown', stop)
      window.removeEventListener('pointerdown', stop)
    }
  }, [pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setDialog('search')
        return
      }
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      if (document.querySelector('dialog[open]') || isEditable(e.target)) return
      if (e.key === '/') {
        e.preventDefault()
        setDialog('search')
      } else if (e.key === 'Escape') {
        if (location.pathname === '/') {
          if (window.scrollY > 1) window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
          return
        }
        returning.current = true
        if (trail.current.length > 1) router.back()
        else router.push(parentPath(location.pathname))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [router])

  return (
    <>
          <BootOverlay />
          <a href="#main" className="btn btn-primary fixed top-3 left-3 z-[60] -translate-y-24 focus-visible:translate-y-0">
            Skip to content
          </a>
          <TopNavigation onSearch={() => setDialog('search')} onControls={() => setDialog('controls')} gamepad={gamepad} />
          <SidebarNavigation />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          {dialog === 'search' && <SearchDialog onClose={() => setDialog(null)} />}
          {dialog === 'controls' && <ControlsDialog gamepad={gamepad} onClose={() => setDialog(null)} />}
    </>
  )
}
