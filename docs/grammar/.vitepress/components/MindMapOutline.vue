<script setup lang="ts">
import { computed } from 'vue'

import type { Bracket, CrossLink, MapNode } from '../../../../src/mind-map/types.ts'
import { useMapKeys } from '../composables/useMapKeys.ts'
import { bracketTitle, linkView, pathTo, type PartMarks } from '../lib/mind-map-layout.ts'
import MapBracketLabel from './MapBracketLabel.vue'
import MindMapNode from './MindMapNode.vue'

/** The phone view: the same tree as an indented outline, with the same folding, zooming, badges and markers, and no layout. */
const props = defineProps<{
  /** The branch shown: the whole map, or the node it is zoomed into. */
  tree: MapNode
  /** The whole map, when `tree` is a branch of it: links name where a target outside the branch sits. */
  whole?: MapNode
  folded: Set<string>
  outlined: Set<string>
  canInspect?: boolean
  marks?: PartMarks | undefined
}>()

const emit = defineEmits<{
  toggle: [id: string]
  zoom: [id: string | null]
  inspect: [id: string, element: HTMLElement]
  point: [target: { node: string } | { pair: number } | null]
  reveal: [path: string[]]
  target: [words: number[]]
  reply: [turn: number]
}>()

const items = new Map<string, HTMLElement>()

function setItem(id: string, el: unknown) {
  if (el instanceof HTMLElement) items.set(id, el)
  else items.delete(id)
}

const {
  focusId,
  focusNode,
  onKey,
  place,
  visible: rows,
} = useMapKeys({
  root: () => props.tree,
  folded: () => props.folded,
  toggle: (id) => emit('toggle', id),
  zoom: (id) => {
    emit('zoom', id)
    focusNode(id)
  },
  inspect: (id) => inspect(id),
  target: (id) => {
    const words = rows.value.find((n) => n.id === id)?.part
    if (props.marks && words?.length) emit('target', words)
  },
  zoomOut: () => emit('zoom', props.tree.id === props.whole?.id ? null : (parentOf(props.tree.id) ?? null)),
  element: (id) => items.get(id),
})

/** Unfolds the path to a cross-link's target and keeps focus on the row revealed. */
function reveal(path: string[]) {
  emit('reveal', path)
  const target = path[path.length - 1]
  if (target !== undefined) focusNode(target)
}

/** The bracket that opens at each child, keyed by the child's id. */
const bracketAt = computed(() => {
  const out = new Map<string, Bracket>()
  for (const node of rows.value) {
    if (props.folded.has(node.id)) continue
    for (const b of node.brackets) {
      const first = node.children[b.from]
      if (first) out.set(first.id, b)
    }
  }
  return out
})

/** The ids of the rows a shown bracket spans, so each member carries the bracket's line. */
const inBracket = computed(() => {
  const out = new Set<string>()
  for (const node of rows.value) {
    if (props.folded.has(node.id)) continue
    for (const b of node.brackets) node.children.slice(b.from, b.to + 1).forEach((c) => out.add(c.id))
  }
  return out
})

const viewOf = (link: CrossLink) => linkView(props.whole ?? props.tree, props.folded, link, props.tree.id)

function inspect(id: string) {
  const el = items.get(id)
  if (el) emit('inspect', id, el)
}

/** The id of the parent of `id` in the whole map. */
function parentOf(id: string): string | undefined {
  const path = props.whole ? pathTo(props.whole, id) : null
  return path?.at(-2)?.id
}

const treeLabel = computed(() => `Mind map: ${props.tree.label}`)
</script>

<template>
  <ul class="mm-outline" role="tree" :aria-label="treeLabel">
    <li
      v-for="node in rows"
      :key="node.id"
      :ref="(el) => setItem(node.id, el)"
      class="mm-row"
      role="treeitem"
      :aria-level="place(node.id).level"
      :aria-setsize="place(node.id).setSize"
      :aria-posinset="place(node.id).posInSet"
      :aria-expanded="node.children.length ? !folded.has(node.id) : undefined"
      :aria-selected="focusId === node.id"
      :tabindex="focusId === node.id ? 0 : -1"
      :style="{ paddingLeft: `calc(${(node.depth - tree.depth) * 1.1}rem * var(--mm-scale, 1))` }"
      @focus="focusId = node.id"
      @keydown="onKey($event, node.id)"
    >
      <p v-if="bracketAt.get(node.id)" class="bracket" :title="bracketTitle(bracketAt.get(node.id)!)"><MapBracketLabel :bracket="bracketAt.get(node.id)!" :marks="marks" @target="emit('target', $event)" @reply="emit('reply', $event)" /></p>
      <div class="row" :class="{ 'in-bracket': inBracket.has(node.id) }">
        <button
          v-if="node.children.length"
          type="button"
          class="twist"
          tabindex="-1"
          aria-hidden="true"
          @click="emit('toggle', node.id)"
        >
          {{ folded.has(node.id) ? '▸' : '▾' }}
        </button>
        <span v-else class="twist" aria-hidden="true"></span>
        <MindMapNode
          :node="node"
          :folded="folded.has(node.id)"
          :outlined="outlined.has(node.id)"
          :link-view="viewOf"
          :can-zoom="node.id !== tree.id"
          :can-inspect="canInspect"
          @toggle="emit('toggle', node.id)"
          @inspect="inspect(node.id)"
          @zoom="emit('zoom', node.id)"
          @point="(target) => emit('point', target)"
          @reveal="reveal"
          :marks="marks"
          @target="emit('target', $event)"
          @reply="emit('reply', $event)"
        />
      </div>
    </li>
  </ul>
</template>

<style scoped>
.mm-outline {
  margin: 0;
  padding: 0;
  list-style: none;
}
.mm-row {
  margin: 0 0 calc(0.3rem * var(--mm-scale, 1));
  border-radius: 6px;
}
.mm-row:focus {
  outline: none;
}
.mm-row:focus-visible {
  outline: 2px solid var(--vp-c-brand-2);
  outline-offset: 1px;
}
.row {
  display: flex;
  align-items: flex-start;
  gap: calc(0.25rem * var(--mm-scale, 1));
}
.twist {
  flex: none;
  width: calc(1.2rem * var(--mm-scale, 1));
  padding: 0;
  border: 0;
  background: none;
  color: var(--vp-c-text-2);
  font: inherit;
  line-height: 1.6;
  cursor: pointer;
}
/* A bracket is a line down the left of its members, opened by its label. */
.bracket {
  width: fit-content;
  margin: 0 0 0 calc(1.3rem * var(--mm-scale, 1));
  padding: 0 calc(0.5rem * var(--mm-scale, 1)) calc(0.15rem * var(--mm-scale, 1)) calc(0.35rem * var(--mm-scale, 1));
  border-top: 1.5px solid var(--vp-c-text-2);
  border-left: 1.5px solid var(--vp-c-text-2);
  border-top-left-radius: 3px;
  color: var(--vp-c-text-2);
  font-size: calc(0.72rem * var(--mm-scale, 1));
}
.row.in-bracket {
  position: relative;
}
.row.in-bracket::before {
  content: '';
  position: absolute;
  top: -calc(0.3rem * var(--mm-scale, 1));
  bottom: 0;
  left: calc(1.3rem * var(--mm-scale, 1));
  border-left: 1.5px solid var(--vp-c-text-2);
}
.row.in-bracket > .mm-node {
  margin-left: calc(0.15rem * var(--mm-scale, 1));
}
</style>
