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
    const moved: HashRedirect[] = [
      { page: 'rank-joins.md', hash: 'respectively', to: 'list-structure.md', toHash: 'respectively' },
      { page: 'sentence-linkers.md', hash: 'old-id', to: 'sentence-linkers.md', toHash: 'new-id' },
    ]
    assert.deepEqual(applyHashRedirect('/rank-joins.html', '#respectively', moved), {
      path: '/list-structure.html',
      hash: 'respectively',
    })
    assert.deepEqual(applyHashRedirect('/sentence-linkers.html', '#old-id', moved), {
      path: '/sentence-linkers.html',
      hash: 'new-id',
    })
  })

  it('leaves unknown hashes and empty hashes alone', () => {
    assert.equal(applyHashRedirect('/joins.html', '#clause-joins', map), undefined)
    assert.equal(applyHashRedirect('/joins.html', '', map), undefined)
    assert.equal(applyHashRedirect('/clause.html', '#intermediate', map), undefined)
    assert.equal(applyHashRedirect('/joins.html', undefined, map), undefined)
    assert.equal(applyHashRedirect(undefined, '#intermediate', map), undefined)
  })
})

describe('route path round-trip', () => {
  it('maps VitePress paths to page files', () => {
    assert.equal(routePathToPage('/joins.html'), 'joins.md')
    assert.equal(routePathToPage('/'), 'index.md')
    assert.equal(pageToRoutePath('rank-joins.md'), '/rank-joins.html')
    assert.equal(pageToRoutePath('index.md'), '/')
  })

  it('strips the site base from a browser route path', () => {
    assert.equal(stripSiteBase('/grammar/spans.html', '/grammar/'), '/spans.html')
    assert.equal(stripSiteBase('/grammar/', '/grammar/'), '/')
    assert.equal(stripSiteBase('/spans.html', '/'), '/spans.html')
    assert.equal(stripSiteBase('/spans.html', '/grammar/'), '/spans.html')
    assert.deepEqual(
      applyHashRedirect(stripSiteBase('/grammar/joins.html', '/grammar/'), 'intermediate', map),
      { path: '/rank-joins.html', hash: '' },
    )
  })
})
