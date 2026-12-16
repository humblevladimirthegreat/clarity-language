import assert from 'node:assert/strict'
import { Window } from 'happy-dom'
import { describe, it } from 'node:test'

import { cellSortKey, enhanceRootsTables, isRootsUsedTable } from './roots-table-sort.js'

function docWith(html: string): Document {
  const window = new Window()
  window.document.body.innerHTML = html
  return window.document as unknown as Document
}

const rootsTable = `
<div class="vp-doc">
  <table>
    <thead>
      <tr>
        <th>English</th>
        <th>Ageben</th>
        <th>Same root as</th>
        <th>Cue</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>dog</td><td>odogo</td><td></td><td></td></tr>
      <tr><td>cat</td><td>agada</td><td></td><td></td></tr>
      <tr><td>walk</td><td>awala</td><td></td><td></td></tr>
    </tbody>
  </table>
  <table>
    <thead>
      <tr>
        <th>Ageben</th>
        <th>Use</th>
        <th>Cue</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>/z/</td><td>subject</td><td>star</td></tr>
    </tbody>
  </table>
</div>
`

function firstCol(table: HTMLTableElement): string[] {
  return [...table.querySelectorAll('tbody tr')].map((row) => row.children[0]?.textContent ?? '')
}

function secondCol(table: HTMLTableElement): string[] {
  return [...table.querySelectorAll('tbody tr')].map((row) => row.children[1]?.textContent ?? '')
}

describe('isRootsUsedTable', () => {
  it('requires English and Ageben headers', () => {
    const document = docWith(rootsTable)
    const tables = [...document.querySelectorAll('table')] as HTMLTableElement[]
    assert.deepEqual(tables.map(isRootsUsedTable), [true, false])
  })
})

describe('cellSortKey', () => {
  it('trims and lowercases', () => {
    assert.equal(cellSortKey('  Dog  '), 'dog')
  })
})

describe('enhanceRootsTables', () => {
  it('makes only English and Ageben sortable', () => {
    const document = docWith(rootsTable)
    enhanceRootsTables(document)
    const tables = [...document.querySelectorAll('table')] as HTMLTableElement[]
    const roots = tables[0]!
    const other = tables[1]!
    assert.deepEqual(
      [...roots.querySelectorAll('button.roots-sort-btn')].map((b) => b.getAttribute('aria-label')),
      ['Sort by English', 'Sort by Ageben'],
    )
    assert.equal(other.querySelector('button'), null)
    const labels = [...roots.querySelectorAll('th')].map((th) => th.textContent)
    assert.deepEqual(labels, ['English', 'Ageben', 'Same root as', 'Cue'])
  })

  it('cycles English sort then restores teaching order', () => {
    const document = docWith(rootsTable)
    enhanceRootsTables(document)
    const table = document.querySelector('table') as HTMLTableElement
    const english = table.querySelector('button[aria-label="Sort by English"]') as HTMLButtonElement

    english.click()
    assert.deepEqual(firstCol(table), ['cat', 'dog', 'walk'])
    assert.equal(table.querySelector('thead th')?.getAttribute('aria-sort'), 'ascending')

    english.click()
    assert.deepEqual(firstCol(table), ['walk', 'dog', 'cat'])
    assert.equal(table.querySelector('thead th')?.getAttribute('aria-sort'), 'descending')

    english.click()
    assert.deepEqual(firstCol(table), ['dog', 'cat', 'walk'])
    assert.equal(table.querySelector('thead th')?.getAttribute('aria-sort'), 'none')
  })

  it('sorts by Ageben independently', () => {
    const document = docWith(rootsTable)
    enhanceRootsTables(document)
    const table = document.querySelector('table') as HTMLTableElement
    const ageben = table.querySelector('button[aria-label="Sort by Ageben"]') as HTMLButtonElement
    ageben.click()
    assert.deepEqual(secondCol(table), ['agada', 'awala', 'odogo'])
    assert.deepEqual(firstCol(table), ['cat', 'walk', 'dog'])
  })
})
