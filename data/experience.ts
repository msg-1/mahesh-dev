import type { ExperienceEntry } from '@/types'

/** Add earlier roles here, most recent first. Only public information; no internal details. */
export const experience: ExperienceEntry[] = [
  {
    id: 'implere-paypal',
    title: 'Senior Software Developer II',
    company: 'Implere',
    client: 'PayPal',
    period: null, // TODO: add once confirmed, e.g. '2023 to Present'
    overview:
      'Worked on an internal PayPal application that manages collections workflows across products including Global Pay Later (GPL), PayPal Customers (PPC), PayPal World Customers (PPWC), and Venmo.',
    technologies: ['React', 'Next.js', 'Redux', 'JavaScript', 'TypeScript', 'Python', 'PostgreSQL', 'Kraken.js', 'CI/CD'],
    responsibilities: [
      'Frontend feature development',
      'React v7 to v8 migration',
      'UI modernization',
      'Backend API development and integration',
      'Application maintenance and delivery',
      'CI/CD contributions',
    ],
    contributions: ['Contributed across the frontend and backend of the application', 'Helped move the interface onto a newer React version and a more modern UI'],
    achievements: [], // TODO: add only achievements you can verify and publicly share.
    caseStudyHref: '/projects/paypal-collections-platform',
  },
]
