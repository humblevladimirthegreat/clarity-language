/**
 * The default `parse.mjs` output: one short block per input (the input, then its morph gloss or
 * a one-line error, then any unknown words), instead of the parse tree. `--json` prints the tree.
 */
import type { ClassifyTables } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import { errorShape } from "./inspect.js";
import { morphGlossLine } from "./morph-gloss.js";
import { parseWithTables } from "./parse-core.js";
import { unknownWordsWith, type UnknownWord } from "./unknown-words.js";
import { WordParseError } from "../forms/word.js";
import { withShape } from "../forms/word-shape-rows.js";
import { isParseRejection } from "./try-parse.js";

/** Which extra lines `reportInput` adds to an input's block, and whether an unknown word fails it. */
export type ReportOptions = {
  checkAmbiguity: boolean;
  constructions: boolean;
  checkLexicon: boolean;
  /** Print a failed parse's rejection id. */
  rejections?: boolean;
};

/** One input's printed block and whether it counts as a failure for the exit code. */
export type InputReport = {
  /** The printed block: the input, then indented result lines. */
  lines: string[];
  /** The input did not parse, or (with `checkLexicon`) has words the lexicon does not know. */
  failed: boolean;
};

/** The report line for a word the lexicon does not know, with its possible compound splits and the row its shape matches. */
export function describeUnknown(word: UnknownWord): string {
  const hint = word.maybeCompound.length > 0 ? ` (unlisted compound? ${word.maybeCompound.join(" / ")})` : "";
  return withShape(`not in the lexicon: ${word.raw}${hint}`, word.shape);
}

/** The rejection id of a construction error, else `undefined`. */
export function rejectionOf(error: unknown): string | undefined {
  return error instanceof ConstructionError ? error.rejection : undefined;
}

/** One line for a parse failure: which word, then the parser's message, with no stack, then the row a failed word's shape matches. */
export function describeError(error: unknown, options: { rejections?: boolean | undefined } = {}): string {
  if (error instanceof WordParseError && error.word) return withShape(`ERROR word "${error.word}": ${error.message}`, errorShape(error));
  const message = error instanceof Error ? error.message : String(error);
  const id = options.rejections ? rejectionOf(error) : undefined;
  return withShape(`ERROR ${id === undefined ? "" : `[${id}] `}${message.split("\n")[0]}`, errorShape(error));
}

/**
 * Parse one input and build its block: the input, then its morph gloss or a one-line error, its unknown words, and
 * any ambiguity or construction lines `options` asks for.
 */
export function reportInput(input: string, tables: ClassifyTables, options: ReportOptions): InputReport {
  const lines = [input];
  let result;
  try {
    result = parseWithTables(input, tables, { checkAmbiguity: options.checkAmbiguity, constructions: options.constructions });
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    lines.push(`  ${describeError(error, { rejections: options.rejections })}`);
    return { lines, failed: true };
  }
  const unknown = unknownWordsWith(result, tables);
  try {
    lines.push(`  ${morphGlossLine(input, tables, { strict: true })}`);
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    // An unknown word has no sense to gloss; its own line below says so.
    if (unknown.length === 0) lines.push(`  no gloss: ${describeError(error).replace(/^ERROR /, "")}`);
  }
  for (const word of unknown) lines.push(`  ${describeUnknown(word)}`);
  for (const conflict of result.ambiguity ?? []) {
    lines.push(`  ambiguous: ${conflict.surface} (${conflict.detail})`);
  }
  if (options.constructions) lines.push(`  constructions: ${(result.constructions ?? []).join(", ")}`);
  return { lines, failed: options.checkLexicon && unknown.length > 0 };
}
