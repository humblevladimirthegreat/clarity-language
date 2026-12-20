import { ref } from 'vue'

/**
 * The clause the Inspect page's search box marks in the pasted passage: its word positions (`LexWord.at`, from
 * `matchWords`), shared so the gloss viewer above the box can mark them. `null` when no match is chosen.
 */
const words = ref<readonly number[] | null>(null)

export function useSearchHighlight() {
  return words
}
