import { Bot, Boxes, CircuitBoard, FileSearch, GitBranch, Layers, LayoutDashboard, Network, Quote, Route, ServerCog, Sparkles, TerminalSquare, Wand2, Wallet, Workflow } from 'lucide-react'
import type { CaseStudySection, Project } from '@/types'

export type ProjectId = string

/** The reusable case study template: every heading is present and clearly marked until real content is supplied. */
function caseStudyTemplate(): CaseStudySection[] {
  return [
    { id: 'overview', title: 'Project overview', missing: 'A summary of what this project is.' },
    { id: 'problem', title: 'Problem statement', missing: 'The problem it addresses, and for whom.' },
    { id: 'role', title: 'My role', missing: 'What I owned on this project.' },
    { id: 'features', title: 'Key features', missing: 'The main capabilities.' },
    { id: 'architecture', title: 'System architecture', missing: 'How the system is put together.' },
    { id: 'stack', title: 'Technology stack', missing: 'The technologies used.' },
    { id: 'challenges', title: 'Engineering challenges', missing: 'The hard parts and how they were approached.' },
    { id: 'results', title: 'Results and outcomes', missing: 'Verified outcomes only.' },
  ]
}

const TEMPLATE_NOTICE = 'This case study is still being written, so its sections are marked until the details are ready.'

/** The order here is the order of the Selected Work row. The first entry is the default feature. */
export const projects: Project[] = [
  {
    id: 'ai-knowledge-assistant',
    title: 'AI Knowledge Assistant',
    category: 'AI / GenAI',
    kind: 'project',
    artwork: 'ai-knowledge-assistant',
    artworkAlt: 'A person in an armchair facing a wall-sized assistant interface in a high-rise lounge at dusk.',
    accent: '#3f6fd8',
    description: 'Upload documents, ask questions, and get accurate answers with source citations. Built with RAG, LLMs and a modern full-stack architecture.',
    chips: [
      { label: 'RAG & LLMs', icon: CircuitBoard },
      { label: 'Document Intelligence', icon: FileSearch },
      { label: 'Source Citations', icon: Quote },
      { label: 'Full-Stack Architecture', icon: Layers },
    ],
    technologies: ['RAG', 'LLM APIs', 'Full-stack'],
    links: { github: null, demo: null },
    notice: 'The interface shown here is an illustrative preview. Links, product screenshots, and measured results will be added as they are ready to share.',
    caseStudy: [
      {
        id: 'overview',
        title: 'Project overview',
        body: ['AI Knowledge Assistant lets people upload documents, ask questions in plain language, and get answers with citations pointing back to the source. It combines retrieval-augmented generation (RAG) and large language models in a full-stack web application.'],
      },
      {
        id: 'problem',
        title: 'Problem statement',
        body: ['Useful knowledge is often buried in long documents. Keyword search finds words rather than answers, and a general chatbot cannot see the documents that matter and cannot show where an answer came from.'],
      },
      {
        id: 'goals',
        title: 'Goals',
        items: ['Answer questions from the user’s own documents', 'Show the source behind every answer, so it can be checked', 'Keep the experience simple enough to use without any setup knowledge'],
      },
      { id: 'role', title: 'My role', missing: 'What I owned on this project.' },
      {
        id: 'screenshots',
        title: 'Product screenshots',
        image: {
          src: '/projects/ai-knowledge-assistant-preview.webp',
          alt: 'Illustrative interface with a document navigation sidebar, a question box, and a list of source documents.',
          caption: 'Illustrative preview of the interface with sample content, not a screenshot of production data.',
        },
      },
      {
        id: 'features',
        title: 'Key features',
        items: ['Document upload', 'Natural-language questions', 'Answers grounded in the uploaded content', 'Source citations for each answer'],
      },
      {
        id: 'architecture',
        title: 'System architecture',
        body: ['A web client talks to an API layer, which coordinates retrieval and the model call. Keeping retrieval behind its own boundary means chunking and ranking can change without touching the interface.'],
        steps: ['Web client', 'API layer', 'Retrieval service', 'Vector index', 'LLM provider'],
      },
      {
        id: 'rag',
        title: 'RAG workflow',
        body: ['RAG answers from retrieved text instead of from the model’s memory alone. The question is matched against the document index, and the best passages are given to the model as context.'],
        steps: ['Question', 'Embed query', 'Retrieve passages', 'Build prompt', 'Generate answer', 'Attach citations'],
      },
      {
        id: 'llm',
        title: 'LLM integration',
        body: ['The model receives the question together with the retrieved passages, and is instructed to answer from that context. Its role is to synthesize an answer; the retrieval step decides what evidence it sees.'],
      },
      {
        id: 'documents',
        title: 'Document processing',
        body: ['Before a document can be searched, its text is extracted, split into chunks, and converted to embeddings for the index. Each chunk keeps a reference to where it came from, which is what makes citations possible.'],
        steps: ['Upload', 'Extract text', 'Chunk', 'Embed', 'Index'],
      },
      {
        id: 'citations',
        title: 'Source citations',
        body: ['Every answer carries references to the passages it was generated from, so a reader can verify it against the original document instead of taking the model’s word for it.'],
      },
      {
        id: 'stack',
        title: 'Technology stack',
        tags: ['RAG', 'LLM APIs', 'Full-stack web application'],
        missing: 'The specific frameworks, databases, and model providers.',
      },
      {
        id: 'challenges',
        title: 'Engineering challenges',
        items: [
          'Retrieval quality: the right passage matters more than the model that summarizes it',
          'Keeping answers grounded, and saying so when the documents do not contain an answer',
          'Chunking documents so each piece keeps enough context to be useful',
        ],
      },
      { id: 'results', title: 'Results and outcomes', missing: 'Verified outcomes only. No results are claimed until they can be backed up.' },
    ],
  },
  {
    id: 'paypal-collections-platform',
    title: 'PayPal Collections Platform',
    category: 'FinTech',
    kind: 'project',
    status: 'Client project',
    artwork: 'fintech-dashboard',
    artworkAlt: 'A brushed gold payment card floating above a night skyline of glowing data columns. Abstract artwork, not a product screen.',
    accent: '#a97c2d',
    description: 'An internal PayPal application that manages collections workflows across products including Global Pay Later, PayPal Customers, PayPal World Customers, and Venmo.',
    chips: [
      { label: 'Collections Workflows', icon: Workflow },
      { label: 'React Migration', icon: Sparkles },
      { label: 'Backend APIs', icon: ServerCog },
    ],
    technologies: ['React', 'Next.js', 'Redux', 'TypeScript', 'Python', 'PostgreSQL'],
    links: { github: null, demo: null },
    notice: 'This is confidential client work. It is described at a high level using only shareable information, with no internal screens, data, metrics, or business outcomes.',
    caseStudy: [
      {
        id: 'overview',
        title: 'Project overview',
        body: ['The PayPal Collections Management Platform is an internal PayPal application that manages collections workflows across several products.'],
        items: ['Global Pay Later (GPL)', 'PayPal Customers (PPC)', 'PayPal World Customers (PPWC)', 'Venmo'],
      },
      { id: 'role', title: 'My role', body: ['Senior Software Developer II at Implere, working on the PayPal client project.'] },
      {
        id: 'responsibilities',
        title: 'Responsibilities',
        items: ['Frontend feature development', 'React v7 to v8 migration', 'UI modernization', 'Backend API development and integration', 'Application maintenance and delivery', 'CI/CD contributions'],
      },
      {
        id: 'stack',
        title: 'Technology stack',
        tags: ['React', 'Next.js', 'Redux', 'JavaScript', 'TypeScript', 'Python', 'PostgreSQL', 'Kraken.js', 'CI/CD'],
      },
      {
        id: 'confidentiality',
        title: 'What is not shown',
        body: ['Internal screenshots, architecture details, customer data, performance metrics, and business outcomes stay private, as this is an internal application.'],
      },
    ],
  },
  {
    id: 'ai-learning-hub',
    title: 'AI Learning Hub',
    category: 'Education Technology',
    kind: 'project',
    status: 'Concept',
    artwork: 'ai-learning-hub',
    artworkAlt: 'A lone figure stands in a vaulted library of luminous books, facing a brilliant light at the far end.',
    accent: '#6b52c9',
    description: 'A learning platform concept with an AI tutor that explains topics and guides practice.',
    chips: [
      { label: 'AI Tutor', icon: Bot },
      { label: 'Learning Paths', icon: Route },
    ],
    technologies: [],
    links: { github: null, demo: null },
    notice: TEMPLATE_NOTICE,
    caseStudy: caseStudyTemplate(),
  },
  {
    id: 'operations-console',
    title: 'Operations Console',
    category: 'Enterprise SaaS',
    kind: 'project',
    status: 'Concept',
    artwork: 'operations-console',
    artworkAlt: 'A control room with a curved wall of charts and dashboards above a mirrored floor.',
    accent: '#2f79a8',
    description: 'An enterprise operations console concept that brings queues, workflows, and system health into one place.',
    chips: [
      { label: 'Enterprise UI', icon: LayoutDashboard },
      { label: 'Workflow Tools', icon: Boxes },
    ],
    technologies: [],
    links: { github: null, demo: null },
    notice: TEMPLATE_NOTICE,
    caseStudy: caseStudyTemplate(),
  },
  {
    id: 'developer-toolkit',
    title: 'Developer Toolkit',
    category: 'Developer Tools',
    kind: 'project',
    status: 'Concept',
    artwork: 'developer-productivity-toolkit',
    artworkAlt: 'Precision-machined gears mesh in front of a soft wall of source code.',
    accent: '#25847f',
    description: 'A toolkit concept for automating the repetitive parts of everyday engineering work.',
    chips: [
      { label: 'CLI Tooling', icon: TerminalSquare },
      { label: 'CI/CD Automation', icon: GitBranch },
      { label: 'AI Assistance', icon: Wand2 },
    ],
    technologies: [],
    links: { github: null, demo: null },
    notice: TEMPLATE_NOTICE,
    caseStudy: caseStudyTemplate(),
  },
  {
    id: 'professional-experience',
    title: 'Professional Experience',
    category: 'Career Journey',
    kind: 'career',
    artwork: 'professional-experience',
    artworkAlt: 'A lone figure on a mountain summit looks out over ridgelines at sunset.',
    accent: '#a0486d',
    description: 'Frontend and full-stack engineering, most recently as a Senior Software Developer II at Implere on a PayPal client project.',
    chips: [
      { label: 'Enterprise React', icon: Network },
      { label: 'Backend APIs', icon: ServerCog },
      { label: 'Fintech', icon: Wallet },
    ],
    technologies: [],
    links: { github: null, demo: null },
    caseStudy: [],
  },
]

export const DEFAULT_PROJECT_ID = projects[0].id
export const libraryProjects = projects.filter((p) => p.kind === 'project')
export const projectCategories = [...new Set(libraryProjects.map((p) => p.category))]

export const projectHref = (p: Project) => (p.kind === 'career' ? '/experience' : `/projects/${p.id}`)
export const actionLabel = (p: Project) => (p.kind === 'career' ? 'View experience' : 'View project')
