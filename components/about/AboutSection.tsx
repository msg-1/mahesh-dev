'use client'

import { Compass, FileDown, Lightbulb, Package, Sparkles, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { profile } from '@/data/profile'
import { GitHubIcon, LinkedInIcon } from '../ui/BrandIcons'
import { ResourceRow } from '../ui/LinkStates'
import { Page, PageHeader, Reveal } from '../ui/Page'

function Topic({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="panel p-5">
      <h2 className="mb-2.5 flex items-center gap-2.5 font-semibold [&_svg]:size-4 [&_svg]:text-accent-soft">
        {icon}
        {title}
      </h2>
      {children}
    </div>
  )
}

export function AboutSection() {
  const { about } = profile
  return (
    <Page>
      <div className="grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-12">
        <Reveal className="self-start">
          {profile.avatar ? (
            <img src={profile.avatar} alt={`Portrait of ${profile.name}`} className="aspect-[4/5] w-full max-w-sm rounded-2xl border border-line object-cover" />
          ) : (
            <div data-missing role="img" aria-label="Portrait placeholder" className="grid aspect-[4/5] w-full max-w-sm place-items-center rounded-2xl border border-dashed border-white/25 bg-[radial-gradient(90%_80%_at_50%_20%,rgb(79_140_255/0.22),transparent)] text-center">
              <span>
                <UserRound className="mx-auto size-16 text-accent-soft/80" aria-hidden="true" />
                <span className="mt-3 block text-sm text-muted">Portrait to be added</span>
              </span>
            </div>
          )}
          <div className="mt-4 max-w-sm">
            <ResourceRow href={profile.resume} label="Resume" icon={<FileDown />} pending="To be added" download />
            <ResourceRow href={profile.github} label="GitHub" icon={<GitHubIcon />} pending="To be added" />
            <ResourceRow href={profile.linkedin} label="LinkedIn" icon={<LinkedInIcon />} pending="To be added" />
          </div>
        </Reveal>
        <div>
          <PageHeader eyebrow="About" title={about.headline} />
          <Reveal>
            <div className="max-w-3xl space-y-4 text-lg leading-relaxed text-text/85">
              <p>{about.introduction}</p>
              <p>{about.background}</p>
            </div>
          </Reveal>
          <Reveal className="mt-8 grid gap-4 md:grid-cols-2" delay={0.08}>
            <Topic icon={<Sparkles />} title="Areas of interest">
              <ul className="flex flex-wrap gap-2">
                {about.interests.map((i) => <li key={i} className="tag">{i}</li>)}
              </ul>
            </Topic>
            <Topic icon={<Compass />} title="Development philosophy"><p className="leading-relaxed text-text/85">{about.philosophy}</p></Topic>
            <Topic icon={<Lightbulb />} title="How I approach problem-solving"><p className="leading-relaxed text-text/85">{about.problemSolving}</p></Topic>
            <Topic icon={<Package />} title="What I enjoy building"><p className="leading-relaxed text-text/85">{about.products}</p></Topic>
          </Reveal>
        </div>
      </div>
    </Page>
  )
}
