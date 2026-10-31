'use client'

import { useEffect, useState } from 'react'
import { profile } from '@/data/profile'
import { prefersReducedMotion } from '@/lib/navigation'

const KEY = 'mahesh-dev-booted'

function shouldPlay() {
  try {
    if (prefersReducedMotion() || sessionStorage.getItem(KEY)) return false
    sessionStorage.setItem(KEY, '1')
    return true
  } catch {
    return false
  }
}

/** A brief wordmark reveal on first visit. Pure CSS over an already rendered page. */
export function BootOverlay() {
  const [play, setPlay] = useState(false)
  // Decided after hydration, because the server cannot know about this session or motion setting.
  useEffect(() => setPlay(shouldPlay()), [])
  if (!play) return null
  return (
    <div className="boot" aria-hidden="true" onAnimationEnd={(e) => e.animationName === 'boot-out' && setPlay(false)}>
      <div className="boot-mark">{profile.brand}</div>
    </div>
  )
}
