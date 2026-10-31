'use client'

import { ArrowRight, Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { usePortfolio } from '@/context/PortfolioContext'
import { KIND_LABEL, search, type SearchResult } from '@/lib/search'
import { Modal } from '../ui/Modal'

export default function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const { select } = usePortfolio()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const results = useMemo(() => search(query), [query])
  const listRef = useRef<HTMLUListElement>(null)
  const current = Math.min(active, Math.max(results.length - 1, 0))

  const choose = (r: SearchResult) => {
    if (r.projectId) select(r.projectId)
    onClose()
    router.push(r.href)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!results.length) return
      const next = (current + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
      setActive(next)
      listRef.current?.querySelector(`#search-option-${next}`)?.scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'Enter' && results[current]) {
      e.preventDefault()
      choose(results[current])
    }
  }

  return (
    <Modal label="Search" onClose={onClose} className="dialog-enter fixed top-[9vh] left-1/2 m-0 w-[min(40rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border border-line bg-ink-2 p-0 shadow-soft">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
        <input
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls="search-results"
          aria-activedescendant={results.length ? `search-option-${current}` : undefined}
          aria-label="Search projects, skills, and experience"
          placeholder="Search projects, skills, experience"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          className="h-14 w-full bg-transparent text-lg outline-none placeholder:text-muted/80"
        />
        <button type="button" onClick={onClose} className="rounded-md border border-white/20 bg-white/5 px-2 py-1 text-xs text-muted hover:text-text">
          Esc
        </button>
      </div>
      <ul ref={listRef} id="search-results" role="listbox" aria-label="Results" className="max-h-[56vh] overflow-y-auto p-2">
        {results.map((r, i) => {
          const showGroup = !query && (i === 0 || results[i - 1].kind !== r.kind)
          return (
            <li key={r.key} role="presentation">
              {showGroup && <p role="presentation" className="eyebrow px-3 pt-3 pb-1.5">{KIND_LABEL[r.kind]}</p>}
              <div
                id={`search-option-${i}`}
                role="option"
                aria-selected={i === current}
                onPointerMove={() => setActive(i)}
                onClick={() => choose(r)}
                className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 ${i === current ? 'bg-accent/20' : ''}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{r.title}</span>
                  <span className="block truncate text-sm text-muted">
                    {query ? `${KIND_LABEL[r.kind]} / ` : ''}{r.detail}
                  </span>
                </span>
                <ArrowRight className={`size-4 shrink-0 text-accent-soft ${i === current ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true" />
              </div>
            </li>
          )
        })}
        {!results.length && <li role="presentation" className="px-3 py-8 text-center text-muted">Nothing matches "{query}".</li>}
      </ul>
    </Modal>
  )
}
