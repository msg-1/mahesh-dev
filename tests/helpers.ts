import { expect, type Page } from '@playwright/test'

export const PAGES = ['/', '/projects', '/experience', '/tech-stack', '/about', '/contact', '/projects/ai-knowledge-assistant', '/projects/paypal-collections-platform', '/projects/ai-learning-hub', '/projects/operations-console', '/projects/developer-toolkit']

export async function open(page: Page, path = '/', { allowFailedImages = false } = {}) {
  const problems: string[] = []
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('console', (m) => {
    if (m.type() !== 'error') return
    if (allowFailedImages && m.text().includes('Failed to load resource')) return
    problems.push(m.text())
  })
  await page.addInitScript(() => sessionStorage.setItem('mahesh-dev-booted', '1'))
  await page.goto(path)
  await expect(page.locator('main h1, main [id="home-title"]').first()).toBeVisible()
  // Wait for hydration, so key and click handlers are attached before the test acts.
  await page.waitForFunction(() => {
    const el = document.querySelector('header a')
    return el && Object.keys(el).some((k) => k.startsWith('__reactProps'))
  })
  return problems
}

export const featuredTitle = (page: Page) => page.locator('#featured h2').first()
export const selectedCard = (page: Page) => page.locator('.project-card[aria-current="true"]')
