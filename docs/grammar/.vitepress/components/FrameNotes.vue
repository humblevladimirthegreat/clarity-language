<script setup lang="ts">
import type { InspectToken } from '@parse-browser'
import type { FrameNote, InspectNotes } from '@interpret-browser'
import { siteHref, wordList } from '../lib/frame-notes'

/** The frame notes under an inspect card: each frame's term, what it reaches, covers and sits under, and its section. */
defineProps<{
  frames: FrameNote[]
  notes: InspectNotes | null
  tokens: InspectToken[]
}>()
</script>

<template>
  <div v-if="frames.length" class="gloss-frame-notes">
    <p v-for="note in frames" :key="`${note.reading}:${note.tokenIndex}`">
      <a v-if="note.term" :href="siteHref(note.termAnchor ?? note.anchor)">{{ note.term }}</a>
      <template v-if="note.reachLine">{{ note.term ? ': reaches ' : 'Reaches ' }}{{ note.reachLine }}</template>
      <template v-if="note.covers.length"><br />Covers {{ wordList(notes, tokens, note.covers) }}</template>
      <template v-if="note.coveredBy.length"><br />Under {{ wordList(notes, tokens, note.coveredBy) }}</template>
      <br /><a class="more" :href="siteHref(note.anchor)">Section</a>
    </p>
  </div>
</template>

<style scoped>
.gloss-frame-notes {
  margin: 0.5rem 0.75rem 0;
  font-size: 0.85rem;
  line-height: 1.45;
  color: var(--vp-c-text-2);
}
.gloss-frame-notes p {
  margin: 0 0 0.4rem;
}
.gloss-frame-notes .more {
  font-size: 0.8rem;
}
</style>
