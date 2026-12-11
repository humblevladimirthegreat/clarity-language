/**
 * The parser's browser entry, bundled by the site: the parse, inspect and gloss API with no file reads, so the
 * caller passes the lexicon tables in (code-layout.md#browser-entries).
 */

export { classifyAll, createClassifyTables } from "./classify.js";
export { parseWords } from "./word.js";
export { parseWithTables as parse } from "./parse-core.js";
export { isParseRejection, tryParseWithTables as tryParse, tryParseWord, unlessRejected } from "./try-parse.js";
export {
  chipsFor,
  endingSense,
  glossFor,
  inspectErrorFrom,
  inspectText,
  morphDetails,
} from "./inspect.js";
export { morphGlossFor, morphGlossLine, morphGlossWords } from "./morph-gloss.js";
export { senseLabel } from "./morph-gloss-labels.js";
export type {
  InspectConstruction,
  InspectError,
  InspectErrorToken,
  InspectIslandToken,
  InspectPunctToken,
  InspectRelated,
  InspectResult,
  InspectToken,
  InspectWhy,
  InspectWordToken,
} from "./inspect.js";
export type { ClassifyTables } from "./classify.js";
export type { LexWord } from "./types.js";
export { promptForPassage } from "./llm-passage.js";
export type { ExamplePair, PromptContext } from "./llm-prompt.js";
