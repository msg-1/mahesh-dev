# MAHESH.DEV

A personal developer portfolio that behaves like a console dashboard: labelled sidebar navigation, a cinematic featured project that follows your selection, and full keyboard, touch, and controller control. Built with Next.js (App Router), React, TypeScript, Tailwind CSS, and Motion.

This is an original design inspired by console interaction patterns. It uses no console-maker logos, icons, or artwork.

## Setup

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # typecheck and production build
npm start          # serve the production build
npm run test:e2e   # Playwright suite; uses your installed Chrome
```

## Before you publish

Nothing below was invented. Each item shows a marked "To be added" state until you fill it in.

**`data/profile.ts`**
- [ ] `email`, `github`, `linkedin`
- [ ] `resume`: put the PDF in `public/`, e.g. `/Mahesh-Resume.pdf`
- [ ] `avatar`: put the portrait in `public/images/`
- [ ] `about`: draft copy written from your brief; rewrite it in your own voice

**`data/experience.ts`**
- [ ] `period`: employment dates
- [ ] `achievements`: only what you can verify and publicly share
- [ ] `contributions`: draft wording; confirm it

**`data/projects.ts`**
- [ ] AI Knowledge Assistant: `My role`, the specific technology stack, real screenshots, `Results and outcomes`, links. The technical explanation is draft copy, so correct anything that differs from your build
- [ ] PayPal Collections Platform: confirm you may publicly name PayPal, its product lines, and this application, and confirm the wording "React v7 to v8 migration"
- [ ] AI Learning Hub, Operations Console, Developer Toolkit: fill in the case study sections (each `missing` entry becomes real content by setting `body`, `items`, `steps`, or `tags`), then review their one-line descriptions

**`data/skills.ts`**
- [ ] Remove anything you could not confidently explain in an interview

**Environment** (copy `.env.example` to `.env.local`)
- [ ] `NEXT_PUBLIC_SITE_URL`: enables absolute social-share tags
- [ ] `NEXT_PUBLIC_CONTACT_ENDPOINT`: see "Contact form" below

## Routes

| Route | Page |
| --- | --- |
| `/` | Home: hero, featured project, selected work |
| `/projects` | Project library; `?selected=<id>` preselects a card |
| `/projects/<id>` | Case study, generated from `data/projects.ts` |
| `/experience` | Career timeline |
| `/tech-stack` | Skills; `?skill=<name>` highlights one |
| `/about` | Profile |
| `/contact` | Contact details and form |

## Editing content

All content lives in `data/`; components only present it.

To add a project, add an entry to `projects` in `data/projects.ts`. Its `id` becomes the URL. Use `caseStudyTemplate()` for a project with no details yet. Entries with `kind: 'career'` open the experience page and stay out of the library.

To add an earlier role, add an entry to `data/experience.ts`.

## Replacing artwork

Each project's `artwork` value is a filename prefix in `public/projects/art/`:

| File | Size | Used for |
| --- | --- | --- |
| `<name>-1920.webp`, `<name>-1280.webp` | 16:9 | Backgrounds. Keep the subject right of center and in the upper two-thirds |
| `<name>-card-640.webp`, `<name>-card-400.webp` | 16:10 | Cards |

Overwrite those files to use your own renders. If a file is missing, a gradient in the project's `accent` color appears instead.

The current artwork is rendered from the GLSL shaders in `scripts/artwork/scenes/`, with subject placement in `scripts/artwork/render.mjs`. Regenerate with `npm run art`, or `npm run art -- fintech-dashboard` for one scene. This needs Chrome and a GPU. Rendered files are committed, so normal builds never run it.

## Contact form

The form posts JSON (`{ name, email, subject, message }`) to `NEXT_PUBLIC_CONTACT_ENDPOINT`. Any service accepting that works, such as a Formspree form URL or your own API. Only a successful response is reported as sent.

With no endpoint set, the form tells visitors their message was not sent and keeps their text.

Spam protection is client-side: a hidden honeypot field and a minimum fill time. That stops simple bots; add server-side rate limiting or a CAPTCHA if spam gets through.

## Controls

| Keyboard | Controller | Action |
| --- | --- | --- |
| `←` `→` | D-pad or stick | Move through project cards |
| `↑` `↓` | D-pad or stick | Move between rows on the home page, or around the library grid |
| `Enter` | A | Open the selected item |
| `Esc` | B | Go back, or close an overlay |
| `Tab` | | Standard focus navigation |
| `/` or `Ctrl`/`⌘` `K` | | Search |

On touch: swipe or tap to select in the home row, and tap the selected card to open it. Library cards open on the first tap.

## Deployment

**Vercel:** import the repository; the defaults work. Set the environment variables in the dashboard. Every page is prerendered, so any Node host running `npm run build && npm start` also works.

## Project structure

```
app/              Routes and metadata
components/
  navigation/     AppShell, TopNavigation, SidebarNavigation, MobileNavigation, ProfileBadge
  home/           HomeHero, FeaturedProject, HintBar
  projects/       ProjectCard, ProjectCarousel, ProjectLibrary, CaseStudyLayout, SelectionIndicator
  experience/     ExperienceTimeline
  skills/         SkillCategory, TechStack
  about/          AboutSection
  contact/        ContactPanel, ContactForm
  search/         SearchDialog
  ui/             Page, PageTransition, ArtImage, Modal, Footer, ...
context/          Shared selection and controller state
data/             All content
hooks/            Console keys and controller input
lib/              Search, contact, artwork paths, navigation helpers
public/projects/  Artwork and previews
scripts/artwork/  Shader scenes and render pipeline
tests/            Playwright suite
```
