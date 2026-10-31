'use client'

import { X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { allNav, isActivePath } from '@/data/navigation'
import { profile } from '@/data/profile'
import { Modal } from '../ui/Modal'
import { Avatar } from './Avatar'

export default function MobileNavigation({ onClose }: { onClose: () => void }) {
  const pathname = usePathname()
  return (
    <Modal label="Menu" onClose={onClose} className="dialog-enter fixed inset-y-0 right-0 left-auto m-0 h-dvh w-[min(22rem,86vw)] border-l border-line bg-ink-2 p-0">
      <div className="flex h-full flex-col p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="size-11" />
            <div className="leading-tight">
              <p className="font-semibold">{profile.name}</p>
              <p className="text-sm text-muted">{profile.designation}</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close menu">
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Mobile" className="mt-8 flex-1">
          <ul className="space-y-1">
            {allNav.map(({ href, label, icon: Icon }) => {
              const active = isActivePath(pathname, href)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    onClick={onClose}
                    className={`flex min-h-12 items-center gap-4 rounded-xl px-3 text-lg ${active ? 'bg-accent/15 font-semibold text-text' : 'text-muted'}`}
                  >
                    <Icon className={`size-5 ${active ? 'text-accent-soft' : ''}`} aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </Modal>
  )
}
