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

const G = `${SITE_ORIGIN}/grammar/`

describe('llms-txt', () => {
  it('maps sidebar links to public slugs', () => {
    assert.equal(linkSlug('/'), 'index')
    assert.equal(linkSlug('/claritish/'), 'claritish/index')
    assert.equal(linkSlug('/clause#role-letters'), 'clause')
  })

  it('resolves page links to absolute HTML URLs', () => {
    assert.equal(resolveLink('/clause#x', 'joins'), `${G}clause.html#x`)
    assert.equal(resolveLink('word-endings.md', 'clause'), `${G}word-endings.html`)
    assert.equal(resolveLink('could-be.md', 'claritish/labels'), `${G}claritish/could-be.html`)
    assert.equal(resolveLink('../clause.md#a', 'claritish/labels'), `${G}clause.html#a`)
    assert.equal(resolveLink('#here', 'joins'), `${G}joins.html#here`)
    assert.equal(resolveLink('https://example.org/a', 'joins'), 'https://example.org/a')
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
        '`d<NaCl>`',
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
      '  accept: zaber.',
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
    const section = sections.find((s) => s.pages.some((p) => p.slug === 'roles'))
    const page = section?.pages.find((p) => p.slug === 'roles')
    assert.ok(section && page)
    const rules = page.markdown.split('\n').filter((line) => /^> (?:Rules: |form |family )/.test(line))
    assert.ok(rules.some((line) => line.startsWith('> Rules: ')))
    assert.ok(rules.some((line) => line.startsWith('> form ')))
    assert.doesNotMatch(page.markdown, /<!--|^row /m)
    assert.ok(llmsFull(sections).includes(page.markdown))
    assert.ok(llmsSectionFile(section).includes(page.markdown))
  })

  it('loads every sidebar page with no Vue components left', () => {
    for (const page of llmsSections().flatMap((section) => section.pages)) {
      assert.doesNotMatch(page.markdown, /<\/?[A-Z][A-Za-z]*\b[^>]*>(?![^`]*`)/, page.slug)
    }
  })
})
