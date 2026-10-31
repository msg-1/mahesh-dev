'use client'

import { ArrowUpRight, Clock3 } from 'lucide-react'
import type { ReactNode } from 'react'
import type { OptionalUrl } from '@/types'

const isExternal = (url: string) => /^https?:/.test(url)

interface Props {
  href: OptionalUrl
  label: string
  icon: ReactNode
  /** What to say while there is no link yet. */
  pending: string
  download?: boolean
}

/** A resource row: a real link when configured, otherwise plain text that says what is missing. */
export function ResourceRow({ href, label, icon, pending, download }: Props) {
  const body = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-white/5 [&_svg]:size-[1.15rem]">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{label}</span>
        <span className="block truncate text-sm text-muted">{href ? href.replace(/^(mailto:|https?:\/\/)/, '') : pending}</span>
      </span>
    </>
  )
  if (!href) {
    return (
      <div className="flex items-center gap-3 rounded-2xl p-2 opacity-80">
        {body}
        <Clock3 className="size-4 text-muted" aria-hidden="true" />
      </div>
    )
  }
  return (
    <a
      href={href}
      download={download || undefined}
      target={isExternal(href) ? '_blank' : undefined}
      rel={isExternal(href) ? 'noreferrer noopener' : undefined}
      className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-white/5"
    >
      {body}
      <ArrowUpRight className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
    </a>
  )
}
