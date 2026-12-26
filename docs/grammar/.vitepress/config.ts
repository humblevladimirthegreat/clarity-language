import { copyFileSync, existsSync, mkdirSync, realpathSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitepress'
import { llmsDevPlugin } from '../../../scripts/lib/llms-txt.ts'
import { ensureCmuDict } from '../../../src/echo-pronunciation.ts'
import { EDITOR_KEYS } from '../../../src/lint/page-front-matter.ts'
import { loadDefaultTables } from '../../../src/parse/default-tables.ts'
import { buildStampIso, formatBuildStampEt } from './lib/build-stamp.ts'
import { formTagSpans } from './lib/form-tag-md.ts'
import { structureMarks } from './lib/highlight-md.ts'
import { injectInArticleToc } from './lib/inject-in-article-toc.ts'
import { learnerNameSlots } from './lib/learner-name-md.ts'
import { cheatSheetSidebar, claritishLessons, orientation, recipePages, sidebarGroups } from './lib/reading-order.ts'

const buildAt = new Date()

const repoRoot = fileURLToPath(new URL('../../..', import.meta.url))
const dataDir = fileURLToPath(new URL('../../../data', import.meta.url))
const srcDir = fileURLToPath(new URL('../../../src', import.meta.url))
const cmuDict = fileURLToPath(new URL('../../../tmp/cache/cmudict.dict', import.meta.url))
const cmuPublic = fileURLToPath(new URL('../public/cmudict.dict', import.meta.url))

// The name respeller widget reads /cmudict.dict. BUILD_OFFLINE=1 (cloud sessions) builds without it
// when it isn't cached; the widget then spells names by letters.
if (process.env['BUILD_OFFLINE'] && !existsSync(cmuDict)) {
  console.warn('warning: BUILD_OFFLINE: no cached tmp/cache/cmudict.dict, so the site build leaves out /cmudict.dict (names respell by letters)')
} else {
  await ensureCmuDict()
  mkdirSync(dirname(cmuPublic), { recursive: true })
  copyFileSync(cmuDict, cmuPublic)
}

export default defineConfig({
  title: 'Ageben Language',
  description:
    'Learner grammar for Ageben — compassion, rationality, and empowerment encoded in vocabulary and grammar.',
  base: '/grammar/',
  // The top bar is not sticky: anchors clear only the sticky "On this page" bar
  scrollOffset: { selector: '.VPLocalNav', padding: 24 },
  // Plain-Markdown copies for AI agents, written by scripts/publish-docs-extras.mjs (served live by llmsDevPlugin in dev)
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/grammar/favicon.svg' }],
    ['link', { rel: 'alternate', type: 'text/markdown', href: '/llms.txt', title: 'llms.txt' }],
  ],
  rewrites: {
    'beginner/:page': ':page',
    'intermediate/:page': ':page',
    'advanced/:page': ':page',
  },
  // Repo root `dist/grammar/` so Amplify can publish `dist/` and serve at /grammar/
  outDir: '../../dist/grammar',
  // Amplify static hosting serves `.html` files as-is; avoid extensionless URLs
  cleanUrls: false,
  ignoreDeadLinks: false,
  // Editor data in a page's front matter (its checkpoint row, its movedFrom redirects) stays out of the page data
  // shipped to the browser; the theme gets the hash rows from hash-redirects.data.ts.
  transformPageData(pageData) {
    for (const key of EDITOR_KEYS) delete pageData.frontmatter[key]
  },
  vite: {
    // Serves /llms.txt and the other agent files under `npm run dev`
    plugins: [llmsDevPlugin()],
    define: {
      __SITE_BUILD_ISO__: JSON.stringify(buildStampIso(buildAt)),
      __SITE_BUILD_ET__: JSON.stringify(formatBuildStampEt(buildAt)),
    },
    resolve: {
      alias: {
        '@data': dataDir,
        '@argument-browser': `${srcDir}/argument/browser.ts`,
        '@claritish-editor-browser': `${srcDir}/claritish-editor/browser.ts`,
        '@claritish-owned-noun': `${srcDir}/claritish-editor/owned-noun.ts`,
        '@english-helper-browser': `${srcDir}/english-helper/browser.ts`,
        '@lexicon-search': `${srcDir}/lexicon-search.ts`,
        '@lexicon-index': `${srcDir}/lexicon-index.ts`,
        '@learner-name': `${srcDir}/learner-name.ts`,
        '@cmu-lookup': `${srcDir}/cmu-lookup.ts`,
        '@digit-pegs': `${srcDir}/digit-pegs.ts`,
        '@finger-code': `${srcDir}/finger-code.ts`,
        '@game-browser': `${srcDir}/game/index.ts`,
        '@highlight-browser': `${srcDir}/highlight/index.ts`,
        '@name-respell': `${srcDir}/name-respell.ts`,
        '@interpret-browser': `${srcDir}/interpret/browser.ts`,
        '@mind-map': `${srcDir}/mind-map/map.ts`,
        '@parse-browser': `${srcDir}/parse/browser.ts`,
        '@search-browser': `${srcDir}/search/browser.ts`,
        '@tts-browser': `${srcDir}/tts/browser.ts`,
        '@vowel-pitch': `${srcDir}/vowel-pitch.ts`,
      },
    },
    build: {
      target: 'es2022',
    },
    // What the pages' widgets and the search worker import, each spelled as the code imports it. The dev server
    // bundles these at its start: one it finds only when a widget loads makes it reload the page in use.
    optimizeDeps: {
      include: [
        'chevrotain',
        'compromise',
        'd3-hierarchy',
        'lodash-es/filter.js',
        'lodash-es/flatMap.js',
        'lodash-es/flatten.js',
        'lodash-es/forEach.js',
        'lodash-es/isEmpty.js',
        'lodash-es/map.js',
        'lodash-es/min.js',
        'lodash-es/reduce.js',
        'lodash-es/uniqBy.js',
      ],
      // The solver starts its worker from a file beside its own, which it would not find from the bundled copy.
      exclude: ['clingo-wasm'],
    },
    worker: {
      format: 'es',
    },
    server: {
      fs: {
        // A worktree's node_modules is a link to the main checkout's, where the solver's worker then lies.
        allow: [repoRoot, realpathSync(`${repoRoot}node_modules`)],
      },
      // Rebuild on disk; the tab only picks up changes on a manual refresh.
      hmr: false,
    },
  },
  themeConfig: {
    logo: { src: '/favicon.svg', alt: '' },
    nav: [
      { text: 'Lexicon', link: '/lexicon' },
      { text: 'Inspect', link: '/inspect' },
      { text: 'Claritish', link: '/claritish/' },
    ],
    socialLinks: [
      { icon: 'reddit', link: 'https://www.reddit.com/r/ClarityLanguage', ariaLabel: 'Ageben on Reddit' },
      { icon: 'discord', link: 'https://discord.gg/CAMGw2Akhc', ariaLabel: 'Ageben on Discord' },
    ],
    sidebar: [
      { text: 'Claritish: Ageben in English', collapsed: true, items: claritishLessons },
      ...orientation,
      ...sidebarGroups,
      { text: 'Saying it in Ageben', collapsed: true, items: recipePages },
      {
        text: 'Tools',
        items: [
          { text: 'Lexicon', link: '/lexicon' },
          { text: 'Inspect', link: '/inspect' },
          { text: 'Argument Map', link: '/argument-map' },
          { text: 'Flashcards', link: '/flashcards' },
          { text: 'Number Pegs', link: '/pegs' },
          { text: 'Finger Code', link: '/finger-code' },
          { text: 'Pitch Practice', link: '/pitch-practice' },
          { text: 'Terminology', link: '/terminology' },
        ],
      },
      {
        text: 'Cheat Sheets',
        collapsed: true,
        items: cheatSheetSidebar,
      },
    ],
    outline: {
      level: [2, 3],
    },
    search: {
      provider: 'local',
    },
    notFound: {
      title: 'PAGE NOT FOUND',
      quote:
        'This page is not in the grammar. The link may be outdated or mistyped. Check the sidebar for the reading order and tools, or use the search bar in the header.',
      linkText: 'Take me home',
      linkLabel: 'go to home',
    },
  },
  markdown: {
    toc: { level: [2, 3] },
    // ```ageben fences are plain text to the highlighter: a grammar with no rules, so the tag is known.
    languages: [{ name: 'ageben', scopeName: 'source.ageben', patterns: [], repository: {} }],
    config(md) {
      injectInArticleToc(md)
      learnerNameSlots(md)
      formTagSpans(md)
      // After learnerNameSlots: a span with no marks still renders through its SelfCode rule.
      structureMarks(md, loadDefaultTables())
    },
  },
})
