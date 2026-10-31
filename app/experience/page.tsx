import type { Metadata } from 'next'
import { ExperienceTimeline } from '@/components/experience/ExperienceTimeline'

export const metadata: Metadata = { title: 'Experience', description: 'Career timeline: Senior Software Developer II at Implere, client PayPal.' }

export default function ExperiencePage() {
  return <ExperienceTimeline />
}
