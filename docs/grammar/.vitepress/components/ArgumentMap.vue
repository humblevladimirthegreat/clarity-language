<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { LINK_LIMIT, exchangeLog, hasEarlierTurn, listsOf, nameProblem, noteOf, readExchange, readLink, wholeAnswer, withConfirmed, withTurn, writeExchange, writeLink, type CruxResult, type Ending, type Exchange, type ExchangeTurn, type Note, type WholeAnswer } from '@argument-browser'
import { useClassifyTables } from '../composables/useClassifyTables'
import ArgumentCrux from './ArgumentCrux.vue'
import ArgumentEnding from './ArgumentEnding.vue'
import ArgumentLists from './ArgumentLists.vue'
import ArgumentNote from './ArgumentNote.vue'
import ArgumentTurn from './ArgumentTurn.vue'

const EnglishHelper = defineAsyncComponent(() => import('./EnglishHelper.vue'))
/** How long after the last key the draft is checked. */
const CHECK_IDLE_MS = 600

const { tables, status, errorMessage } = useClassifyTables()

const names = ref<[string, string]>(['', ''])
const namesError = ref('')
const exchange = shallowRef<Exchange | null>(null)
/** Counts the exchanges opened, so that each one's turns are drawn anew. */
const opened = ref(0)
/** Whether the exchange holds a turn or an ending that no link or file made here has. */
const unsaved = ref(false)

const by = ref<0 | 1>(0)
const draft = ref('')
const target = shallowRef<{ turn: number; words: number[] } | null>(null)
const helperOpen = ref(false)

/** The exchange's names and turns, the same object while only an ending is confirmed, so that nothing is compared again. */
const said = computed<Exchange | null>((had) => {
  const now = exchange.value
  return now && had?.turns === now.turns && had.names === now.names ? had : now && { names: now.names, turns: now.turns }
})
const lists = computed(() => (said.value && tables.value ? listsOf(said.value, tables.value) : null))
const crux = shallowRef<CruxResult | null>(null)
const root = useTemplateRef<HTMLElement>('root')
const box = useTemplateRef<HTMLTextAreaElement>('box')

function start() {
  const [a, b] = names.value.map((n) => n.trim()) as [string, string]
  namesError.value = nameProblem(a) ?? nameProblem(b, a) ?? ''
  if (!namesError.value) open({ names: [a, b], turns: [] })
}

function open(next: Exchange) {
  exchange.value = next
  opened.value++
  unsaved.value = false
  const last = next.turns.at(-1)
  by.value = last ? other(last.by) : 0
  draft.value = ''
  target.value = null
  link.value = null
  shareError.value = ''
}

const other = (person: 0 | 1): 0 | 1 => (person === 0 ? 1 : 0)
const mayDrop = () => !unsaved.value || window.confirm('This exchange has turns or an ending that no link or file holds. Leave them?')

/** The words of a part, as its turn says them. */
function wordsAt({ turn, words }: { turn: number; words: number[] }): string {
  const said = lists.value?.sides.log.entries.find((e) => e.at === turn)
  const all = (said?.text ?? '').replace(/[.?!]/g, ' ').split(/\s+/).filter(Boolean)
  return words.map((w) => all[w] ?? '').join(' ').trim()
}

// ── The next turn ────────────────────────────────────────────────────────────

/** What is wrong with the draft, or worth saying before it is sent, and the draft it was found for. */
const check = shallowRef<{ of: ExchangeTurn; error?: string; whole?: WholeAnswer } | null>(null)
let checkTimer = 0

const nextTurn = (): ExchangeTurn => ({ by: by.value, text: draft.value.trim().replace(/\s+/g, ' '), ...(target.value ? { target: target.value } : {}) })
const same = (a: ExchangeTurn, b: ExchangeTurn) => a.by === b.by && a.text === b.text && a.target === b.target

function checkDraft() {
  window.clearTimeout(checkTimer)
  const of = nextTurn()
  if (!exchange.value || !tables.value || !of.text) return (check.value = null)
  const at = exchange.value.turns.length
  const refused = exchangeLog({ ...exchange.value, turns: [...exchange.value.turns, of] }, tables.value).rejected.find((r) => r.at === at)
  const whole = refused ? undefined : wholeAnswer(exchange.value, of, tables.value)
  if (!refused) noteFor(of)
  return (check.value = { of, ...(refused ? { error: refused.error } : {}), ...(whole ? { whole } : {}) })
}

/**
 * What the draft contradicts of its writer's own earlier claims (docs/meta/argument-map.md#note). It is for that writer
 * alone, so it lives here and goes with the draft: never in the exchange, its link or its file.
 */
const note = shallowRef<{ of: ExchangeTurn; done: Promise<void>; found?: Note; failed?: string } | null>(null)
/** The turn that waits for its note before it is sent. */
const waiting = shallowRef<ExchangeTurn | null>(null)
const conflicts = computed(() => note.value?.found?.conflicts.length ?? 0)

function noteFor(of: ExchangeTurn) {
  if (!exchange.value || !tables.value || !hasEarlierTurn(exchange.value, of.by)) return (note.value = null)
  if (note.value && same(note.value.of, of)) return note.value
  const answer = (got: { found: Note } | { failed: string }) => {
    if (note.value?.done === done) note.value = { of, done, ...got }
  }
  const done: Promise<void> = noteOf(exchange.value, of, tables.value).then(
    (found) => answer({ found }),
    (err: unknown) => answer({ failed: message(err) }), // fallback: a page showing a user what failed, such as a solver that did not load
  )
  return (note.value = { of, done })
}

watch([draft, target, by], () => {
  check.value = null
  note.value = null
  waiting.value = null
  window.clearTimeout(checkTimer)
  checkTimer = window.setTimeout(checkDraft, CHECK_IDLE_MS)
})

async function send() {
  const seen = check.value
  const read = conflicts.value ? note.value : null
  const now = checkDraft()
  if (!exchange.value || !now || now.error) return
  // The writer reads what the reply answers before it goes: a second press sends it.
  if (now.whole && !(seen?.whole && same(seen.of, now.of))) return
  // So does a note: the turn waits for it, unless the writer has read it or presses again rather than wait.
  if (note.value && !waiting.value && read?.of !== note.value.of) {
    waiting.value = now.of
    await note.value.done
    if (waiting.value !== now.of) return
    waiting.value = null
    if (conflicts.value) return
  }
  const turn = exchange.value.turns.length
  exchange.value = withTurn(exchange.value, now.of)
  unsaved.value = true
  waiting.value = null
  link.value = null
  by.value = other(by.value)
  draft.value = ''
  target.value = null
  await nextTick()
  show(turn)
}

function confirmEnding(person: 0 | 1, ending?: Ending) {
  if (!exchange.value) return
  exchange.value = withConfirmed(exchange.value, person, ending)
  unsaved.value = true
  link.value = null
}

async function choose(turn: number, words: number[]) {
  const had = target.value
  target.value = had?.turn === turn && had.words.join() === words.join() ? null : { turn, words }
  if (!target.value || !exchange.value) return
  by.value = other(exchange.value.turns[turn]!.by)
}

function write(text: string) {
  draft.value = text
  box.value?.focus()
  box.value?.scrollIntoView({ block: 'center' })
}

function show(turn: number) {
  const el = root.value?.querySelectorAll<HTMLElement>('.turn')[turn]
  el?.scrollIntoView({ block: 'nearest' })
  el?.focus({ preventScroll: true })
}

const repliesTo = (turn: number) =>
  exchange.value!.turns.flatMap((t, i) => (t.target?.turn === turn ? [{ words: t.target.words, by: exchange.value!.names[t.by], turn: i }] : []))
const replyOf = (turn: ExchangeTurn) =>
  turn.target && { turn: turn.target.turn, name: exchange.value!.names[exchange.value!.turns[turn.target.turn]!.by], words: wordsAt(turn.target) }

// ── The link and the file ────────────────────────────────────────────────────

/** The link made for the exchange as it stands; `tooLong` when only a file holds it. */
const link = shallowRef<{ href: string; tooLong: boolean; copied: boolean } | null>(null)
const shareError = ref('')
const message = (err: unknown) => (err instanceof Error ? err.message : String(err))

async function makeLink() {
  if (!exchange.value) return
  shareError.value = ''
  try {
    const href = `${location.origin}${location.pathname}#${await writeLink(exchange.value)}`
    const tooLong = href.length > LINK_LIMIT
    link.value = { href, tooLong, copied: false }
    if (tooLong) return
    unsaved.value = false
    await navigator.clipboard.writeText(href).then(
      () => (link.value = { href, tooLong, copied: true }),
      () => {}, // fallback: a browser that keeps the clipboard shut still shows the link to copy by hand
    )
  } catch (err) { // fallback: a page showing a user what failed
    shareError.value = message(err)
  }
}

function saveFile() {
  if (!exchange.value) return
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([writeExchange(exchange.value)], { type: 'text/plain' }))
  a.download = `${exchange.value.names.join('-')}.txt`
  a.click()
  URL.revokeObjectURL(a.href)
  unsaved.value = false
}

async function openFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || !mayDrop()) return
  shareError.value = ''
  try {
    open(readExchange(await file.text()))
  } catch (err) { // fallback: a page showing a user what failed
    shareError.value = `That file holds no exchange: ${message(err)}`
  }
  input.value = ''
}

async function openLink() {
  try {
    const held = await readLink(location.hash)
    if (held && mayDrop()) open(held)
  } catch (err) { // fallback: a page showing a user what failed
    shareError.value = `The exchange could not be opened: ${message(err)}`
  }
}

function startAgain() {
  if (!mayDrop()) return
  exchange.value = null
  unsaved.value = false
  link.value = null
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
}

const onLeave = (event: BeforeUnloadEvent) => {
  if (unsaved.value) event.preventDefault()
}
onMounted(() => {
  void openLink()
  window.addEventListener('hashchange', openLink)
  window.addEventListener('beforeunload', onLeave)
})
onBeforeUnmount(() => {
  window.clearTimeout(checkTimer)
  window.removeEventListener('hashchange', openLink)
  window.removeEventListener('beforeunload', onLeave)
})
</script>

<template>
  <div ref="root" class="argument">
    <p v-if="status === 'error'" class="warn">Could not load lexicon. {{ errorMessage }}</p>
    <form v-if="!exchange" class="names" @submit.prevent="start">
      <label for="argument-first">First person <input id="argument-first" v-model="names[0]" autocomplete="off" spellcheck="false" /></label>
      <label for="argument-second">Second person <input id="argument-second" v-model="names[1]" autocomplete="off" spellcheck="false" /></label>
      <button type="submit" class="main">Start</button>
      <label class="file" for="argument-file">Open a file <input id="argument-file" type="file" accept=".txt,text/plain" @change="openFile" /></label>
      <p v-if="namesError" class="warn" role="status">{{ namesError }}</p>
    </form>

    <template v-else-if="tables && lists">
      <ClientOnly>
        <ArgumentTurn
          v-for="(turn, i) in exchange.turns"
          :key="`${opened}:${i}`"
          :turn="i"
          :name="exchange.names[turn.by]"
          :text="turn.text"
          :entry="lists.sides.log.entries.find((e) => e.at === i)"
          :tables="tables"
          :to="replyOf(turn)"
          :chosen="target?.turn === i ? target.words : undefined"
          :replies="repliesTo(i)"
          @target="choose(i, $event)"
          @reply="show"
          @back="show(turn.target!.turn)"
        />
      </ClientOnly>
      <ArgumentLists v-if="exchange.turns.length > 1" :lists="lists" :names="exchange.names" @show="show" />
      <ArgumentCrux v-if="exchange.turns.length" :exchange="exchange" :lists="lists" :tables="tables" @show="show" @found="crux = $event" />
      <ArgumentEnding v-if="new Set(exchange.turns.map((t) => t.by)).size > 1" :exchange="exchange" :lists="lists" :crux="crux" @show="show" @confirm="confirmEnding" />

      <div class="next" :class="{ wide: helperOpen }">
        <form class="write" @submit.prevent="send">
          <fieldset>
            <legend>Who writes</legend>
            <label v-for="(name, i) in exchange.names" :key="name" :for="`argument-by-${i}`"><input :id="`argument-by-${i}`" v-model="by" type="radio" name="argument-by" :value="i" /> {{ name }}</label>
          </fieldset>
          <p v-if="target" class="target">
            Replies to <code>{{ wordsAt(target) }}</code> in turn {{ target.turn + 1 }}.
            <button type="button" class="plain" @click="target = null">Reply to no part</button>
          </p>
          <p v-else-if="exchange.turns.length" class="target">To reply to one part, choose ↩ on a clause above, or choose a badge.</p>
          <textarea ref="box" v-model="draft" rows="3" spellcheck="false" placeholder="Write in Ageben…" aria-label="The next turn, in Ageben" />
          <p v-if="check?.error" class="warn" role="status">Not sent, since it does not parse: {{ check.error }}</p>
          <div v-if="check?.whole" class="whole" role="status">
            <p>This answers the whole sentence <code>{{ check.whole.sentence }}</code>, not only the part you chose.</p>
            <p v-for="offer in check.whole.offers" :key="offer.text">
              To say {{ offer.says }} to that part alone: <button type="button" class="plain" @click="write(offer.text)"><code>{{ offer.text }}</code></button>
            </p>
          </div>
          <div role="status">
            <ArgumentNote v-if="note?.found" :note="note.found" :names="exchange.names" :by="by" @show="show" @write="write" />
            <p v-else-if="note?.failed" class="target">Not checked against what you said earlier: {{ note.failed }}</p>
            <p v-else-if="waiting" class="target">Checking your turn against what you said earlier…</p>
          </div>
          <button type="submit" class="main" :disabled="!draft.trim()">{{ waiting ? 'Send without the check' : conflicts ? 'Send as it is' : check?.whole ? 'Send anyway' : 'Send' }}</button>
          <button type="button" class="side" :aria-expanded="helperOpen" @click="helperOpen = !helperOpen">English helper</button>
        </form>
        <aside v-if="helperOpen" class="helper-side" aria-label="English helper"><EnglishHelper draft-to="your turn" @draft="write" /></aside>
      </div>

      <div class="share">
        <button type="button" class="side" :disabled="!exchange.turns.length" @click="makeLink">Make a link</button>
        <button type="button" class="side" :disabled="!exchange.turns.length" @click="saveFile">Save as a file</button>
        <label class="file" for="argument-file">Open a file <input id="argument-file" type="file" accept=".txt,text/plain" @change="openFile" /></label>
        <button type="button" class="side" @click="startAgain">Start again</button>
        <div v-if="link" role="status">
          <p v-if="link.tooLong">This exchange is too long for a link. Save it as a file and send that instead.</p>
          <template v-else>
            <input class="link" readonly :value="link.href" aria-label="Link to this exchange" @focus="($event.target as HTMLInputElement).select()" />
            <p>{{ link.copied ? 'Copied.' : 'Copy the link above.' }} Whoever has this link can read the exchange and change it, and nothing proves who wrote a turn or confirmed an ending. The link holds the exchange itself: this site never receives it.</p>
          </template>
        </div>
      </div>
    </template>
    <p v-if="shareError" class="warn" role="status">{{ shareError }}</p>
  </div>
</template>

<style scoped>
.argument {
  margin: 1rem 0;
}
.names,
.share {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 0.6rem 0.85rem;
}
.names label {
  display: grid;
  gap: 0.2rem;
}
.names .warn,
.share > div {
  flex-basis: 100%;
}
#argument-first,
#argument-second,
textarea,
.link {
  box-sizing: border-box;
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
textarea,
.link {
  width: 100%;
  font-family: var(--vp-font-family-mono);
}
.file {
  font-size: 0.9rem;
}
.file input {
  display: block;
  max-width: 100%;
}
.next {
  margin: 1rem 0;
}
@media (min-width: 960px) {
  .next.wide {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 1rem;
  }
}
.helper-side {
  max-height: 32rem;
  overflow: auto;
}
fieldset {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  margin: 0 0 0.4rem;
  padding: 0;
  border: 0;
}
legend {
  float: left;
  margin-right: 0.85rem;
  color: var(--vp-c-text-2);
}
.target,
.whole {
  margin: 0.35rem 0;
  font-size: 0.9rem;
  overflow-wrap: anywhere;
}
.whole {
  padding: 0.4rem 0.7rem;
  border-left: 3px solid var(--vp-c-warning-1);
}
.whole p {
  margin: 0.2rem 0;
}
.plain {
  color: var(--vp-c-brand-1);
}
.main,
.side {
  margin-right: 0.5rem;
  padding: 0.35rem 0.85rem;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 8px;
  color: var(--vp-c-brand-1);
  font-weight: 500;
}
.main {
  background: var(--vp-c-brand-soft);
}
.main:disabled,
.side:disabled {
  border-color: var(--vp-c-divider);
  color: var(--vp-c-text-3);
  cursor: not-allowed;
}
.warn {
  color: var(--vp-c-danger-1);
  font-size: 0.9rem;
  overflow-wrap: anywhere;
}
</style>
