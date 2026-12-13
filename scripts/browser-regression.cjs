const { expect } = require('@playwright/test')
const { launchBrowser, browserName } = require('./test-browser.cjs')
const assert = require('node:assert/strict')
const AxeBuilder = require('@axe-core/playwright').default
const origin = process.env.BASE_URL || 'http://127.0.0.1:5173'
const project = { _id: 'test-project', id: 'test-project', title: 'Test project', slug: 'test-project', description: 'A test case study', category: 'Data tools', tags: ['Python'], improvements: ['More testing'], metrics: ['Verified test metric'], featured: true, stage: 'in-progress', contribution: 'Test contribution', result: 'Test result', repo: 'https://example.com/source' }
const block = (key, text, level = 1) => ({ _type: 'block', _key: key, style: 'normal', listItem: 'number', level, markDefs: [], children: [{ _type: 'span', _key: key + 's', text, marks: [] }] })
const fixture = { profile: { name: 'Test Owner', intro: 'Test profile introduction', availability: 'June 2027', skills: ['Python'] }, projects: [project], posts: [{ title: 'Test article', slug: 'test-article', excerpt: 'Test excerpt', body: [block('one', 'First item'), block('nested', 'Nested item', 2), block('two', 'Second item')] }], activities: [], faqs: [] }
;(async () => {
  const browser = await launchBrowser()
  console.log(`Portfolio regression browser: ${browserName}, ${browser.version()}`)
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
    const errors = []; page.on('pageerror', e => errors.push(e.message))
    let outage = false
    await page.route('**/*.api.sanity.io/**', route => outage ? route.abort() : route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ result: fixture }) }))
    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      for (const path of ['/', '/projects', '/projects/test-project', '/about', '/resume', '/contact', '/assistant', '/blog', '/blog/test-article', '/nope']) {
        await page.goto(origin + path)
        await page.getByText('Test Owner', { exact: true }).first().waitFor()
        assert.equal(await page.locator('main h1').count(), 1, path)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${width} ${path}`)
        if (width === 360 || width === 1280) {
          const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
          assert.deepEqual(report.violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) })), [], `accessibility: ${width} ${path}`)
        }
      }
    }
    await page.goto(origin + '/projects')
    await page.getByRole('button', { name: 'Data tools', exact: true }).click()
    assert.equal(await page.locator('.project-card').count(), 1)
    await page.getByText('Verified test metric', { exact: true }).waitFor()
    await page.goto(origin + '/blog/test-article')
    await page.locator('.article-body ol ol').waitFor()
    assert.equal(await page.locator('.article-body ol').count(), 2)
    const hostileText = '<img src=x onerror="window.injected=true">'
    const unsafeLinks = ['javascript:window.injected=true', 'data:text/html,<script>bad</script>', '//evil.test', '/\\evil.test']
    fixture.posts[0].body = [
      { _type: 'block', _key: 'hostile', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 'text', text: hostileText, marks: [] }] },
      { _type: 'codeBlock', _key: 'code', code: '<script>window.injected=true</script>' },
      ...unsafeLinks.map((href, i) => ({ _type: 'block', _key: `unsafe${i}`, style: 'normal', markDefs: [{ _type: 'link', _key: 'link', href }], children: [{ _type: 'span', _key: 'text', text: `Unsafe link ${i}`, marks: ['link'] }] })),
      { _type: 'block', _key: 'safe', style: 'normal', markDefs: [{ _type: 'link', _key: 'link', href: 'https://example.com/evidence' }], children: [{ _type: 'span', _key: 'text', text: 'Safe article source', marks: ['link'] }] },
    ]
    await page.reload()
    await expect(page.locator('.article-body')).toContainText(hostileText)
    await expect(page.locator('.article-body script, .article-body img')).toHaveCount(0)
    await expect(page.locator('.article-body a')).toHaveCount(1)
    await expect(page.getByRole('link', { name: 'Safe article source', exact: true })).toHaveAttribute('href', 'https://example.com/evidence')
    assert.equal(await page.evaluate(() => window.injected), undefined)
    await page.goto(origin + '/assistant')
    await page.getByRole('button', { name: 'What internship are you seeking?' }).waitFor()
    await page.getByLabel('Ask about the portfolio', { exact: true }).fill('When are you available?')
    await page.getByRole('button', { name: 'Ask', exact: true }).click()
    await page.locator('.assistant-panel [role=status]').getByText(/June 2027/).waitFor()
    let apiMode = 'success'
    await page.route('http://assistant.test/api/ask', route => route.fulfill({ status: apiMode === 'quota' ? 429 : 200, contentType: 'application/json', body: JSON.stringify(apiMode === 'malformed' ? { answer: null } : { answer: 'Grounded fixture answer', sources: [null, ...unsafeLinks.map(url => ({ title: 'Unsafe citation', url })), { title: 'Evidence', url: '/projects/test-project' }] }) }))
    const askApi = async () => {
      await page.getByLabel('Ask about the portfolio', { exact: true }).fill('Describe forecast evaluation')
      await page.getByRole('button', { name: 'Ask', exact: true }).click()
    }
    await askApi()
    await page.getByText('Grounded fixture answer', { exact: true }).waitFor()
    await page.getByRole('link', { name: 'Evidence', exact: true }).waitFor()
    await expect(page.getByRole('link', { name: 'Unsafe citation', exact: true })).toHaveCount(0)
    for (const mode of ['quota', 'malformed']) {
      apiMode = mode
      await askApi()
      await page.getByText('The assistant service is unavailable. Showing the available portfolio guidance.', { exact: true }).waitFor()
    }
    outage = true
    await page.goto(origin + '/projects/test-project')
    await page.getByRole('heading', { name: 'Project temporarily unavailable' }).waitFor()
    outage = false
    await page.getByRole('button', { name: 'Retry', exact: true }).click()
    await page.getByRole('heading', { name: 'Test project', exact: true }).waitFor()
    await page.setViewportSize({ width: 360, height: 900 })
    await page.getByRole('button', { name: 'Toggle navigation' }).click()
    await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Home', exact: true }).focus()
    await page.keyboard.press('Escape')
    assert.equal(await page.getByRole('button', { name: 'Toggle navigation' }).getAttribute('aria-expanded'), 'false')
    assert.equal(await page.getByRole('button', { name: 'Toggle navigation' }).evaluate(el => el === document.activeElement), true)
    await page.getByRole('button', { name: 'Open portfolio guide' }).click(); await page.keyboard.press('Escape')
    assert.equal(await page.locator('#companion-panel').count(), 0)
    assert.equal(await page.getByRole('button', { name: 'Open portfolio guide' }).evaluate(el => el === document.activeElement), true)
    assert.deepEqual(errors, [])
    console.log('Passed 30 fixture route/viewport checks, 20 axe accessibility scans, filters, metrics, nested numbered lists, availability alias, assistant API/quota/malformed responses, outage/retry, Escape focus restoration, and browser exception checks. Fixtures do not verify live CMS permissions or screen-reader usability.')
  } finally { await browser.close() }
})().catch(e => { console.error(e); process.exitCode = 1 })
