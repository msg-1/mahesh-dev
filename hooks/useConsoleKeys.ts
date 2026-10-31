'use client'

import { useEffect, useRef } from 'react'
import { isEditable } from '@/lib/navigation'

type Handlers = Partial<Record<'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Enter', (e: KeyboardEvent) => void>>

/** Page-level console controls. Stands aside for typing, open dialogs, and controls that own the arrow keys. */
export function useConsoleKeys(handlers: Handlers) {
  const latest = useRef(handlers)
  useEffect(() => {
    latest.current = handlers
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      if (document.querySelector('dialog[open]') || isEditable(e.target)) return
      if ((e.target as HTMLElement).closest?.('[role="tablist"]')) return
      latest.current[e.key as keyof Handlers]?.(e)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
