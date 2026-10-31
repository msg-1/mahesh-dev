import { profile } from '@/data/profile'

export function Footer() {
  return (
    <footer className="border-t border-line px-4 py-8 sm:px-8 lg:pr-12 lg:pl-[8.5rem]">
      <div className="mx-auto flex max-w-[84rem] flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <p>
          <span className="font-medium tracking-[0.18em] text-text">{profile.brand}</span>
          <span className="mx-3 text-line" aria-hidden="true">|</span>
          {profile.title}
        </p>
        <p>An original design inspired by console interfaces. Not affiliated with any console maker.</p>
      </div>
    </footer>
  )
}
