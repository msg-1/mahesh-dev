'use client'

import { useState } from 'react'
import { skillCategories } from '@/data/skills'
import { Page, PageHeader, Reveal } from '../ui/Page'
import { QueryParam } from '../ui/QueryParam'
import { SkillCategory } from './SkillCategory'

export function TechStack() {
  // A skill chosen in search arrives as ?skill= and is highlighted on its shelf.
  const [highlighted, setHighlighted] = useState<string | null>(null)
  return (
    <Page>
      <QueryParam name="skill" onChange={setHighlighted} />
      <PageHeader eyebrow="Library" title="Tech Stack" />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {skillCategories.map((category, i) => (
          <Reveal key={category.id} delay={i * 0.04} className="h-full">
            <SkillCategory category={category} highlighted={highlighted} />
          </Reveal>
        ))}
      </div>
    </Page>
  )
}
