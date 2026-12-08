import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import type { Bracket, CrossLink, MapNode } from '../../../../src/mind-map/types.ts'
import { alsoIn, layoutMap, linkView, visibleNodes, type PlacedNode, type Size } from './mind-map-layout.js'

function node(id: string, children: MapNode[] = [], extra: Partial<MapNode> = {}): MapNode {
  return {
    id,
    kind: 'role',
    label: id,
    gloss: id,
    badges: [],
    unordered: [],
    children,
    brackets: [],
    foldedByDefault: false,
    depth: 0,
    count: 0,
    crossLinks: [],
    ...extra,
  }
}

/** Sets depth and count down the tree, as the builder does. */
function finish(n: MapNode, depth = 0): number {
  n.depth = depth
  n.count = n.children.reduce((sum, c) => sum + 1 + finish(c, depth + 1), 0)
  return n.count
}

/** A passage of two clauses; the first has a joined pair of objects and a detail with its own children. */
function sample(): MapNode {
  const bracket: Bracket = { from: 1, to: 2, join: 'and', badges: ['set'], shared: [] }
  const link: CrossLink = { kind: 'anaphor', to: 'd2', label: 'it', path: ['root', 'c1', 'd', 'd2'] }
  const root = node('root', [
    node('c1', [
      node('a', [], { role: 'a' }),
      node('o1', [], { role: 'o' }),
      node('o2', [], { role: 'o' }),
      node('d', [node('d1'), node('d2'), node('d3', [node('d3a')])]),
    ], { brackets: [bracket] }),
    node('c2', [node('b', [], { crossLinks: [link] }), node('e')]),
  ], { kind: 'root' })
  finish(root)
  return root
}

/** Varied sizes, so spacing depends on the measured heights. */
function sizesFor(root: MapNode): Map<string, Size> {
  const sizes = new Map<string, Size>()
  visibleNodes(root, new Set()).forEach((n, i) => sizes.set(n.id, { width: 60 + ((i * 37) % 90), height: 24 + ((i * 13) % 30) }))
  return sizes
}

function overlaps(a: PlacedNode, b: PlacedNode): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
}

describe('layoutMap', () => {
  const root = sample()
  const sizes = sizesFor(root)

  it('places no two nodes over each other', () => {
    for (const options of [{}, { bracketLabelHeight: 18 }]) {
      const { nodes } = layoutMap(root, new Set(), sizes, options)
      assert.equal(nodes.length, visibleNodes(root, new Set()).length)
      for (let i = 0; i < nodes.length; i++)
        for (let j = i + 1; j < nodes.length; j++)
          assert.ok(!overlaps(nodes[i]!, nodes[j]!), `${nodes[i]!.id} overlaps ${nodes[j]!.id}`)
    }
  })

  it('keeps text order top to bottom', () => {
    const { nodes } = layoutMap(root, new Set(), sizes)
    const byId = new Map(nodes.map((p) => [p.id, p]))
    for (const p of nodes) {
      const kids = p.node.children.map((c) => byId.get(c.id)!)
      for (let i = 1; i < kids.length; i++)
        assert.ok(kids[i - 1]!.y + kids[i - 1]!.height <= kids[i]!.y, `${kids[i - 1]!.id} above ${kids[i]!.id}`)
    }
    const leaves = nodes.filter((p) => p.node.children.length === 0)
    for (let i = 1; i < leaves.length; i++) assert.ok(leaves[i - 1]!.y < leaves[i]!.y, `${leaves[i - 1]!.id} above ${leaves[i]!.id}`)
  })

  it('makes each column as wide as its widest node', () => {
    const { nodes } = layoutMap(root, new Set(), sizes, { columnGap: 40 })
    const widest = new Map<number, number>()
    const left = new Map<number, number>()
    for (const p of nodes) {
      widest.set(p.level, Math.max(widest.get(p.level) ?? 0, p.width))
      if (left.has(p.level)) assert.equal(p.x, left.get(p.level))
      left.set(p.level, p.x)
    }
    for (let d = 1; left.has(d); d++) assert.equal(left.get(d), left.get(d - 1)! + widest.get(d - 1)! + 40)
  })

  it('gives a folded branch no space', () => {
    const folded = layoutMap(root, new Set(['d']), sizes)
    assert.deepEqual(folded.nodes.map((p) => p.id).filter((id) => id.startsWith('d')), ['d'])

    const pruned = sample()
    pruned.children[0]!.children[3]!.children = []
    finish(pruned)
    const bare = layoutMap(pruned, new Set(), sizes)
    const at = (l: typeof bare) => l.nodes.map((p) => [p.id, p.x, p.y])
    assert.deepEqual(at(folded), at(bare))
    assert.equal(folded.height, bare.height)
  })

  it('spans a bracket over its members', () => {
    const { nodes, brackets } = layoutMap(root, new Set(), sizes, { bracketLabelHeight: 18 })
    assert.equal(brackets.length, 1)
    const b = brackets[0]!
    const o1 = nodes.find((p) => p.id === 'o1')!
    const o2 = nodes.find((p) => p.id === 'o2')!
    assert.equal(b.parent, 'c1')
    assert.equal(b.top, o1.y)
    assert.equal(b.bottom, o2.y + o2.height)
    assert.ok(b.x < o1.x)
    const a = nodes.find((p) => p.id === 'a')!
    assert.ok(a.y + a.height <= b.labelY, 'the label strip sits below the node above')

    assert.equal(layoutMap(root, new Set(['c1']), sizes).brackets.length, 0)
  })

  it('ends a cross-link on its target, or on the nearest visible node of its path', () => {
    const open = layoutMap(root, new Set(), sizes).crossLines
    assert.deepEqual(open.map((l) => [l.from, l.to, l.folded]), [['b', 'd2', false]])
    const shut = layoutMap(root, new Set(['d']), sizes).crossLines
    assert.deepEqual(shut.map((l) => [l.from, l.to, l.folded]), [['b', 'd', true]])
  })

  it('links each visible child to its parent', () => {
    const { links, nodes } = layoutMap(root, new Set(['c2']), sizes)
    assert.equal(links.length, nodes.length - 1)
    assert.ok(!links.some((l) => l.from === 'c2'))
  })
})

describe('alsoIn', () => {
  const root = sample()
  const link = root.children[1]!.children[0]!.crossLinks[0]!

  it('names the path to a folded-away target, and nothing while it shows', () => {
    assert.equal(alsoIn(root, new Set(), link, false), null)
    assert.equal(alsoIn(root, new Set(['c2']), link, false), null)
    assert.deepEqual(alsoIn(root, new Set(['d']), link, false), ['c1', 'd'])
    assert.deepEqual(alsoIn(root, new Set(['c1']), link, false), ['c1', 'd'])
  })

  it('uses glosses in English mode', () => {
    const glossed = sample()
    glossed.children[0]!.gloss = 'first'
    assert.deepEqual(alsoIn(glossed, new Set(['d']), link, true), ['first', 'd'])
  })
})

describe('linkView', () => {
  it("labels a link with its target's gloss in English mode", () => {
    const root = sample()
    root.children[0]!.children[3]!.children[1]!.gloss = 'second'
    const link = root.children[1]!.children[0]!.crossLinks[0]!
    assert.deepEqual(linkView(root, new Set(), link, false), { label: 'it', alsoIn: null })
    assert.deepEqual(linkView(root, new Set(['d']), link, true), { label: 'second', alsoIn: ['c1', 'd'] })
  })
})
