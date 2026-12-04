import { test } from 'node:test'
import assert from 'node:assert/strict'
import { portfolioGuides } from '../src/lib/portfolio-guides.mjs'
test('guidance is withheld while CMS loads or fails', () => {
  for (const status of ['loading', 'error', 'local']) assert.deepEqual(portfolioGuides({ status }), [])
})
test('project guidance follows the current published list and preserves in-progress labels', () => {
  const content = { status: 'ready', profile: {}, projects: [{ title: 'WadaLink', slug: 'wadalink', stage: 'in-progress', description: 'Service marketplace.' }] }
  const guide = portfolioGuides(content)[1]
  assert.match(guide.answer, /WadaLink \(in progress\)/)
  assert.equal(guide.sources[0].url, '/projects/wadalink')
  assert.deepEqual(portfolioGuides({ ...content, projects: [] })[1].sources, [])
})
