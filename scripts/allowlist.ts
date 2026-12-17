// Print the checkpoint allowlist from every grammar page's `checkpoint` front matter
// (docs/meta/procedures/drill-generation.md#allowlist), as the Markdown tables the procedure once held; with
// --write, write each sitting's `checkpoint.path` from its reading-order position (docs/meta/learning-levels.md#cross-doc-path).
import { readFileSync, writeFileSync } from "node:fs";

import { defineCli } from "../src/define-cli.mjs";
import { BANDS } from "../src/lint/bands.ts";
import { formatAllowlist, loadAllowlist, sittingPaths, withCheckpointPath } from "../src/lint/allowlist.ts";
import { grammarFile } from "../src/repo-paths.ts";
import { bandLessons, isLevelReview, pathPages } from "../docs/grammar/.vitepress/lib/reading-order.ts";

const cli = defineCli({
  summary: "Print the checkpoint allowlist, Beginner path then Intermediate and Advanced, as Markdown tables.",
  flags: {
    band: { type: "string", value: "BAND", choices: BANDS, help: "Only one band's rows (orientation pages count as beginner)." },
    status: { type: "string", value: "STATUS", choices: ["exists", "skip", "generate"], help: "Only rows with this status." },
    write: {
      type: "boolean",
      help: "write each sitting's checkpoint.path from its reading-order position instead of printing; the build's\ncheckpoint-inventory check fails while one drifts",
    },
  },
  exits: {},
});
const { flags } = cli.parse(process.argv.slice(2));
const { band, status, write } = flags;
if (write) {
  const sittings = pathPages(bandLessons.flatMap((b) => b.items)).filter((page) => !isLevelReview(page));
  const changed: string[] = [];
  for (const [page, path] of sittingPaths(sittings)) {
    const file = grammarFile(page);
    const markdown = readFileSync(file, "utf8");
    const next = withCheckpointPath(markdown, path);
    if (next === markdown) continue;
    writeFileSync(file, next);
    changed.push(page);
  }
  console.log(changed.length ? `wrote checkpoint.path on ${changed.length} page(s): ${changed.join(", ")}` : "every checkpoint.path is current");
  process.exit(0);
}
const rows = loadAllowlist().filter((r) => (band === undefined || r.band === band) && (status === undefined || r.status === status));
if (rows.length === 0) {
  console.log("no allowlist rows match");
  process.exit(0);
}
console.log(formatAllowlist(rows, pathPages()));
