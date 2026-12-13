const browsers = require('@playwright/test')
const browserName = process.env.TEST_BROWSER || 'chromium'
if (!['chromium', 'firefox', 'webkit'].includes(browserName)) {
  throw new Error('TEST_BROWSER must be chromium, firefox, or webkit')
}
module.exports = {
  browserName,
  launchBrowser: () => browsers[browserName].launch({
    headless: true,
    ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}),
  }),
}
