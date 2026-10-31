import type { Skill, SkillCategory as Category } from '@/types'

export function SkillCategory({ category, highlighted }: { category: Category; highlighted: string | null }) {
  return (
    <section aria-labelledby={`shelf-${category.id}`} className="panel h-full p-5">
      <h2 id={`shelf-${category.id}`} className="mb-4 text-lg font-semibold">{category.label}</h2>
      <ul className="grid grid-cols-2 gap-2.5">
        {category.skills.map((skill) => <SkillTile key={skill.name} skill={skill} highlighted={highlighted === skill.name} />)}
      </ul>
    </section>
  )
}

function SkillTile({ skill, highlighted }: { skill: Skill; highlighted: boolean }) {
  const Icon = skill.icon
  return (
    <li
      data-skill={skill.name}
      data-highlighted={highlighted || undefined}
      className={`group flex min-h-[5.5rem] flex-col justify-between gap-2 rounded-xl border p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-[0_0_20px_rgb(79_140_255/0.22)] ${
        highlighted ? 'border-accent-soft bg-accent/15 shadow-focus' : 'border-line bg-ink/40'
      }`}
    >
      {skill.logoPath ? (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-6 text-text/85 transition-colors group-hover:text-accent-soft">
          <path d={skill.logoPath} />
        </svg>
      ) : Icon ? (
        <Icon className="size-6 text-text/85 transition-colors group-hover:text-accent-soft" aria-hidden="true" />
      ) : null}
      <p className="text-sm leading-tight font-medium">{skill.name}</p>
    </li>
  )
}
