import type { Metadata } from 'next'
import { ContactPanel } from '@/components/contact/ContactPanel'

export const metadata: Metadata = { title: 'Contact', description: 'Get in touch with Mahesh.' }

export default function ContactPage() {
  return <ContactPanel />
}
