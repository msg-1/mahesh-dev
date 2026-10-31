'use client'

import { useEffect, useRef, useState } from 'react'
import { cardArt, heroArt } from '@/lib/artwork'

interface Props {
  artwork: string
  variant: 'hero' | 'card'
  alt: string
  accent?: string
  sizes: string
  className?: string
  priority?: boolean
}

/** Project artwork with responsive sources and a tinted gradient fallback if a file is missing. */
export function ArtImage({ artwork, variant, alt, accent = '#2c4a8a', sizes, className = '', priority }: Props) {
  const source = variant === 'hero' ? heroArt(artwork) : cardArt(artwork)
  const [failed, setFailed] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  // A server-rendered image can fail before hydration, when onError is not listening yet.
  useEffect(() => {
    const img = imgRef.current
    if (img?.complete && img.naturalWidth === 0) setFailed(true)
  }, [])

  if (failed) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        data-art-fallback
        className={className}
        style={{ background: `radial-gradient(90% 90% at 70% 30%, ${accent}, #0d1424 70%)` }}
      />
    )
  }
  return (
    <img
      ref={imgRef}
      src={source.src}
      srcSet={source.srcSet}
      sizes={sizes}
      alt={alt}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
    />
  )
}
