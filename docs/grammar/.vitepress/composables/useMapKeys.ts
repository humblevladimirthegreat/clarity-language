import { computed, nextTick, ref, watch, type Ref } from 'vue'

import type { MapNode } from '../../../../src/mind-map/types.ts'
import { visibleNodes } from '../lib/mind-map-layout.ts'

/**
 * Keyboard access shared by the mind map's two views (the laid-out tree and the phone outline).
 * Both are a `role="tree"` whose treeitems carry a roving tab index, so the map is one tab stop.
 * Up and Down move through the visible nodes in text order; Right unfolds a folded node or enters
 * its first child; Left folds an open node or goes to its parent; Enter or Space folds and
 * unfolds; Home and End go to the first and last visible node; Z shows only the branch under the
 * node and Escape goes back up one branch, when the view offers zooming; I opens the node's
 * inspect card, when the view offers one; R chooses the node's clause as the part to reply to, when it offers that. Focus stays on the node
 * that was folded, revealed or zoomed into.
 */

export type MapKeysOptions = {
  root: () => MapNode
  folded: () => ReadonlySet<string>
  toggle: (id: string) => void
  /** Shows only the branch under a node; left out, Z does nothing. */
  zoom?: (id: string) => void
  /** Goes back up one branch from the one shown; left out, Escape does nothing. */
  zoomOut?: () => void
  /** Opens a node's inspect card; left out, I does nothing. */
  inspect?: (id: string) => void
  /** Chooses a node as the part to reply to; left out, R does nothing. */
  target?: (id: string) => void
  /** The treeitem element drawn for a node id, if it is rendered. */
  element: (id: string) => HTMLElement | undefined
}

/** A treeitem's place in the tree, for `aria-level`, `aria-posinset` and `aria-setsize`. */
export type MapItemPlace = { level: number; posInSet: number; setSize: number }

export type MapKeys = {
  /** The id of the one treeitem with `tabindex="0"`. */
  focusId: Ref<string>
  /** The visible nodes, in text order. */
  visible: Readonly<Ref<MapNode[]>>
  /** Makes `id` the tab stop and moves keyboard focus to it once the DOM has caught up. */
  focusNode: (id: string) => void
  /** The keydown handler for the treeitem of `id`. */
  onKey: (event: KeyboardEvent, id: string) => void
  place: (id: string) => MapItemPlace
}

export function useMapKeys(opts: MapKeysOptions): MapKeys {
  const focusId = ref(opts.root().id)

  const visible = computed(() => visibleNodes(opts.root(), opts.folded()))

  /** Every node of the tree by id, with its parent's id. */
  const index = computed(() => {
    const byId = new Map<string, { node: MapNode; parent: MapNode | null }>()
    const walk = (node: MapNode, parent: MapNode | null) => {
      byId.set(node.id, { node, parent })
      for (const child of node.children) walk(child, node)
    }
    walk(opts.root(), null)
    return byId
  })

  // Keep the tab stop on a node that is still shown: the nearest visible ancestor of one that a
  // fold hid, or the root when the tree itself changed.
  watch(visible, (nodes) => {
    const shown = new Set(nodes.map((n) => n.id))
    let id: string | undefined = focusId.value
    while (id !== undefined && !shown.has(id)) id = index.value.get(id)?.parent?.id
    focusId.value = id ?? opts.root().id
  })

  function focusNode(id: string) {
    focusId.value = id
    nextTick(() => {
      const el = opts.element(id)
      if (!el) return
      el.focus({ preventScroll: true })
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })
  }

  function onKey(event: KeyboardEvent, id: string) {
    // Keys pressed on a button inside the node belong to that button.
    if (event.target !== event.currentTarget) return
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const nodes = visible.value
    const at = nodes.findIndex((n) => n.id === id)
    const entry = index.value.get(id)
    if (at < 0 || !entry) return
    const { node, parent } = entry
    const hasChildren = node.children.length > 0
    const isFolded = opts.folded().has(id)
    const go = (target: MapNode | null | undefined) => {
      if (target) focusNode(target.id)
    }
    switch (event.key) {
      case 'ArrowDown':
        go(nodes[at + 1])
        break
      case 'ArrowUp':
        go(nodes[at - 1])
        break
      case 'Home':
        go(nodes[0])
        break
      case 'End':
        go(nodes[nodes.length - 1])
        break
      case 'ArrowRight':
        if (hasChildren && isFolded) opts.toggle(id)
        else go(node.children[0])
        break
      case 'ArrowLeft':
        if (hasChildren && !isFolded) opts.toggle(id)
        else go(parent)
        break
      case 'Enter':
      case ' ':
        if (hasChildren) opts.toggle(id)
        break
      case 'z':
      case 'Z':
        if (!opts.zoom || !hasChildren) return
        opts.zoom(id)
        break
      case 'i':
      case 'I':
        if (!opts.inspect) return
        opts.inspect(id)
        break
      case 'r':
      case 'R':
        if (!opts.target) return
        opts.target(id)
        break
      case 'Escape':
        if (!opts.zoomOut || opts.root().depth === 0) return
        opts.zoomOut()
        break
      default:
        return
    }
    event.preventDefault()
  }

  function place(id: string): MapItemPlace {
    const entry = index.value.get(id)
    const rootDepth = opts.root().depth
    if (!entry) return { level: 1, posInSet: 1, setSize: 1 }
    const siblings = entry.parent?.children ?? [entry.node]
    return {
      level: entry.node.depth - rootDepth + 1,
      posInSet: siblings.indexOf(entry.node) + 1,
      setSize: siblings.length,
    }
  }

  return { focusId, visible, focusNode, onKey, place }
}
