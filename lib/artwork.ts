const BASE = '/projects/art'

export interface ArtSource {
  src: string
  srcSet: string
}

export function heroArt(id: string): ArtSource {
  return { src: `${BASE}/${id}-1920.webp`, srcSet: `${BASE}/${id}-1280.webp 1280w, ${BASE}/${id}-1920.webp 1920w` }
}

export function cardArt(id: string): ArtSource {
  return { src: `${BASE}/${id}-card-400.webp`, srcSet: `${BASE}/${id}-card-400.webp 400w, ${BASE}/${id}-card-640.webp 640w` }
}

export const HERO_SIZES = '100vw'
