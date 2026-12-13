const { expect } = require('@playwright/test')
const { launchBrowser, browserName } = require('./test-browser.cjs')
const assert = require('node:assert/strict')
const origin = process.env.BASE_URL || 'http://127.0.0.1:5173'
const fixture = { profile: { name: 'Test Owner' }, projects: [{ id: 'evidence', slug: 'evidence', title: 'Published evidence' }], posts: [], activities: [], faqs: [] }

;(async () => {
  const browser = await launchBrowser()
  console.log(`Assistant regression browser: ${browserName}, ${browser.version()}`)
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 900 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
    // Observe the real fetch signal without replacing fetch or its cancellation behavior.
    await page.addInitScript(() => {
      window.assistantAborts = 0
      const original = window.fetch
      window.fetch = (input, options) => {
        if (String(input).includes('assistant.test/api/ask')) {
          options.signal.addEventListener('abort', () => window.assistantAborts++, { once: true })
        }
        return original(input, options)
      }
    })
    const now = new Date('2026-01-01T00:00:00Z')
    await page.clock.install({ time: now })
    await page.clock.pauseAt(now)
    let outage = false
    await page.route('**/*.api.sanity.io/**', route => outage ? route.abort() : route.fulfill({ json: { result: fixture } }))
    const pending = []
    await page.route('http://assistant.test/api/ask', route => { pending.push(route) })
    await page.goto(origin + '/assistant')
    await page.getByText('Test Owner', { exact: true }).first().waitFor()
    const status = page.locator('.assistant-panel [role=status]')
    const ask = async () => {
      await page.getByLabel('Ask about the portfolio', { exact: true }).fill('Describe forecast evaluation')
      await page.getByRole('button', { name: 'Ask', exact: true }).click()
      await expect(status).toContainText('Checking approved answers')
    }
    await ask()
    await expect.poll(() => pending.length).toBe(1)
    await page.clock.fastForward(5000)
    await expect(status).toContainText('The service may be waking up')
    await page.clock.fastForward(10000)
    await expect(status).toContainText('The assistant service is unavailable')
    await expect(page.getByRole('button', { name: 'Ask', exact: true })).toBeEnabled()
    assert.equal(await page.evaluate(() => window.assistantAborts), 1)
    await pending.shift().fulfill({ json: { answer: 'Expired answer', sources: [] } })
    await expect(status).not.toContainText('Expired answer')

    await ask()
    await expect.poll(() => pending.length).toBe(1)
    await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Projects', exact: true }).click()
    await expect(page.locator('.assistant-panel')).toHaveCount(0)
    assert.equal(await page.evaluate(() => window.assistantAborts), 2)
    await page.clock.fastForward(15000)
    await pending.shift().fulfill({ json: { answer: 'Abandoned answer', sources: [] } })
    await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Assistant', exact: true }).click()
    await expect(status).toBeEmpty()
    await ask()
    await expect.poll(() => pending.length).toBe(1)
    await pending.shift().fulfill({ json: { answer: 'New request succeeded', sources: [] } })
    await expect(status).toContainText('New request succeeded')

    // Unpublishing the source must remove an already displayed answer.
    fixture.projects = []
    await page.clock.fastForward(60000)
    await expect(status).toBeEmpty()
    // Start just before the next CMS poll so the update precedes the API timeout.
    await page.clock.fastForward(59000)
    await ask()
    await expect.poll(() => pending.length).toBe(1)
    fixture.profile.name = 'Updated Owner'
    await page.clock.fastForward(1000)
    await page.getByText('Updated Owner', { exact: true }).first().waitFor()
    await expect(status).toBeEmpty()
    assert.equal(await page.evaluate(() => window.assistantAborts), 3)
    await pending.shift().fulfill({ json: { answer: 'Stale content answer', sources: [] } })
    await expect(status).toBeEmpty()
    await ask()
    await expect.poll(() => pending.length).toBe(1)
    await pending.shift().fulfill({ json: { answer: 'Updated content answer', sources: [] } })
    await expect(status).toContainText('Updated content answer')
    outage = true
    await page.clock.fastForward(60000)
    await expect(status).toBeEmpty()
    await expect(page.getByRole('button', { name: 'What internship are you seeking?' })).toHaveCount(0)
    outage = false
    await page.clock.fastForward(60000)
    await page.getByRole('button', { name: 'What internship are you seeking?' }).waitFor()
    assert.deepEqual(errors, [])
    console.log('Passed assistant wake, timeout, late response, navigation cancellation, retry, unpublish, content-update cancellation, and CMS outage/recovery checks.')
  } finally { await browser.close() }
})().catch(error => { console.error(error); process.exitCode = 1 })
