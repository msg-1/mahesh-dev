'use client'

import { m } from 'motion/react'
import type { ReactNode } from 'react'

/** Fades each page in on navigation. Motion's reduced-motion setting drops the movement. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <m.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38, ease: [0.2, 0.8, 0.2, 1] }}>
      {children}
    </m.div>
  )
}
