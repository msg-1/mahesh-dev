import { experience } from '@/data/experience'
import { allNav } from '@/data/navigation'
import { projectHref, projects } from '@/data/projects'
import { skillCategories } from '@/data/skills'

export type SearchKind = 'project' | 'skill' | 'experience' | 'page'

export interface SearchResult {
  kind: SearchKind
  key: string
  title: string
  detail: string
  href: string
  projectId?: string
  terms: string
}

export const KIND_LABEL: Record<SearchKind, string> = {
  project: 'Projects',
  skill: 'Skills',
  experience: 'Experience',
  page: 'Go to',
}

const index: SearchResult[] = [
  ...projects.map<SearchResult>((p) => ({
    kind: 'project',
    key: `project-${p.id}`,
    title: p.title,
    detail: p.category,
    href: projectHref(p),
    projectId: p.id,
    terms: [p.title, p.category, p.description, ...p.technologies, ...p.chips.map((c) => c.label)].join(' '),
  })),
  ...skillCategories.flatMap((c) =>
    c.skills.map<SearchResult>((s) => ({
      kind: 'skill',
      key: `skill-${s.name}`,
      title: s.name,
      detail: c.label,
      href: `/tech-stack?skill=${encodeURIComponent(s.name)}`,
      terms: `${s.name} ${c.label}`,
    })),
  ),
  ...experience.map<SearchResult>((e) => ({
    kind: 'experience',
    key: `experience-${e.id}`,
    title: e.title,
    detail: `${e.company}, client ${e.client}`,
    href: '/experience',
    terms: [e.title, e.company, e.client, e.overview, ...e.technologies, ...e.responsibilities].join(' '),
  })),
  ...allNav.map<SearchResult>((n) => ({ kind: 'page', key: `page-${n.href}`, title: n.label, detail: 'Page', href: n.href, terms: n.label })),
]

export function search(query: string): SearchResult[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!tokens.length) return index.filter((r) => r.kind === 'project' || r.kind === 'page')
  const scored: { result: SearchResult; score: number }[] = []
  for (const result of index) {
    const title = result.title.toLowerCase()
    const terms = result.terms.toLowerCase()
    if (!tokens.every((t) => terms.includes(t))) continue
    let score = 0
    for (const t of tokens) score += title === t ? 6 : title.startsWith(t) ? 4 : title.includes(t) ? 2 : 1
    scored.push({ result, score })
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, 12).map((s) => s.result)
}
