import { loadDefaultTables } from '../../../../src/parse/default-tables.ts'
import { loadPromptContext } from '../../../../src/parse/llm-examples.ts'
import type { ExamplePair } from '../../../../src/parse/llm-prompt.ts'
import { madeData } from './made-data.ts'

/** The translation prompts' doc inputs, JSON-safe, for the Inspect page's Copy Translation Prompt and Copy Helper Prompt. */
export type LlmContextData = {
  index: Omit<ExamplePair, 'source'>[]
  labelGlosses: [string, string][]
  readers: [string, string][]
}

declare const data: LlmContextData
export { data }

export default {
  load(): LlmContextData {
    return madeData('llm-context', () => {
      const context = loadPromptContext(loadDefaultTables())
      return {
        index: context.index.map(({ source: _source, ...pair }) => pair),
        labelGlosses: [...context.labelGlosses],
        readers: [...context.readers],
      }
    })
  },
}
