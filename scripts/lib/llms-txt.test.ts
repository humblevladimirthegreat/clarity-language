import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { ROW_BLOCK_END, ROW_BLOCK_START } from '../../src/lint/section-rules.ts'
import {
  cleanPageMarkdown,
  linkSlug,
  llmsFull,
  llmsSectionFile,
  llmsSections,
  resolveLink,
  SITE_ORIGIN,
} from './llms-txt.ts'
import { ab } from '../../src/ageben-marks.js'

const G = `${SITE_ORIGIN}/grammar/`

describe('llms-txt', () => {
  it('maps sidebar links to public slugs', () => {
    assert.deepEqual(['/', '/claritish/', '/clause#role-letters'].map(linkSlug), ['index', 'claritish/index', 'clause'])
  })

  it('resolves page links to absolute HTML URLs', () => {
    const rows = [
      ['/clause#x', 'joins'],
      ['word-endings.md', 'clause'],
      ['could-be.md', 'claritish/labels'],
      ['../clause.md#a', 'claritish/labels'],
      ['#here', 'joins'],
      ['https://example.org/a', 'joins'],
    ] as const
    assert.deepEqual(
      rows.map(([href, from]) => resolveLink(href, from)),
      [`${G}clause.html#x`, `${G}word-endings.html`, `${G}claritish/could-be.html`, `${G}clause.html#a`, `${G}joins.html#here`, 'https://example.org/a'],
    )
  })

  it('strips site-only markup and keeps fenced code as written', () => {
    const source = [
      '---',
      'band: beginner',
      '---',
      '# Title {#top}',
      '',
      'Say *bottle* <IpaPlay file="x.mp3" label="bottle" />, see [clause](/clause).',
      '<!-- generated -->',
      '<code>d&lt;NaCl&gt;</code>',
      '```',
      '<Keep /> [x](/clause)',
      '```',
    ].join('\n')
    assert.equal(
      cleanPageMarkdown(source, 'phonology', '/nowhere.md'),
      [
        '# Title',
        '',
        `Say *bottle*, see [clause](${G}clause.html).`,
        '',
        ab('`d<NaCl>`'),
        '```',
        '<Keep /> [x](/clause)',
        '```',
      ].join('\n'),
    )
  })

  it('drops a line that is only an anchor tag, with its line break, and keeps an inline <a>', () => {
    const source = [
      '### Asking {#asking}',
      '  <a id="old-asking"></a> ',
      '<!-- Agent summary: asking = a question. -->',
      'See <a id="here"></a>this.',
    ].join('\n')
    assert.equal(
      cleanPageMarkdown(source, 'roles', '/nowhere.md'),
      ['### Asking', '> Rules: asking = a question.', '', 'See <a id="here"></a>this.'].join('\n'),
    )
  })

  it('keeps a summary as a Rules line with its block form and family lines, and strips the rest', () => {
    const source = [
      '# Title',
      '',
      '<!-- note for editors -->',
      '### Doers (`z`) {#doers}',
      '<a id="old-doers"></a>',
      '<!-- Agent summary: `z` = the doer; see [clause](/clause). -->',
      ROW_BLOCK_START,
      'rows: 1 (src/grammar/x.ts)',
      'form doer = the one who does it | set X',
      'row role.z | word | allowed',
      ab('  accept: zaber.', 'zaber'),
      'family roles',
      '  covers: role.z',
      ROW_BLOCK_END,
      '',
      'Prose about doers.',
      '',
      '### Plain',
      '<!-- Agent summary: plain = no block here. -->',
      'Prose right under it.',
      '<!--',
      'a comment over',
      'two lines -->',
    ].join('\n')
    assert.equal(
      cleanPageMarkdown(source, 'roles', '/nowhere.md'),
      [
        '# Title',
        '',
        '### Doers (`z`)',
        `> Rules: \`z\` = the doer; see [clause](${G}clause.html).`,
        '> form doer = the one who does it | set X',
        '> family roles',
        '',
        'Prose about doers.',
        '',
        '### Plain',
        '> Rules: plain = no block here.',
        '',
        'Prose right under it.',
      ].join('\n'),
    )
  })

  it('carries the Rules lines into the full and section files', () => {
    const sections = llmsSections()
    const section = sections.find((s) => s.pages.some((p) => p.slug === 'roles'))!
    const page = section.pages.find((p) => p.slug === 'roles')!
    const lines = page.markdown.split('\n')
    assert.deepEqual(
      ['> Rules: ', '> form '].map((start) => lines.some((line) => line.startsWith(start))),
      [true, true],
    )
    assert.doesNotMatch(page.markdown, /<!--|^row /m)
    assert.deepEqual(
      [llmsFull(sections), llmsSectionFile(section)].map((file) => file.includes(page.markdown)),
      [true, true],
    )
  })

  it('loads every sidebar page with no Vue components left', () => {
    for (const page of llmsSections().flatMap((section) => section.pages)) {
      assert.doesNotMatch(page.markdown, /<\/?[A-Z][A-Za-z]*\b[^>]*>(?![^`]*`)/, page.slug)
    }
  })
})

it('drops fragment tags from prose, cells, headings and Rules lines', () => {
  const source = [
    '### Doers (`z`{data-form=none}) {#doers}',
    '<!-- Agent summary: `z`{data-form=none} = the doer. -->',
    '| `b`{data-form=form.letter.b} | `bu`{data-form=form.letterName.b} |',
    'Say `-r`{data-form=none} here.',
  ].join('\n')
  const out = cleanPageMarkdown(source, 'roles', '/nowhere.md')
  assert.ok(!out.includes('data-form'), out)
  assert.ok(out.includes('> Rules: `z` = the doer.') && out.includes('| `b` | `bu` |'))
})
