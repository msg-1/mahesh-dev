import { BrainCircuit, Bug, Database, FlaskConical, GitPullRequest, MessagesSquare, Network, Plug, Search, Workflow } from 'lucide-react'
import {
  siCypress,
  siExpress,
  siGit,
  siJavascript,
  siJest,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPython,
  siReact,
  siRedux,
  siTypescript,
} from 'simple-icons'
import type { SkillCategory } from '@/types'

/** Only list what you can confidently explain and demonstrate. */
export const skillCategories: SkillCategory[] = [
  {
    id: 'frontend',
    label: 'Frontend',
    skills: [
      { name: 'JavaScript', logoPath: siJavascript.path },
      { name: 'React', logoPath: siReact.path },
      { name: 'TypeScript', logoPath: siTypescript.path },
      { name: 'Next.js', logoPath: siNextdotjs.path },
      { name: 'Redux', logoPath: siRedux.path },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    skills: [
      { name: 'Node.js', logoPath: siNodedotjs.path },
      { name: 'Express.js', logoPath: siExpress.path },
      { name: 'Python', logoPath: siPython.path },
      { name: 'REST APIs', icon: Plug },
    ],
  },
  {
    id: 'databases',
    label: 'Databases',
    skills: [
      { name: 'PostgreSQL', logoPath: siPostgresql.path },
      { name: 'MongoDB', logoPath: siMongodb.path },
      { name: 'SQL', icon: Database },
    ],
  },
  {
    id: 'testing',
    label: 'Testing and Quality',
    skills: [
      { name: 'Playwright', icon: FlaskConical },
      { name: 'Jest', logoPath: siJest.path },
      { name: 'Cypress', logoPath: siCypress.path },
    ],
  },
  {
    id: 'practices',
    label: 'Engineering Practices',
    skills: [
      { name: 'Git', logoPath: siGit.path },
      { name: 'API integration', icon: Plug },
      { name: 'Debugging', icon: Bug },
      { name: 'CI/CD', icon: GitPullRequest },
      { name: 'Application architecture', icon: Workflow },
    ],
  },
  {
    id: 'ai',
    label: 'AI Integration',
    skills: [
      { name: 'LLM APIs', icon: BrainCircuit },
      { name: 'Retrieval-Augmented Generation concepts', icon: Search },
      { name: 'Prompt design', icon: MessagesSquare },
      { name: 'AI application integration', icon: Network },
    ],
  },
]
