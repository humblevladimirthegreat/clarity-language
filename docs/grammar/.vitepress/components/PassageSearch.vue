<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { matchWords, passageOf, search, stepWords, type SearchMatch, type SearchResult } from '@search-browser'
import { useClassifyTables } from '../composables/useClassifyTables'
import { useInspectorText } from '../composables/useInspectorText'
import { useSearchHighlight } from '../composables/useSearchHighlight'

/** The structural search over the passage pasted above (docs/meta/structural-search.md#where-it-runs). */
const text = useInspectorText()
const highlight = useSearchHighlight()
const { tables, status } = useClassifyTables()

const query = ref('')
const result = shallowRef<SearchResult | null>(null)
const queryError = ref('')
/** The match whose clause is marked in the passage, as `heading index:match index`. */
const chosen = ref('')

function run() {
  result.value = null
  queryError.value = ''
  chosen.value = ''
  highlight.value = null
  if (!tables.value || !query.value.trim()) return
  try {
    result.value = search(query.value, [passageOf('inspect', text.value, tables.value)], { tables: tables.value })
  } catch (err) {
    // fallback: user input that is reported: the query the reader typed did not parse or holds no sentence
    queryError.value = err instanceof Error ? err.message : String(err)
  }
}

// A changed passage makes the shown results stale: clear them, and the reader asks again.
watch(text, () => {
  result.value = null
  chosen.value = ''
  highlight.value = null
})

function choose(key: string, m: SearchMatch) {
  if (chosen.value === key) {
    chosen.value = ''
    highlight.value = null
    return
  }
  chosen.value = key
  highlight.value = matchWords(m).map((w) => w.at)
}

const fill = computed(() => result.value?.question === 'fill')

const verdict = computed(() => {
  const r = result.value
  if (!r) return ''
  if (!r.any) return 'No match.'
  return fill.value ? '' : `Yes, under ${r.headings.map((g) => g.heading.title).join('; ')}.`
})

const clauseOf = (m: SearchMatch) => matchWords(m).map((w) => w.raw).join(' ')
const stepsOf = (m: SearchMatch) => m.steps.map(stepWords).join(', ') || 'none'
const labelsOf = (m: SearchMatch) => [...m.evidenceLabels, ...m.switchLabels, m.inForce ? 'in force' : 'former']

const tally = computed(() => {
  const r = result.value
  if (!r || !r.any) return null
  const { byOwner, byHand, inForce, former } = r.tally
  return {
    owner: Object.entries(byOwner).map(([who, n]) => `${who} ${n}`).join(', '),
    hand: `first-hand ${byHand.first}, by report ${byHand.report}, not stated ${byHand['not stated']}`,
    force: `in force ${inForce}, former ${former}`,
  }
})
</script>

<template>
  <div class="passage-search">
    <form class="query-row" role="search" @submit.prevent="run">
      <input
        v-model="query"
        type="text"
        spellcheck="false"
        placeholder="Ask in Ageben…"
        aria-label="Ageben query"
        :disabled="status !== 'ready'"
      />
      <button type="submit" :disabled="status !== 'ready' || !query.trim()">Search</button>
    </form>
    <p v-if="queryError" class="warn" role="status">{{ queryError }}</p>
    <template v-if="result">
      <p v-if="verdict" class="verdict" role="status">{{ verdict }}</p>
      <section v-for="(group, g) in result.headings" :key="group.heading.title" class="heading-group">
        <h3 class="heading-title">{{ group.heading.title }} <span class="count">({{ group.matches.length }})</span></h3>
        <ul class="matches">
          <li v-for="(m, i) in group.matches" :key="`${m.sentence}-${m.match.reading.id}`">
            <button
              type="button"
              class="match"
              :aria-pressed="chosen === `${g}:${i}`"
              title="Mark this clause in the passage"
              @click="choose(`${g}:${i}`, m)"
            >
              <span class="place">Sentence {{ m.sentence }}</span>
              <code class="clause">{{ clauseOf(m) }}</code>
            </button>
            <dl class="fields">
              <template v-if="fill">
                <dt>Answer</dt>
                <dd>{{ m.answer.map((a) => a.text).join(', ') }}</dd>
              </template>
              <dt>Steps</dt>
              <dd>{{ stepsOf(m) }}</dd>
              <dt>Labels</dt>
              <dd>{{ labelsOf(m).join('; ') }}</dd>
            </dl>
          </li>
        </ul>
      </section>
      <section v-if="result.notRead.length" class="heading-group not-read">
        <h3 class="heading-title">Not read <span class="count">({{ result.notRead.length }})</span></h3>
        <ul>
          <li v-for="(n, i) in result.notRead" :key="i">
            <code>{{ n.text }}</code>
            <ul>
              <li v-for="(what, w) in n.what" :key="w">{{ what.split('\n')[0] }}</li>
            </ul>
          </li>
        </ul>
      </section>
      <dl v-if="tally" class="tally">
        <dt>By owner</dt>
        <dd>{{ tally.owner }}</dd>
        <dt>By hand</dt>
        <dd>{{ tally.hand }}</dd>
        <dt>In force</dt>
        <dd>{{ tally.force }}</dd>
      </dl>
    </template>
  </div>
</template>

<style scoped>
.passage-search {
  margin-top: 1rem;
}

.query-row {
  display: flex;
  gap: 0.5rem;
}

.query-row input {
  flex: 1;
  min-width: 0;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 1rem;
}

.query-row input:focus {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

.query-row button,
.match {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
}

.query-row button {
  padding: 0.4rem 0.9rem;
}

.query-row button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.heading-title {
  margin: 1.2rem 0 0.4rem;
  font-size: 1rem;
}

.count {
  color: var(--vp-c-text-2);
  font-weight: normal;
}

.matches {
  padding-left: 0;
  list-style: none;
}

.matches > li {
  margin: 0.5rem 0;
}

.match {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: baseline;
  padding: 0.3rem 0.6rem;
  text-align: left;
}

.match[aria-pressed='true'] {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.place {
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
}

.fields,
.tally {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0.1rem 0.75rem;
  margin: 0.3rem 0 0 0.6rem;
  font-size: 0.9rem;
}

.fields dt,
.tally dt {
  color: var(--vp-c-text-2);
}

.fields dd,
.tally dd {
  margin: 0;
}

.tally {
  margin-top: 1.2rem;
}

.verdict {
  margin: 0.8rem 0 0;
}

.warn {
  color: var(--vp-c-warning-1);
}
</style>
