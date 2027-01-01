import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, describe, it } from 'node:test'
import { pathToFileURL } from 'node:url'

import { agentBundle } from './agent-bundle.ts'
import { ab } from '../../src/ageben-marks.js'

describe('agent bundle', () => {
  // Outside the repo, so nothing can fall back to data/ or node_modules/.
  const dir = mkdtempSync(join(tmpdir(), 'ageben-bundle-'))
  const file = join(dir, 'ageben.mjs')
  type Bundle = typeof import('../../src/agent/ageben.ts')
  let mod: Bundle

  before(async () => {
    writeFileSync(file, await agentBundle())
    mod = (await import(pathToFileURL(file).href)) as Bundle
  })
  after(() => rmSync(dir, { recursive: true, force: true }))

  it('checks input with the built-in lexicon', () => {
    const good = mod.check(ab('zahelan howar voguvol.'))
    assert.equal(good.ok, true)
    assert.ok(good.gloss)
    assert.deepEqual(good.unknown, [])
    const bad = mod.check(ab('zahelan howr voguvol.', 'zahelan', 'voguvol'))
    assert.equal(bad.ok, false)
    assert.match(bad.error ?? '', /howr|Expected/)
  })

  it('builds the translation prompt with its examples', () => {
    assert.match(mod.translationPrompt(ab('zahelan howar voguvol.')), /How to read the gloss/)
  })

  it('leaves out the MCP adapter', () => {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /modelcontextprotocol|ageben-generic-ui/)
  })

  it('reports an input, then its gloss', () => {
    assert.match(mod.report(ab('zahelan howar voguvol.')), ab(/^zahelan howar voguvol\.\n {2}\S/))
  })

  // The check's solver is the one import the bundle leaves out: `clingo-wasm`, linked here as if installed beside it.
  it('checks a tool call against a policy, with clingo-wasm installed beside it', async () => {
    mkdirSync(join(dir, 'node_modules'))
    symlinkSync(join(import.meta.dirname, '..', '..', 'node_modules', 'clingo-wasm'), join(dir, 'node_modules', 'clingo-wasm'), 'dir')
    const turns = [{ speaker: 'policy', at: 0, text: ab('zazozon d<src/a.ts> varuyol hwuval.') }]
    const r = await mod.checkPermission(turns, { action: 'write', payload: 'src/a.ts', agent: ab('azozon') })
    assert.deepEqual([r.verdict, r.basis, r.records.length], ['allow', 'allowed', 1])
  })

  // Two spawns of the bundle: the CLI's wiring, and that importing it runs nothing, which only a fresh process shows.
  it('runs as a CLI and exits 1 on a failed input', () => {
    const failed = spawnSync(process.execPath, [file, ab('zahelan howr voguvol.', 'zahelan', 'voguvol')], { encoding: 'utf8' })
    assert.equal(failed.status, 1)
    assert.match(failed.stdout, /ERROR word "howr"/)
  })

  it('does nothing on import', () => {
    const run = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(pathToFileURL(file).href)})`], {
      encoding: 'utf8',
    })
    assert.equal(run.status, 0)
    assert.equal(run.stdout, '')
  })
})
