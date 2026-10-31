import { Briefcase, Code2, House, LayoutGrid, Mail, UserRound, type LucideIcon } from 'lucide-react'

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

export const homeNav: NavItem = { href: '/', label: 'Home', icon: House }

/** Top navigation shows these; the sidebar adds Home in front. */
export const primaryNav: NavItem[] = [
  { href: '/projects', label: 'Projects', icon: LayoutGrid },
  { href: '/experience', label: 'Experience', icon: Briefcase },
  { href: '/tech-stack', label: 'Tech Stack', icon: Code2 },
  { href: '/about', label: 'About', icon: UserRound },
  { href: '/contact', label: 'Contact', icon: Mail },
]

export const allNav = [homeNav, ...primaryNav]

export const isActivePath = (pathname: string, href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))
