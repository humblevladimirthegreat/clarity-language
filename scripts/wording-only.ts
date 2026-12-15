/**
 * Check that edits to grammar pages since a revision change wording only.
 * See src/lint/sections.ts.
 */
import { existsSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";

import { changedPages, pagePath, revRefusal, showAt } from "./lib/grammar-git.ts";
import { WORDING_FIX, wordingProblems } from "../src/lint/sections.ts";
import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";

const cli = defineCli({
  summary:
    "Check that edits to grammar pages since a revision change wording only: it fails when any of these differ from\n" +
    "<rev>: heading lines, anchor ids, fenced code, Practice sections, generated blocks, or per section the code spans (a\n" +
    "new span is allowed only when its text was already bare in that section), link targets, and morph gloss lines\n" +
    "(blockquote lines and table cells).",
  flags: {
    since: { type: "string", value: "REV", default: "HEAD", help: "the revision to compare against" },
  },
  args: [{ name: "paths", optional: true, variadic: true, path: true, help: "pages to check (default: every changed or untracked grammar page)" }],
  exits: {
    0: "every page changes wording only",
    1: "a page changes more than wording, or is new, deleted or missing",
    2: ["a bad argument", "--since is not a revision"],
  },
});

const { flags, args } = cli.parse(process.argv.slice(2));
const rev = flags.since;
// Each page as a path from the repo root, which pagePath also reads as a name under docs/grammar/.
const paths = args.paths.map((path) => relative(REPO_ROOT, path));
const why = revRefusal(rev);
if (why) cli.refuse(why);

const pages = paths.length ? paths.map(pagePath) : changedPages(rev, { includeDeleted: true });
const lines: string[] = [];
for (const page of pages) {
  const file = resolve(REPO_ROOT, page);
  const old = showAt(rev, page);
  if (!existsSync(file)) {
    if (old != null) lines.push(`${page}:1 page deleted`);
    else lines.push(`${page}:1 no such page`);
    continue;
  }
  if (old == null) {
    lines.push(`${page}:1 page not at ${rev} (new page)`);
    continue;
  }
  for (const p of wordingProblems(old, readFileSync(file, "utf8"))) lines.push(`${page}:${p.line + 1} ${p.message}`);
}

if (lines.length) {
  for (const l of lines) console.log(l);
  console.log(WORDING_FIX);
  console.log(`FAIL wording-only: ${lines.length} problem(s) on ${pages.length} page(s) since ${rev}`);
  process.exit(1);
}
console.log(`PASS wording-only: ${pages.length} page(s) since ${rev}`);
