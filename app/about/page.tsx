import type { Metadata } from 'next'
import { AboutSection } from '@/components/about/AboutSection'

export const metadata: Metadata = { title: 'About', description: 'Engineer by craft. Product-minded by nature.' }

export default function AboutPage() {
  return <AboutSection />
}
