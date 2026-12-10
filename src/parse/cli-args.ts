/** Flags `parse.mjs` accepts. Unknown `--…` flags are rejected so they are not parsed as Ageben. */

/** Every `--…` flag `parse.mjs` knows; `--examples` and `--at` take a value. */
export const PARSE_FLAGS = [
  "--check-ambiguity",
  "--check-lexicon",
  "--constructions",
  "--llm-prompt",
  "--loose",
  "--examples",
  "--json",
  "--rejections",
  "--at",
] as const;

/** The `parse.mjs` command line read into flags and the inputs. */
export type ParseCliOptions = {
  /** Also report readings no grammar rule picks between. */
  checkAmbiguity: boolean;
  /** Also list the construction ids each parse used. */
  constructions: boolean;
  /** Also fail when a word is not in the lexicon. */
  checkLexicon: boolean;
  /** Print a translation prompt for an LLM instead of the gloss report. */
  llmPrompt: boolean;
  /** With `llmPrompt`: ask for the sentence only, no note. */
  loose: boolean;
  /** With `llmPrompt`: how many doc examples to show; undefined leaves the default. */
  examples: number | undefined;
  /** Print the parse tree instead of the gloss report. */
  json: boolean;
  /** Print a failed parse's rejection id. */
  rejections: boolean;
  /** `--at <page>[#<id>]`: also report constructions taught after that point in the reading order. */
  at: string | undefined;
  /** The Ageben inputs, in order; a `-` among them also reads one input per line of stdin. */
  args: string[];
};

/** Split argv after the node/script names. Throws an Error whose message is the usage lead. */
export function parseCliArgs(raw: string[]): ParseCliOptions {
  const known = new Set<string>(PARSE_FLAGS);
  const options: ParseCliOptions = {
    checkAmbiguity: false,
    constructions: false,
    checkLexicon: false,
    llmPrompt: false,
    loose: false,
    examples: undefined,
    json: false,
    rejections: false,
    at: undefined,
    args: [],
  };
  for (let i = 0; i < raw.length; i++) {
    const arg = raw[i]!;
    if (arg === "--examples") {
      const value = Number(raw[++i]);
      if (!Number.isInteger(value) || value < 0) throw new Error("--examples needs a whole number");
      options.examples = value;
    } else if (arg === "--at") {
      const value = raw[++i];
      if (!value || value.startsWith("--")) throw new Error("--at needs a page, as <page> or <page>#<id>");
      options.at = value;
    } else if (arg.startsWith("--")) {
      if (!known.has(arg)) throw new Error(`unknown flag ${arg}`);
      if (arg === "--check-ambiguity") options.checkAmbiguity = true;
      else if (arg === "--constructions") options.constructions = true;
      else if (arg === "--check-lexicon") options.checkLexicon = true;
      else if (arg === "--llm-prompt") options.llmPrompt = true;
      else if (arg === "--loose") options.loose = true;
      else if (arg === "--json") options.json = true;
      else if (arg === "--rejections") options.rejections = true;
    } else {
      options.args.push(arg);
    }
  }
  if (options.llmPrompt && (options.constructions || options.checkAmbiguity || options.json)) {
    throw new Error("--llm-prompt prints text; it does not combine with --constructions, --check-ambiguity, or --json");
  }
  if (!options.llmPrompt && (options.loose || options.examples !== undefined)) {
    throw new Error("--loose and --examples go with --llm-prompt");
  }
  if (options.at !== undefined && (options.llmPrompt || options.json)) {
    throw new Error("--at adds lines to the gloss report; it does not combine with --llm-prompt or --json");
  }
  if (options.rejections && options.llmPrompt) {
    throw new Error("--rejections goes with the gloss report or --json, not --llm-prompt");
  }
  return options;
}
