import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const root = new URL('../frontend/dist/', import.meta.url)
const routes = JSON.parse(await readFile(new URL('routes.json', root), 'utf8'))
const sitemap = await readFile(new URL('sitemap.xml', root), 'utf8')
const robots = await readFile(new URL('robots.txt', root), 'utf8')
for (const route of routes) {
  const html = await readFile(new URL(route.path.replace(/^\//, '') + (route.path === '/' ? '' : '/') + 'index.html', root), 'utf8')
  assert.ok(html.includes('<title>') && html.includes('property="og:title"'), route.path)
  assert.ok(html.includes('name="description"'), route.path)
  if (robots.includes('Disallow: /')) assert.ok(html.includes('noindex, nofollow'))
  else assert.ok(html.includes('rel="canonical"'), route.path)
}
if (!robots.includes('Disallow: /')) assert.equal((sitemap.match(/<loc>/g) || []).length, routes.length)
console.log(`Passed metadata and indexing checks for ${routes.length} generated routes.`)
