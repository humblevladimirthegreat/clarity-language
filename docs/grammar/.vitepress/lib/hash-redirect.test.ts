import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  applyHashRedirect,
  pageToRoutePath,
  routePathToPage,
  stripSiteBase,
  type HashRedirect,
} from './hash-redirect.js'

const map: HashRedirect[] = [
  { page: 'joins.md', hash: 'intermediate', to: 'rank-joins.md' },
  { page: 'joins.md', hash: 'beginner', to: 'joins.md' },
]

describe('applyHashRedirect', () => {
  it('sends a peeled band hash to the new sitting, dropping the fragment', () => {
    assert.deepEqual(applyHashRedirect('/joins.html', '#intermediate', map), {
      path: '/rank-joins.html',
      hash: '',
    })
  })

  it('drops a same-file retired hash so the page scrolls to the top', () => {
    assert.deepEqual(applyHashRedirect('/joins.html', '#beginner', map), {
      path: '/joins.html',
      hash: '',
    })
  })

  it('keeps the section when a row names toHash (an H3 that moved pages)', () => {
    const moved: HashRedirect[] = [{ page: 'rank-joins.md', hash: 'respectively', to: 'list-structure.md', toHash: 'respectively' }]
    assert.deepEqual(applyHashRedirect('/rank-joins.html', '#respectively', moved), {
      path: '/list-structure.html',
      hash: 'respectively',
    })
  })

  it('leaves unknown hashes and empty hashes alone', () => {
    const rows: [string | undefined, string | undefined][] = [
      ['/joins.html', '#clause-joins'],
      ['/joins.html', ''],
      ['/joins.html', undefined],
      [undefined, '#intermediate'],
    ]
    assert.deepEqual(
      rows.map(([path, hash]) => applyHashRedirect(path, hash, map)),
      [undefined, undefined, undefined, undefined],
    )
  })
})

describe('route path round-trip', () => {
  it('maps VitePress paths to page files', () => {
    assert.deepEqual(
      [routePathToPage('/joins.html'), routePathToPage('/'), pageToRoutePath('rank-joins.md'), pageToRoutePath('index.md')],
      ['joins.md', 'index.md', '/rank-joins.html', '/'],
    )
  })

  it('strips the site base from a browser route path', () => {
    const rows = [
      ['/grammar/spans.html', '/grammar/'],
      ['/grammar/', '/grammar/'],
      ['/spans.html', '/'],
      ['/spans.html', '/grammar/'],
    ] as const
    assert.deepEqual(
      rows.map(([path, base]) => stripSiteBase(path, base)),
      ['/spans.html', '/', '/spans.html', '/spans.html'],
    )
    assert.deepEqual(
      applyHashRedirect(stripSiteBase('/grammar/joins.html', '/grammar/'), 'intermediate', map),
      { path: '/rank-joins.html', hash: '' },
    )
  })
})
