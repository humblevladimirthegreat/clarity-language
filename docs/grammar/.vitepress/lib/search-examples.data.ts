import { fileURLToPath } from 'node:url'
import { loadDefaultTables } from '../../../../src/parse/default-tables.ts'
import { collectExampleSpans } from '../../../../src/search/corpus.ts'
import type { ExampleSpan } from '../../../../src/search/passage.ts'
import { madeData } from './made-data.ts'

const GRAMMAR = fileURLToPath(new URL('../..', import.meta.url))

/**
 * Every sentence example of the grammar as text, for the Inspect page's search over the grammar's examples
 * (docs/meta/structural-search.md#corpus): the page reads each span's log on its first search over them.
 */
declare const data: ExampleSpan[]
export { data }

export default {
  load(): ExampleSpan[] {
    return madeData('search-examples', () => collectExampleSpans(GRAMMAR, loadDefaultTables()))
  },
}
