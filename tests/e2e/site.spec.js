import { expect, test } from '@playwright/test'
import { pages } from '../../src/content/pages.js'

test.beforeEach(async ({ page }) => {
  // Tests don't depend on the weather.
  await page.route(/open-meteo\.com|swpc\.noaa\.gov/, (route) => route.abort())
})

for (const [path, { title }] of Object.entries(pages)) {
  test(`${path} opens without errors`, async ({ page }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(path)
    await expect(page).toHaveTitle(title)
    await expect(page.locator('h1')).toBeAttached()
    const sideways = await page.evaluate(() => {
      window.scrollTo(200, 0)
      return window.scrollX
    })
    expect(sideways).toBe(0)
    expect(errors).toEqual([])
  })
}

test('the home page offers every project, with or without WebGL', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.forest')).toHaveAttribute('data-state', /ready|failed/, { timeout: 45_000 })
  await expect(page.locator('.stops a')).toHaveCount(6)
  await expect(page.getByRole('link', { name: 'Skip the walk' })).toBeVisible()
})

test('a project opens from the list, at the top of its page', async ({ page }) => {
  await page.goto('/projects')
  const link = page.locator('.work a').nth(2)
  await link.scrollIntoViewIfNeeded()
  await link.click()
  await expect(page).toHaveURL('/projects/opensound')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('OpenSound')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

test('an unknown address explains itself', async ({ page }) => {
  await page.goto('/projects/nothing-here')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
})

test('the noise control demo shows the right bytes', async ({ page }) => {
  await page.goto('/projects/opensound')
  const command = page.locator('.frameGroup[data-command] dd')
  await expect(command).toHaveText('68170101000114')
  await page.getByRole('button', { name: 'Ambient sound' }).click()
  await expect(command).toHaveText('6817010101010c')
})

test('the cafeteria can be played', async ({ page }) => {
  await page.goto('/projects/cafeteria-simulator')
  await page.locator('.cafeteria').scrollIntoViewIfNeeded()
  await expect(page.locator('.cafeteriaTop p').last()).not.toHaveText('11:00', { timeout: 20_000 })
  await page.getByRole('button', { name: 'Pause' }).click()
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
})

test.describe('contact form', () => {
  const fill = async (page) => {
    await page.goto('/contact')
    await page.getByLabel('Your name').fill('Aino')
    await page.getByLabel('Your email').fill('aino@example.com')
    await page.getByLabel('Message').fill('Hello')
    await page.getByRole('button', { name: 'Send message' }).click()
  }

  test('sends a message and raises the flag', async ({ page }) => {
    let sent
    await page.route('https://api.web3forms.com/submit', (route) => {
      sent = route.request().postDataJSON()
      return route.fulfill({ json: { success: true } })
    })
    await fill(page)
    await expect(page.getByRole('heading', { name: 'Message sent' })).toBeVisible()
    await expect(page.locator('.mailbox')).toHaveAttribute('data-sent', 'true')
    expect(sent).toMatchObject({ name: 'Aino', email: 'aino@example.com', message: 'Hello' })
  })

  test('keeps the message when sending fails', async ({ page }) => {
    await page.route('https://api.web3forms.com/submit', (route) => route.abort())
    await fill(page)
    await expect(page.getByText('didn’t go through')).toBeVisible()
    await expect(page.getByLabel('Message')).toHaveValue('Hello')
  })
})
