import { test } from 'node:test'
import assert from 'node:assert/strict'
import { portfolioGuides, findGuide } from '../src/lib/portfolio-guides.mjs'
test('common recruiter questions resolve without an LLM', () => {
  const guides = portfolioGuides({ status: 'ready', profile: { availability: 'June 2027' }, projects: [] })
  assert.equal(findGuide('When are you available?', guides), guides[0])
  assert.equal(findGuide('Can I view the source code?', guides), guides[1])
  assert.equal(findGuide('Tell me the weather', guides), undefined)
})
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
