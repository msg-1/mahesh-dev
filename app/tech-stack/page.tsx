import type { Metadata } from 'next'
import { TechStack } from '@/components/skills/TechStack'

export const metadata: Metadata = { title: 'Tech Stack', description: 'Languages, frameworks, databases, testing tools, and engineering practices.' }

export default function TechStackPage() {
  return <TechStack />
}
