/** @typedef {{title: string, url: string}} Source */
/** @typedef {{question: string, answer: string, sources: Source[]}} Guide */
/** @typedef {{focus?: string, availability?: string, skills?: string[]}} Profile */
/** @typedef {{title: string, slug: string, stage?: string, description?: string}} Project */
/** @param {{profile: Profile, projects: Project[], status: string}} content
 * @returns {Guide[]} */
export function portfolioGuides({ profile, projects, status }) {
  if (status !== 'ready') return []
  return [
    { question: 'What internship are you seeking?', answer: [profile.focus, profile.availability].filter(Boolean).join('. '), sources: [{ title: 'Availability & contact', url: '/contact' }] },
    { question: 'What projects can I explore?', answer: projects.length ? projects.map(p => `${p.title}${p.stage === 'in-progress' ? ' (in progress)' : ''}: ${p.description || ''}`).join('\n\n') : 'No projects have been published yet.', sources: projects.map(p => ({ title: p.title, url: `/projects/${p.slug}` })) },
    { question: 'What skills are listed?', answer: profile.skills?.length ? profile.skills.join(', ') : 'Skills have not been listed yet.', sources: [{ title: 'Education & skills', url: '/about' }] },
    { question: 'How can I contact you or request a résumé?', answer: `Use the Contact page to discuss an internship or request a résumé.${profile.availability ? ' ' + profile.availability : ''}`, sources: [{ title: 'Contact', url: '/contact' }, { title: 'Résumé', url: '/resume' }] },
  ]
}

/** @param {string} question
 * @param {Guide[]} guides
 * @returns {Guide | undefined} */
export function findGuide(question, guides) {
  const q = question.trim().toLowerCase()
  const exact = guides.find(g => g.question.toLowerCase() === q)
  if (exact) return exact
  if (/available|availability|internship|start date|work mode|relocat/.test(q)) return guides[0]
  if (/source code|github|repos|projects|what.*built/.test(q)) return guides[1]
  if (/skills|technolog|stack|education|degree/.test(q)) return guides[2]
  if (/contact|email|résumé|resume|reach you/.test(q)) return guides[3]
  return undefined
}
