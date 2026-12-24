<script setup lang="ts">
import type { Log } from '@interpret-browser'
import { turnMap } from '@mind-map'
import type { ClassifyTables } from '@parse-browser'
import type { ReplyMark } from '../lib/mind-map-layout.ts'
import MindMap from './MindMap.vue'

/** One turn of an exchange: its words, what it replies to, and its map, whose parts can be chosen. */
const props = defineProps<{
  turn: number
  name: string
  text: string
  /** The turn as the log read it, for a reply that does not parse alone. */
  entry: Log['entries'][number] | undefined
  tables: ClassifyTables
  /** The part it replies to: whose turn, and the words. */
  to: { turn: number; name: string; words: string } | undefined
  chosen: number[] | undefined
  replies: ReplyMark[]
}>()
const emit = defineEmits<{ target: [words: number[]]; reply: [turn: number]; back: [] }>()

// A turn never changes once it is sent, so its map is drawn once and keeps its folds while the exchange grows.
const tree = turnMap(props.text, props.entry, props.tables)
</script>

<template>
  <section class="turn" :aria-label="`Turn ${turn + 1}, ${name}`" tabindex="-1">
    <p class="who">
      <strong>{{ name }}</strong> <span class="no">turn {{ turn + 1 }}</span>
      <button v-if="to" type="button" class="to" :title="`Show turn ${to.turn + 1}`" @click="emit('back')">replies to {{ to.name }}: <code>{{ to.words }}</code></button>
    </p>
    <p class="said"><code>{{ text }}</code></p>
    <MindMap :tree="tree" can-target :chosen="chosen" :replies="replies" @target="emit('target', $event)" @reply="emit('reply', $event)" />
  </section>
</template>

<style scoped>
.turn {
  margin: 1rem 0;
  padding: 0.6rem 0.85rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}
.turn:focus {
  outline: 2px solid var(--vp-c-brand-1);
}
.who,
.said {
  margin: 0 0 0.35rem;
  overflow-wrap: anywhere;
}
.no {
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
}
.to {
  margin-left: 0.5rem;
  color: var(--vp-c-brand-1);
  font-size: 0.85rem;
  text-align: left;
}
</style>
