<script setup lang="ts">
import { computed, nextTick, shallowRef, useTemplateRef, watch } from 'vue'
import { ENDINGS, claimAt, claimsToSettle, endingOf, endingsFor, sameEnding, standText, type ArgumentLists, type CruxResult, type Ending, type EndingName, type Exchange } from '@argument-browser'

/** How an exchange ends (docs/meta/argument-map.md#endings): the page suggests, and both people confirm. */
const props = defineProps<{ exchange: Exchange; lists: ArgumentLists; crux: CruxResult | null }>()
const emit = defineEmits<{ show: [turn: number]; confirm: [by: 0 | 1, ending?: Ending] }>()

const PEOPLE = [0, 1] as const
const MEANS: Record<EndingName, string> = {
  converged: 'You agree, and nothing is left here that you differ on.',
  'crux agreed': 'You agree on where you differ, and stop there.',
  'different sakes': 'You want opposite things, each for a different sake.',
  open: 'You can’t settle it yet. It waits on evidence for one claim:',
}
const title = (name: string) => name[0]!.toUpperCase() + name.slice(1)

const suggested = computed(() => (props.crux ? endingsFor(props.exchange, props.lists, props.crux) : []))
const confirmed = computed(() => props.exchange.confirmed ?? [])
const ended = computed(() => endingOf(props.exchange))

// ── The claim an open ending waits on ────────────────────────────────────────

type Place = { turn: number; words: number[] }
const keyOf = ({ turn, words }: Place) => `${turn}:${words.join()}`
/** The claims to choose from, with one already confirmed first when a changed file names words that are no claim. */
const claims = computed(() => {
  const all = claimsToSettle(props.lists, suggested.value).map((s): Place => ({ turn: s.turn, words: s.words }))
  const held = confirmed.value.flatMap((c) => (c.ending.name === 'open' ? [c.ending.waitsOn] : []))
  return [...held, ...all].filter((c, i, both) => both.findIndex((d) => keyOf(d) === keyOf(c)) === i)
})
const picked = shallowRef('')
watch(() => props.lists, () => (picked.value = ''))
const chosen = computed({
  get: () => claims.value.find((c) => keyOf(c) === picked.value) ?? claims.value[0],
  set: (place) => (picked.value = place ? keyOf(place) : ''),
})
function claimText(place: Place): string {
  const stand = claimAt(props.lists.sides, place)
  const where = `${props.exchange.names[props.exchange.turns[place.turn]!.by]}, turn ${place.turn + 1}`
  return stand ? `${where}: ${stand.text} (${standText(stand).known})` : where
}

// ── The endings to confirm ───────────────────────────────────────────────────

const endingAs = (name: EndingName): Ending | undefined => (name !== 'open' ? { name } : chosen.value && { name, waitsOn: chosen.value })
const hasConfirmed = (by: 0 | 1, name: EndingName) => {
  const [mine, ending] = [confirmed.value.find((c) => c.by === by), endingAs(name)]
  return !!mine && !!ending && sameEnding(mine.ending, ending)
}
const isSuggested = (name: EndingName) => suggested.value.some((s) => s.name === name)
/** The endings shown at once: those suggested, and those one of the two has confirmed. The rest are folded. */
const shown = computed(() => ENDINGS.filter((name) => isSuggested(name) || confirmed.value.some((c) => c.ending.name === name)))
const groups = computed(() => [
  { folded: false, names: shown.value },
  { folded: true, names: ENDINGS.filter((name) => !shown.value.includes(name) && endingAs(name)) },
])

const root = useTemplateRef<HTMLElement>('root')
/** Confirming can take the pressed button away: the keyboard then stays in this section. */
async function confirm(by: 0 | 1, ending?: Ending) {
  emit('confirm', by, ending)
  await nextTick()
  if (!root.value?.contains(document.activeElement)) root.value?.focus()
}
</script>

<template>
  <section ref="root" class="ending" tabindex="-1" aria-label="How this exchange ends">
    <h4>{{ ended ? `Ended: ${ended.name}` : 'How this ends' }}</h4>
    <div role="status">
      <template v-if="ended">
        <p>
          {{ exchange.names[0] }} and {{ exchange.names[1] }} both confirmed this. {{ MEANS[ended.name] }}
          <button v-if="ended.name === 'open'" type="button" class="plain" @click="emit('show', ended.waitsOn.turn)">{{ claimText(ended.waitsOn) }}</button>
        </p>
        <p class="known">A new turn opens the exchange again.</p>
      </template>
      <template v-else>
        <p class="known">The exchange ends when you both confirm the same ending.</p>
        <p v-for="c in confirmed" :key="c.by">
          {{ exchange.names[c.by] }} confirmed: {{ c.ending.name }}<template v-if="c.ending.name === 'open'">, waiting on evidence for {{ claimText(c.ending.waitsOn) }}</template>.
        </p>
        <p v-if="!crux" class="known">Looking for an ending that fits…</p>
        <p v-else-if="!suggested.length" class="known">No ending is suggested yet.</p>
      </template>
    </div>
    <template v-if="ended">
      <button v-for="by in PEOPLE" :key="by" type="button" class="side" @click="confirm(by)">Take back {{ exchange.names[by] }}’s confirmation</button>
    </template>
    <template v-else>
      <component :is="folded ? 'details' : 'div'" v-for="{ folded, names } in groups" :key="String(folded)">
        <summary v-if="folded">Other endings</summary>
        <div v-for="name in names" :key="name" class="one">
          <p><strong>{{ title(name) }}</strong><template v-if="isSuggested(name)"> (suggested)</template>. {{ MEANS[name] }}</p>
          <select v-if="name === 'open'" v-model="chosen" aria-label="The claim it waits on evidence for">
            <option v-for="claim in claims" :key="keyOf(claim)" :value="claim">{{ claimText(claim) }}</option>
          </select>
          <button v-for="by in PEOPLE" :key="by" type="button" class="side" :aria-pressed="hasConfirmed(by, name)" :aria-label="`${exchange.names[by]} confirms: ${name}`" @click="confirm(by, hasConfirmed(by, name) ? undefined : endingAs(name))">
            {{ hasConfirmed(by, name) ? '✓ ' : '' }}{{ exchange.names[by] }} confirms
          </button>
        </div>
      </component>
    </template>
  </section>
</template>

<style scoped>
.ending {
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
p {
  margin: 0.15rem 0;
}
.ending:focus:not(:focus-visible) {
  outline: none;
}
.one {
  margin: 0.5rem 0;
}
select {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin: 0.3rem 0;
  padding: 0.3rem 0.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
summary {
  cursor: pointer;
  font-size: 0.9rem;
}
.plain {
  color: var(--vp-c-brand-1);
  text-align: left;
}
.side {
  margin: 0.25rem 0.5rem 0.25rem 0;
  padding: 0.25rem 0.7rem;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 8px;
  color: var(--vp-c-brand-1);
  font-weight: 500;
}
.side[aria-pressed='true'] {
  background: var(--vp-c-brand-soft);
}
.known {
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
}
</style>
