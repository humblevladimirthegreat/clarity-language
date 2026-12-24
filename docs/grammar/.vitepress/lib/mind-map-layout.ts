/**
 * Places a mind map's visible nodes left to right with `tree()` from
 * d3-hierarchy, and works out the SVG layer drawn under them: parent links,
 * join brackets and cross-link lines. Pure: it takes measured sizes and
 * returns coordinates, with no DOM.
 */
import { hierarchy, tree, type HierarchyNode } from 'd3-hierarchy'

import type { Badge, Bracket, CrossLink, MapNode } from '../../../../src/mind-map/types.ts'

export type Size = { width: number; height: number }

export type LayoutOptions = {
  /** Horizontal space between one column's widest node and the next column. */
  columnGap?: number
  /** Vertical space between two siblings. */
  siblingGap?: number
  /** Vertical space between two neighbours with different parents. */
  cousinGap?: number
  /** Extra space above a bracket's first member, for the bracket's label. */
  bracketLabelHeight?: number
  /** How far left of its members' column a bracket's line sits. */
  bracketInset?: number
  /** Space round the whole map. */
  padding?: number
  /** The size assumed for a node not measured yet. */
  defaultSize?: Size
}

/** One visible node's box: `x` and `y` are its top-left corner. */
export type PlacedNode = {
  id: string
  node: MapNode
  parent: string | null
  /** 0 for the root, counted over visible nodes. */
  level: number
  /** 1-based place among its visible siblings, and how many there are. */
  posInSet: number
  setSize: number
  x: number
  y: number
  width: number
  height: number
}

export type LinkPath = { from: string; to: string; d: string }

export type BracketBox = {
  parent: string
  bracket: Bracket
  /** The bracket's vertical line. */
  x: number
  top: number
  bottom: number
  d: string
  /** Where its label goes: the left edge and top of the strip above its first member. */
  labelX: number
  labelY: number
}

export type CrossLine = {
  from: string
  /** The id the line ends on: the target, or its nearest visible ancestor on the link's path. */
  to: string
  link: CrossLink
  /** True when the target itself is hidden under a fold. */
  folded: boolean
  /** Where the line leaves the `from` node's box. */
  x1: number
  y1: number
  /**
   * Where it ends: on the `to` node's box, or, when the link names a bracket (`link.bracket`) and its owner shows
   * unfolded, at the midpoint of that bracket's vertical line.
   */
  x2: number
  y2: number
}

export type MapLayout = {
  /** Visible nodes in text order (preorder). */
  nodes: PlacedNode[]
  links: LinkPath[]
  brackets: BracketBox[]
  crossLines: CrossLine[]
  width: number
  height: number
}

const DEFAULTS: Required<LayoutOptions> = {
  columnGap: 48,
  siblingGap: 8,
  cousinGap: 16,
  bracketLabelHeight: 0,
  bracketInset: 10,
  padding: 8,
  defaultSize: { width: 120, height: 32 },
}

/** The nodes shown when `folded` holds the ids whose children are hidden, in text order. */
export function visibleNodes(root: MapNode, folded: ReadonlySet<string>): MapNode[] {
  const out: MapNode[] = []
  const walk = (node: MapNode) => {
    out.push(node)
    if (!folded.has(node.id)) node.children.forEach(walk)
  }
  walk(root)
  return out
}

export function layoutMap(
  root: MapNode,
  folded: ReadonlySet<string>,
  sizes: ReadonlyMap<string, Size>,
  options: LayoutOptions = {},
): MapLayout {
  const opt = { ...DEFAULTS, ...options }
  const sizeOf = (id: string): Size => sizes.get(id) ?? opt.defaultSize

  const h = hierarchy(root, (node) => (folded.has(node.id) ? undefined : node.children))
  const order = new Map<HierarchyNode<MapNode>, number>()
  h.eachBefore((node) => order.set(node, order.size))

  // Ids of the first member of each labelled bracket under a visible, unfolded parent.
  const labelled = new Set<string>()
  if (opt.bracketLabelHeight > 0) {
    h.each((node) => {
      if (!node.children) return
      for (const b of node.data.brackets) labelled.add(node.data.children[b.from]?.id ?? '')
    })
  }

  const layout = tree<MapNode>()
    .nodeSize([1, 1])
    .separation((a, b) => {
      const [upper, lower] = order.get(a)! < order.get(b)! ? [a, b] : [b, a]
      const gap = upper.parent === lower.parent ? opt.siblingGap : opt.cousinGap
      const label = labelled.has(lower.data.id) ? opt.bracketLabelHeight : 0
      return (sizeOf(upper.data.id).height + sizeOf(lower.data.id).height) / 2 + gap + label
    })
  const placed = layout(h)

  // Each column is as wide as its widest node.
  const colWidth: number[] = []
  placed.each((node) => {
    colWidth[node.depth] = Math.max(colWidth[node.depth] ?? 0, sizeOf(node.data.id).width)
  })
  const colLeft: number[] = []
  let left = opt.padding
  for (let d = 0; d < colWidth.length; d++) {
    colLeft[d] = left
    left += (colWidth[d] ?? 0) + opt.columnGap
  }

  let minTop = Infinity
  placed.each((node) => {
    minTop = Math.min(minTop, node.x - sizeOf(node.data.id).height / 2 - (labelled.has(node.data.id) ? opt.bracketLabelHeight : 0))
  })
  const shift = opt.padding - minTop

  const nodes: PlacedNode[] = []
  const byId = new Map<string, PlacedNode>()
  placed.eachBefore((node) => {
    const size = sizeOf(node.data.id)
    const siblings = node.parent?.children ?? [node]
    const p: PlacedNode = {
      id: node.data.id,
      node: node.data,
      parent: node.parent?.data.id ?? null,
      level: node.depth,
      posInSet: siblings.indexOf(node) + 1,
      setSize: siblings.length,
      x: colLeft[node.depth] ?? opt.padding,
      y: node.x + shift - size.height / 2,
      width: size.width,
      height: size.height,
    }
    nodes.push(p)
    byId.set(p.id, p)
  })

  const links: LinkPath[] = []
  for (const p of nodes) {
    if (p.parent === null) continue
    const parent = byId.get(p.parent)!
    const x1 = parent.x + parent.width
    const y1 = parent.y + parent.height / 2
    const x2 = p.x
    const y2 = p.y + p.height / 2
    const mx = (x1 + x2) / 2
    links.push({ from: parent.id, to: p.id, d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}` })
  }

  const brackets: BracketBox[] = []
  for (const p of nodes) {
    if (folded.has(p.id)) continue
    for (const bracket of p.node.brackets) {
      const members = p.node.children.slice(bracket.from, bracket.to + 1).map((c) => byId.get(c.id))
      if (members.length === 0 || members.some((m) => !m)) continue
      const boxes = members as PlacedNode[]
      const top = Math.min(...boxes.map((m) => m.y))
      const bottom = Math.max(...boxes.map((m) => m.y + m.height))
      const memberLeft = Math.min(...boxes.map((m) => m.x))
      const x = memberLeft - opt.bracketInset
      const tick = Math.min(opt.bracketInset / 2, 6)
      brackets.push({
        parent: p.id,
        bracket,
        x,
        top,
        bottom,
        d: `M${x + tick},${top} H${x} V${bottom} H${x + tick}`,
        labelX: memberLeft,
        labelY: top - opt.bracketLabelHeight,
      })
    }
  }

  const crossLines: CrossLine[] = []
  for (const p of nodes) {
    for (const link of p.node.crossLinks) {
      // The path runs from the whole map's root; a view of one branch starts it at that branch.
      const start = link.path.indexOf(root.id)
      if (start < 0) continue
      let end: PlacedNode | undefined
      for (const id of link.path.slice(start)) {
        const hit = byId.get(id)
        if (!hit) break
        end = hit
      }
      if (!end || end.id === p.id) continue
      const owner = end
      const named = link.bracket === undefined || owner.id !== link.to || folded.has(owner.id) ? undefined : owner.node.brackets[link.bracket]
      const box = named && brackets.find((b) => b.parent === owner.id && b.bracket === named)
      const [x2, y2] = box ? [box.x, (box.top + box.bottom) / 2] : edgePoint(owner, centre(p))
      const [x1, y1] = edgePoint(p, box ? [x2, y2] : centre(owner))
      crossLines.push({ from: p.id, to: owner.id, link, folded: owner.id !== link.to, x1, y1, x2, y2 })
    }
  }

  let width = 0
  let height = 0
  for (const p of nodes) {
    width = Math.max(width, p.x + p.width)
    height = Math.max(height, p.y + p.height)
  }
  return { nodes, links, brackets, crossLines, width: width + opt.padding, height: height + opt.padding }
}

function centre(box: PlacedNode): [number, number] {
  return [box.x + box.width / 2, box.y + box.height / 2]
}

/** Where the line from `box`'s centre towards the point `to` leaves `box`. */
function edgePoint(box: PlacedNode, to: [number, number]): [number, number] {
  const [cx, cy] = centre(box)
  const dx = to[0] - cx
  const dy = to[1] - cy
  if (dx === 0 && dy === 0) return [cx, cy]
  const t = Math.min(dx === 0 ? Infinity : box.width / 2 / Math.abs(dx), dy === 0 ? Infinity : box.height / 2 / Math.abs(dy))
  return [cx + dx * t, cy + dy * t]
}

/** A bracket's label: its join, its badges, then its shared items. */
export function bracketLabel(bracket: Bracket): string {
  const parts = [bracket.join, ...bracket.badges].filter(Boolean)
  const shared = bracket.shared.map((s) => s.label).filter(Boolean)
  if (shared.length) parts.push(`shared: ${shared.join(', ')}`)
  return parts.join(' · ')
}

/** A bracket's hover text: what the line over the items means, in words. */
export function bracketTitle(bracket: Bracket): string {
  const shared = bracket.shared.map((s) => s.label).filter(Boolean)
  const kind = bracket.badges.length ? ` (${bracket.badges.join(', ')})` : ''
  const join = bracket.join ? `A list joined by ${bracket.join}${kind}` : `A list${kind}`
  return shared.length ? `${join}; every item takes ${shared.join(', ')}` : join
}

/**
 * Where a cross-link's target sits when a fold hides it, or when it lies outside the branch shown (`view`, the id of
 * the node the view starts at; the whole map by default): the labels on its path between the root and the target
 * (the root's own label when there are none), or `null` while the target shows. The CLI's *also in: A > B* reads the
 * same way.
 */
export function alsoIn(root: MapNode, folded: ReadonlySet<string>, link: CrossLink, view = root.id): string[] | null {
  const start = link.path.indexOf(view)
  if (start >= 0 && !link.path.slice(start, -1).some((id) => folded.has(id))) return null
  const byId = new Map<string, MapNode>()
  const walk = (node: MapNode) => {
    byId.set(node.id, node)
    node.children.forEach(walk)
  }
  walk(root)
  const name = (node: MapNode) => node.label
  const where = link.path.slice(1, -1).map((id) => {
    const node = byId.get(id)
    return node ? name(node) : id
  })
  return where.length ? where : [name(root)]
}

/** A cross-link as a card shows it: its label, and `alsoIn` while a fold or the branch shown hides the target. */
export type LinkView = { label: string; alsoIn: string[] | null }

export function linkView(root: MapNode, folded: ReadonlySet<string>, link: CrossLink, view = root.id): LinkView {
  return { label: link.label, alsoIn: alsoIn(root, folded, link, view) }
}

/**
 * The nodes from the root down to the node `id`, both ends included, or `null` when the tree has no such node. The
 * last is the branch a zoomed view shows; the ones before it are its breadcrumb.
 */
export function pathTo(root: MapNode, id: string): MapNode[] | null {
  if (root.id === id) return [root]
  for (const child of root.children) {
    const below = pathTo(child, id)
    if (below) return [root, ...below]
  }
  return null
}

/** The ids a view starting at `root` folds to show `layers` layers below it, counted from `root`, not the whole map. */
export function foldedBelow(root: MapNode, layers: number): Set<string> {
  const out = new Set<string>()
  const walk = (node: MapNode) => {
    if (node.depth - root.depth >= layers && node.count > 0) out.add(node.id)
    node.children.forEach(walk)
  }
  walk(root)
  return out
}

/** A reply shown on the part it points to: the part's words, who wrote it, and its turn, counted from 0. */
export type ReplyMark = { words: number[]; by: string; turn: number }

/** The parts of a map that carry a mark: which clause or badge each reply points to, and which one is chosen now. */
export type PartMarks = { chosen: MapNode | Badge | undefined; replies: Map<MapNode | Badge, ReplyMark[]> }

/** The part of the map that `words` name: a clause before a badge, and the first of two that share them, with the node it sits on. */
export function partNamed(root: MapNode, words: readonly number[]): { node: MapNode; part: MapNode | Badge } | undefined {
  const named = (own: readonly number[] | undefined) => !!own?.length && own.length === words.length && own.every((w, i) => w === words[i])
  const nodes = visibleNodes(root, new Set())
  const clause = nodes.find((n) => named(n.part))
  if (clause) return { node: clause, part: clause }
  const within = (badge: Badge): Badge[] => [badge, ...(badge.inner ?? []).flatMap(within)]
  for (const node of nodes) {
    const badge = node.badges.flatMap(within).find((b) => named(b.words))
    if (badge) return { node, part: badge }
    // A list's frames stand over its first member, and show only with it.
    for (const bracket of node.brackets) {
      const frame = (bracket.frames ?? []).flatMap(within).find((b) => named(b.words))
      if (frame) return { node: node.children[bracket.from] ?? node, part: frame }
    }
  }
  return undefined
}

/** The marks of a map, from the replies to it and the words chosen in it. */
export function partMarks(root: MapNode, replies: readonly ReplyMark[], chosen: readonly number[] | undefined): PartMarks {
  const out: PartMarks = { chosen: chosen && partNamed(root, chosen)?.part, replies: new Map() }
  for (const reply of replies) {
    const part = partNamed(root, reply.words)?.part
    if (part) out.replies.set(part, [...(out.replies.get(part) ?? []), reply])
  }
  return out
}

/** `folded` with each clause that a hinge holds open, and everything above it: the view that starts on its reasons. */
export function openHinged(root: MapNode, folded: ReadonlySet<string>): Set<string> {
  const out = new Set(folded)
  for (const node of visibleNodes(root, new Set())) if (node.hinged) pathTo(root, node.id)?.forEach((n) => out.delete(n.id))
  return out
}

/** `folded` with the nodes above each of `ids` open, so that they show. */
export function showNodes(root: MapNode, folded: ReadonlySet<string>, ids: readonly string[]): Set<string> {
  const out = new Set(folded)
  for (const id of ids) pathTo(root, id)?.slice(0, -1).forEach((n) => out.delete(n.id))
  return out
}
