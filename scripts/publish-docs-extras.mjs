#!/usr/bin/env node
/**
 * The published site: scripts/lib/site-data.ts makes the data of the loaders that parse Ageben, VitePress builds
 * dist/grammar/ with it, then this adds the Amplify publish extras:
 * root index (home vs 404), copy of 404.html, stubs for pageMoves, and the
 * plain-Markdown copies for AI agents (llms.txt, llms-full.txt, per-page .md), and the
 * parser bundle agents can run (tools/ageben.mjs), and the flashcard packs: Claritish
 * (grammar/flashcards/claritish.apkg) and the four Ageben packs (grammar/flashcards/ageben-<pack>.apkg),
 * packaged by .venv/bin/python with genanki.
 */
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  amplifyRedirectRules,
  loadSiteRedirects,
  rootIndexHtml,
  stubHtml,
} from './lib/site-redirects.ts'
import { agentBundle, AGENT_BUNDLE_PATH } from './lib/agent-bundle.ts'
import { llmsFiles } from './lib/llms-txt.ts'
import { claritishLessons, lessonPages, levelReviewPages } from '../docs/grammar/.vitepress/lib/reading-order.ts'
import { AGEBEN_APKG_PATHS } from '../docs/grammar/.vitepress/lib/flashcards.data.ts'
import { CLARITISH_APKG_PATH } from '../docs/grammar/.vitepress/lib/claritish-flashcards.data.ts'
import { SITE_DATA_ENV } from '../docs/grammar/.vitepress/lib/made-data.ts'
import { defineCli } from '../src/define-cli.mjs'
import { claritishPackJson, loadClaritishPack } from '../src/flashcards-claritish.ts'
import { buildNotes, loadFlashcardInputs, packJson as agebenPackJson } from '../src/flashcards.ts'
import { buildPack, noteCards } from '../src/flashcards-packs.ts'
import { GRAMMAR_DIR } from '../src/repo-paths.ts'
import { tmpPath } from '../src/tmp-paths.ts'

defineCli({
  summary:
    'Builds the published site into dist/: makes the data of the pages that parse Ageben, runs VitePress on the\n' +
    'grammar site, then adds the Amplify extras (root index, 404 copy, page-move stubs, redirects, llms.txt\n' +
    'and the Markdown copies, the agent parser bundle) and packages the Claritish and Ageben flashcard packs\n' +
    'with .venv/bin/python.',
  exits: {
    0: 'the site built and packaged',
    1: ["making the pages' data failed", 'vitepress build failed (with its own exit code)', 'no .venv/bin/python', 'packaging a flashcard pack failed'],
  },
}).parse(process.argv.slice(2))

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(ROOT, 'dist')

// The data of the loaders that parse Ageben, made in one process whose memory is free again before VitePress starts. Its
// parser starts from the saved lookahead cache, which a deploy has none of (docs/meta/test-caches.md#build-job-cache).
const siteData = tmpPath('out', 'site-data')
const made = spawnSync(join(ROOT, 'node_modules', '.bin', 'tsx'), ['--import=./scripts/lib/lookahead-seed.ts', 'scripts/lib/site-data.ts', siteData], { cwd: ROOT, stdio: 'inherit' })
if (made.status !== 0) {
  console.error(`scripts/lib/site-data.ts failed (status ${made.status ?? made.signal})`)
  process.exit(1)
}

// VitePress writes dist/grammar/; a failed build fails the script with its exit code.
const vitepress = spawnSync(join(ROOT, 'node_modules', '.bin', 'vitepress'), ['build', GRAMMAR_DIR], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, [SITE_DATA_ENV]: siteData } })
if (vitepress.status !== 0) process.exit(vitepress.status ?? 1)

const map = loadSiteRedirects()
mkdirSync(DIST, { recursive: true })
writeFileSync(join(DIST, 'index.html'), rootIndexHtml())

const grammar404 = join(DIST, 'grammar', '404.html')
copyFileSync(grammar404, join(DIST, '404.html'))

for (const move of map.pageMoves) {
  const dest = join(DIST, move.from.replace(/^\//, ''))
  mkdirSync(dirname(dest), { recursive: true })
  writeFileSync(dest, stubHtml(move))
}

writeFileSync(
  join(DIST, 'amplify-redirects.json'),
  `${JSON.stringify(amplifyRedirectRules(map), null, 2)}\n`,
)

for (const [path, body] of llmsFiles()) {
  const dest = join(DIST, path)
  mkdirSync(dirname(dest), { recursive: true })
  writeFileSync(dest, body)
}

const bundleDest = join(DIST, AGENT_BUNDLE_PATH)
mkdirSync(dirname(bundleDest), { recursive: true })
writeFileSync(bundleDest, await agentBundle())

// Claritish flashcards: same pack JSON as `npm run flashcards -- --pack claritish`, without the
// Anki import check (publishing installs only requirements-publish.txt). A failure fails the deploy.
const python = join(ROOT, '.venv', 'bin', 'python')
if (!existsSync(python)) {
  throw new Error('no .venv/bin/python: create it with `python3 -m venv .venv && .venv/bin/pip install -r requirements-publish.txt`')
}
const pack = loadClaritishPack(claritishLessons)
const packJson = tmpPath('out', 'flashcards', 'claritish-publish.json')
mkdirSync(dirname(packJson), { recursive: true })
writeFileSync(
  packJson,
  `${JSON.stringify(claritishPackJson(pack), null, 1)}\n`,
)
const apkg = join(DIST, 'grammar', CLARITISH_APKG_PATH.replace(/^\//, ''))
mkdirSync(dirname(apkg), { recursive: true })
const packaged = spawnSync(python, [join(ROOT, 'scripts', 'flashcards-package.py'), packJson, apkg], { stdio: 'inherit' })
if (packaged.status !== 0) {
  throw new Error(`flashcards-package.py failed (status ${packaged.status ?? packaged.signal}) for ${apkg}`)
}
console.log(`claritish flashcards: ${pack.notes.length} notes in ${pack.decks.length} deck(s), release ${pack.releaseId} → dist/grammar${CLARITISH_APKG_PATH}`)

// Ageben flashcards: the same pack JSON as `npm run flashcards`, packaged the same way.
const inputs = loadFlashcardInputs(lessonPages(), levelReviewPages)
const notes = buildNotes(inputs)
for (const { pack: id, path } of AGEBEN_APKG_PATHS) {
  const started = Date.now()
  const built = buildPack(id, notes, inputs)
  const json = tmpPath('out', 'flashcards', `ageben-${id}-publish.json`)
  writeFileSync(json, `${JSON.stringify(agebenPackJson(built), null, 1)}\n`)
  const out = join(DIST, 'grammar', path.replace(/^\//, ''))
  const run = spawnSync(python, [join(ROOT, 'scripts', 'flashcards-package.py'), json, out], { stdio: 'inherit' })
  if (run.status !== 0) {
    throw new Error(`flashcards-package.py failed (status ${run.status ?? run.signal}) for ${out}`)
  }
  const packNotes = built.decks.flatMap((d) => d.notes)
  const cards = packNotes.reduce((n, note) => n + noteCards(note), 0)
  console.log(`ageben ${id} flashcards: ${packNotes.length} notes, ${cards} cards in ${built.decks.length} deck(s) → dist/grammar${path} (${Date.now() - started} ms)`)
}
