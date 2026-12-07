<script setup lang="ts">
import { computed } from 'vue'

import type { MapNode } from '../../../../src/mind-map/types.ts'

const props = defineProps<{
  node: MapNode
  english: boolean
  folded: boolean
  outlined: boolean
}>()

const emit = defineEmits<{
  toggle: []
  point: [target: { node: string } | { pair: number } | null]
  reveal: [path: string[]]
}>()

const main = computed(() => (props.english ? props.node.gloss : props.node.label))
const below = computed(() => (props.english ? props.node.label : props.node.gloss))

/** ① for 1, up to ⑳; past that the number in parentheses. */
const pairMark = computed(() => {
  const n = props.node.pairMarker
  if (n === undefined) return ''
  return n >= 1 && n <= 20 ? String.fromCodePoint(0x2460 + n - 1) : `(${n})`
})

const unorderedPairs = computed(() =>
  props.node.unordered
    .map(([i, j]) => [props.node.badges[i]?.text, props.node.badges[j]?.text])
    .filter((pair): pair is [string, string] => Boolean(pair[0] && pair[1])),
)
</script>

<template>
  <div class="mm-node" :class="[`kind-${node.kind}`, { outlined, folded }]">
    <div class="head">
      <span v-if="node.role" class="role" :title="`role ${node.role}`">{{ node.role }}</span>
      <span v-if="node.emoji" class="emoji" aria-hidden="true">{{ node.emoji }}</span>
      <span class="label">{{ main }}</span>
      <button
        v-if="pairMark"
        type="button"
        class="pair"
        :title="`pair ${node.pairMarker}`"
        @mouseenter="emit('point', { pair: node.pairMarker! })"
        @mouseleave="emit('point', null)"
        @focus="emit('point', { pair: node.pairMarker! })"
        @blur="emit('point', null)"
      >
        {{ pairMark }}
      </button>
    </div>
    <div v-if="below && below !== main" class="gloss">{{ below }}</div>
    <ul v-if="node.badges.length" class="badges">
      <li v-for="(badge, i) in node.badges" :key="i" :class="`family-${badge.family}`" :title="badge.family">
        {{ badge.text }}
      </li>
    </ul>
    <p v-for="([a, b], i) in unorderedPairs" :key="`u${i}`" class="unordered">order not settled: {{ a }} / {{ b }}</p>
    <ul v-if="node.crossLinks.length" class="links">
      <li v-for="(link, i) in node.crossLinks" :key="i">
        <button
          type="button"
          class="link"
          :class="`link-${link.kind}`"
          :title="link.kind"
          @mouseenter="emit('point', { node: link.to })"
          @mouseleave="emit('point', null)"
          @focus="emit('point', { node: link.to })"
          @blur="emit('point', null)"
          @click.stop="emit('reveal', link.path)"
        >
          → {{ link.label }}
        </button>
      </li>
    </ul>
    <button
      v-if="folded && node.count > 0"
      type="button"
      class="more"
      tabindex="-1"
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
      aria-label="fold"
      @click.stop="emit('toggle')"
    >
      −
    </button>
  </div>
</template>

<style scoped>
.mm-node {
  position: relative;
  box-sizing: border-box;
  max-width: 18rem;
  padding: 0.3rem 1.6rem 0.35rem 0.55rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.85rem;
  line-height: 1.3;
}
.mm-node.kind-root,
.mm-node.kind-topic {
  background: var(--vp-c-bg-mute);
  font-weight: 600;
}
.mm-node.kind-unparsed {
  border-style: dashed;
  border-color: var(--vp-c-danger-1);
  font-style: italic;
}
.mm-node.outlined {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
.head {
  display: flex;
  align-items: baseline;
  gap: 0.35rem;
}
.role {
  flex: none;
  padding: 0 0.3rem;
  border-radius: 4px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 0.75rem;
  font-weight: 400;
}
.label {
  overflow-wrap: anywhere;
}
.gloss {
  color: var(--vp-c-text-2);
  font-size: 0.78rem;
  font-weight: 400;
  overflow-wrap: anywhere;
}
.badges,
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin: 0.2rem 0 0;
  padding: 0;
  list-style: none;
}
.badges li {
  margin: 0;
  padding: 0 0.35rem;
  border: 1px solid var(--vp-c-brand-soft);
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-text-1);
  font-size: 0.72rem;
  font-weight: 400;
}
.badges li.family-unknown {
  border-color: var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
}
.unordered {
  margin: 0.15rem 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.7rem;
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
  padding: 0 0.3rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  font-size: 0.72rem;
  font-weight: 400;
}
.link:hover,
.pair:hover,
.link:focus-visible,
.pair:focus-visible {
  border-color: var(--vp-c-brand-1);
}
.more,
.fold {
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  min-width: 1.2rem;
  padding: 0 0.2rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 0.7rem;
  font-weight: 400;
  line-height: 1.3;
}
.more {
  color: var(--vp-c-brand-1);
}
</style>
