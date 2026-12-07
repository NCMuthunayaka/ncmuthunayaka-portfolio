import React, { createContext, useContext, useEffect, useState } from 'react'
import { fallbackContent, fallbackProfile, fetchContent } from './content.mjs'
const Context = createContext(/** @type {import('./content-types').ContentState} */ ({ ...fallbackContent, status: 'local', retry: () => {} }))
export const useContent = () => useContext(Context)
export function ContentProvider({ children }) {
  const configured = Boolean(import.meta.env.VITE_SANITY_PROJECT_ID)
  const [content, setContent] = useState(configured ? { profile: fallbackProfile, projects: [], posts: [], activities: [], faqs: [] } : fallbackContent)
  const [status, setStatus] = useState(/** @type {import('./content-types').ContentStatus} */ (configured ? 'loading' : 'local'))
  const [revision, setRevision] = useState(0)
  const retry = () => setRevision(v => v + 1)
  useEffect(() => {
    if (!configured) return
    let active = true
    let controller
    const refresh = async () => { try {
      controller?.abort()
      controller = new AbortController()
      const data = await fetchContent({ projectId: import.meta.env.VITE_SANITY_PROJECT_ID, dataset: import.meta.env.VITE_SANITY_DATASET || 'production', signal: controller.signal })
      if (active) { setContent(data); setStatus('ready') }
    } catch { if (active) { setContent({ profile: fallbackProfile, projects: [], posts: [], activities: [], faqs: [] }); setStatus('error') } } }
    setStatus('loading'); refresh(); const timer = setInterval(refresh, 60000)
    return () => { active = false; controller?.abort(); clearInterval(timer) }
  }, [configured, revision])
  return <Context.Provider value={{ ...content, status, retry }}>{children}</Context.Provider>
}
