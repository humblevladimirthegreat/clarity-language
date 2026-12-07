<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'

import type { MapNode } from '../../../../src/mind-map/types.ts'
import { bracketLabel, layoutMap, type PlacedNode, type Size } from '../lib/mind-map-layout.ts'
import MindMapNode from './MindMapNode.vue'
import MindMapOutline from './MindMapOutline.vue'

const props = defineProps<{ tree: MapNode }>()

const DEPTH_KEY = 'mind-map-depth'
const DEFAULT_DEPTH = 2
const DEPTHS = [1, 2, 3]
/** Height of the strip above a bracket's first member that holds the bracket's label. */
const BRACKET_LABEL = 18

const depth = ref(DEFAULT_DEPTH)
const english = ref(false)
const folded = shallowRef(new Set<string>())
const outlined = shallowRef(new Set<string>())
const wide = ref(true)
const focusId = ref(props.tree.id)

function readDepth(): number {
  try {
    const n = Number(window.localStorage.getItem(DEPTH_KEY))
    return DEPTHS.includes(n) ? n : DEFAULT_DEPTH
  } catch {
    return DEFAULT_DEPTH
  }
}

function setDepth(n: number) {
  depth.value = n
  try {
    window.localStorage.setItem(DEPTH_KEY, String(n))
  } catch {
    // Storage blocked: the depth holds for this page only.
  }
}

/** The ids a collapsed view at depth `n` folds: at 2 the builder's own choice, otherwise every node with children at depth `n` or deeper. */
function foldedAt(n: number): Set<string> {
  const out = new Set<string>()
  const walk = (node: MapNode) => {
    if (n === DEFAULT_DEPTH ? node.foldedByDefault : node.depth >= n && node.count > 0) out.add(node.id)
    node.children.forEach(walk)
  }
  walk(props.tree)
  return out
}

watch(
  [() => props.tree, depth],
  () => {
    folded.value = foldedAt(depth.value)
    outlined.value = new Set()
  },
  { immediate: true },
)

function toggle(id: string) {
  const next = new Set(folded.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  folded.value = next
}

function point(target: { node: string } | { pair: number } | null) {
  if (target === null) outlined.value = new Set()
  else if ('node' in target) outlined.value = new Set([target.node])
  else {
    const ids = new Set<string>()
    const walk = (node: MapNode) => {
      if (node.pairMarker === target.pair) ids.add(node.id)
      node.children.forEach(walk)
    }
    walk(props.tree)
    outlined.value = ids
  }
}

/** Unfolds every node on `path` above its last id, outlines that last node and brings it into view. */
function reveal(path: string[]) {
  const target = path[path.length - 1]
  if (target === undefined) return
  const next = new Set(folded.value)
  for (const id of path.slice(0, -1)) next.delete(id)
  folded.value = next
  outlined.value = new Set([target])
  if (wide.value) focusId.value = target
  nextTick(() => items.get(target)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }))
}

// Measured sizes: each treeitem is observed, and a change lays the map out again.
const sizes = shallowRef(new Map<string, Size>())
const items = new Map<string, HTMLElement>()
const idOf = new WeakMap<Element, string>()
let observer: ResizeObserver | undefined

function setItem(id: string, el: unknown) {
  const old = items.get(id)
  if (el instanceof HTMLElement) {
    if (old === el) return
    if (old) observer?.unobserve(old)
    items.set(id, el)
    idOf.set(el, id)
    observer?.observe(el)
  } else if (old) {
    observer?.unobserve(old)
    items.delete(id)
  }
}

function measure(els: Iterable<Element>) {
  let next: Map<string, Size> | undefined
  for (const el of els) {
    const id = idOf.get(el)
    if (id === undefined || !(el instanceof HTMLElement)) continue
    const size = { width: el.offsetWidth, height: el.offsetHeight }
    const had = (next ?? sizes.value).get(id)
    if (had && had.width === size.width && had.height === size.height) continue
    next ??= new Map(sizes.value)
    next.set(id, size)
  }
  if (next) sizes.value = next
}

let query: MediaQueryList | undefined
const onQuery = () => {
  wide.value = query?.matches ?? true
}

onMounted(() => {
  depth.value = readDepth()
  query = window.matchMedia('(min-width: 640px)')
  onQuery()
  query.addEventListener('change', onQuery)
  observer = new ResizeObserver((entries) => measure(entries.map((e) => e.target)))
  for (const el of items.values()) observer.observe(el)
})

onBeforeUnmount(() => {
  query?.removeEventListener('change', onQuery)
  observer?.disconnect()
})

const layout = computed(() =>
  layoutMap(props.tree, folded.value, sizes.value, { bracketLabelHeight: BRACKET_LABEL }),
)

// Keep keyboard focus on a node that is still shown.
watch(layout, (l) => {
  if (!l.nodes.some((p) => p.id === focusId.value)) focusId.value = props.tree.id
})

function focusItem(id: string) {
  focusId.value = id
  nextTick(() => items.get(id)?.focus())
}

function onKey(event: KeyboardEvent, p: PlacedNode) {
  if (event.target !== event.currentTarget) return
  const nodes = layout.value.nodes
  const at = nodes.findIndex((q) => q.id === p.id)
  const hasChildren = p.node.children.length > 0
  const isFolded = folded.value.has(p.id)
  switch (event.key) {
    case 'ArrowDown':
      if (at < nodes.length - 1) focusItem(nodes[at + 1].id)
      break
    case 'ArrowUp':
      if (at > 0) focusItem(nodes[at - 1].id)
      break
    case 'Home':
      focusItem(nodes[0].id)
      break
    case 'End':
      focusItem(nodes[nodes.length - 1].id)
      break
    case 'ArrowRight':
      if (hasChildren && isFolded) toggle(p.id)
      else if (hasChildren) focusItem(p.node.children[0].id)
      break
    case 'ArrowLeft':
      if (hasChildren && !isFolded) toggle(p.id)
      else if (p.parent !== null) focusItem(p.parent)
      break
    case 'Enter':
    case ' ':
      if (hasChildren) toggle(p.id)
      break
    default:
      return
  }
  event.preventDefault()
}

const treeLabel = computed(() => `Mind map: ${english.value ? props.tree.gloss : props.tree.label}`)
</script>

<template>
  <div class="mind-map">
    <div class="mm-bar">
      <span class="mm-group" role="group" aria-label="Layers shown">
        <span class="mm-caption">Layers</span>
        <button
          v-for="n in DEPTHS"
          :key="n"
          type="button"
          :aria-pressed="depth === n"
          @click="setDepth(n)"
        >
          {{ n }}
        </button>
      </span>
      <button type="button" class="mm-english" :aria-pressed="english" @click="english = !english">
        English labels
      </button>
    </div>

    <div v-if="wide" class="mm-scroll">
      <div
        class="mm-canvas"
        role="tree"
        :aria-label="treeLabel"
        :style="{ width: `${layout.width}px`, height: `${layout.height}px` }"
      >
        <svg class="mm-svg" :width="layout.width" :height="layout.height" aria-hidden="true">
          <path v-for="l in layout.links" :key="`l:${l.to}`" class="mm-link" :d="l.d" />
          <path
            v-for="b in layout.brackets"
            :key="`b:${b.parent}:${b.bracket.from}`"
            class="mm-bracket"
            :d="b.d"
          />
          <line
            v-for="(c, i) in layout.crossLines"
            :key="`c:${c.from}:${i}`"
            class="mm-cross"
            :class="{ folded: c.folded, outlined: outlined.has(c.link.to) }"
            :x1="c.x1"
            :y1="c.y1"
            :x2="c.x2"
            :y2="c.y2"
          />
        </svg>
        <div
          v-for="b in layout.brackets"
          :key="`bl:${b.parent}:${b.bracket.from}`"
          class="mm-bracket-label"
          :style="{ left: `${b.labelX}px`, top: `${b.labelY}px`, height: `${BRACKET_LABEL}px` }"
        >
          {{ bracketLabel(b.bracket, english) }}
        </div>
        <div
          v-for="p in layout.nodes"
          :key="p.id"
          :ref="(el) => setItem(p.id, el)"
          class="mm-item"
          role="treeitem"
          :aria-level="p.level + 1"
          :aria-setsize="p.setSize"
          :aria-posinset="p.posInSet"
          :aria-expanded="p.node.children.length ? !folded.has(p.id) : undefined"
          :aria-selected="focusId === p.id"
          :tabindex="focusId === p.id ? 0 : -1"
          :style="{
            left: `${p.x}px`,
            top: `${p.y}px`,
            visibility: sizes.has(p.id) ? 'visible' : 'hidden',
          }"
          @focus="focusId = p.id"
          @keydown="onKey($event, p)"
        >
          <MindMapNode
            :node="p.node"
            :english="english"
            :folded="folded.has(p.id)"
            :outlined="outlined.has(p.id)"
            @toggle="toggle(p.id)"
            @point="point"
            @reveal="reveal"
          />
        </div>
      </div>
    </div>

    <MindMapOutline
      v-else
      :tree="tree"
      :folded="folded"
      :english="english"
      :outlined="outlined"
      @toggle="toggle"
      @point="point"
      @reveal="reveal"
    />
  </div>
</template>

<style scoped>
.mind-map {
  margin: 0.75rem 0;
}
.mm-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
  font-size: 0.8rem;
}
.mm-group {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}
.mm-caption {
  color: var(--vp-c-text-2);
}
.mm-bar button {
  padding: 0.1rem 0.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
  cursor: pointer;
}
.mm-bar button[aria-pressed='true'] {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}
.mm-scroll {
  overflow: auto;
  max-width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
}
.mm-canvas {
  position: relative;
}
.mm-svg {
  position: absolute;
  top: 0;
  left: 0;
  overflow: visible;
  pointer-events: none;
}
.mm-link {
  fill: none;
  stroke: var(--vp-c-text-3);
  stroke-width: 1.2;
}
.mm-bracket {
  fill: none;
  stroke: var(--vp-c-text-2);
  stroke-width: 1.5;
}
.mm-cross {
  stroke: var(--vp-c-brand-1);
  stroke-width: 1.2;
  stroke-dasharray: 4 3;
  opacity: 0.7;
}
.mm-cross.folded {
  opacity: 0.35;
}
.mm-cross.outlined {
  stroke-width: 2;
  opacity: 1;
}
.mm-bracket-label {
  position: absolute;
  color: var(--vp-c-text-2);
  font-size: 0.72rem;
  line-height: 16px;
  white-space: nowrap;
}
.mm-item {
  position: absolute;
  width: max-content;
  max-width: 18rem;
  border-radius: 6px;
  transition:
    left 0.15s ease,
    top 0.15s ease;
}
.mm-item:focus-visible {
  outline: 2px solid var(--vp-c-brand-2);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .mm-item {
    transition: none;
  }
}
</style>
