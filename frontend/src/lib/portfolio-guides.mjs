export function portfolioGuides({ profile, projects, status }) {
  if (status !== 'ready') return []
  return [
    { question: 'What internship are you seeking?', answer: [profile.focus, profile.availability].filter(Boolean).join('. '), sources: [{ title: 'Availability & contact', url: '/contact' }] },
    { question: 'What projects can I explore?', answer: projects.length ? projects.map(p => `${p.title}${p.stage === 'in-progress' ? ' (in progress)' : ''}: ${p.description || ''}`).join('\n\n') : 'No projects have been published yet.', sources: projects.map(p => ({ title: p.title, url: `/projects/${p.slug}` })) },
    { question: 'What skills are listed?', answer: profile.skills?.length ? profile.skills.join(', ') : 'Skills have not been listed yet.', sources: [{ title: 'Education & skills', url: '/about' }] },
    { question: 'How can I contact you or request a résumé?', answer: `Use the Contact page to discuss an internship or request a résumé.${profile.availability ? ' ' + profile.availability : ''}`, sources: [{ title: 'Contact', url: '/contact' }, { title: 'Résumé', url: '/resume' }] },
  ]
}
