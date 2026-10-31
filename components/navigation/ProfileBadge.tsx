import Link from 'next/link'
import { profile } from '@/data/profile'
import { Avatar } from './Avatar'

export function ProfileBadge({ className = '' }: { className?: string }) {
  return (
    <Link href="/about" className={`items-center gap-3 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-white/5 ${className}`} aria-label={`About ${profile.name}`}>
      <Avatar className="size-10" />
      <span className="hidden leading-tight min-[1200px]:block">
        <span className="block text-sm font-semibold">{profile.name}</span>
        <span className="block text-xs whitespace-nowrap text-muted">{profile.designation}</span>
      </span>
    </Link>
  )
}
