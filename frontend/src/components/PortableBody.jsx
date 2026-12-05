import React from 'react'
import { PortableText } from '@portabletext/react'
import { safeURL } from '../lib/content.mjs'
const components = {
  types: { codeBlock: ({ value }) => <pre><code>{value.code}</code></pre> },
  marks: { link: ({ value, children }) => safeURL(value?.href) ? <a href={safeURL(value.href)}>{children}</a> : <span>{children}</span> },
}
export default function PortableBody({ blocks = [] }) {
  return <PortableText value={Array.isArray(blocks) ? blocks : []} components={components} />
}
