export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const smoothBehavior = (): ScrollBehavior => (prefersReducedMotion() ? 'auto' : 'smooth')

export function focusCard(projectId: string) {
  document.getElementById(`card-${projectId}`)?.focus({ preventScroll: true })
}

export const isEditable = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))

/** Where Esc goes when there is no earlier page in this visit, such as after opening a shared link. */
export function parentPath(pathname: string) {
  return /^\/projects\/.+/.test(pathname) ? '/projects' : '/'
}
