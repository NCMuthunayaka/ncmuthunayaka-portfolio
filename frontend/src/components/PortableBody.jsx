import React from 'react'
import { PortableText } from '@portabletext/react'
import { safeURL } from '../lib/content.mjs'
/** @type {import('@portabletext/react').PortableTextProps['components']} */
const components = {
  types: { codeBlock: ({ value }) => <pre><code>{value.code}</code></pre> },
  marks: { link: ({ value, children }) => safeURL(value?.href) ? <a href={safeURL(value.href) || undefined}>{children}</a> : <span>{children}</span> },
}
/** @param {{blocks?: import('../lib/content-types').Post['body']}} props */
export default function PortableBody({ blocks = [] }) {
  return <PortableText value={Array.isArray(blocks) ? blocks : []} components={components} />
}
