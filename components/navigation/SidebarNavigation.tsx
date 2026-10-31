'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, type KeyboardEvent } from 'react'
import { allNav, isActivePath } from '@/data/navigation'

export function SidebarNavigation() {
  const pathname = usePathname()
  const listRef = useRef<HTMLUListElement>(null)

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const links = Array.from(listRef.current?.querySelectorAll('a') ?? [])
    const i = links.indexOf(document.activeElement as HTMLAnchorElement)
    if (i < 0) return
    e.preventDefault()
    links[(i + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus()
  }

  return (
    <nav aria-label="Sections" className="fixed inset-y-0 left-0 z-50 hidden w-[6.5rem] flex-col items-center pt-[5.25rem] lg:flex">
      <span aria-hidden="true" className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
      <ul ref={listRef} onKeyDown={onKeyDown} className="flex w-full flex-col gap-1.5 px-2.5">
        {allNav.map(({ href, label, icon: Icon }) => {
          const active = isActivePath(pathname, href)
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center gap-1 rounded-2xl border px-1 py-2.5 text-center text-[0.72rem] leading-tight transition-all duration-300 focus-visible:rounded-2xl ${
                  active
                    ? 'border-accent/70 bg-accent/20 font-semibold text-text shadow-[0_0_22px_rgb(79_140_255/0.45)]'
                    : 'border-transparent text-muted hover:bg-white/8 hover:text-text'
                }`}
              >
                {active && <span aria-hidden="true" className="absolute top-1/2 -left-2.5 h-7 w-1 -translate-y-1/2 rounded-r-full bg-accent-soft shadow-[0_0_10px_rgb(127_173_255/0.9)]" />}
                <Icon className={`size-[1.35rem] ${active ? 'text-accent-soft' : ''}`} aria-hidden="true" />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
