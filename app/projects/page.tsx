import type { Metadata } from 'next'
import { ProjectLibrary } from '@/components/projects/ProjectLibrary'

export const metadata: Metadata = { title: 'Projects', description: 'Browse project case studies across AI, fintech, education, enterprise, and developer tools.' }

export default function ProjectsPage() {
  return <ProjectLibrary />
}
