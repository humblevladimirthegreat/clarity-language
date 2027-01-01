import { loadReference } from '../../../../src/english-helper/load.ts'
import type { TranslationReference } from '../../../../src/english-helper/browser.ts'
import { loadDefaultTables } from '../../../../src/parse/default-tables.ts'
import { loadPromptContext } from '../../../../src/parse/llm-examples.ts'
import { madeData } from './made-data.ts'

/** Every closed word, recipe and root as glosses, for the English helper's Copy Helper Prompt. */
declare const data: TranslationReference
export { data }

export default {
  load(): TranslationReference {
    return madeData('translation-reference', () => {
      const tables = loadDefaultTables()
      return loadReference(tables, loadPromptContext(tables).index)
    })
  },
}
