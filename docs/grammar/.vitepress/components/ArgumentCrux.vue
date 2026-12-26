<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { cruxOf, openSteps, standText, type ArgumentLists, type CruxResult, type Exchange } from '@argument-browser'
import type { ClassifyTables } from '@parse-browser'
import ArgumentSentence from './ArgumentSentence.vue'

/** What takes more than one step in an exchange: the crux and the open steps (docs/meta/argument-map.md#crux, #open-steps). */
const props = defineProps<{ exchange: Exchange; lists: ArgumentLists; tables: ClassifyTables }>()
const emit = defineEmits<{ show: [turn: number]; found: [crux: CruxResult | null] }>()

const steps = computed(() => openSteps(props.exchange, props.lists))
const bothWrote = computed(() => new Set(props.exchange.turns.map((t) => t.by)).size > 1)

const crux = shallowRef<CruxResult | null>(null)
const failed = shallowRef('')
// The endings wait for it: null while it is looked for.
watch([crux, failed], () => emit('found', crux.value ?? (failed.value ? { cruxes: [], left: [], refused: failed.value } : null)))

// The solver loads here the first time both people have written, and answers from a worker of its own.
watch(
  () => props.lists,
  async (lists) => {
    crux.value = null
    failed.value = ''
    if (!bothWrote.value) return
    try {
      const found = await cruxOf(props.exchange, lists, props.tables)
      if (lists === props.lists) crux.value = found
    } catch (err) { // fallback: a page showing a user what failed, such as a solver that did not load
      if (lists === props.lists) failed.value = err instanceof Error ? err.message : String(err)
    }
  },
  { immediate: true },
)
</script>

<template>
  <section v-if="bothWrote || steps.length" class="crux" aria-label="The crux and the open steps" aria-live="polite">
    <template v-if="bothWrote">
      <h4>The crux: what can't all be so</h4>
      <p v-if="failed || crux?.refused" class="warn">Not checked: {{ failed || crux?.refused }}</p>
      <p v-else-if="!crux" class="known">Looking for claims that can't all be so…</p>
      <p v-else-if="!crux.cruxes.length" class="known">None found among the claims that were checked.</p>
      <ol v-if="crux?.cruxes.length">
        <li v-for="(set, i) in crux.cruxes" :key="i">
          <p v-for="(claim, k) in set.claims" :key="k"><ArgumentSentence :said="claim" :names="exchange.names" @show="emit('show', $event)" /></p>
        </li>
      </ol>
      <p v-if="crux?.more" class="warn">Not checked to the end: there may be more than these.</p>
      <template v-if="crux?.left.length && !crux.refused">
        <h4>Not checked for the crux</h4>
        <ul>
          <li v-for="(left, i) in crux.left" :key="i"><ArgumentSentence :said="left" :names="exchange.names" @show="emit('show', $event)" /></li>
        </ul>
      </template>
    </template>
    <template v-if="steps.length">
      <h4>Open steps: a reason nobody has supported or challenged</h4>
      <ul>
        <li v-for="(step, i) in steps" :key="i">
          <ArgumentSentence :said="{ by: step.by, turn: step.turn, words: step.words, text: step.text }" :names="exchange.names" @show="emit('show', $event)" />
          <span class="known"> ({{ standText(step).known }})</span>
        </li>
      </ul>
    </template>
  </section>
</template>

<style scoped>
.crux {
  margin: 1rem 0;
  padding: 0.6rem 0.85rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  overflow-wrap: anywhere;
}
h4 {
  margin: 0.5rem 0 0.25rem;
}
ul,
ol {
  margin: 0;
  padding-left: 1.4rem;
}
p {
  margin: 0.15rem 0;
}
.known {
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
}
.warn {
  color: var(--vp-c-danger-1);
  font-size: 0.9rem;
}
</style>
