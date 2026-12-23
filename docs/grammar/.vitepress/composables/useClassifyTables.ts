import { onMounted, ref, shallowRef, type ShallowRef } from 'vue'
import publishedCsv from '@data/lexicon-published.csv?raw'
import overlayCsv from '@data/lexicon-overlays.csv?raw'
import compoundCsv from '@data/lexicon-compounds.csv?raw'
import { createClassifyTables, type ClassifyTables } from '@parse-browser'
import { afterMount } from './afterMount'

const tables: ShallowRef<ClassifyTables | null> = shallowRef(null)
const status = ref<'loading' | 'ready' | 'error'>('loading')
const errorMessage = ref('')
let started = false

/**
 * The parser's tables, built once for the page by the first component that mounts. Each component sees them, read-only,
 * from its own mount on (`afterMount`), so its first render is the built page's whichever component hydrates first.
 */
export function useClassifyTables() {
  onMounted(() => {
    if (started) {
      if (tables.value) status.value = 'ready'
      return
    }
    started = true
    try {
      tables.value = createClassifyTables(publishedCsv, overlayCsv, compoundCsv)
      status.value = 'ready'
    } catch (err) { // fallback: a page showing a user what it lacks (the widget shows the error message)
      status.value = 'error'
      errorMessage.value = err instanceof Error ? err.message : String(err)
    }
  })

  return { tables: afterMount(tables, null), status: afterMount(status, 'loading'), errorMessage: afterMount(errorMessage, '') }
}
