// Print the checkpoint allowlist from every grammar page's `checkpoint` front matter
// (docs/meta/procedures/drill-generation.md#allowlist), as the Markdown tables the procedure once held.
import { defineCli } from "../src/define-cli.mjs";
import { BANDS } from "../src/lint/bands.ts";
import { formatAllowlist, loadAllowlist } from "../src/lint/allowlist.ts";
import { pathPages } from "../docs/grammar/.vitepress/lib/reading-order.ts";

const cli = defineCli({
  summary: "Print the checkpoint allowlist, Beginner path then Intermediate and Advanced, as Markdown tables.",
  flags: {
    band: { type: "string", value: "BAND", choices: BANDS, help: "Only one band's rows (orientation pages count as beginner)." },
    status: { type: "string", value: "STATUS", choices: ["exists", "skip", "generate"], help: "Only rows with this status." },
  },
  exits: {},
});
const { flags } = cli.parse(process.argv.slice(2));
const { band, status } = flags;
const rows = loadAllowlist().filter((r) => (band === undefined || r.band === band) && (status === undefined || r.status === status));
if (rows.length === 0) {
  console.log("no allowlist rows match");
  process.exit(0);
}
console.log(formatAllowlist(rows, pathPages()));
