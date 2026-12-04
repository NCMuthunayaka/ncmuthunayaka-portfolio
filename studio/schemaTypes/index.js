import { defineType, defineField } from 'sanity'
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list'
const field = (name, type = 'string', required = false, extra = {}) => defineField({ name, title: name.replace(/([A-Z])/g, ' $1'), type, ...(required ? { validation: r => r.required() } : {}), ...extra })
const strings = name => field(name, 'array', false, { of: [{ type: 'string' }] })
const url = name => field(name, 'url', false, { validation: r => r.uri({ scheme: ['https', 'http'] }) })
const image = name => field(name, 'image', false, { options: { hotspot: true }, fields: [field('alt', 'string', true)] })
const slug = field('slug', 'slug', true, { options: { source: 'title', maxLength: 96 }, validation: r => r.required().custom(s => !s || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.current) || 'Use lowercase letters, numbers and single hyphens.') })
const types = [
  defineType({ name: 'profile', type: 'document', fields: [field('name', 'string', true), field('shortName'), field('intro', 'text', true), field('degree', 'string', true), field('year'), field('focus'), field('availability', 'text', true), field('location'), field('email', 'string', true, { validation: r => r.required().email() }), url('github'), url('linkedin'), strings('skills'), field('resumeFile', 'file', false, { options: { accept: 'application/pdf' }, description: 'Upload only a PDF explicitly approved for public sharing. Do not upload the currently unapproved résumé.' }), field('lastUpdated', 'datetime')] }),
  defineType({ name: 'project', type: 'document', orderings: [orderRankOrdering], fields: [orderRankField({ type: 'project' }), field('title', 'string', true), slug, field('summary', 'text', true), field('problem', 'text'), field('role', 'text'), strings('stack'), field('category'), field('featured', 'boolean'), field('stage', 'string', false, { options: { list: ['in-progress', 'complete'] }, description: 'Display label only. Use publish/unpublish for visibility.' }), image('image'), url('repoURL'), url('demoURL'), image('fallbackImage'), image('architecture'), field('result', 'text'), strings('metrics'), field('decisions', 'text'), field('attribution', 'text'), strings('improvements'), field('publishedAt', 'datetime')] }),
  defineType({ name: 'post', type: 'document', fields: [field('title', 'string', true), slug, field('excerpt', 'text', true), image('cover'), strings('tags'), field('body', 'array', true, { of: [{ type: 'block' }, { type: 'object', name: 'codeBlock', fields: [field('language'), field('code', 'text', true)] }] }), field('relatedProjects', 'array', false, { of: [{ type: 'reference', to: [{ type: 'project' }] }] }), field('publishedAt', 'datetime')] }),
  defineType({ name: 'activity', type: 'document', fields: [field('title', 'string', true), field('organization'), field('role'), field('dates'), field('summary', 'text'), field('outcome', 'text'), field('category'), field('order', 'number')] }),
  defineType({ name: 'faq', type: 'document', fields: [field('question', 'string', true), field('shortAnswer', 'text', true), url('linkedSourceURL'), field('visibleToAssistant', 'boolean', false, { initialValue: false, description: 'Enable only after approving this answer and topic for public assistant use.' })] }),
]

const labels = { project: 'Project cards', post: 'Blog articles', activity: 'Experience & activities', faq: 'Assistant answers', profile: 'Profile' }
const help = {
  title: 'The heading visitors will see.',
  slug: 'Click Generate after entering a title. Keep this unchanged after publishing to preserve links.',
  summary: 'A short description for the project card. Explain what it does and who it helps.',
  role: 'Describe what you personally built; distinguish your contribution from the team’s work.',
  featured: 'Show this project on the home page as well as the Projects page.',
  image: 'Optional project cover. You can publish without an image and add one later.',
  excerpt: 'A short introduction shown on the blog listing.',
  body: 'Write your article here. Use the toolbar for headings, links and formatting; insert code blocks when needed.',
  metrics: 'Only independently supported measurements. Put preliminary results and their limitations in Results instead.',
  attribution: 'Credit teammates, adapted work and external sources.',
  linkedSourceURL: 'Link to the public page that supports this answer.',
}
const groups = {
  project: [
    { name: 'card', title: '1. Project card', default: true },
    { name: 'story', title: '2. Case study' },
    { name: 'media', title: '3. Links & images' },
  ],
  post: [
    { name: 'card', title: '1. Article card', default: true },
    { name: 'story', title: '2. Write article' },
    { name: 'media', title: '3. Related projects' },
  ],
}
const fieldGroups = {
  project: { card: ['title', 'slug', 'summary', 'category', 'stage', 'stack', 'featured', 'orderRank'], story: ['problem', 'role', 'result', 'metrics', 'decisions', 'attribution', 'improvements'] },
  post: { card: ['title', 'slug', 'excerpt', 'cover', 'tags', 'publishedAt'], story: ['body'] },
}
export const schemaTypes = types.map(type => ({
  ...type,
  title: labels[type.name],
  ...(groups[type.name] ? { groups: groups[type.name] } : {}),
  ...(type.name === 'project' ? { initialValue: { featured: false } } : {}),
  preview: { select: { title: type.name === 'profile' ? 'name' : type.name === 'faq' ? 'question' : 'title', ...(type.name === 'project' ? { subtitle: 'stage' } : type.name === 'post' ? { subtitle: 'excerpt' } : {}) } },
  fields: type.fields.map(f => ({
    ...f,
    title: ({ role: 'My contribution', image: 'Card cover image', repoURL: 'GitHub repository URL', demoURL: 'Live demo URL', fallbackImage: 'Demo screenshot', stage: 'Project stage', result: 'Results & limitations', shortAnswer: 'Approved answer', visibleToAssistant: 'Allow assistant to use this answer' })[f.name] || f.title,
    ...(help[f.name] && !f.description ? { description: help[f.name] } : {}),
    ...(groups[type.name] ? { group: Object.entries(fieldGroups[type.name]).find(([, names]) => names.includes(f.name))?.[0] || 'media' } : {}),
  })),
}))
