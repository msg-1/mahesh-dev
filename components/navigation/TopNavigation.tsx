'use client'

import { Gamepad2, Menu, Search } from 'lucide-react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { isActivePath, primaryNav } from '@/data/navigation'
import { profile } from '@/data/profile'
import { ProfileBadge } from './ProfileBadge'

const MobileNavigation = dynamic(() => import('./MobileNavigation'), { ssr: false })

interface Props {
  onSearch: () => void
  onControls: () => void
  gamepad: boolean
}

export function TopNavigation({ onSearch, onControls, gamepad }: Props) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${scrolled ? 'border-line bg-ink/85 backdrop-blur-xl' : 'border-transparent'}`}>
      <div className="flex h-16 items-center gap-4 px-4 sm:px-8 lg:h-[4.5rem] lg:pr-8 lg:pl-[8.5rem]">
        <Link href="/" className="text-[0.95rem] font-medium tracking-[0.22em] whitespace-nowrap sm:text-lg" aria-label={`${profile.brand}, home`}>
          {profile.brand}
        </Link>

        <nav aria-label="Primary" className="ml-6 hidden lg:block xl:ml-10">
          <ul className="flex items-center gap-1 xl:gap-3">
            {primaryNav.map((item) => {
              const active = isActivePath(pathname, item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative block px-3 py-2 text-[0.95rem] whitespace-nowrap transition-colors hover:text-text ${active ? 'font-semibold text-text' : 'text-muted'}`}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-3 -bottom-1 h-0.5 rounded-full bg-accent shadow-[0_0_12px_2px_rgb(79_140_255/0.7)] transition-all duration-300 ${active ? 'opacity-100' : 'scale-x-50 opacity-0'}`}
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <button type="button" className="icon-btn" onClick={onSearch} aria-label="Search projects, skills, and experience" aria-keyshortcuts="Control+K Meta+K /">
            <Search className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`icon-btn hidden lg:inline-grid ${gamepad ? 'text-accent-soft' : ''}`}
            onClick={onControls}
            aria-label={gamepad ? 'Controls, controller connected' : 'Keyboard and controller controls'}
            aria-haspopup="dialog"
          >
            <Gamepad2 className="size-5" aria-hidden="true" />
          </button>
          <ProfileBadge className="ml-2 hidden lg:flex" />
          <button type="button" className="icon-btn lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-haspopup="dialog">
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>
      {menuOpen && <MobileNavigation onClose={() => setMenuOpen(false)} />}
    </header>
  )
}
