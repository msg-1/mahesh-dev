'use client'

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_PROJECT_ID, projects, type ProjectId } from '@/data/projects'
import { useGamepad } from '@/hooks/useGamepad'
import type { Project } from '@/types'

interface PortfolioValue {
  selected: Project
  /** The selection carries between the home row and the library, like a cursor on a console. */
  select: (id: string) => void
  gamepad: boolean
}

const PortfolioContext = createContext<PortfolioValue | null>(null)

export function usePortfolio() {
  const value = use(PortfolioContext)
  if (!value) throw new Error('usePortfolio must be used inside PortfolioProvider')
  return value
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [selectedId, setSelectedId] = useState<ProjectId>(DEFAULT_PROJECT_ID)
  const select = useCallback((id: string) => setSelectedId(id), [])
  const selected = projects.find((p) => p.id === selectedId) ?? projects[0]
  const gamepad = useGamepad()
  const value = useMemo(() => ({ selected, select, gamepad }), [selected, select, gamepad])
  return <PortfolioContext value={value}>{children}</PortfolioContext>
}
