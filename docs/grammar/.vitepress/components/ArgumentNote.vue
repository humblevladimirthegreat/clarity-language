<script setup lang="ts">
import type { Note } from '@argument-browser'
import ArgumentSentence from './ArgumentSentence.vue'

/** The note to a turn's writer before it is sent (docs/meta/argument-map.md#note). It is shown and never kept. */
defineProps<{ note: Note; names: readonly [string, string]; by: 0 | 1 }>()
const emit = defineEmits<{ show: [turn: number]; write: [text: string] }>()
</script>

<template>
  <div v-if="note.conflicts.length" class="note">
    <p><strong>For {{ names[by] }} alone.</strong> This note is not part of the exchange, and goes away when you send.</p>
    <div v-for="(conflict, i) in note.conflicts" :key="i">
      <p>What you say now can't be so together with what you said earlier:</p>
      <ul>
        <li v-for="(said, k) in conflict.earlier" :key="`e${k}`"><ArgumentSentence :said="said" :names="names" @show="emit('show', $event)" /></li>
        <li v-for="(said, k) in conflict.now" :key="`n${k}`">now: <code>{{ said.text }}</code></li>
      </ul>
      <p>You can:</p>
      <ul>
        <li v-for="exit in conflict.exits" :key="exit.text">
          {{ exit.does === 'take back' ? 'take back' : 'say that this held then, and no longer does:' }} <code>{{ exit.claim.yesTo?.text ?? exit.claim.text }}</code>, with
          <button type="button" @click="emit('write', exit.text)"><code>{{ exit.text }}</code></button>
        </li>
        <li v-if="!conflict.exits.some((e) => e.does === 'take back')">take an earlier claim back, in your own words</li>
        <li v-if="!conflict.exits.some((e) => e.does === 'no longer')">say that an earlier claim held then, and no longer does</li>
        <li>narrow what you say now, by changing your turn</li>
        <li>send it as it is</li>
      </ul>
    </div>
  </div>
  <p v-if="note.refused" class="known">Not checked against what you said earlier: {{ note.refused }}</p>
  <div v-else-if="note.left.length" class="known">
    <p>Not checked for a contradiction with your own claims:</p>
    <ul>
      <li v-for="(said, i) in note.left" :key="i"><ArgumentSentence :said="said" :names="names" @show="emit('show', $event)" /></li>
    </ul>
  </div>
  <p v-if="note.more" class="known">Not checked to the end: your turn may contradict more than this.</p>
</template>

<style scoped>
.note {
  margin: 0.35rem 0;
  padding: 0.4rem 0.7rem;
  border-left: 3px solid var(--vp-c-warning-1);
  font-size: 0.9rem;
  overflow-wrap: anywhere;
}
p,
ul {
  margin: 0.2rem 0;
}
.known {
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
}
button {
  color: var(--vp-c-brand-1);
  text-align: left;
}
</style>
