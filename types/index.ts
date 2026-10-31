import type { LucideIcon } from 'lucide-react'

/** `null` always means "not supplied yet"; the UI then says so instead of rendering a dead link. */
export type OptionalUrl = string | null

export interface ProjectChip {
  label: string
  icon: LucideIcon
}

/** One block of a case study. Set only `missing` for content not supplied yet: it renders as a marked placeholder. */
export interface CaseStudySection {
  id: string
  title: string
  body?: string[]
  items?: string[]
  /** An ordered flow, drawn as connected steps. */
  steps?: string[]
  tags?: string[]
  image?: { src: string; alt: string; caption: string }
  missing?: string
}

export interface Project {
  /** Also the URL slug: /projects/<id>. */
  id: string
  title: string
  /** Used on cards when the full title would not fit. */
  shortTitle?: string
  category: string
  /** `career` entries open the experience page and stay out of the project library. */
  kind: 'project' | 'career'
  /** A short label such as "Concept". Omit to show none. */
  status?: string
  artwork: string
  artworkAlt: string
  /** Tints the fallback shown if the artwork fails to load. */
  accent: string
  description: string
  chips: ProjectChip[]
  /** Technology tags on library cards. Falls back to the chips while empty. */
  technologies: string[]
  links: { github: OptionalUrl; demo: OptionalUrl }
  /** Shown at the top of the case study, to label work that is not yet fully documented. */
  notice?: string
  caseStudy: CaseStudySection[]
}

export interface ExperienceEntry {
  id: string
  title: string
  company: string
  client: string
  /** Leave null until verified; a marked placeholder is shown. */
  period: string | null
  overview: string
  technologies: string[]
  responsibilities: string[]
  contributions: string[]
  /** Leave empty until verified; a marked placeholder is shown. */
  achievements: string[]
  caseStudyHref?: string
}

export interface Skill {
  name: string
  /** SVG path from simple-icons (24x24 viewBox), for tools with a logo. */
  logoPath?: string
  /** Lucide icon, for concepts with no logo. */
  icon?: LucideIcon
}

export interface SkillCategory {
  id: string
  label: string
  skills: Skill[]
}
