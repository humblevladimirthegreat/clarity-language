<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { InspectResult } from '@parse-browser'
import { inspectNotes, notesForToken, type FrameNote, type InspectNotes } from '@interpret-browser'
import type { MapNode } from '@mind-map'
import { useClassifyTables } from '../composables/useClassifyTables'
import { mapNodeTokens } from '../lib/map-node-tokens'
import FrameNotes from './FrameNotes.vue'
import InspectCard from './InspectCard.vue'
import { computePopoverPlacement } from './popoverPlacement'

/**
 * The mind map's node card: the gloss view's inspect card for the node's words (one word's card, or a phrase card for
 * several), with the frame notes on them. A clause node's card covers its whole branch and leads with the frame notes,
 * since its badges are what the node shows. It floats by the node's treeitem (`anchor`) and closes on Escape, on a
 * click outside, or when the node leaves the page.
 */
const props = defineProps<{
  result: InspectResult
  node: MapNode
  anchor: HTMLElement
}>()

const emit = defineEmits<{
  close: []
  /** Opens the Gloss view with this token selected and pinned. */
  showInGloss: [tokenIndex: number]
}>()

const popoverRef = ref<HTMLElement | null>(null)
const style = ref<Record<string, string>>({ top: '0px', left: '0px' })
const placement = ref<'above' | 'below'>('below')
const copied = ref(false)

const { tables } = useClassifyTables()
const tokens = computed(() => props.result.tokens)
const indices = computed(() => mapNodeTokens(props.node, tokens.value))
const single = computed(() => (indices.value.length === 1 ? (tokens.value[indices.value[0]!] ?? null) : null))
const phrase = computed(() => {
  if (indices.value.length < 2) return null
  const shown = indices.value.flatMap((i) => {
    const token = tokens.value[i]
    return token?.kind === 'word' ? [token] : []
  })
  return { raws: shown.map((t) => t.raw), glosses: shown.map((t) => t.gloss) }
})

// Frame notes come from the reading of the parse inspectText already made; nothing new shows when it did not parse.
const notes = computed<InspectNotes | null>(() => {
  const parsed = props.result.parsed
  if (!parsed) return null
  return inspectNotes(parsed, tokens.value, tables.value ? { tables: tables.value } : {})
})

/** The frames over any of the card's words, each once, in the order first met. */
const frames = computed<FrameNote[]>(() => {
  const all = notes.value
  if (!all) return []
  const seen = new Set<string>()
  return indices.value
    .flatMap((i) => notesForToken(all, i))
    .filter((note) => {
      const key = `${note.reading}:${note.tokenIndex}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
})

const framesFirst = computed(() => props.node.kind === 'clause')
const label = computed(() => `About ${props.node.label}`)
const raw = computed(() => indices.value.map((i) => tokens.value[i]?.raw ?? '').join(' '))

let frame: number | undefined
function place() {
  window.cancelAnimationFrame(frame ?? 0)
  frame = window.requestAnimationFrame(async () => {
    await nextTick()
    const popover = popoverRef.value
    if (!popover) return
    if (!props.anchor.isConnected) {
      emit('close')
      return
    }
    const rect = popover.getBoundingClientRect()
    const at = computePopoverPlacement(props.anchor.getBoundingClientRect(), rect.width || 280, rect.height || 160)
    placement.value = at.placement
    style.value = { top: `${at.top}px`, left: `${at.left}px` }
  })
}

watch(() => [props.node, props.anchor], place)

async function copyRaw() {
  if (!raw.value) return
  try {
    await navigator.clipboard.writeText(raw.value)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1200)
  } catch (error) {
    // fallback: clipboard refused (no permission or no focus); the button just does not say Copied.
    if (!(error instanceof DOMException)) throw error
  }
}

function close(refocus: boolean) {
  emit('close')
  if (refocus) props.anchor.focus({ preventScroll: true })
}

function onPointerDown(event: PointerEvent) {
  const target = event.target
  if (!(target instanceof Node)) return
  if (popoverRef.value?.contains(target) || props.anchor.contains(target)) return
  close(false)
}

// Captured, so Escape closes the card before the map's own Escape (back up one branch) sees it.
function onKey(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  event.preventDefault()
  event.stopPropagation()
  close(true)
}

onMounted(() => {
  place()
  document.addEventListener('pointerdown', onPointerDown)
  document.addEventListener('keydown', onKey, true)
  window.addEventListener('resize', place)
  window.addEventListener('scroll', place, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  document.removeEventListener('keydown', onKey, true)
  window.removeEventListener('resize', place)
  window.removeEventListener('scroll', place, true)
  window.cancelAnimationFrame(frame ?? 0)
})
</script>

<template>
  <Teleport to="body">
    <div
      ref="popoverRef"
      class="map-peek"
      :class="`place-${placement}`"
      :style="style"
      role="dialog"
      :aria-label="label"
    >
      <FrameNotes v-if="framesFirst" :frames="frames" :notes="notes" :tokens="tokens" />
      <InspectCard
        :token="single"
        :phrase-raws="phrase?.raws"
        :phrase-glosses="phrase?.glosses"
        :expanded="false"
        @jump="(i) => emit('showInGloss', i)"
      />
      <FrameNotes v-if="!framesFirst" :frames="frames" :notes="notes" :tokens="tokens" />
      <div class="actions">
        <button
          type="button"
          class="btn"
          title="Open this word in the Gloss view, pinned"
          :disabled="!indices.length"
          @click="emit('showInGloss', indices[0]!)"
        >
          Show in Gloss
        </button>
        <button type="button" class="btn" :disabled="!raw" @click="copyRaw">
          {{ copied ? 'Copied' : 'Copy romanized' }}
        </button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.map-peek {
  position: fixed;
  z-index: 210;
  width: min(22rem, calc(100vw - 1rem));
  max-height: calc(100vh - 2rem);
  overflow: auto;
  padding: 0.25rem;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  box-shadow: 0 10px 32px rgba(0, 0, 0, 0.16);
}
.actions {
  display: flex;
  gap: 0.5rem;
  margin: 0.75rem 0.5rem 0.5rem;
}
.btn {
  font: inherit;
  font-size: 0.85rem;
  padding: 0.35rem 0.7rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
