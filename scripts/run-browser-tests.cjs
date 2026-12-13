const { spawn } = require('node:child_process')
const { once } = require('node:events')
const path = require('node:path')
const port = process.env.TEST_PORT || '5187'
const base = `http://127.0.0.1:${port}`
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', port, '--strictPort'], {
  cwd: path.resolve(__dirname, '../frontend'), env: { ...process.env, VITE_SANITY_PROJECT_ID: 'test-fixture', VITE_API_URL: 'http://assistant.test' }, stdio: ['ignore', 'inherit', 'inherit'], windowsHide: true,
})
;(async () => {
  try {
    let ready = false
    for (let attempt = 0; attempt < 60; attempt++) {
      if (server.exitCode !== null) throw new Error('Test server exited before readiness')
      try { ready = (await fetch(base)).ok } catch { /* server starting */ }
      if (ready) break
      await new Promise(resolve => setTimeout(resolve, 250))
    }
    if (!ready) throw new Error('Test server did not become ready')
    for (const script of ['assistant-regression.cjs', 'browser-regression.cjs']) {
      const child = spawn(process.execPath, [path.join(__dirname, script)], { env: { ...process.env, BASE_URL: base }, stdio: 'inherit', windowsHide: true })
      const [code] = await once(child, 'exit')
      if (code !== 0) { process.exitCode = 1; break }
    }
  } finally { server.kill() }
})().catch(error => { console.error(error); process.exitCode = 1; server.kill() })
