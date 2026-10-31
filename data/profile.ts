import type { OptionalUrl } from '@/types'

/**
 * Everything personal lives here. `null` means "not supplied yet": the site shows a marked
 * "coming soon" state rather than a fake or broken link. See the checklist in the README.
 */
export const profile = {
  name: 'Mahesh',
  brand: 'MAHESH.DEV',
  title: 'Full-Stack Software Engineer',
  designation: 'Full-Stack Engineer',
  tagline: 'Building ideas into reality',

  home: {
    headline: 'Building digital products that solve real problems.',
    description:
      "I'm a full-stack engineer with experience building web applications, fintech products, backend APIs and practical AI-powered solutions.",
  },

  // TODO: add these before publishing.
  avatar: null as OptionalUrl, // e.g. '/images/mahesh.webp' in public/
  email: null as string | null,
  github: null as OptionalUrl,
  linkedin: null as OptionalUrl,
  resume: null as OptionalUrl, // e.g. '/Mahesh-Resume.pdf' in public/

  // TODO: draft copy, written from your brief. Rewrite it in your own voice.
  about: {
    headline: 'Engineer by craft. Product-minded by nature.',
    introduction:
      "I'm Mahesh, a full-stack software engineer. I build web applications end to end, from the interface people use to the APIs and data behind it.",
    background:
      'My work spans frontend and full-stack development, most recently as a Senior Software Developer II at Implere on a PayPal client project, working with React, Next.js, Redux, TypeScript, Python, and PostgreSQL.',
    interests: ['AI application engineering', 'Developer productivity', 'System design', 'Modern software architecture'],
    philosophy:
      'Software should be clear before it is clever. I favor simple designs, readable code, and tests that catch real problems, because other people have to live with what I build.',
    problemSolving:
      'I start by making sure I understand the actual problem and who has it. Then I work in small steps that can be checked, and I debug from evidence instead of guesses.',
    products:
      'I enjoy building practical products that make someone’s work easier: internal tools, financial workflows, and AI features that are useful and can be trusted.',
  },
}
