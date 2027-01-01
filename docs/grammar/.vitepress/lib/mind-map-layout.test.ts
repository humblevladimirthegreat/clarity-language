import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import type { Bracket, CrossLink, MapNode } from '../../../../src/mind-map/types.ts'
import { alsoIn, bracketTitle, foldedBelow, layoutMap, linkView, openHinged, partMarks, partNamed, pathTo, showNodes, visibleNodes, type BracketBox, type CrossLine, type MapLayout, type PlacedNode, type Size } from './mind-map-layout.js'
import { ab } from '../../../../src/ageben-marks.js'

function node(id: string, children: MapNode[] = [], extra: Partial<MapNode> = {}): MapNode {
  return {
    id,
    kind: 'role',
    label: id,
    gloss: id,
    words: [],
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
    const [o1, o2, a] = ['o1', 'o2', 'a'].map((id) => nodes.find((p) => p.id === id)!) as [PlacedNode, PlacedNode, PlacedNode]
    // The label strip sits below the node above.
    assert.deepEqual(
      brackets.map((b) => [b.parent, b.top, b.bottom, b.x < o1.x, a.y + a.height <= b.labelY]),
      [['c1', o1.y, o2.y + o2.height, true, true]],
    )

    assert.equal(layoutMap(root, new Set(['c1']), sizes).brackets.length, 0)
  })

  it('ends a cross-link on its target, or on the nearest visible node of its path', () => {
    const open = layoutMap(root, new Set(), sizes).crossLines
    assert.deepEqual(open.map((l) => [l.from, l.to, l.folded]), [['b', 'd2', false]])
    const shut = layoutMap(root, new Set(['d']), sizes).crossLines
    assert.deepEqual(shut.map((l) => [l.from, l.to, l.folded]), [['b', 'd', true]])
  })

  it('draws a cross-link inside a zoomed branch, and none to a target outside it', () => {
    const c1 = root.children[0]!
    const inside: CrossLink = { kind: 'anaphor', to: 'd1', label: 'it', path: ['root', 'c1', 'd', 'd1'] }
    const zoomed = { ...c1, children: c1.children.map((c) => (c.id === 'a' ? { ...c, crossLinks: [inside] } : c)) }
    assert.deepEqual(layoutMap(zoomed, new Set(), sizes).crossLines.map((l) => [l.from, l.to]), [['a', 'd1']])
    const c2 = root.children[1]!
    assert.deepEqual(layoutMap(c2, new Set(), sizes).crossLines, [])
  })

  it("ends a cross-link that names a bracket at the middle of the bracket's line", () => {
    // zazozon zahelan zal vowurol. zwuzer vehohel. — the second clause's pronoun points at the first clause's list.
    const list: Bracket = { from: 0, to: 1, join: ab('zal'), badges: ['set'], shared: [] }
    const named: CrossLink = { kind: 'anaphor', to: 'c1', label: ab('zazozon zahelan zal'), path: ['root', 'c1'], bracket: 0 }
    const passage = (link: CrossLink) => {
      const map = node('root', [
        node('c1', [node('m1', [], { role: 'z' }), node('m2', [], { role: 'z' })], { kind: 'clause', brackets: [list] }),
        node('c2', [node('r', [], { role: 'z', crossLinks: [link] })], { kind: 'clause' }),
      ], { kind: 'root' })
      finish(map)
      return map
    }
    // Card sizes as the wide layout (1280px) measures them.
    const wide = new Map<string, Size>([
      ['root', { width: 76, height: 34 }],
      ['c1', { width: 96, height: 34 }],
      ['m1', { width: 110, height: 34 }],
      ['m2', { width: 110, height: 34 }],
      ['c2', { width: 96, height: 34 }],
      ['r', { width: 210, height: 34 }],
    ])
    const options = { bracketLabelHeight: 18 }
    /** Where the line crosses each bracket's vertical segment, as [bracket owner, y]. */
    const crossings = (line: CrossLine, boxes: BracketBox[]) =>
      boxes.flatMap((b) => {
        if (line.x1 === line.x2) return []
        const t = (b.x - line.x1) / (line.x2 - line.x1)
        const y = line.y1 + t * (line.y2 - line.y1)
        return t >= 0 && t <= 1 && y >= b.top && y <= b.bottom ? [[b.parent, y] as const] : []
      })

    const open = layoutMap(passage(named), new Set(), wide, options)
    assert.equal(open.brackets.length, 1)
    const b = open.brackets[0]!
    assert.deepEqual(
      open.crossLines.map((l) => [l.from, l.to, l.folded, l.x2, l.y2]),
      [['r', 'c1', false, b.x, (b.top + b.bottom) / 2]],
    )
    const line = open.crossLines[0]!
    const r = open.nodes.find((p) => p.id === 'r')!
    assert.ok(line.x1 >= r.x && line.x1 <= r.x + r.width && line.y1 >= r.y && line.y1 <= r.y + r.height, 'the line leaves the pronoun card')
    assert.deepEqual(crossings(line, open.brackets), [['c1', line.y2]], 'the line meets the bracket only at its end')

    const c1 = (l: MapLayout) => l.nodes.find((p) => p.id === 'c1')!
    const { bracket: _bracket, ...plain } = named
    const unnamed = layoutMap(passage(plain), new Set(), wide, options)
    const onBox = unnamed.crossLines[0]!
    assert.ok(onBox.x2 >= c1(unnamed).x && onBox.x2 <= c1(unnamed).x + c1(unnamed).width, 'a link with no bracket ends on the owner card')
    assert.equal(crossings(onBox, unnamed.brackets).length, 1, 'which is why a list link ends at the bracket: this line crosses it')

    const shut = layoutMap(passage(named), new Set(['c1']), wide, options)
    assert.equal(shut.brackets.length, 0)
    const toFolded = shut.crossLines[0]!
    assert.deepEqual([toFolded.to, toFolded.folded], ['c1', false])
    assert.ok(toFolded.x2 >= c1(shut).x && toFolded.x2 <= c1(shut).x + c1(shut).width, 'a folded owner keeps the end on its card')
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
    assert.deepEqual(
      [[], ['c2'], ['d'], ['c1']].map((folded) => alsoIn(root, new Set(folded), link)),
      [null, null, ['c1', 'd'], ['c1', 'd']],
    )
  })

  it('names the path to a target outside the branch shown', () => {
    const rows: [string[], string][] = [
      [[], 'c2'],
      [[], 'c1'],
      [['d'], 'c1'],
    ]
    assert.deepEqual(
      rows.map(([folded, shown]) => alsoIn(root, new Set(folded), link, shown)),
      [['c1', 'd'], null, ['c1', 'd']],
    )
  })
})

describe('linkView', () => {
  it('labels a link with its own label, and names where a fold hides the target', () => {
    const root = sample()
    const link = root.children[1]!.children[0]!.crossLinks[0]!
    assert.deepEqual(
      [[], ['d']].map((folded) => linkView(root, new Set(folded), link)),
      [
        { label: 'it', alsoIn: null },
        { label: 'it', alsoIn: ['c1', 'd'] },
      ],
    )
  })
})

describe('pathTo', () => {
  it('runs from the root to the node, or is null for an id not in the tree', () => {
    const root = sample()
    assert.deepEqual(
      ['d3a', 'root', 'nope'].map((id) => pathTo(root, id)?.map((n) => n.id) ?? null),
      [['root', 'c1', 'd', 'd3', 'd3a'], ['root'], null],
    )
  })
})

describe('foldedBelow', () => {
  it('counts layers from the node the view starts at', () => {
    const root = sample()
    const c1 = root.children[0]!
    const rows: [MapNode, number][] = [
      [root, 2],
      [c1, 1],
      [c1, 2],
    ]
    assert.deepEqual(
      rows.map(([from, layers]) => [...foldedBelow(from, layers)].sort()),
      [['d', 'd3'], ['d', 'd3'], ['d3']],
    )
  })
})

describe('bracketTitle', () => {
  it('names the join, its kind and what every item shares', () => {
    const bracket: Bracket = { from: 0, to: 1, join: 'and', badges: ['set'], shared: [] }
    assert.deepEqual(
      [bracket, { ...bracket, badges: [], shared: [node('dog')] }].map(bracketTitle),
      ['A list joined by and (set)', 'A list joined by and; every item takes dog'],
    )
  })
})

describe('the parts of a map a reply can point to', () => {
  const badge = (text: string, words: number[]) => ({ family: 'hinge', text, words })
  const because = badge('because', [2])
  const joined = badge('reported', [7])
  const detail = node('detail', [], { depth: 3 })
  const reason = node('reason', [detail], { kind: 'clause', part: [4, 5], hinged: true, depth: 2, count: 1, foldedByDefault: true })
  const other = node('other', [node('hidden', [], { depth: 3 })], { depth: 2, count: 1, foldedByDefault: true })
  const claim = node('claim', [reason, other], {
    kind: 'clause',
    part: [0, 1, 2, 3],
    badges: [because],
    brackets: [{ from: 1, to: 1, join: 'j', badges: ['reported'], shared: [], frames: [joined] }],
    depth: 1,
    count: 4,
  })
  const root = node('root', [claim], { kind: 'root', count: 5 })

  it('finds a clause, a badge and a list\'s frame by their words, and nothing for other words', () => {
    assert.deepEqual(
      [[4, 5], [2], [7], [4], []].map((words) => partNamed(root, words)?.part),
      [reason, because, joined, undefined, undefined],
    )
    assert.equal(partNamed(root, [7])?.node, other)
  })

  it('puts each reply on its part, and marks the one chosen', () => {
    const replies = [{ words: [2], by: 'Bea', turn: 1 }, { words: [2], by: 'Bea', turn: 3 }, { words: [9], by: 'Bea', turn: 5 }]
    const marks = partMarks(root, replies, [4, 5])
    assert.equal(marks.chosen, reason)
    assert.deepEqual([...marks.replies], [[because, replies.slice(0, 2)]])
  })

  it('opens the clauses a hinge holds and what is above them, and leaves other folds', () => {
    assert.deepEqual([...openHinged(root, new Set(['claim', 'reason', 'other']))], ['other'])
  })

  it('opens what is above a node so that it shows, and not the node', () => {
    assert.deepEqual([...showNodes(root, new Set(['claim', 'reason', 'other']), ['reason'])], ['reason', 'other'])
  })
})
