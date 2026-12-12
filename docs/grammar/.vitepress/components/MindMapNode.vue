<script setup lang="ts">
import { computed, defineComponent, h, type PropType, type VNode } from 'vue'

import type { Badge, CrossLink, MapNode } from '../../../../src/mind-map/types.ts'
import type { LinkView } from '../lib/mind-map-layout.ts'
import { data as roleLetters } from '../lib/role-letters.data'
import { roleTitle } from '../lib/role-letters'

const props = defineProps<{
  node: MapNode
  folded: boolean
  outlined: boolean
  /** How each link reads (`linkView` in the layout library): its label, and where its target sits when a fold hides it. */
  linkView?: (link: CrossLink) => LinkView
  /** Whether the node offers to become the root of the view: a node with children, other than the one shown as root. */
  canZoom?: boolean
  /** Whether the node offers its inspect card (the page shows one only when it has the parse). */
  canInspect?: boolean
}>()

const emit = defineEmits<{
  toggle: []
  zoom: []
  inspect: []
  point: [target: { node: string } | { pair: number } | null]
  reveal: [path: string[]]
}>()

const emoji = computed(() => (props.node.kind === 'topic' ? props.node.emoji : undefined))

/** ① for 1, up to ⑳; past that the number in parentheses. */
function pairGlyph(n: number): string {
  return n >= 1 && n <= 20 ? String.fromCodePoint(0x2460 + n - 1) : `(${n})`
}
/** Whether the node has words of its own, or below it for a clause, for its inspect card to show. */
const hasWords = computed(() => {
  const any = (n: MapNode): boolean => n.words.length > 0 || (n.kind === 'clause' && n.children.some(any))
  return props.node.kind !== 'unparsed' && any(props.node)
})
const pairMark = computed(() => (props.node.pairMarker === undefined ? '' : pairGlyph(props.node.pairMarker)))

type BadgeItem = { order: false; family: string; term: string | undefined; text: string; inner: Badge[] } | { order: true; text: string; name: string }

/**
 * The frames nested in a badge, each a chip inside its outer badge's chip, recursively. Its elements carry no
 * scope id, so the style block reaches them through `:deep(.inner-badge)`.
 */
const InnerBadges = defineComponent({
  name: 'InnerBadges',
  props: { badges: { type: Array as PropType<Badge[]>, required: true } },
  setup(innerProps): () => VNode {
    return () =>
      h(
        'ul',
        { class: 'inner-badges' },
        innerProps.badges.map((badge, i) =>
          h('li', { key: i, class: `inner-badge family-${badge.family}`, title: badge.term ?? badge.family }, [
            badge.text,
            badge.inner?.length ? h(InnerBadges, { badges: badge.inner }) : null,
          ]),
        ),
      )
  },
})

/**
 * The badges in their order, with an *order not settled* marker after the later badge of each `unordered` pair:
 * between the two when they are neighbours, naming both when they are not.
 */
const badgeItems = computed<BadgeItem[]>(() => {
  const { badges, unordered } = props.node
  const items: BadgeItem[] = []
  badges.forEach((badge, i) => {
    items.push({ order: false, family: badge.family, term: badge.term, text: badge.text, inner: badge.inner ?? [] })
    for (const [a, b] of unordered) {
      const first = Math.min(a, b)
      const last = Math.max(a, b)
      const left = badges[first]?.text
      const right = badges[last]?.text
      if (last !== i || left === undefined || right === undefined) continue
      const name = `order not settled between ${left} and ${right}`
      // A neighbour pair's marker sits between the two badges, so it moves before the later one.
      if (last === first + 1) items.splice(items.length - 1, 0, { order: true, text: '⇄ order not settled', name })
      else items.push({ order: true, text: `⇄ order not settled: ${left} / ${right}`, name })
    }
  })
  return items
})

const LINK_WORDS: Partial<Record<CrossLink['kind'], string>> = {
  anaphor: 'refers to',
  answer: 'answers',
  standIn: 'stands for',
  standInBack: 'stands for',
  hookResume: 'resumes',
  listener: 'addressed to',
  addressees: 'addressed to',
}
/** Each link with its label and the path to its target when a fold hides it. */
const links = computed(() =>
  props.node.crossLinks.map((link) => {
    const view = props.linkView?.(link)
    return { link, label: view?.label ?? link.label, where: view?.alsoIn?.join(' > ') ?? '' }
  }),
)
function linkName(link: CrossLink, label: string, where: string): string {
  const shown = where ? `, folded away in ${where}` : ''
  return `${LINK_WORDS[link.kind] ?? 'linked to'} ${label}${shown}: show it`
}
</script>

<template>
  <div class="mm-node" :class="[`kind-${node.kind}`, { outlined, folded }]">
    <div class="head">
      <span v-if="node.role" class="role" :title="roleTitle(roleLetters, node.role)">{{ node.role }}</span>
      <span v-if="emoji" class="emoji" aria-hidden="true">{{ emoji }}</span>
      <span class="label">{{ node.label }}</span>
      <button
        v-if="pairMark"
        type="button"
        class="pair"
        :title="`Goes with the item marked ${pairMark} in the other list (respectively)`"
        :aria-label="`respectively, pair ${node.pairMarker}: show its partners`"
        @mouseenter="emit('point', { pair: node.pairMarker! })"
        @mouseleave="emit('point', null)"
        @focus="emit('point', { pair: node.pairMarker! })"
        @blur="emit('point', null)"
        @click.stop="emit('point', { pair: node.pairMarker! })"
      >
        {{ pairMark }}
      </button>
      <span v-if="(canInspect && hasWords) || node.children.length" class="tools">
        <button
          v-if="canInspect && hasWords"
          type="button"
          class="info"
          tabindex="-1"
          title="More about this node (I)"
          aria-label="more about this node"
          @click.stop="emit('inspect')"
        >
          ⓘ
        </button>
        <button
          v-if="canZoom && node.children.length"
          type="button"
          class="zoom"
          tabindex="-1"
          title="Show only this branch (Z)"
          aria-label="show only this branch"
          @click.stop="emit('zoom')"
        >
          ⤢
        </button>
        <button
          v-if="folded && node.count > 0"
          type="button"
          class="more"
          tabindex="-1"
          :title="`Unfold ${node.count} more (Enter)`"
          :aria-label="`unfold ${node.count} more`"
          @click.stop="emit('toggle')"
        >
          +{{ node.count }}
        </button>
        <button
          v-else-if="node.children.length"
          type="button"
          class="fold"
          tabindex="-1"
          title="Fold this branch (Enter)"
          aria-label="fold"
          @click.stop="emit('toggle')"
        >
          −
        </button>
      </span>
    </div>
    <div v-if="node.gloss && node.gloss !== node.label" class="gloss">{{ node.gloss }}</div>
    <ul v-if="badgeItems.length" class="badges" aria-label="frames">
      <li
        v-for="(item, i) in badgeItems"
        :key="i"
        :class="item.order ? 'order' : `badge family-${item.family}`"
        :title="item.order ? item.name : (item.term ?? item.family)"
      >
        <template v-if="item.order"><span aria-hidden="true">{{ item.text }}</span><span class="sr-only">{{ item.name }}</span></template>
        <template v-else>{{ item.text }}<InnerBadges v-if="item.inner.length" :badges="item.inner" /></template>
      </li>
    </ul>
    <ul v-if="node.crossLinks.length" class="links" aria-label="links">
      <li v-for="({ link, label, where }, i) in links" :key="i">
        <button
          type="button"
          class="link"
          :class="[`link-${link.kind}`, { 'folded-away': where }]"
          :title="linkName(link, label, where)"
          :aria-label="linkName(link, label, where)"
          @mouseenter="emit('point', { node: link.to })"
          @mouseleave="emit('point', null)"
          @focus="emit('point', { node: link.to })"
          @blur="emit('point', null)"
          @click.stop="emit('reveal', link.path)"
        >
          → {{ label }}<span v-if="where" class="also"> (also in: {{ where }})</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.mm-node {
  position: relative;
  box-sizing: border-box;
  max-width: calc(18rem * var(--mm-scale, 1));
  padding: calc(0.3rem * var(--mm-scale, 1)) calc(0.3rem * var(--mm-scale, 1)) calc(0.35rem * var(--mm-scale, 1)) calc(0.55rem * var(--mm-scale, 1));
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: calc(0.85rem * var(--mm-scale, 1));
  line-height: 1.3;
}
.mm-node.kind-root,
.mm-node.kind-topic {
  background: var(--vp-c-bg-mute);
  font-weight: 600;
}
.mm-node.kind-unparsed {
  border-style: dashed;
  border-color: var(--vp-c-text-3);
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-style: italic;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.mm-node.outlined {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
.head {
  display: flex;
  align-items: baseline;
  gap: calc(0.35rem * var(--mm-scale, 1));
}
.role {
  flex: none;
  padding: 0 calc(0.3rem * var(--mm-scale, 1));
  border-radius: 4px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: calc(0.75rem * var(--mm-scale, 1));
  font-weight: 400;
}
.label {
  overflow-wrap: anywhere;
}
.gloss {
  color: var(--vp-c-text-2);
  font-size: calc(0.78rem * var(--mm-scale, 1));
  font-weight: 400;
  overflow-wrap: anywhere;
}
.badges,
.links {
  display: flex;
  flex-wrap: wrap;
  gap: calc(0.25rem * var(--mm-scale, 1));
  margin: calc(0.2rem * var(--mm-scale, 1)) 0 0;
  padding: 0;
  list-style: none;
}
.badges li.badge {
  margin: 0;
  padding: 0 calc(0.35rem * var(--mm-scale, 1));
  border: 1px solid var(--vp-c-brand-soft);
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-text-1);
  font-size: calc(0.72rem * var(--mm-scale, 1));
  font-weight: 400;
}
.badges li.family-unknown {
  border-color: var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
}
.badges :deep(.inner-badges) {
  display: inline-flex;
  flex-wrap: wrap;
  gap: calc(0.2rem * var(--mm-scale, 1));
  margin: 0 0 0 calc(0.25rem * var(--mm-scale, 1));
  padding: 0;
  list-style: none;
  vertical-align: baseline;
}
.badges :deep(.inner-badge) {
  margin: 0;
  padding: 0 calc(0.3rem * var(--mm-scale, 1));
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: calc(0.68rem * var(--mm-scale, 1));
}
.badges :deep(.inner-badge.family-unknown) {
  border-color: var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
}
.badges li.order {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: calc(0.7rem * var(--mm-scale, 1));
  font-weight: 400;
}
.links li {
  margin: 0;
}
button {
  font: inherit;
  cursor: pointer;
}
.link,
.pair {
  padding: 0 calc(0.3rem * var(--mm-scale, 1));
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  font-size: calc(0.72rem * var(--mm-scale, 1));
  font-weight: 400;
}
/* The node's controls: one row at the right end of the head, each the same box, its glyph centred. */
.tools {
  display: inline-flex;
  flex: none;
  align-self: flex-start;
  align-items: center;
  gap: calc(0.2rem * var(--mm-scale, 1));
  margin-left: auto;
}
.info,
.zoom,
.more,
.fold {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  height: calc(1.1rem * var(--mm-scale, 1));
  min-width: calc(1.1rem * var(--mm-scale, 1));
  padding: 0 calc(0.2rem * var(--mm-scale, 1));
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: calc(0.7rem * var(--mm-scale, 1));
  font-weight: 400;
  line-height: 1;
}
.info:hover,
.info:focus-visible,
.zoom:hover,
.zoom:focus-visible,
.fold:hover,
.more:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.link.folded-away {
  border-style: dashed;
}
.also {
  color: var(--vp-c-text-2);
}
.link:hover,
.pair:hover,
.link:focus-visible,
.pair:focus-visible {
  border-color: var(--vp-c-brand-1);
}
.more {
  color: var(--vp-c-brand-1);
}
</style>
