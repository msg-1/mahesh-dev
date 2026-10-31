import { expect, test, type Page } from '@playwright/test'
import { open } from './helpers'

const fill = async (page: Page) => {
  await page.getByLabel('Name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Subject').fill('Hello there')
  await page.getByLabel('Message').fill('I would like to talk about a project.')
}

test('without a backend the form says nothing was sent and keeps the text', async ({ page }) => {
  await open(page, '/contact')
  await fill(page)
  await page.getByRole('button', { name: 'Send Message' }).click()
  await expect(page.locator('[data-notice="error"]')).toContainText('Your message was not sent')
  await expect(page.locator('[data-notice="success"]')).toHaveCount(0)
  await expect(page.getByLabel('Message')).toHaveValue(/talk about/)
})

test('invalid fields are announced and the first one is focused', async ({ page }) => {
  await open(page, '/contact')
  await page.getByRole('button', { name: 'Send Message' }).click()
  const name = page.getByLabel('Name')
  await expect(name).toBeFocused()
  await expect(name).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('#contact-name-error')).toHaveText('Please enter your name.')
  await expect(page.locator('#contact-message-error')).toBeVisible()
  await page.getByLabel('Email').fill('not-an-email')
  await page.getByLabel('Email').blur()
  await expect(page.locator('#contact-email-error')).toHaveText('Please enter a valid email address.')
  await name.fill('Ada')
  await expect(page.locator('#contact-name-error')).toHaveCount(0)
})

test.describe('with a backend configured', () => {
  test.use({ baseURL: 'http://localhost:4174' })

  test('success clears the form after the service accepts it', async ({ page }) => {
    let body: unknown
    await page.route('https://forms.example.test/contact', async (route) => {
      body = route.request().postDataJSON()
      await route.fulfill({ status: 200, json: { ok: true }, headers: { 'access-control-allow-origin': '*' } })
    })
    await open(page, '/contact')
    await fill(page)
    await page.waitForTimeout(2600)
    await page.getByRole('button', { name: 'Send Message' }).click()
    await expect(page.locator('[data-notice="success"]')).toContainText('Message sent')
    expect(body).toEqual({ name: 'Ada Lovelace', email: 'ada@example.com', subject: 'Hello there', message: 'I would like to talk about a project.' })
    await expect(page.getByLabel('Name')).toHaveValue('')
  })

  test('a service failure is reported and the text is kept', async ({ page }) => {
    await page.route('https://forms.example.test/contact', (route) => route.fulfill({ status: 500, headers: { 'access-control-allow-origin': '*' } }))
    await open(page, '/contact', { allowFailedImages: true })
    await fill(page)
    await page.waitForTimeout(2600)
    await page.getByRole('button', { name: 'Send Message' }).click()
    await expect(page.locator('[data-notice="error"]')).toContainText('Your message was not sent')
    await expect(page.getByLabel('Message')).toHaveValue(/talk about/)
  })

  test('spam protection stops instant submissions and honeypot fills', async ({ page }) => {
    let posted = false
    await page.route('https://forms.example.test/contact', (route) => {
      posted = true
      return route.fulfill({ status: 200, json: {}, headers: { 'access-control-allow-origin': '*' } })
    })
    await open(page, '/contact')
    await fill(page)
    await page.getByRole('button', { name: 'Send Message' }).click()
    await expect(page.locator('[data-notice="error"]')).toContainText('very quick')
    await page.waitForTimeout(2600)
    await page.locator('input[name="company"]').evaluate((el: HTMLInputElement) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, 'Spam Inc')
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await page.getByRole('button', { name: 'Send Message' }).click()
    await expect(page.locator('[data-notice="error"]')).toBeVisible()
    expect(posted).toBe(false)
  })
})
