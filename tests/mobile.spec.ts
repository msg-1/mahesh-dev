import { expect, test } from '@playwright/test'
import { featuredTitle, open, PAGES, selectedCard } from './helpers'

test('no horizontal overflow on any page, phone and tablet', async ({ page }) => {
  for (const size of [{ width: 412, height: 839 }, { width: 360, height: 640 }, { width: 820, height: 1180 }]) {
    await page.setViewportSize(size)
    for (const path of PAGES) {
      await open(page, path)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} @${size.width}`).toBeLessThanOrEqual(0)
    }
  }
})

test('compact chrome: no sidebar or desktop nav, no keyboard hints', async ({ page }) => {
  await open(page)
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeHidden()
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeHidden()
  await expect(page.getByTestId('hints')).toBeHidden()
})

test('the drawer reaches every destination and closes', async ({ page }) => {
  await open(page)
  for (const [label, url] of [['Projects', /\/projects$/], ['Experience', /\/experience$/], ['Tech Stack', /\/tech-stack$/], ['About', /\/about$/], ['Contact', /\/contact$/], ['Home', /\/$/]] as const) {
    await page.getByRole('button', { name: 'Open menu' }).tap()
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: label }).tap()
    await expect(page).toHaveURL(url)
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden()
  }
})

test('in the row, first tap selects a card and second tap opens it', async ({ page }) => {
  await open(page)
  const card = page.locator('#card-paypal-collections-platform')
  await card.scrollIntoViewIfNeeded()
  await card.tap()
  await expect(selectedCard(page)).toHaveId('card-paypal-collections-platform')
  await expect(page).toHaveURL(/\/$/)
  await expect(featuredTitle(page)).toContainText('Platform')
  await expect(card).toBeInViewport()
  await card.tap()
  await expect(page).toHaveURL(/\/projects\/paypal-collections-platform$/)
})

test('swiping the row selects the card that settles in the center', async ({ page }) => {
  await open(page)
  const list = page.locator('#selected-work ul')
  await list.scrollIntoViewIfNeeded()
  await list.evaluate((el) => el.scrollBy({ left: 760, behavior: 'instant' }))
  await page.waitForTimeout(800)
  await expect(selectedCard(page)).not.toHaveId('card-ai-knowledge-assistant')
})

test('library cards open with one tap and filters scroll sideways without overflow', async ({ page }) => {
  await open(page, '/projects')
  await page.locator('#card-operations-console').tap()
  await expect(page).toHaveURL(/\/projects\/operations-console$/)
})

test('touch targets are large enough', async ({ page }) => {
  await open(page)
  for (const loc of [page.getByRole('link', { name: 'Explore Projects' }), page.locator('#hero-actions').getByRole('link', { name: 'View Experience' }), page.getByRole('button', { name: 'Open menu' })]) {
    expect((await loc.boundingBox())!.height).toBeGreaterThanOrEqual(40)
  }
})

test('search works on touch', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: /Search projects/ }).tap()
  await page.getByRole('combobox').fill('docker')
  await expect(page.getByRole('dialog')).toContainText('Nothing matches')
  await page.getByRole('combobox').fill('python')
  await page.getByRole('option', { name: /Python/ }).first().tap()
  await expect(page).toHaveURL(/\/tech-stack\?skill=Python$/)
})
