'use client'

import { FileDown, Mail } from 'lucide-react'
import { profile } from '@/data/profile'
import { GitHubIcon, LinkedInIcon } from '../ui/BrandIcons'
import { ResourceRow } from '../ui/LinkStates'
import { Page, PageHeader, Reveal } from '../ui/Page'
import { Avatar } from '../navigation/Avatar'
import { ContactForm } from './ContactForm'

export function ContactPanel() {
  return (
    <Page>
      <PageHeader eyebrow="Contact" title="Let's build something great." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
        <Reveal className="panel p-5 sm:p-7"><ContactForm /></Reveal>
        <Reveal delay={0.08} className="panel self-start p-5">
          <div className="mb-4 flex items-center gap-4 border-b border-line pb-5">
            <Avatar className="size-14 text-xl" />
            <div>
              <p className="font-semibold">{profile.name}</p>
              <p className="text-sm text-muted">{profile.designation}</p>
            </div>
          </div>
          <ResourceRow href={profile.email ? `mailto:${profile.email}` : null} label="Email" icon={<Mail />} pending="To be added" />
          <ResourceRow href={profile.linkedin} label="LinkedIn" icon={<LinkedInIcon />} pending="To be added" />
          <ResourceRow href={profile.github} label="GitHub" icon={<GitHubIcon />} pending="To be added" />
          <ResourceRow href={profile.resume} label="Resume" icon={<FileDown />} pending="To be added" download />
        </Reveal>
      </div>
    </Page>
  )
}
