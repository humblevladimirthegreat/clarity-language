import { computed, ref, type Ref } from 'vue'

/**
 * The mind map's size: one scale for its text, node boxes and gaps, set with A− / A+, Fit, or Ctrl + wheel (pinch)
 * over the map, and kept in local storage. The map scales its fonts, not a picture of itself, so text stays sharp and
 * the layout (which measures each node) places the bigger boxes itself.
 */

const SIZE_KEY = 'mind-map-size'
/** The sizes A− and A+ step through. */
export const MAP_SIZES = [0.8, 1, 1.25, 1.5, 2]
const MIN = MAP_SIZES[0]!
const MAX = MAP_SIZES[MAP_SIZES.length - 1]!
/** Fit never goes below this, so a large map keeps readable text and scrolls instead. */
const FIT_MIN = 1
/** How far one unit of wheel delta scales the map, as an exponent. */
const WHEEL_RATE = 0.002
/** Slack when comparing a scale with a step, so a scale set by Fit or the wheel still steps cleanly. */
const EPS = 0.01

export type MapSize = {
  scale: Readonly<Ref<number>>
  canGrow: Readonly<Ref<boolean>>
  canShrink: Readonly<Ref<boolean>>
  grow: () => void
  shrink: () => void
  /** The largest scale, from 1 up to the largest size, at which a map `width` wide at the current scale fits `frame`. */
  fit: (frame: number, width: number) => void
  /** Ctrl + wheel and trackpad pinch scale the map; any other wheel scrolls as usual. */
  onWheel: (event: WheelEvent) => void
  /** Reads the stored size; call once mounted (storage is not there while the page renders on the server). */
  load: () => void
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

export function useMapSize(): MapSize {
  const scale = ref(1)

  function set(n: number) {
    scale.value = Math.round(clamp(n, MIN, MAX) * 100) / 100
    try {
      window.localStorage.setItem(SIZE_KEY, String(scale.value))
    } catch {} // fallback: storage blocked, so the size holds for this page only.
  }

  function load() {
    try {
      const n = Number(window.localStorage.getItem(SIZE_KEY))
      if (n >= MIN && n <= MAX) scale.value = n
    } catch {} // fallback: storage blocked, so the map opens at its default size.
  }

  return {
    scale,
    canGrow: computed(() => scale.value < MAX - EPS),
    canShrink: computed(() => scale.value > MIN + EPS),
    grow: () => set(MAP_SIZES.find((s) => s > scale.value + EPS) ?? MAX),
    shrink: () => set([...MAP_SIZES].reverse().find((s) => s < scale.value - EPS) ?? MIN),
    fit: (frame, width) => {
      if (width <= 0) return
      set(clamp((frame / width) * scale.value, FIT_MIN, MAX))
    },
    onWheel: (event) => {
      if (!event.ctrlKey) return
      event.preventDefault()
      set(scale.value * Math.exp(-event.deltaY * WHEEL_RATE))
    },
    load,
  }
}
