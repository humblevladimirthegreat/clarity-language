/**
 * The Inspect page's search over the grammar's examples, off the main thread (docs/meta/structural-search.md#where-it-runs).
 * The page posts the example spans once, hears when they are read, then posts each query and gets a plain result back. The page loads the
 * spans, since VitePress's data loaders do not run in a worker's bundle.
 */
import publishedCsv from '@data/lexicon-published.csv?raw'
import overlayCsv from '@data/lexicon-overlays.csv?raw'
import compoundCsv from '@data/lexicon-compounds.csv?raw'
import { createClassifyTables } from '@parse-browser'
import { examplePassages, search, shownResult, type ExampleSpan, type Passage, type ShownResult } from '@search-browser'

/** What the page posts: the spans, first and once, then a query with the id its reply carries. */
export type SearchRequest = { spans: ExampleSpan[] } | { id: number; query: string }
/** What the worker posts back for a query: its result, or what is wrong with the query. */
type QueryReply = { id: number; result: ShownResult } | { id: number; error: string }
/** What the worker posts back: once, that it has read the spans, then a reply to each query. */
export type SearchReply = { read: true } | QueryReply

const tables = createClassifyTables(publishedCsv, overlayCsv, compoundCsv)
let examples: Passage[] | null = null

function reply(id: number, query: string): QueryReply {
  if (!examples) throw new Error('structural search: a query reached the worker before the example spans')
  try {
    return { id, result: shownResult(search(query, examples, { tables })) }
  } catch (err) { // fallback: user input that is reported: the query the reader typed did not parse or holds no sentence
    return { id, error: err instanceof Error ? err.message : String(err) }
  }
}

self.onmessage = ({ data }: MessageEvent<SearchRequest>) => {
  if ('spans' in data) {
    examples = examplePassages(data.spans, tables)
    self.postMessage({ read: true } satisfies SearchReply)
  } else self.postMessage(reply(data.id, data.query) satisfies SearchReply)
}
