<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'

import type { CrossLink, MapNode } from '../../../../src/mind-map/types.ts'
import { useMapKeys } from '../composables/useMapKeys.ts'
import { useMapSize } from '../composables/useMapSize.ts'
import { bracketTitle, foldedBelow, layoutMap, linkView, openHinged, partMarks, partNamed, pathTo, showNodes, type ReplyMark, type Size } from '../lib/mind-map-layout.ts'
import MapBracketLabel from './MapBracketLabel.vue'
import MindMapNode from './MindMapNode.vue'
import MindMapOutline from './MindMapOutline.vue'

const props = defineProps<{
  tree: MapNode
  /** Whether nodes offer an inspect card: the page that holds the parse shows it on `inspect`. */
  canInspect?: boolean
  /** Whether a clause or a badge can be chosen as the part to reply to. Such a map opens on its reasons, at the default depth. */
  canTarget?: boolean
  /** The words of the part chosen in this map. */
  chosen?: number[] | undefined
  /** The replies to parts of this map, each a marker on its part. */
  replies?: ReplyMark[]
}>()

const emit = defineEmits<{
  /** A node's ⓘ or I: show its inspect card by `element`, the node's treeitem. */
  inspect: [node: MapNode, element: HTMLElement]
  /** A clause or a badge is chosen as the part to reply to, by its words. */
  target: [words: number[]]
  /** A reply's marker is chosen: show that turn. */
  reply: [turn: number]
}>()

const DEPTH_KEY = 'mind-map-depth'
const DEFAULT_DEPTH = 2
const DEPTHS = [1, 2, 3]
/** Height of the strip above a bracket's first member that holds the bracket's label, at size 1. */
const BRACKET_LABEL = 18
/** The layout's gaps at size 1; each scales with the map. */
const GAPS = { columnGap: 48, siblingGap: 8, cousinGap: 16, bracketInset: 10 }
/** How long after a size change the layout keeps the focused node in view while the nodes are measured again. */
const KEEP_MS = 500

const depth = ref(DEFAULT_DEPTH)
const folded = shallowRef(new Set<string>())
const outlined = shallowRef(new Set<string>())
const wide = ref(true)
const size = useMapSize()
const { scale, canGrow, canShrink, grow, shrink, onWheel } = size
const scroller = ref<HTMLElement | null>(null)
/** The node the view is zoomed into, or `null` for the whole map. */
const zoomId = ref<string | null>(null)
/** The whole map's root down to the zoomed node; just the root when not zoomed. */
const zoomPath = computed(() => (zoomId.value === null ? null : pathTo(props.tree, zoomId.value)) ?? [props.tree])
/** The branch shown: the zoomed node, or the whole map. */
const shown = computed(() => zoomPath.value[zoomPath.value.length - 1]!)
const { focusId, focusNode, onKey } = useMapKeys({
  root: () => shown.value,
  folded: () => folded.value,
  toggle,
  zoom: (id) => zoomTo(id),
  zoomOut: () => zoomTo(zoomPath.value.at(-2)?.id ?? null),
  inspect: (id) => inspect(id),
  target: (id) => {
    const words = pathTo(shown.value, id)?.at(-1)?.part
    if (props.canTarget && words?.length) emit('target', words)
  },
  element: (id) => items.get(id),
})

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
  if (props.canTarget) return
  try {
    window.localStorage.setItem(DEPTH_KEY, String(n))
  } catch {
    // Storage blocked: the depth holds for this page only.
  }
}

/**
 * The ids a collapsed view at depth `n` folds: on the whole map at 2 the builder's own choice, otherwise every node
 * with children `n` or more layers below the node the view starts at.
 */
function foldedAt(n: number): Set<string> {
  if (zoomId.value !== null || n !== DEFAULT_DEPTH) return foldedBelow(shown.value, n)
  const out = new Set<string>()
  const walk = (node: MapNode) => {
    if (node.foldedByDefault) out.add(node.id)
    node.children.forEach(walk)
  }
  walk(props.tree)
  return props.canTarget ? openHinged(props.tree, out) : out
}

const marks = computed(() => (props.canTarget ? partMarks(props.tree, props.replies ?? [], props.chosen) : undefined))
/** `ids` folded, less what hides a part that has a reply. */
const withReplies = (ids: Set<string>) => showNodes(props.tree, ids, (props.replies ?? []).flatMap((r) => partNamed(props.tree, r.words)?.node.id ?? []))

watch(
  [() => props.tree, depth],
  ([tree], [oldTree]) => {
    if (tree !== oldTree) zoomId.value = null
    folded.value = withReplies(foldedAt(depth.value))
    outlined.value = new Set()
  },
  { immediate: true },
)
watch(
  () => props.replies?.length,
  () => (folded.value = withReplies(folded.value)),
)

/**
 * Shows only the branch under `id` (`null`: the whole map again), folded to the chosen layers counted from it, and
 * keeps focus on that node. Nodes outside the branch drop out; links to them name where they sit.
 */
function zoomTo(id: string | null) {
  const target = id === props.tree.id ? null : id
  if (target !== null && !pathTo(props.tree, target)?.at(-1)?.children.length) return
  zoomId.value = target
  folded.value = foldedAt(depth.value)
  outlined.value = new Set()
  if (wide.value) focusNode(target ?? props.tree.id)
}

/** Asks the page for a node's inspect card, anchored on its treeitem. */
function inspect(id: string, element = items.get(id)) {
  const node = pathTo(shown.value, id)?.at(-1)
  if (props.canInspect && node && element) emit('inspect', node, element)
}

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

/** Unfolds every node on `path` above its last id, outlines that last node and, in the wide view, focuses it (the outline focuses its own rows). */
function reveal(path: string[]) {
  const target = path[path.length - 1]
  if (target === undefined) return
  // A target outside the zoomed branch: back to the whole map first.
  if (zoomId.value !== null && !path.includes(zoomId.value)) zoomTo(null)
  const next = new Set(folded.value)
  for (const id of path.slice(0, -1)) next.delete(id)
  folded.value = next
  outlined.value = new Set([target])
  if (wide.value) focusNode(target)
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
  if (!props.canTarget) depth.value = readDepth()
  size.load()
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

const bracketLabelHeight = computed(() => BRACKET_LABEL * scale.value)
const layout = computed(() => {
  const s = scale.value
  return layoutMap(shown.value, folded.value, sizes.value, {
    bracketLabelHeight: bracketLabelHeight.value,
    columnGap: GAPS.columnGap * s,
    siblingGap: GAPS.siblingGap * s,
    cousinGap: GAPS.cousinGap * s,
    bracketInset: GAPS.bracketInset * s,
  })
})

/** Fit: the largest size at which the open map fits the frame's width (never below 1; a large map scrolls). */
function fit() {
  const frame = scroller.value
  if (frame) size.fit(frame.clientWidth, layout.value.width)
}

// A size change re-measures every node, and the layout moves several times; each time, the focused node is centred.
let keepUntil = 0
watch(scale, () => {
  keepUntil = performance.now() + KEEP_MS
})
watch(layout, (now) => {
  const frame = scroller.value
  if (!frame || performance.now() > keepUntil) return
  const p = now.nodes.find((n) => n.id === focusId.value)
  if (!p) return
  frame.scrollLeft = p.x + p.width / 2 - frame.clientWidth / 2
  frame.scrollTop = p.y + p.height / 2 - frame.clientHeight / 2
})

const viewOf = (link: CrossLink) => linkView(props.tree, folded.value, link, shown.value.id)

const treeLabel = computed(() => `Mind map: ${shown.value.label}`)
</script>

<template>
  <div class="mind-map" :style="{ '--mm-scale': scale }">
    <div class="mm-bar">
      <span class="mm-group" role="group" aria-label="Layers shown">
        <span class="mm-caption" title="How many layers below the root show unfolded">Layers</span>
        <button
          v-for="n in DEPTHS"
          :key="n"
          type="button"
          :aria-pressed="depth === n"
          :title="`Show ${n} layer${n === 1 ? '' : 's'} below the root; fold the rest`"
          @click="setDepth(n)"
        >
          {{ n }}
        </button>
      </span>
      <span class="mm-group" role="group" aria-label="Map size">
        <span class="mm-caption">Size</span>
        <button type="button" aria-label="smaller" title="Smaller (Ctrl + wheel)" :disabled="!canShrink" @click="shrink">A−</button>
        <button type="button" aria-label="larger" title="Larger (Ctrl + wheel)" :disabled="!canGrow" @click="grow">A+</button>
        <button v-if="wide" type="button" title="Largest size that fits the frame's width" @click="fit">Fit</button>
      </span>
    </div>

    <nav v-if="zoomId !== null" class="mm-crumbs" aria-label="Branch shown">
      <template v-for="(node, i) in zoomPath" :key="node.id">
        <span v-if="i > 0" class="mm-sep" aria-hidden="true">›</span>
        <button
          v-if="i < zoomPath.length - 1"
          type="button"
          :title="i === 0 ? 'Back to the whole map' : 'Show only this branch'"
          @click="zoomTo(node.id)"
        >
          {{ i === 0 ? 'Whole map' : node.label }}
        </button>
        <span v-else aria-current="location">{{ node.label }}</span>
      </template>
    </nav>

    <div v-if="wide" ref="scroller" class="mm-scroll" @wheel="onWheel">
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
          :title="bracketTitle(b.bracket)"
          :style="{ left: `${b.labelX}px`, top: `${b.labelY}px`, height: `${bracketLabelHeight}px` }"
        >
          <MapBracketLabel :bracket="b.bracket" :marks="marks" @target="emit('target', $event)" @reply="emit('reply', $event)" />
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
            opacity: sizes.has(p.id) ? 1 : 0,
          }"
          @focus="focusId = p.id"
          @keydown="onKey($event, p.id)"
        >
          <MindMapNode
            :node="p.node"
            :folded="folded.has(p.id)"
            :outlined="outlined.has(p.id)"
            :link-view="viewOf"
            :can-zoom="p.id !== shown.id"
            :can-inspect="canInspect"
            @toggle="toggle(p.id)"
            @inspect="inspect(p.id)"
            @zoom="zoomTo(p.id)"
            @point="point"
            @reveal="reveal"
            :marks="marks"
            @target="emit('target', $event)"
            @reply="emit('reply', $event)"
          />
        </div>
      </div>
    </div>

    <MindMapOutline
      v-else
      :tree="shown"
      :whole="tree"
      :folded="folded"
      :outlined="outlined"
      @toggle="toggle"
      @zoom="zoomTo"
      @inspect="inspect"
      :can-inspect="canInspect"
      @point="point"
      @reveal="reveal"
      :marks="marks"
      @target="emit('target', $event)"
      @reply="emit('reply', $event)"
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
.mm-bar button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.mm-bar button[aria-pressed='true'] {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}
.mm-crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3rem;
  margin-bottom: 0.5rem;
  font-size: 0.8rem;
}
.mm-crumbs button {
  padding: 0;
  border: none;
  background: none;
  color: var(--vp-c-brand-1);
  font: inherit;
  cursor: pointer;
}
.mm-crumbs button:hover {
  text-decoration: underline;
}
.mm-sep {
  color: var(--vp-c-text-3);
}
/* Drag the bottom-right corner to make the map taller or shorter; the map scrolls inside. */
.mm-scroll {
  overflow: auto;
  max-width: 100%;
  min-height: 8rem;
  resize: vertical;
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
  font-size: calc(0.72rem * var(--mm-scale, 1));
  line-height: calc(16px * var(--mm-scale, 1));
  white-space: nowrap;
}
.mm-item {
  position: absolute;
  width: max-content;
  max-width: calc(18rem * var(--mm-scale, 1));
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
