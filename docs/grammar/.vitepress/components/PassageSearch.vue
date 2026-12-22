<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { withBase } from 'vitepress'
import { exampleLink, passageOf, search, shownResult, spanIndexes, type ExampleSpan, type ShownMatch, type ShownResult } from '@search-browser'
import { useClassifyTables } from '../composables/useClassifyTables'
import { useInspectorText } from '../composables/useInspectorText'
import { useSearchHighlight } from '../composables/useSearchHighlight'
import ExampleSearchWorker from './passage-search.worker?worker'
import type { SearchReply, SearchRequest } from './passage-search.worker'

/**
 * The structural search over the passage pasted above, or over every sentence example of the grammar
 * (docs/meta/structural-search.md#where-it-runs, #corpus). The examples are searched in a Web Worker, so the page
 * stays responsive.
 */
const text = useInspectorText()
const highlight = useSearchHighlight()
const { tables, status } = useClassifyTables()

const query = ref('')
/** What the search reads: the pasted passage, or the grammar's examples. */
const corpus = ref<'passage' | 'examples'>('passage')
const result = shallowRef<ShownResult | null>(null)
const queryError = ref('')
const busy = ref(false)
/** The match whose clause is marked in the passage, as `heading index:match index`. */
const chosen = ref('')

/** The grammar's examples, loaded when the reader first chooses them, then kept. */
const spans = shallowRef<ExampleSpan[] | null>(null)
/** Whether the worker has read the examples, which a search waits for. */
const examplesRead = ref(false)

/**
 * The worker, and the searches it owes a reply. It starts when the reader chooses the examples, not on the first search:
 * its parser starts cold and takes several seconds to read them, which can pass while the reader types a query.
 */
let worker: Worker | null = null
let unmounted = false
const waiting = new Map<number, { resolve: (r: ShownResult) => void; reject: (e: Error) => void }>()
let lastId = 0

function stopWorker() {
  worker?.terminate()
  worker = null
  examplesRead.value = false
}

function startWorker(examples: ExampleSpan[]): Worker {
  const started = new ExampleSearchWorker()
  started.onmessage = ({ data }: MessageEvent<SearchReply>) => {
    if ('read' in data) {
      examplesRead.value = true
      return
    }
    const asked = waiting.get(data.id)
    if (!asked) throw new Error(`structural search: the worker answered a search nobody asked (${data.id})`)
    waiting.delete(data.id)
    if ('error' in data) asked.reject(new Error(data.error))
    else asked.resolve(data.result)
  }
  // The worker failed to load, or hit a bug: every search it owes fails, and the next search starts a new one.
  started.onerror = (event) => {
    stopWorker()
    for (const { reject } of waiting.values()) reject(new Error(event.message || 'The search could not start.'))
    waiting.clear()
  }
  started.postMessage({ spans: examples } satisfies SearchRequest)
  return started
}

/** The worker with the examples posted to it, started when there is none. */
async function exampleWorker(): Promise<Worker> {
  spans.value ??= (await import('../lib/search-examples.data')).data
  if (unmounted) throw new Error('structural search: the page closed before the examples loaded')
  return (worker ??= startWorker(spans.value))
}

async function searchExamples(q: string): Promise<ShownResult> {
  const running = await exampleWorker()
  return new Promise((resolve, reject) => {
    const id = ++lastId
    waiting.set(id, { resolve, reject })
    running.postMessage({ id, query: q } satisfies SearchRequest)
  })
}

onBeforeUnmount(() => {
  unmounted = true
  stopWorker()
})

async function searchPassage(q: string): Promise<ShownResult> {
  // Let the page show that it is busy before the search holds the main thread.
  await nextTick()
  await new Promise((done) => setTimeout(done, 0))
  return shownResult(search(q, [passageOf('inspect', text.value, tables.value!)], { tables: tables.value! }))
}

/** Counts the times the results were cleared: a search that ends after a later clear is stale, and shows nothing. */
let clears = 0

function clear() {
  clears++
  busy.value = false
  result.value = null
  queryError.value = ''
  chosen.value = ''
  highlight.value = null
}

async function run() {
  clear()
  if (!tables.value || !query.value.trim()) return
  const started = clears
  busy.value = true
  try {
    const found = await (corpus.value === 'examples' ? searchExamples(query.value) : searchPassage(query.value))
    if (started === clears) result.value = found
  } catch (err) {
    // fallback: user input that is reported: the query the reader typed did not parse or holds no sentence
    if (started === clears) queryError.value = err instanceof Error ? err.message : String(err)
  } finally {
    if (started === clears) busy.value = false
  }
}

// A changed passage makes results over it stale, and a changed corpus makes any results stale: clear them.
watch(text, () => {
  if (corpus.value === 'passage') clear()
})
watch(corpus, (chosenCorpus) => {
  clear()
  if (chosenCorpus !== 'examples') return
  // fallback: best effort, a head start only: a search that finds no worker starts one, and shows what went wrong
  exampleWorker().catch(() => {})
})

const overExamples = computed(() => corpus.value === 'examples')

/** Every place an example's text appears, as links to its section; two spans of one section share a link. */
function placesOf(passage: string): { href: string; label: string }[] {
  const places = new Map<string, string>()
  for (const i of spanIndexes(passage)) {
    const span = spans.value?.[i]
    if (!span) throw new Error(`structural search: no grammar example for the passage ${passage}`)
    places.set(withBase(exampleLink(span)), `${span.page.replace(/\.md$/, '')}${span.section ? `: ${span.section}` : ''}`)
  }
  return [...places].map(([href, label]) => ({ href, label }))
}

function choose(key: string, m: ShownMatch) {
  if (chosen.value === key) {
    chosen.value = ''
    highlight.value = null
    return
  }
  chosen.value = key
  highlight.value = m.words.map((w) => w.at)
}

const fill = computed(() => result.value?.question === 'fill')

const verdict = computed(() => {
  const r = result.value
  if (!r) return ''
  if (!r.any) return 'No match.'
  return fill.value ? '' : `Yes, under ${r.headings.map((g) => g.title).join('; ')}.`
})

const clauseOf = (m: ShownMatch) => m.words.map((w) => w.raw).join(' ')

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
    <fieldset class="corpus-row">
      <legend>Search in</legend>
      <label for="search-corpus-passage">
        <input id="search-corpus-passage" v-model="corpus" type="radio" name="search-corpus" value="passage" />
        The passage above
      </label>
      <label for="search-corpus-examples">
        <input id="search-corpus-examples" v-model="corpus" type="radio" name="search-corpus" value="examples" />
        The grammar's examples
      </label>
    </fieldset>
    <form class="query-row" role="search" @submit.prevent="run">
      <input
        v-model="query"
        type="text"
        spellcheck="false"
        placeholder="Ask in Ageben…"
        aria-label="Ageben query"
        :disabled="status !== 'ready'"
      />
      <button type="submit" :disabled="status !== 'ready' || busy || !query.trim()">Search</button>
    </form>
    <p v-if="busy" class="verdict" role="status">
      {{ overExamples && !examplesRead ? "Reading the grammar's examples…" : 'Searching…' }}
    </p>
    <p v-if="queryError" class="warn" role="status">{{ queryError }}</p>
    <template v-if="result">
      <p v-if="verdict" class="verdict" role="status">{{ verdict }}</p>
      <section v-for="(group, g) in result.headings" :key="group.title" class="heading-group">
        <h3 class="heading-title">{{ group.title }} <span class="count">({{ group.matches.length }})</span></h3>
        <ul class="matches">
          <li v-for="(m, i) in group.matches" :key="i">
            <div v-if="overExamples" class="match example">
              <span class="places">
                <a v-for="p in placesOf(m.passage)" :key="p.href" class="place" :href="p.href">{{ p.label }}</a>
              </span>
              <code class="clause">{{ clauseOf(m) }}</code>
            </div>
            <button
              v-else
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
                <dd>{{ m.answer.join(', ') }}</dd>
              </template>
              <dt>Steps</dt>
              <dd>{{ m.steps.join(', ') || 'none' }}</dd>
              <dt>Labels</dt>
              <dd>{{ m.labels.join('; ') }}</dd>
            </dl>
          </li>
        </ul>
      </section>
      <section v-if="result.notRead.length" class="heading-group not-read">
        <h3 class="heading-title">Not read <span class="count">({{ result.notRead.length }})</span></h3>
        <ul>
          <li v-for="(n, i) in result.notRead" :key="i">
            <span v-if="overExamples" class="places">
              <a v-for="p in placesOf(n.passage)" :key="p.href" class="place" :href="p.href">{{ p.label }}</a>
            </span>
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

.corpus-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  margin: 0 0 0.5rem;
  padding: 0;
  border: 0;
}

.corpus-row legend {
  float: left;
  margin-right: 0.25rem;
  color: var(--vp-c-text-2);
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

.match.example {
  cursor: default;
}

.match[aria-pressed='true'] {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.places {
  display: flex;
  flex-wrap: wrap;
  gap: 0.1rem 0.75rem;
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
