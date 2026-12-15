/**
 * List the H2 / H3 sections on grammar pages that changed since a revision, plus the
 * section right after each one, whose lead may lean on what came before.
 */
import { existsSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";

import { changedPages, idsAt, pagePath, revRefusal, showAt } from "./lib/grammar-git.ts";
import { changedSections, formatChange, type SectionChange } from "../src/lint/sections.ts";
import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";

const cli = defineCli({
  summary:
    "List the H2 / H3 sections on grammar pages that changed since a revision, plus the section right after each one\n" +
    "(its lead may lean on what came before). Sections are matched by id. Reasons: `changed` (text differs), `new` (id\n" +
    "not on the page at <rev>), `moved from <page>` (id was on another page at <rev>), `context` (own text unchanged, but\n" +
    "the section before it is changed, new, moved, or a different section than at <rev>). `(lead)` is the text before\n" +
    "the first H2 / H3; it is listed when changed and counts as the first section's predecessor.",
  flags: {
    json: { type: "boolean", help: "print the rows as JSON (default: one line per section and a count)" },
  },
  args: [
    { name: "rev", help: "the revision to compare against" },
    {
      name: "paths",
      optional: true,
      variadic: true,
      path: true,
      help: "pages to check (default: every grammar page changed since <rev>, working tree and untracked files included; deleted pages are skipped)",
    },
  ],
  exits: { 0: "the sections listed", 2: ["a bad argument", "<rev> is not a revision"] },
});

const { flags, args } = cli.parse(process.argv.slice(2));
const { json } = flags;
const { rev } = args;
const why = revRefusal(rev);
if (why) cli.refuse(why);

// Each page as a path from the repo root, which pagePath also reads as a name under docs/grammar/.
const pages = args.paths.length > 0 ? args.paths.map((path) => pagePath(relative(REPO_ROOT, path))) : changedPages(rev);
let ids: Map<string, string[]> | null = null;

const rows: (SectionChange & { page: string })[] = [];
for (const page of pages) {
  const file = resolve(REPO_ROOT, page);
  if (!existsSync(file)) continue;
  const elsewhere = (id: string): string | undefined => {
    ids ??= idsAt(rev);
    return ids.get(id)?.find((p) => p !== page);
  };
  for (const change of changedSections(showAt(rev, page), readFileSync(file, "utf8"), elsewhere)) {
    rows.push({ page, ...change });
  }
}

if (json) {
  console.log(JSON.stringify(rows, null, 2));
} else {
  for (const row of rows) console.log(formatChange(row.page, row));
  console.log(`${rows.length} section(s) on ${new Set(rows.map((r) => r.page)).size} page(s)`);
}
