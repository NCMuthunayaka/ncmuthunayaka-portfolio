const http = require('node:http')
const { chromium } = require('@playwright/test')
const query = '{"profileCount":count(*[_type=="profile"]),"projects":*[_type=="project"]{title,"slug":slug.current,stage},"articleCount":count(*[_type=="post"])}'
const url = 'https://3ki1lb0f.api.sanity.io/v2025-02-19/data/query/production?perspective=published&query=' + encodeURIComponent(query)
;(async () => {
  const server = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end('<!doctype html><title>Local Sanity read check</title>') })
  let ownsServer = false
  let browser
  try {
    await new Promise((resolve, reject) => {
      server.once('error', error => error.code === 'EADDRINUSE' ? resolve() : reject(error))
      server.listen(5173, () => { ownsServer = true; resolve() })
    })
    browser = await chromium.launch({ headless: true, executablePath: process.env.BROWSER_EXECUTABLE || 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
    const page = await browser.newPage()
    for (const origin of ['http://localhost:5173', 'http://127.0.0.1:5173']) {
      await page.goto(origin, { timeout: 15000 })
      const result = await page.evaluate(async endpoint => {
        const response = await fetch(endpoint, { credentials: 'omit', signal: AbortSignal.timeout(15000) })
        if (!response.ok) throw new Error('Sanity HTTP ' + response.status)
        return (await response.json()).result
      }, url)
      console.log(JSON.stringify({ origin, result }))
    }
  } finally {
    if (browser) await browser.close()
    if (ownsServer) await new Promise(resolve => server.close(resolve))
  }
})().catch(error => { console.error(error.message); process.exitCode = 1 })
