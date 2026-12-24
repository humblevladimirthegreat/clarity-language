<script setup lang="ts">
import type { ReplyMark } from '../lib/mind-map-layout.ts'

/** The markers of the replies to one part of a map; choosing one shows the reply. */
defineProps<{ replies: ReplyMark[] | undefined }>()
const emit = defineEmits<{ reply: [turn: number] }>()
</script>

<template>
  <button
    v-for="reply in replies"
    :key="reply.turn"
    type="button"
    class="reply"
    :title="`${reply.by} replies to this in turn ${reply.turn + 1}: show it`"
    :aria-label="`${reply.by} replies to this in turn ${reply.turn + 1}: show it`"
    @click.stop="emit('reply', reply.turn)"
  >↩ {{ reply.by }}</button>
</template>

<style scoped>
.reply {
  margin-left: calc(0.25rem * var(--mm-scale, 1));
  padding: 0 calc(0.3rem * var(--mm-scale, 1));
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 4px;
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  font-size: calc(0.72rem * var(--mm-scale, 1));
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}
</style>
