'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect } from 'react'

function Reader({ name, onChange }: { name: string; onChange: (value: string | null) => void }) {
  const value = useSearchParams().get(name)
  useEffect(() => onChange(value), [value, onChange])
  return null
}

/** Reports a URL query value. Isolated in its own Suspense boundary so the page around it still prerenders. */
export function QueryParam({ name, onChange }: { name: string; onChange: (value: string | null) => void }) {
  return (
    <Suspense fallback={null}>
      <Reader name={name} onChange={onChange} />
    </Suspense>
  )
}
