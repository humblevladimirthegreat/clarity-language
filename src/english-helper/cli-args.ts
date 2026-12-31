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
    "llm-prompt": {
      type: "boolean",
      help: "print an English → Ageben prompt for an LLM (several inputs make one numbered prompt). It answers with a\ngloss (`z-dog | v-walk`), which --verify spells and checks",
    },
    examples: { type: "string", value: "N", check: wholeNumber, help: "with --llm-prompt: how many doc examples to show for each line (default 12; 0 for none)" },
    vocabulary: { type: "string", value: "V", choices: ["all", "found"], help: "with --llm-prompt: list every word (default), or only those looked up for the lines, a third shorter" },
    verify: {
      type: "string",
      value: "DRAFT",
      multiple: true,
      help:
        "check a draft: Ageben, or a gloss, which is spelled first. Prints the parse, words the lexicon does not know,\n" +
        "the morph gloss, and each word's sense beside the English; one per English line, in order",
    },
  },
  args: [{ name: "english", variadic: true, help: "an English sentence each" }],
  exits: { 1: "with --verify, a draft does not spell or parse, or has a word the lexicon does not know" },
});
