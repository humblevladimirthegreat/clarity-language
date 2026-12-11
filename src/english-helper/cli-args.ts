/**
 * The `english-helper` CLI's arguments (docs/meta/code-layout.md#script-arguments). scripts/lib/run-bundled.mjs
 * loads this file from the sources for `--help`, so it imports only the helper and leaf modules.
 */
import { defineCli } from "../define-cli.mjs";
import { BANDS } from "../lint/bands.ts";

const wholeNumber = (value: string) => /^\d+$/.test(value) || "a whole number";

export const cli = defineCli({
  summary: `English → Ageben helper (docs/meta/procedures/english-helper.md): per-clause root and grammar suggestions.
Suggestion-only: it never writes the Ageben sentence. A word with several jobs lists them all; pick by meaning and
open the linked section. Force a reading with word/n, /v, /adj or /adv. Words with no suggestion are listed as gaps
with the forms tried.`,
  flags: {
    json: { type: "boolean", help: "print the analysis as JSON" },
    stage: { type: "string", value: "BAND", choices: BANDS, help: "only suggest what that stage teaches" },
    "llm-prompt": { type: "boolean", help: "print an English → Ageben prompt for an LLM (several inputs make one numbered prompt)" },
    examples: { type: "string", value: "N", check: wholeNumber, help: "with --llm-prompt: how many doc examples to show (default 6; 0 for none)" },
    verify: {
      type: "string",
      value: "DRAFT",
      multiple: true,
      help: "parse an Ageben draft, list words the lexicon does not know, print its morph gloss, and line\nup each word's sense with the English; one per English line, in order",
    },
  },
  args: [{ name: "english", variadic: true, help: "an English sentence each" }],
  exits: { 1: "with --verify, a draft does not parse or has a word the lexicon does not know" },
});
