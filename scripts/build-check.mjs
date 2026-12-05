// Reproducible offline smoke build. Never use this output for production deployment.
import { build } from '../frontend/node_modules/vite/dist/node/index.js'
import react from '../frontend/node_modules/@vitejs/plugin-react/dist/index.js'
import { resolve } from 'node:path'
process.env.VITE_SANITY_PROJECT_ID = ''
process.env.SITE_URL = ''
process.chdir(resolve('frontend'))
await build({ configFile: false, plugins: [react()] })
await import('../frontend/scripts/prerender.mjs')
console.log('Offline smoke output only: local fallback content, no indexing, not a release artifact.')
