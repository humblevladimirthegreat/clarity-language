import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import type { MapNode } from '../../../../src/mind-map/types.ts'
import { mapNodeTokens, type TokenLike } from './map-node-tokens.js'

function node(id: string, kind: MapNode['kind'], words: number[], children: MapNode[] = []): MapNode {
  return {
    id, kind, label: id, gloss: '', words, badges: [], unordered: [], children, brackets: [],
    foldedByDefault: false, depth: 0, count: 0, crossLinks: [],
  }
}

/** Words 0–2, with an island before word 1 and a full stop at the end. */
const tokens: TokenLike[] = [
  { kind: 'word', word: { at: 0 } },
  { kind: 'island' },
  { kind: 'word', word: { at: 1 } },
  { kind: 'word', word: { at: 2 } },
  { kind: 'punct' },
]

describe('mapNodeTokens', () => {
  const clause = node('c', 'clause', [2], [node('a', 'role', [0]), node('o', 'role', [1])])

  it("gives a role node its own words' tokens", () => {
    assert.deepEqual(mapNodeTokens(clause.children[1]!, tokens), [2])
  })

  it('gives a clause node the tokens of its whole branch, in text order', () => {
    assert.deepEqual(mapNodeTokens(clause, tokens), [0, 2, 3])
  })

  it('gives a node with no words none', () => {
    assert.deepEqual(mapNodeTokens(node('r', 'root', [], [clause]), tokens), [])
  })
})
