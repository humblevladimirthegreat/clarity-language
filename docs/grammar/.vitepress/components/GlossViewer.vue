<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import {
  inspectText,
  morphGlossLine,
  promptForPassage,
  type InspectResult,
  type PromptContext,
} from '@parse-browser'
import { useClassifyTables } from '../composables/useClassifyTables'
import { useInspectorText } from '../composables/useInspectorText'
import { useSearchHighlight } from '../composables/useSearchHighlight'
import { previewPhonemes } from '@tts-browser'
import { readParse } from '@interpret-browser'
import { highlight, highlightReadings, markupText, textMarks, tokenMarks } from '@highlight-browser'
import type { MapNode } from '@mind-map'
import GlossOverlay from './GlossOverlay.vue'

const ERROR_IDLE_MS = 1000
const COPIED_MS = 1200

const text = useInspectorText()

const { tables, status, errorMessage } = useClassifyTables()

const deferredParseError = ref('')
let parseErrorTimer = 0

function emptyResult(): InspectResult {
  return { tokens: [], constructions: [] }
}

const result = computed<InspectResult>(() => {
  if (!tables.value) return emptyResult()
  try {
    return inspectText(text.value, tables.value)
  } catch (err) {
    return {
      ...emptyResult(),
      sentenceWarning: err instanceof Error ? err.message : String(err),
    }
  }
})

/** Phonology IPA for the spoken forms (writing shorthand and spans expanded). */
const ipaPreview = computed(() => {
  if (!text.value.trim()) return ''
  try {
    return previewPhonemes(text.value).words.map((w) => w.ipa).join('  ')
  } catch {
    return ''
  }
})

/** Bracketed morph gloss for the whole input (docs/meta/glosses.md § Phrase brackets). */
const morphLine = computed(() => {
  if (!tables.value || !text.value.trim()) return ''
  try {
    return morphGlossLine(text.value, tables.value)
  } catch {
    return ''
  }
})

/**
 * The structure marks of the passage (docs/meta/structure-highlighting.md#inspect-page), each token's share as HTML,
 * from the parse `inspectText` already made; a sentence that does not parse or map is read alone, or draws nothing.
 */
const marks = computed<{ html: (string | null)[]; stack: number } | null>(() => {
  const t = tables.value
  const passage = text.value
  const { tokens, parsed } = result.value
  if (!t || !passage.trim() || tokens.length === 0) return null
  let n = 0
  const newId = () => `gv${++n}`
  const whole = parsed ? highlightReadings(passage, readParse(parsed, { tables: t }), t.inventory) : []
  const ends = tokens.flatMap((token) => (token.kind === 'punct' ? [token.end] : []))
  const elements = textMarks(passage, whole, ends, (sentence) => highlight(sentence, t), newId)
  if (elements.length === 0) return null
  const own = tokenMarks(elements, tokens)
  const depths = elements.flatMap((mark) => (mark.className.startsWith('ab-fence') ? [Number(mark.data?.['depth'])] : []))
  return {
    html: tokens.map((token, i) =>
      own[i]!.length && token.raw === passage.slice(token.start, token.end) ? markupText(token.raw, own[i]!) : null,
    ),
    stack: depths.length ? Math.min(Math.max(...depths), 3) + 1 : 0,
  }
})

/** Which view shows the passage; not stored, so each visit opens on the gloss. */
const view = ref<'gloss' | 'map'>('gloss')

/** The map node whose inspect card is open, with the treeitem it floats by. */
const inspected = shallowRef<{ node: MapNode; element: HTMLElement } | null>(null)
/** The token the Gloss view opens on, selected and pinned, after a map card's *Show in Gloss*. */
const glossFocus = ref<number | null>(null)

watch([view, result], () => {
  inspected.value = null
})
watch(view, (shown) => {
  if (shown === 'map') glossFocus.value = null
})

// The map's builder and components load the first time the Map view opens.
const MindMap = defineAsyncComponent(() => import('./MindMap.vue'))
const MapPeek = defineAsyncComponent(() => import('./MapPeek.vue'))
const mapModule = shallowRef<typeof import('@mind-map') | null>(null)
const mapLoadError = ref('')
watch(view, (shown) => {
  if (shown !== 'map' || mapModule.value) return
  import('@mind-map')
    .then((mod) => (mapModule.value = mod))
    .catch((err) => (mapLoadError.value = err instanceof Error ? err.message : String(err)))
})

function showInGloss(tokenIndex: number) {
  glossFocus.value = tokenIndex
  view.value = 'gloss'
}

/** The clause the search box below marks: its word positions as the gloss's token indices, shown in the Gloss view. */
const searchWords = useSearchHighlight()
const searchHits = computed<number[] | null>(() => {
  const words = searchWords.value
  if (!words) return null
  const at = new Set(words)
  return result.value.tokens.flatMap((token, index) => (token.kind === 'word' && token.word.at !== undefined && at.has(token.word.at) ? [index] : []))
})
watch(searchWords, (words) => {
  if (words) view.value = 'gloss'
})

/** The mind map of the parse `inspectText` already made (built only while the Map view shows). */
const tree = computed<MapNode | null>(() => {
  const build = mapModule.value?.mindMap
  if (!build || !tables.value || !text.value.trim()) return null
  try {
    return build(text.value, result.value.parsed, { tables: tables.value })
  } catch {
    return null
  }
})

function currentParseError(): string {
  const warning = result.value.sentenceWarning
  if (warning) return `Sentence parse: ${warning}`
  const failed = result.value.tokens.find((token) => token.kind === 'error')
  if (failed && failed.kind === 'error') return failed.error.message
  return ''
}

function scheduleParseError() {
  window.clearTimeout(parseErrorTimer)
  deferredParseError.value = ''
  parseErrorTimer = window.setTimeout(() => {
    deferredParseError.value = currentParseError()
  }, ERROR_IDLE_MS)
}

watch([text, result], scheduleParseError)

/** The prompt's doc examples load as their own chunk, started on mount so a click rarely waits. */
const promptContext = shallowRef<PromptContext | null>(null)
const promptCopied = ref(false)
const promptError = ref('')
let promptCopiedTimer = 0

const canCopyPrompt = computed(
  () => Boolean(tables.value && promptContext.value && text.value.trim() && !currentParseError()),
)

async function loadPromptContext() {
  const { data } = await import('../lib/llm-context.data')
  promptContext.value = {
    index: data.index.map((pair) => ({ ...pair, source: '' })),
    labelGlosses: new Map(data.labelGlosses),
    readers: new Map(data.readers),
  }
}

/** Same prompt as `parse.mjs --llm-prompt`: each non-empty line is one input. */
async function copyPrompt() {
  if (!tables.value || !promptContext.value) return
  promptError.value = ''
  const inputs = text.value.split('\n').map((line) => line.trim()).filter(Boolean)
  try {
    await navigator.clipboard.writeText(promptForPassage(inputs, tables.value, promptContext.value))
    promptCopied.value = true
    window.clearTimeout(promptCopiedTimer)
    promptCopiedTimer = window.setTimeout(() => {
      promptCopied.value = false
    }, COPIED_MS)
  } catch (err) {
    promptError.value = err instanceof Error ? err.message : String(err)
  }
}

watch(text, () => {
  promptError.value = ''
})

onMounted(() => {
  // `inspect.html?text=…` opens with that input, so links (and browsing agents) can skip typing.
  const fromUrl = new URLSearchParams(window.location.search).get('text')
  if (fromUrl?.trim()) text.value = fromUrl
  scheduleParseError()
  loadPromptContext().catch((err) => {
    promptError.value = `Could not load the prompt examples. ${err instanceof Error ? err.message : String(err)}`
  })
})

onBeforeUnmount(() => {
  window.clearTimeout(parseErrorTimer)
  window.clearTimeout(promptCopiedTimer)
})
</script>

<template>
  <div class="viewer">
    <textarea
      id="gloss-input"
      v-model="text"
      rows="4"
      spellcheck="false"
      placeholder="Paste Ageben…"
      aria-label="Ageben text"
      :disabled="status !== 'ready'"
    />
    <p v-if="status === 'ready' && morphLine" class="morph">
      <span class="morph-label">Morph gloss</span>
      <code>{{ morphLine }}</code>
    </p>
    <p v-if="ipaPreview" class="ipa" lang="und-Latn-fonipa">IPA: {{ ipaPreview }}</p>
    <div class="prompt-row">
      <button
        type="button"
        class="prompt-button"
        title="Copy a prompt that asks an LLM to translate the passage above into English"
        :disabled="!canCopyPrompt"
        @click="copyPrompt"
      >
        {{ promptCopied ? 'Copied' : 'Copy Translation Prompt' }}
      </button>
      <span class="prompt-note">Use a model at least as capable as Claude Opus 5.5.</span>
    </div>
    <p v-if="promptError" class="warn" role="status">{{ promptError }}</p>
    <p v-if="status === 'error'" class="warn">Could not load lexicon. {{ errorMessage }}</p>
    <p v-else-if="deferredParseError" class="warn" role="status">{{ deferredParseError }}</p>
    <div v-if="status === 'ready'" class="view-switch" role="group" aria-label="View">
      <button type="button" :aria-pressed="view === 'gloss'" @click="view = 'gloss'">Gloss</button>
      <button type="button" :aria-pressed="view === 'map'" @click="view = 'map'">Map</button>
    </div>
    <GlossOverlay v-if="status === 'ready' && view === 'gloss'" :result="result" :focus-token="glossFocus" :search-hits="searchHits" :marks="marks" />
    <ClientOnly v-if="status === 'ready' && view === 'map' && tree">
      <MindMap :tree="tree" can-inspect @inspect="(node, element) => (inspected = { node, element })" />
      <MapPeek
        v-if="inspected"
        :result="result"
        :node="inspected.node"
        :anchor="inspected.element"
        @close="inspected = null"
        @show-in-gloss="showInGloss"
      />
    </ClientOnly>
    <p v-if="view === 'map' && mapLoadError" class="warn">Could not load the map. {{ mapLoadError }}</p>
    <p v-if="view === 'gloss'" class="hint">
      In the morph gloss, <code>[ … ]</code> groups a unit, and labels such as <code>NAME[…]</code> or <code>CITE[…]</code> mark packages. Click or highlight a word for its card; highlight a
      join or span fence, or click a <code>SCOPE</code> label, for the construction's. Arrow keys walk words;
      <kbd>Enter</kbd> pins the card beside the stream; <kbd>g</kbd> opens Why; <kbd>Esc</kbd>
      closes the card. IPA expands number shorthand and span brackets, and skips foreign
      <code>&lt;&gt;</code> interiors and compact loans.
    </p>
  </div>
</template>

<style scoped>
.viewer {
  margin-top: 1rem;
}

textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 0.7rem 0.85rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 1rem;
  line-height: 1.5;
  resize: vertical;
}

textarea:focus {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

.ipa {
  margin: 0.65rem 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  font-family: var(--vp-font-family-mono);
}

.prompt-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.85rem;
  margin: 0.65rem 0 0;
}

.prompt-button {
  padding: 0.35rem 0.85rem;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
}

.prompt-button:hover:not(:disabled) {
  background: var(--vp-c-brand-soft);
}

.prompt-button:disabled {
  border-color: var(--vp-c-divider);
  color: var(--vp-c-text-3);
  cursor: not-allowed;
}

.prompt-note {
  flex: 1 1 16rem;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
}

.view-switch {
  display: inline-flex;
  margin: 0 0 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
}

.view-switch button {
  padding: 0.3rem 0.85rem;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  cursor: pointer;
}

.view-switch button + button {
  border-left: 1px solid var(--vp-c-divider);
}

.view-switch button[aria-pressed='true'] {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 500;
}

.hint {
  margin: 0.65rem 0 1rem;
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
}


.morph {
  margin: 0.85rem 0 0;
  font-size: 0.9rem;
  overflow-wrap: anywhere;
}

.morph-label {
  display: block;
  margin-bottom: 0.25rem;
  color: var(--vp-c-text-2);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.warn {
  color: var(--vp-c-danger-1);
  font-size: 0.9rem;
}
</style>
