import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

// Resolve from the consumers so these checks exercise the scoped overrides.
const oclif = createRequire(new URL('../node_modules/@oclif/core/package.json', import.meta.url))
const skills = createRequire(new URL('../node_modules/skills/package.json', import.meta.url))

test('oclif can load minimatch and filter plugin package patterns', () => {
  const { minimatch, escape } = oclif('minimatch')
  const names = ['@sanity/cli', '@sanity/cli-core', 'unrelated']
  assert.deepEqual(names.filter(name => minimatch(name, '@sanity/*')), names.slice(0, 2))
  assert.equal(minimatch('literal[1]', escape('literal[1]')), true)
  assert.equal(minimatch('literal1', escape('literal[1]')), false)
})

test('skills tar extraction API preserves entries and filters unwanted files', async () => {
  const tar = skills('tar')
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-tar-test-'))
  try {
    const source = join(dir, 'source')
    const output = join(dir, 'output')
    await mkdir(source)
    await mkdir(output)
    await writeFile(join(source, 'SKILL.md'), '# Public test fixture\n')
    await writeFile(join(source, 'ignored.txt'), 'Excluded by filter')
    const archive = join(dir, 'fixture.tgz')
    await tar.c({ gzip: true, file: archive, cwd: source }, ['SKILL.md', 'ignored.txt'])
    const entries = []
    await tar.x({ file: archive, cwd: output, filter: (path, entry) => {
      assert.ok(entry instanceof tar.ReadEntry)
      entries.push(entry.type)
      return path === 'SKILL.md'
    } })
    assert.equal(await readFile(join(output, 'SKILL.md'), 'utf8'), '# Public test fixture\n')
    await assert.rejects(readFile(join(output, 'ignored.txt')), { code: 'ENOENT' })
    assert.deepEqual(entries, ['File', 'File'])
  } finally {
    assert.equal(dirname(resolve(dir)), resolve(tmpdir()))
    await rm(dir, { recursive: true, force: true })
  }
})
