/**
 * The `pegs` CLI's arguments (docs/meta/code-layout.md#script-arguments). scripts/lib/run-bundled.mjs loads this
 * file from the sources for `--help`, so it imports only the helper. The pegs are taught on docs/grammar/pegs.md.
 */
import { defineCli } from "../define-cli.mjs";

const positive = (value: string) => /^[1-9]\d*$/.test(value) || "a positive whole number";

export const cli = defineCli({
  summary: "Digit pegs: digits to roots, or words to digits.",
  flags: {
    limit: { type: "string", value: "N", default: "5", check: positive, help: "pegs shown per chunk" },
    json: { type: "boolean", help: "print the results as JSON" },
    check: { type: "boolean", help: "list the empty 0–9 and 00–99 cells, instead of reading inputs" },
  },
  args: [
    {
      name: "input",
      variadic: true,
      optional: true,
      help: "digits, e.g. 2381 or '555,1234': each chunk and the roots whose consonants spell it, ranked;\nor Ageben words, e.g. 'zudozol dabedol varuvel': the digits each word spells",
    },
  ],
  exits: { 1: "with --check, a cell is empty" },
});
