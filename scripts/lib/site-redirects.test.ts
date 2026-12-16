import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'

import {
  amplifyRedirectRules,
  loadSiteRedirects,
  rootIndexHtml,
  stubHtml,
} from './site-redirects.ts'

describe('site-redirects', () => {
  it('puts page 301s, coordination.html to joins.html among them, before the 404 catch-all', () => {
    const rules = amplifyRedirectRules(loadSiteRedirects())
    const coord = rules.findIndex((r) => r.source === '/grammar/coordination.html')
    const catchAll = rules.findIndex((r) => r.source === '/<*>' && r.status === '404')
    assert.deepEqual(
      [rules[coord], rules[catchAll], catchAll > coord],
      [
        { source: '/grammar/coordination.html', target: '/grammar/joins.html', status: '301', condition: null },
        { source: '/<*>', target: '/grammar/404.html', status: '404', condition: null },
        true,
      ],
    )
  })

  it('lists the pages\' movedFrom moves, then the file\'s, and refuses a page moved twice', () => {
    const dir = mkdtempSync(join(tmpdir(), 'site-redirects-'))
    const file = join(dir, 'site-redirects.json')
    writeFileSync(file, JSON.stringify({ pageMoves: [{ from: '/grammar/x.html', to: '/elsewhere/' }] }))
    const fromPages = [{ from: '/grammar/a.html', to: '/grammar/b.html', note: 'renamed' }]
    assert.deepEqual(loadSiteRedirects(file, fromPages).pageMoves, [fromPages[0], { from: '/grammar/x.html', to: '/elsewhere/' }])
    assert.throws(() => loadSiteRedirects(file, [{ from: '/grammar/x.html', to: '/grammar/b.html' }]), /moves twice/)
  })

  it('keeps hash and query on move stubs', () => {
    const html = stubHtml({
      from: '/grammar/coordination.html',
      to: '/grammar/joins.html',
    })
    assert.match(html, /location\.replace\("\/grammar\/joins\.html" \+ location\.search \+ location\.hash\)/)
  })

  it('sends non-root index loads to the grammar 404', () => {
    const html = rootIndexHtml()
    assert.match(html, /location\.replace\("\/grammar\/404\.html"\)/)
    assert.doesNotMatch(html, /http-equiv="refresh"/)
  })
})
