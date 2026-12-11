/**
 * The `find-english` CLI's arguments (docs/meta/code-layout.md#script-arguments). scripts/lib/run-bundled.mjs loads
 * this file from the sources for `--help`, so it imports only the helper and leaf modules.
 */
import { defineCli } from "../define-cli.mjs";
import { ENTRY_KINDS } from "../find/entry-kinds.ts";
import { BANDS } from "../lint/bands.ts";

const positive = (value: string) => /^[1-9]\d*$/.test(value) || "a positive whole number";

export const cli = defineCli({
  summary: `Searches the docs by English phrase and prints the taught Ageben form, grouped by section, best first.
Indexes example English, per-word glosses, table rows with an Ageben and an English column, and translation
practice, plus the English cues of published roots (senses and english_aliases synonyms).`,
  flags: {
    "include-examples": { type: "boolean", help: "also search docs/examples, beside the grammar pages" },
    stage: { type: "string", value: "BAND", choices: BANDS, help: "only sections of one stage" },
    kind: { type: "string", value: "KIND", choices: ENTRY_KINDS, help: "only one entry kind (root: a published root's senses and english_aliases synonyms)" },
    limit: { type: "string", value: "N", default: "8", check: positive, help: "sections shown per phrase" },
    json: { type: "boolean", help: "print the hits as JSON" },
    count: { type: "boolean", help: "print only the number of sections per phrase" },
  },
  args: [
    {
      name: "phrase",
      variadic: true,
      help: "an English phrase; a word that names a file or folder is a path to search instead of the grammar\npages (the default), and with a path the published roots are not searched",
    },
  ],
});
