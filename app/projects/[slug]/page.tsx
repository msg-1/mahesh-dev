import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CaseStudyLayout } from '@/components/projects/CaseStudyLayout'
import { libraryProjects } from '@/data/projects'

interface Props {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return libraryProjects.map((p) => ({ slug: p.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = libraryProjects.find((p) => p.id === slug)
  return project ? { title: project.title, description: project.description } : {}
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params
  if (!libraryProjects.some((p) => p.id === slug)) notFound()
  return <CaseStudyLayout slug={slug} />
}
