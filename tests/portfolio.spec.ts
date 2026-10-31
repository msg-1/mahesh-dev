import { expect, test } from '@playwright/test'
import { libraryProjects, projectHref, projects } from '../data/projects'
import { PAGES, featuredTitle, open, selectedCard } from './helpers'

const DESTINATIONS = [
  ['Home', '/'],
  ['Projects', '/projects'],
  ['Experience', '/experience'],
  ['Tech Stack', '/tech-stack'],
  ['About', '/about'],
  ['Contact', '/contact'],
] as const

test.describe('navigation', () => {
  for (const [label, href] of DESTINATIONS) {
    test(`sidebar reaches ${label} and marks it active`, async ({ page }) => {
      await open(page, label === 'Home' ? '/about' : '/')
      const rail = page.getByRole('navigation', { name: 'Sections' })
      const link = rail.getByRole('link', { name: label, exact: true })
      await expect(link).toBeVisible()
      await expect(link).toContainText(label) // the label is visible text, not just a tooltip
      await link.click()
      await expect(page).toHaveURL(new RegExp(`${href}$`))
      await expect(link).toHaveAttribute('aria-current', 'page')
      await expect(page.locator('main h1').first()).toBeVisible()
    })
  }

  for (const [label, href] of DESTINATIONS.slice(1)) {
    test(`top navigation reaches ${label}`, async ({ page }) => {
      await open(page)
      const top = page.getByRole('navigation', { name: 'Primary' })
      await top.getByRole('link', { name: label, exact: true }).click()
      await expect(page).toHaveURL(new RegExp(`${href}$`))
      await expect(top.getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page')
    })
  }

  test('both navs appear on every page, with Projects active on case studies', async ({ page }) => {
    for (const path of PAGES) {
      await open(page, path)
      await expect(page.getByRole('navigation', { name: 'Sections' }).getByRole('link')).toHaveCount(6)
      await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link')).toHaveCount(5)
      await expect(page.locator('main h1')).toHaveCount(1)
    }
    await open(page, '/projects/ai-knowledge-assistant')
    await expect(page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page')
  })

  test('sidebar supports up and down keys', async ({ page }) => {
    await open(page)
    const rail = page.getByRole('navigation', { name: 'Sections' })
    await rail.getByRole('link', { name: 'Home' }).focus()
    await page.keyboard.press('ArrowDown')
    await expect(rail.getByRole('link', { name: 'Projects' })).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(rail.getByRole('link', { name: 'Home' })).toBeFocused()
  })

  test('profile badge and logo navigate', async ({ page }) => {
    await open(page)
    await page.getByRole('link', { name: 'About Mahesh' }).click()
    await expect(page).toHaveURL(/\/about$/)
    await page.getByRole('link', { name: /MAHESH\.DEV, home/ }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('controller shortcut opens the controls overlay', async ({ page }) => {
    await open(page)
    await page.getByRole('button', { name: /controller controls/ }).click()
    const dialog = page.getByRole('dialog', { name: 'Controls' })
    await expect(dialog).toContainText('No controller detected')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('unknown pages get a useful 404', async ({ page }) => {
    const response = await page.goto('/nope')
    expect(response?.status()).toBe(404)
    await page.getByRole('link', { name: 'Back to Home' }).click()
    await expect(page).toHaveURL(/\/$/)
  })
})

test.describe('home', () => {
  test('shows the requested hero and featured content', async ({ page }) => {
    const problems = await open(page)
    const main = page.locator('main')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Building digital products that solve real problems.')
    await expect(main).toContainText('MAHESH.DEV')
    await expect(main).toContainText('Full-Stack Software Engineer')
    await expect(main).toContainText("I'm a full-stack engineer with experience building web applications")
    await expect(featuredTitle(page)).toContainText('AI Knowledge')
    await expect(main).toContainText('Upload documents, ask questions, and get accurate answers with source citations.')
    for (const tag of ['RAG & LLMs', 'Document Intelligence', 'Source Citations', 'Full-Stack Architecture']) await expect(main).toContainText(tag)
    await expect(page.locator('#selected-work .project-card')).toHaveCount(6)
    expect(problems).toEqual([])
  })

  test('hero actions go to the right pages', async ({ page }) => {
    await open(page)
    await page.getByRole('link', { name: 'Explore Projects' }).click()
    await expect(page).toHaveURL(/\/projects$/)
    await open(page)
    await page.locator('#hero-actions').getByRole('link', { name: 'View Experience' }).click()
    await expect(page).toHaveURL(/\/experience$/)
  })

  test('featured actions go to the right places', async ({ page }) => {
    await open(page)
    await page.locator('#featured-actions').getByRole('link', { name: 'View Case Study' }).click()
    await expect(page).toHaveURL(/\/projects\/ai-knowledge-assistant$/)
    await open(page)
    await page.locator('#featured-actions').getByRole('link', { name: 'Explore Project' }).click()
    await expect(page).toHaveURL(/\/projects\?selected=ai-knowledge-assistant$/)
    await expect(selectedCard(page)).toHaveId('card-ai-knowledge-assistant')
    await expect(page.locator('#card-ai-knowledge-assistant')).toBeFocused()
  })

  for (const project of projects) {
    test(`card opens the right view: ${project.title}`, async ({ page }) => {
      await open(page)
      await page.locator(`#card-${project.id}`).scrollIntoViewIfNeeded()
      await page.locator(`#card-${project.id}`).click()
      await expect(page).toHaveURL(new RegExp(`${projectHref(project)}$`))
      if (project.kind === 'project') await expect(page.locator('main h1')).toHaveText(project.title)
    })

    test(`selecting updates the feature: ${project.title}`, async ({ page }) => {
      await open(page)
      await page.locator('#featured').scrollIntoViewIfNeeded()
      await page.getByRole('button', { name: `Show ${project.title}` }).click()
      await expect(page.locator('#featured')).toContainText(project.description)
      await expect(selectedCard(page)).toHaveId(`card-${project.id}`)
    })
  }

  test('arrow keys drive the row; up and down move between rows; Enter opens; Esc returns to the same card', async ({ page }) => {
    await open(page)
    await page.keyboard.press('ArrowRight')
    await expect(selectedCard(page)).toHaveId('card-paypal-collections-platform')
    await expect(page.locator('#card-paypal-collections-platform')).toBeFocused()
    await expect(page.locator('#card-paypal-collections-platform')).toBeInViewport()
    await expect(featuredTitle(page)).toContainText('Platform')

    await page.keyboard.press('ArrowUp')
    await expect(page.locator('#featured-actions a').first()).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(page.locator('#hero-actions a').first()).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.locator('#featured-actions a').first()).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.locator('#card-paypal-collections-platform')).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/projects\/paypal-collections-platform$/)
    await page.keyboard.press('Escape')
    await expect(page).toHaveURL(/\/$/)
    await expect(selectedCard(page)).toHaveId('card-paypal-collections-platform')
    await expect(page.locator('#card-paypal-collections-platform')).toBeFocused()
  })

  test('selection stops at the ends and stays visible', async ({ page }) => {
    await open(page)
    await page.keyboard.press('ArrowLeft')
    await expect(selectedCard(page)).toHaveId(`card-${projects[0].id}`)
    for (let i = 0; i < 9; i++) await page.keyboard.press('ArrowRight')
    const last = page.locator(`#card-${projects.at(-1)!.id}`)
    await expect(selectedCard(page)).toHaveId(`card-${projects.at(-1)!.id}`)
    await expect(last).toBeInViewport({ ratio: 1 })
  })

  test('hovering a card selects it, and chevrons move and disable at the ends', async ({ page }) => {
    await open(page)
    await page.locator('#featured').scrollIntoViewIfNeeded()
    await page.locator('#card-operations-console').hover()
    await expect(selectedCard(page)).toHaveId('card-operations-console')
    await page.getByRole('button', { name: 'Previous project' }).click()
    await expect(selectedCard(page)).toHaveId('card-ai-learning-hub')
    await page.getByRole('button', { name: 'Show AI Knowledge Assistant' }).click()
    await expect(page.getByRole('button', { name: 'Previous project' })).toBeDisabled()
  })

  test('the row is one tab stop', async ({ page }) => {
    await open(page)
    await expect(page.locator('#selected-work .project-card[tabindex="0"]')).toHaveCount(1)
  })
})

test.describe('project library', () => {
  test('lists projects with thumbnail, description, category, tags, and action', async ({ page }) => {
    const problems = await open(page, '/projects')
    const cards = page.locator('main .project-card')
    await expect(cards).toHaveCount(libraryProjects.length)
    for (const p of libraryProjects) {
      const card = page.locator(`#card-${p.id}`)
      await expect(card).toContainText(p.title)
      await expect(card).toContainText(p.description)
      await expect(card).toContainText(p.category)
      await expect(card).toContainText('View project')
      await expect(card.locator('img')).toHaveCount(1)
    }
    expect(problems).toEqual([])
  })

  test('filters by each category', async ({ page }) => {
    await open(page, '/projects')
    for (const p of libraryProjects) {
      await page.getByRole('button', { name: p.category }).click()
      await expect(page.locator('main .project-card')).toHaveCount(1)
      await expect(page.locator(`#card-${p.id}`)).toBeVisible()
    }
    await page.getByRole('button', { name: 'All', exact: true }).click()
    await expect(page.locator('main .project-card')).toHaveCount(libraryProjects.length)
  })

  test('arrow keys move around the grid, Enter opens, Esc returns to the previous view', async ({ page }) => {
    await open(page, '/projects')
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('#card-paypal-collections-platform')).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(page.locator('#card-ai-knowledge-assistant')).toBeFocused()
    await page.keyboard.press('ArrowDown') // 3 columns at this width, so straight down
    await expect(page.locator('#card-operations-console')).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(page.locator('#card-ai-knowledge-assistant')).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('#card-ai-learning-hub')).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/projects\/ai-learning-hub$/)
    await page.keyboard.press('Escape')
    await expect(page).toHaveURL(/\/projects$/)
    await expect(page.locator('#card-ai-learning-hub')).toBeFocused()
  })

  test('Esc from a shared link goes up to the parent, staying on the site', async ({ page }) => {
    await open(page, '/projects/operations-console')
    await page.keyboard.press('Escape')
    await expect(page).toHaveURL(/\/projects$/)
    await page.keyboard.press('Escape')
    await expect(page).toHaveURL(/localhost:4173\/(projects\/operations-console)?$/)
  })

  for (const p of libraryProjects) {
    test(`clicking opens the right case study: ${p.title}`, async ({ page }) => {
      await open(page, '/projects')
      await page.locator(`#card-${p.id}`).click()
      await expect(page).toHaveURL(new RegExp(`/projects/${p.id}$`))
      await expect(page.locator('main h1')).toHaveText(p.title)
    })
  }
})

test.describe('case studies', () => {
  test('AI Knowledge Assistant has every requested section, and invents no results', async ({ page }) => {
    await open(page, '/projects/ai-knowledge-assistant')
    for (const title of ['Project overview', 'Problem statement', 'Goals', 'My role', 'Product screenshots', 'Key features', 'System architecture', 'RAG workflow', 'LLM integration', 'Document processing', 'Source citations', 'Technology stack', 'Engineering challenges', 'Results and outcomes']) {
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeAttached()
    }
    await expect(page.locator('#results [data-missing]')).toBeAttached()
    await expect(page.locator('#role [data-missing]')).toBeAttached()
    await expect(page.locator('main')).toContainText('Illustrative preview')
    await expect(page.locator('main')).not.toContainText(/\d+\s?%/)
  })

  test('PayPal platform states the supplied facts and marks what stays private', async ({ page }) => {
    await open(page, '/projects/paypal-collections-platform')
    const main = page.locator('main')
    for (const text of ['Global Pay Later (GPL)', 'PayPal Customers (PPC)', 'PayPal World Customers (PPWC)', 'Venmo', 'Senior Software Developer II at Implere', 'React v7 to v8 migration', 'UI modernization', 'Backend API development and integration', 'Application maintenance and delivery', 'CI/CD contributions', 'Kraken.js', 'PostgreSQL']) {
      await expect(main).toContainText(text)
    }
    await expect(main).toContainText('stay private')
    await expect(main).not.toContainText(/\d+\s?%/)
    await expect(page.locator('main img:not([src*="/projects/art/"])')).toHaveCount(0) // no product screenshots
  })

  for (const id of ['ai-learning-hub', 'operations-console', 'developer-toolkit']) {
    test(`${id} uses the template with marked placeholders`, async ({ page }) => {
      await open(page, `/projects/${id}`)
      await expect(page.locator('main [data-missing]')).toHaveCount(8)
      await expect(page.locator('main')).not.toContainText('Lorem')
    })
  }

  test('contents links jump to sections, and missing repo and demo are not links', async ({ page }) => {
    await open(page, '/projects/ai-knowledge-assistant')
    await page.getByRole('navigation', { name: 'On this page' }).getByRole('link', { name: 'RAG workflow' }).click()
    await expect(page).toHaveURL(/#rag$/)
    await expect(page.locator('#rag')).toBeInViewport()
    await expect(page.getByRole('link', { name: /GitHub repository|Live demo/ })).toHaveCount(0)
  })

  test('next project link works', async ({ page }) => {
    await open(page, '/projects/ai-knowledge-assistant')
    await page.getByRole('link', { name: /Next project/ }).click()
    await expect(page).toHaveURL(/\/projects\/paypal-collections-platform$/)
  })
})

test.describe('other pages', () => {
  test('experience shows supplied facts, marks missing dates and achievements, links to the case study', async ({ page }) => {
    await open(page, '/experience')
    const main = page.locator('main')
    for (const text of ['Senior Software Developer II', 'Implere', 'Client: PayPal', 'Project overview', 'Responsibilities', 'Technologies', 'Contributions', 'Key achievements']) await expect(main).toContainText(text)
    await expect(main.locator('[data-missing]')).toHaveCount(2)
    await expect(main).not.toContainText(/\b20\d\d\b/)
    await main.getByRole('link', { name: 'View case study' }).click()
    await expect(page).toHaveURL(/\/projects\/paypal-collections-platform$/)
  })

  test('tech stack lists the categories with no proficiency scores', async ({ page }) => {
    await open(page, '/tech-stack')
    for (const c of ['Frontend', 'Backend', 'Databases', 'Testing and Quality', 'Engineering Practices', 'AI Integration']) await expect(page.getByRole('heading', { name: c })).toBeVisible()
    await expect(page.locator('[data-skill]')).toHaveCount(24)
    await expect(page.locator('main')).not.toContainText('%')
    await expect(page.locator('progress, [role="progressbar"]')).toHaveCount(0)
  })

  test('about has the headline, topics, and portrait placeholder', async ({ page }) => {
    await open(page, '/about')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Engineer by craft. Product-minded by nature.')
    for (const t of ['Areas of interest', 'Development philosophy', 'How I approach problem-solving', 'What I enjoy building']) await expect(page.getByRole('heading', { name: t })).toBeVisible()
    await expect(page.getByRole('img', { name: 'Portrait placeholder' })).toBeVisible()
  })

  test('contact shows no fake details', async ({ page }) => {
    await open(page, '/contact')
    await expect(page.locator('main a[href^="mailto:"], main a[href*="linkedin"], main a[href*="github"]')).toHaveCount(0)
    await expect(page.locator('main')).toContainText('To be added')
  })
})

test.describe('search', () => {
  test('finds projects, skills, and experience', async ({ page }) => {
    await open(page)
    await page.getByRole('button', { name: /Search projects/ }).click()
    await page.getByRole('combobox').fill('venmo')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/projects\/paypal-collections-platform$/)

    await page.keyboard.press('/')
    await page.getByRole('combobox').fill('jest')
    await page.getByRole('option', { name: /Jest/ }).click()
    await expect(page).toHaveURL(/\/tech-stack\?skill=Jest$/)
    await expect(page.locator('[data-skill="Jest"]')).toHaveAttribute('data-highlighted', 'true')

    await page.keyboard.press('ControlOrMeta+k')
    await page.getByRole('combobox').fill('implere')
    await page.getByRole('option', { name: /Senior Software Developer II/ }).click()
    await expect(page).toHaveURL(/\/experience$/)
  })

  test('says when nothing matches; Esc closes it without leaving the page', async ({ page }) => {
    await open(page, '/about')
    await page.keyboard.press('/')
    await page.getByRole('combobox').fill('zzzz')
    await expect(page.getByRole('dialog')).toContainText('Nothing matches')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(page).toHaveURL(/\/about$/)
  })
})

test.describe('quality', () => {
  test('every internal link on every page resolves, and no page logs errors', async ({ page, request }) => {
    const seen = new Set<string>()
    for (const path of PAGES) {
      const problems = await open(page, path)
      expect(problems, path).toEqual([])
      const hrefs = await page.locator('a[href]').evaluateAll((els) => els.map((a) => a.getAttribute('href')!))
      for (const href of hrefs) {
        if (href.startsWith('#')) await expect(page.locator(href), `${path} ${href}`).toBeAttached()
        else {
          expect(href, path).toMatch(/^\//) // no external links until real ones are supplied
          seen.add(href)
        }
      }
    }
    expect(seen.size).toBeGreaterThan(8)
    for (const href of seen) expect((await request.get(href)).status(), href).toBe(200)
  })

  test('every page is prerendered with its content in the HTML', async ({ request }) => {
    const expected: Record<string, string> = {
      '/': 'Building digital products',
      '/projects': 'View project',
      '/experience': 'Senior Software Developer II',
      '/tech-stack': 'PostgreSQL',
      '/about': 'Engineer by craft',
      '/contact': 'Send Message',
      '/projects/paypal-collections-platform': 'Global Pay Later',
    }
    for (const [path, text] of Object.entries(expected)) expect(await (await request.get(path)).text(), path).toContain(text)
  })

  for (const [w, h] of [[1920, 1080], [1440, 900], [1366, 768], [1024, 768], [1280, 640]]) {
    test(`no overflow on any page at ${w}x${h}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: w, height: h } })
      const page = await context.newPage()
      for (const path of PAGES) {
        await open(page, path)
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0)
      }
      await open(page)
      await expect(page.locator('#hero-actions a').first()).toBeInViewport()
      await page.locator('#featured').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }))
      const copyBottom = await page.locator('#featured-actions').evaluate((e) => e.getBoundingClientRect().bottom)
      const rowTop = await page.locator('#card-ai-knowledge-assistant').evaluate((e) => e.getBoundingClientRect().top)
      expect(copyBottom).toBeLessThan(rowTop) // the copy never runs under the row
      await context.close()
    })
  }

  test('header controls do not collide at the narrowest desktop width', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 } })
    const page = await context.newPage()
    await open(page)
    const nav = await page.getByRole('navigation', { name: 'Primary' }).boundingBox()
    const search = await page.getByRole('button', { name: /Search projects/ }).boundingBox()
    expect(nav!.x + nav!.width).toBeLessThanOrEqual(search!.x)
    await context.close()
  })

  test('typing is never hijacked by console keys', async ({ page }) => {
    await open(page, '/contact')
    const name = page.getByLabel('Name')
    await name.fill('abc')
    await name.press('ArrowLeft')
    await name.press('/')
    await name.press('Escape')
    await expect(name).toHaveValue('ab/c')
    await expect(page).toHaveURL(/\/contact$/)
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('missing artwork falls back gracefully', async ({ page }) => {
    await page.route('**/*.webp', (route) => route.abort())
    const problems = await open(page, '/', { allowFailedImages: true })
    await expect(page.locator('.project-card [data-art-fallback]').first()).toBeAttached()
    expect(problems).toEqual([])
  })

  test('reduced motion skips the boot sequence and keeps everything usable', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.locator('.boot')).toHaveCount(0)
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Contact' }).click()
    await expect(page).toHaveURL(/\/contact$/)
    await context.close()
  })

  test('first visit plays the boot sequence once', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.boot')).toBeAttached()
    await expect(page.locator('.boot')).toHaveCount(0, { timeout: 4000 })
    await page.reload()
    await page.waitForTimeout(300)
    await expect(page.locator('.boot')).toHaveCount(0)
  })

  test('a controller can navigate, select, and go back', async ({ page }) => {
    await page.addInitScript(() => {
      const state = { buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })), axes: [0, 0, 0, 0] }
      Object.assign(window, { __pad: state })
      navigator.getGamepads = () => [state as unknown as Gamepad]
    })
    await open(page)
    await page.evaluate(() => window.dispatchEvent(new Event('gamepadconnected')))
    await expect(page.getByTestId('hints').locator('kbd').nth(2)).toHaveText('A')

    const tap = async (i: number) => {
      const set = (pressed: boolean) => page.evaluate(([b, v]) => { (window as never as { __pad: { buttons: { pressed: boolean }[] } }).__pad.buttons[b as number].pressed = v as boolean }, [i, pressed])
      await set(true)
      await page.waitForTimeout(60)
      await set(false)
      await page.waitForTimeout(60)
    }
    await tap(15) // d-pad right: exactly one step, not two
    await expect(selectedCard(page)).toHaveId('card-paypal-collections-platform')
    await tap(0) // A
    await expect(page).toHaveURL(/\/projects\/paypal-collections-platform$/)
    await tap(1) // B
    await expect(page).toHaveURL(/\/$/)
    await expect(selectedCard(page)).toHaveId('card-paypal-collections-platform')
  })
})
