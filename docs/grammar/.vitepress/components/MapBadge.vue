<script setup lang="ts">
import type { Badge } from '../../../../src/mind-map/types.ts'
import type { PartMarks } from '../lib/mind-map-layout.ts'
import MapReplies from './MapReplies.vue'

/** A badge's text with the badges it holds. Given `marks`, it is a button that chooses the badge as the part to reply to, with the replies to it beside it. */
defineProps<{ badge: Badge; marks?: PartMarks | undefined }>()
const emit = defineEmits<{ target: [words: number[]]; reply: [turn: number] }>()
</script>

<template>
  <button
    v-if="marks && badge.words.length"
    type="button"
    class="pick"
    :aria-pressed="marks.chosen === badge"
    :title="`${badge.term ?? badge.family}: reply to this badge`"
    @click.stop="emit('target', badge.words)"
  >{{ badge.text }}</button>
  <template v-else>{{ badge.text }}</template>
  <MapReplies v-if="marks" :replies="marks.replies.get(badge)" @reply="emit('reply', $event)" />
  <ul v-if="badge.inner?.length" class="inner-badges">
    <li v-for="(inner, i) in badge.inner" :key="i" :class="`inner-badge family-${inner.family}`" :title="inner.term ?? inner.family">
      <MapBadge :badge="inner" :marks="marks" @target="emit('target', $event)" @reply="emit('reply', $event)" />
    </li>
  </ul>
</template>

<style scoped>
.pick {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-decoration: underline dotted;
  text-underline-offset: 2px;
  cursor: pointer;
}
.pick:hover {
  color: var(--vp-c-brand-1);
}
.pick[aria-pressed='true'] {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
  border-radius: 4px;
  font-weight: 600;
}
.inner-badges {
  display: inline-flex;
  flex-wrap: wrap;
  gap: calc(0.2rem * var(--mm-scale, 1));
  margin: 0 0 0 calc(0.25rem * var(--mm-scale, 1));
  padding: 0;
  list-style: none;
  vertical-align: baseline;
}
.inner-badge {
  margin: 0;
  padding: 0 calc(0.3rem * var(--mm-scale, 1));
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: calc(0.68rem * var(--mm-scale, 1));
}
.inner-badge.family-unknown {
  border-color: var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
}
</style>
