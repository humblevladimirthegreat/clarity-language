/**
 * The `parse` CLI's arguments (docs/meta/code-layout.md#script-arguments). scripts/lib/run-bundled.mjs loads this
 * file from the sources for `--help`, so it imports only the helper.
 */
import { CliRefusal, defineCli } from "../define-cli.mjs";

const wholeNumber = (value: string) => /^\d+$/.test(value) || "a whole number";

export const cli = defineCli({
  summary: `Parses each Ageben input and prints it, then its morph gloss or a one-line error, then the words the
lexicon does not know; or the parse tree, the constructions, the reading-order check, or a translation prompt.`,
  flags: {
    json: { type: "boolean", help: "print the parse tree instead (one input: an object; several: an array)" },
    rejections: { type: "boolean", help: 'print a failed parse\'s rejection id: ERROR [<id>] <message>;\nwith --json, "rejection" beside "error"' },
    "check-ambiguity": { type: "boolean", help: "also report readings no grammar rule picks between" },
    "check-lexicon": { type: "boolean", help: "also exit 1 when a word is not in the lexicon (a stem that only parses\nis not a lexicon word)" },
    constructions: { type: "boolean", help: "also list the construction IDs each parse used" },
    at: {
      type: "string",
      value: "PAGE[#ID]",
      help: "also list, and exit 1 on, each construction whose home comes after that point in the\nreading order (learning-order  <id>  →  <home>); PAGE alone passes anything homed on it;\na recipe page or a cheat sheet is off the reading order and refused",
    },
    "llm-prompt": { type: "boolean", help: "print a translation prompt for an LLM with no Ageben context (several inputs\nmake one passage)" },
    loose: { type: "boolean", help: "with --llm-prompt: ask for the sentence only, no note" },
    examples: { type: "string", value: "N", check: wholeNumber, help: "with --llm-prompt: how many doc examples to show (default 4; 0 for none)" },
  },
  args: [{ name: "text", variadic: true, optional: true, help: "one Ageben input each; - (or none, with piped stdin) reads one input per line\nfrom stdin" }],
  exits: {
    1: ["an input does not parse", "with --check-lexicon, a word the lexicon does not know", "with --at, a construction taught later, or a page off the reading order"],
  },
});

/** The `parse` command line read into flags and the inputs. */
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

/** The command line after the node and script names, read through `cli`; a bad one throws a `CliRefusal`. */
export function parseCliArgs(raw: string[]): ParseCliOptions {
  const { flags, args } = cli.read(raw);
  const options: ParseCliOptions = {
    checkAmbiguity: flags["check-ambiguity"],
    constructions: flags.constructions,
    checkLexicon: flags["check-lexicon"],
    llmPrompt: flags["llm-prompt"],
    loose: flags.loose,
    examples: flags.examples === undefined ? undefined : Number(flags.examples),
    json: flags.json,
    rejections: flags.rejections,
    at: flags.at,
    args: args.text,
  };
  if (options.llmPrompt && (options.constructions || options.checkAmbiguity || options.json)) {
    throw new CliRefusal("--llm-prompt prints text; it does not combine with --constructions, --check-ambiguity, or --json");
  }
  if (!options.llmPrompt && (options.loose || options.examples !== undefined)) {
    throw new CliRefusal("--loose and --examples go with --llm-prompt");
  }
  if (options.at !== undefined && (options.llmPrompt || options.json)) {
    throw new CliRefusal("--at adds lines to the gloss report; it does not combine with --llm-prompt or --json");
  }
  if (options.rejections && options.llmPrompt) {
    throw new CliRefusal("--rejections goes with the gloss report or --json, not --llm-prompt");
  }
  return options;
}

/** As `parseCliArgs`, but a bad command line ends the run with one line on stderr and exit 2. */
export function parseArgsOrExit(raw: string[]): ParseCliOptions {
  try {
    return parseCliArgs(raw);
  } catch (error) {
    if (!(error instanceof CliRefusal)) throw error;
    return cli.refuse(error.message);
  }
}
