// Explicit owner approval covers only these two case studies. Default is read-only.
import { readFile } from 'node:fs/promises'
import { getGlobalCliClient } from '../studio/node_modules/@sanity/cli-core/dist/apiClient.js'
const approved = ['govisense', 'gnss-gaussian-sld99-processor']
const rows = (await readFile(new URL('../studio/launch-project-drafts.ndjson', import.meta.url), 'utf8')).trim().split('\n').map(JSON.parse)
const documents = approved.map(slug => {
  const draft = rows.find(row => row.slug?.current === slug)
  if (!draft || !draft.title || !draft.summary || !draft.role || !draft.result || draft.stage !== 'complete') throw new Error('Approved draft is incomplete: ' + slug)
  return { ...draft, _id: draft._id.replace(/^drafts\./, '') }
})
const client = await getGlobalCliClient({ requireUser: true, projectId: '3ki1lb0f', dataset: 'production', apiVersion: '2025-02-19', perspective: 'raw', useCdn: false, useProjectHostname: true })
try {
  const existing = await client.fetch('*[_type == "project" && (slug.current in $slugs || _id in $ids)]', { slugs: approved, ids: documents.flatMap(d => [d._id, 'drafts.' + d._id]) })
  let transaction = client.transaction()
  let changes = 0
  for (const document of documents) {
    const matches = existing.filter(d => d.slug?.current === document.slug.current || d._id === document._id || d._id === 'drafts.' + document._id)
    for (const match of matches) {
      const differences = [...new Set([...Object.keys(document), ...Object.keys(match)])].filter(key => !key.startsWith('_') && JSON.stringify(match[key]) !== JSON.stringify(document[key]))
      if (differences.length || ![document._id, 'drafts.' + document._id].includes(match._id)) {
        throw new Error('Existing Studio content differs; refusing to overwrite ' + match._id + '. Review fields: ' + differences.join(', '))
      }
    }
    if (matches.some(d => d._id === document._id)) {
      console.log('Already published with matching content:', document.title)
      continue
    }
    transaction = transaction.create(document)
    const draft = matches.find(d => d._id === 'drafts.' + document._id)
    if (draft) {
      transaction = transaction.patch(draft._id, patch => patch.ifRevisionId(draft._rev).set({ _type: 'project' })).delete(draft._id)
    }
    changes++
    console.log('Ready to publish:', document.title)
  }
  if (process.argv.includes('--publish') && changes) {
    await transaction.commit({ visibility: 'sync' })
    console.log('Published approved projects in one transaction.')
  } else if (changes) {
    console.log('Read-only check passed. Use --publish only with owner approval.')
  }
} catch (error) {
  console.error(String(error.message).replace(/https?:\S+/g, '[URL omitted]').replace(/[A-Za-z0-9_-]{40,}/g, '[redacted]'))
  process.exitCode = 1
}
