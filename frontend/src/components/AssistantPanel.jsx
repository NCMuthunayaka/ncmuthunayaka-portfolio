import React, { useEffect, useRef, useState } from 'react'
import { useContent } from '../lib/ContentContext'
import { safeURL, safeSourceURL } from '../lib/content.mjs'
import { portfolioGuides, findGuide } from '../lib/portfolio-guides.mjs'
export default function AssistantPanel() {
  const content = useContent()
  const { faqs } = content
  const guides = portfolioGuides(content)
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState(/** @type {import('../lib/content-types').AssistantResult | null} */ (null))
  const [loading, setLoading] = useState(false)
  const [waking, setWaking] = useState(false)
  const active = useRef(/** @type {{ cancel: () => void } | null} */ (null))
  const epoch = useRef(0)
  const contentVersion = JSON.stringify([content.status, content.profile, content.projects, content.posts, content.faqs])
  useEffect(() => {
    setResult(null); setLoading(false); setWaking(false)
    return () => {
      epoch.current++
      active.current?.cancel()
      active.current = null
    }
  }, [contentVersion])
  async function ask(value) {
    if (active.current || !value.trim()) return
    const blocked = /secret|password|salary|customer|private|api.?key/i.test(value)
    if (blocked) { setResult({ answer: 'I cannot provide private data, secrets, salary or customer details.', sources: [] }); return }
    const guide = findGuide(value, guides)
    if (guide) { setResult(guide); return }
    const faq = faqs.find(f => f.question.toLowerCase() === value.trim().toLowerCase())
    const faqURL = safeURL(faq?.linkedSourceURL)
    const fallback = faq ? { answer: faq.shortAnswer, sources: faqURL ? [{ title: 'Source', url: faqURL }] : [] } : { answer: 'No approved answer is available yet. Explore the project pages or contact Nayana directly.', sources: [{ title: 'Projects', url: '/projects' }, { title: 'Contact', url: '/contact' }] }
    if (!import.meta.env.VITE_API_URL) { setResult(fallback); return }
    setLoading(true); setWaking(false); setResult(null)
    const controller = new AbortController()
    const version = epoch.current
    const wake = setTimeout(() => { if (version === epoch.current) setWaking(true) }, 5000)
    const timeout = setTimeout(() => controller.abort(), 15000)
    const request = { cancel: () => { clearTimeout(wake); clearTimeout(timeout); controller.abort() } }
    active.current = request
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api/ask`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: value }), signal: controller.signal })
      if (!response.ok) throw new Error('Unavailable')
      const data = await response.json()
      if (!data || typeof data.answer !== 'string') throw new Error('Invalid assistant response')
      if (version === epoch.current) setResult({ answer: data.answer, notice: typeof data.notice === 'string' ? data.notice : '', sources: Array.isArray(data.sources) ? data.sources.filter(s => s && typeof s.url === 'string' && typeof s.title === 'string') : [] })
    } catch { if (version === epoch.current) setResult({ ...fallback, notice: 'The assistant service is unavailable. Showing the available portfolio guidance.' }) }
    finally {
      clearTimeout(wake); clearTimeout(timeout)
      if (active.current === request) active.current = null
      if (version === epoch.current) { setLoading(false); setWaking(false) }
    }
  }
  return <div className="assistant-panel"><div className="companion-questions">{(guides.length ? guides.map(g => g.question) : faqs.map(f => f.question).slice(0, 4)).map(q => <button key={q} disabled={loading} onClick={() => { setQuestion(q); ask(q) }}>{q}</button>)}</div><form className="companion-form" onSubmit={e => { e.preventDefault(); ask(question) }}><label>Ask about the portfolio<input value={question} onChange={e => setQuestion(e.target.value)} maxLength={300} required /></label><button type="submit" disabled={loading || !question.trim()}>Ask</button></form><div role="status" aria-live="polite">{loading && <p>{waking ? 'The service may be waking up. Approved answers remain available below.' : 'Checking approved answers…'}</p>}{result && <><p>{result.notice}</p><p>{result.answer}</p><ul>{result.sources?.filter(s => safeSourceURL(s.url)).map(s => <li key={s.url}><a href={safeSourceURL(s.url) || undefined}>{s.title}</a></li>)}</ul></>}</div>{faqs.length > 0 && <section><h2>Approved answers</h2>{faqs.map(f => <details key={f.question}><summary>{f.question}</summary><p>{f.shortAnswer}</p>{safeURL(f.linkedSourceURL) && <a href={safeURL(f.linkedSourceURL) || undefined}>View source</a>}</details>)}</section>}<small>Quick answers use published portfolio details. Other answers use approved FAQs and link to their sources.</small></div>
}
