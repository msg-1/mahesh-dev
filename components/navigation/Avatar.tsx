import { profile } from '@/data/profile'

/** Shows `profile.avatar` when set, and a monogram until then. */
export function Avatar({ className = '' }: { className?: string }) {
  if (profile.avatar) {
    return <img src={profile.avatar} alt="" className={`rounded-full object-cover ring-1 ring-white/20 ${className}`} />
  }
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 font-semibold text-white ring-1 ring-white/20 ${className}`}
    >
      {profile.name[0]}
    </span>
  )
}
