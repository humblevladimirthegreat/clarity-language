<script setup lang="ts">
import type { NotChecked } from '@argument-browser'

/** One sentence or claim of an exchange: who said it, where, and its words. */
defineProps<{ said: NotChecked; names: readonly [string, string] }>()
const emit = defineEmits<{ show: [turn: number] }>()
</script>

<template>
  <button type="button" @click="emit('show', said.turn)">{{ names[said.by] }}, turn {{ said.turn + 1 }}</button><template v-if="said.side">, {{ said.side }}</template>: <code>{{ said.text }}</code><template v-if="said.yesTo"> to <code>{{ said.yesTo.text }}</code></template><template v-if="said.part"> (only a part of it was checked)</template>
</template>

<style scoped>
button {
  color: var(--vp-c-brand-1);
}
</style>
