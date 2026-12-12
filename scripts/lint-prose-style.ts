// Wording checks on learner-facing grammar pages (docs/meta/doc-style.md#what-the-build-checks): exact rules fail,
// and heuristic rules fail when a page's warning count for a rule rises above the baseline (the ratchet).
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import {
  compareWarningBaseline,
  formatWarningBaseline,
  proseStyleIssues,
  RULE_FIX,
  updatedWarningBaseline,
  warningCounts,
  type ProseIssue,
  type ProseRule,
  type WarningCounts,
} from "../src/lint/prose-style.js";

const cli = defineCli({
  summary:
    "Wording checks on learner-facing grammar pages (docs/meta/doc-style.md#what-the-build-checks).\n" +
    "Exact rules fail. Heuristic rules print one `warning:` count each, and fail when a page's count\n" +
    "for a rule rises above src/lint/prose-style-baseline.json (the ratchet).",
  flags: {
    report: { type: "boolean", help: "list every heuristic warning with file:line (default: one count per rule)" },
    "update-baseline": {
      type: "boolean",
      help: "write the current warning counts to the baseline (only the given pages, if any)\ninstead of comparing against it",
    },
  },
  args: [
    {
      name: "page",
      optional: true,
      variadic: true,
      path: true,
      help: "grammar pages only (default: every page under docs/grammar/)",
    },
  ],
  exits: {
    0: "no exact-rule issue and no warning count above the baseline (or the baseline written)",
    1: ["an exact rule failed", "a page's warning count for a rule rose above the baseline"],
    2: ["a bad argument (one line on stderr says which)", "a page outside docs/grammar/", "a page that does not exist"],
  },
});
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const grammarDir = join(root, "docs", "grammar");
const baselineFile = join(root, "src", "lint", "prose-style-baseline.json");
const SKIP_DIRS = new Set([".vitepress", "node_modules", "public"]);
const ANCHOR = "docs/meta/doc-style.md#what-the-build-checks";

function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : markdownFiles(join(dir, entry.name));
    return entry.name.endsWith(".md") ? [join(dir, entry.name)] : [];
  });
}

/** Why a PAGE argument is refused: a path outside docs/grammar/, or a page that does not exist there; null for a page to lint. */
export function pageRefusal(path: string, exists: (path: string) => boolean = existsSync): string | null {
  const rel = relative(grammarDir, path);
  if (!rel || rel.startsWith("..") || isAbsolute(rel)) return `grammar pages only, not ${relative(root, path)}`;
  return exists(path) ? null : `no such page: ${relative(root, path)}`;
}

function main(): void {
  const { flags, args } = cli.parse(process.argv.slice(2));
  const report = flags.report;
  const update = flags["update-baseline"];
  for (const path of args.page) {
    const refusal = pageRefusal(path);
    if (refusal) cli.refuse(refusal);
  }
  const paths = args.page;
  const files = (paths.length ? paths : markdownFiles(grammarDir)).sort();

  type Found = ProseIssue & { file: string; page: string };
  const found: Found[] = [];
  const issuesByPage: Record<string, ProseIssue[]> = {};
  for (const file of files) {
    const page = relative(grammarDir, file).split("\\").join("/");
    const issues = proseStyleIssues(page, readFileSync(file, "utf8"));
    issuesByPage[page] = issues;
    for (const issue of issues) found.push({ ...issue, file: relative(root, file), page });
  }

  const counts = warningCounts(issuesByPage);
  const baseline: WarningCounts = existsSync(baselineFile) ? JSON.parse(readFileSync(baselineFile, "utf8")) : {};
  const checkedPages = Object.keys(counts);

  if (update) {
    const next = updatedWarningBaseline(counts, baseline, paths.length ? checkedPages : undefined);
    writeFileSync(baselineFile, formatWarningBaseline(next));
    console.log(`Wrote ${relative(root, baselineFile)} (${paths.length ? `${checkedPages.length} page(s)` : "all pages"}).`);
  }

  // A full run also compares pages that left the tree, so their entries show up as falls.
  const comparePages = paths.length ? checkedPages : [...checkedPages, ...Object.keys(baseline)];
  const { rises, falls } = update ? { rises: [], falls: [] } : compareWarningBaseline(counts, baseline, comparePages);
  const over = new Set(rises.map((r) => `${r.page}\0${r.rule}`));

  function byRule(severity: ProseIssue["severity"]): Map<ProseRule, Found[]> {
    const out = new Map<ProseRule, Found[]>();
    for (const issue of found) {
      if (issue.severity !== severity) continue;
      out.set(issue.rule, [...(out.get(issue.rule) ?? []), issue]);
    }
    return out;
  }

  const warnings = byRule("warning");
  for (const [rule, list] of warnings) {
    if (report) {
      console.log(`${rule} (${list.length}): ${RULE_FIX[rule]}`);
      for (const issue of list) {
        const mark = over.has(`${issue.page}\0${rule}`) ? " [over baseline]" : "";
        console.log(`  ${issue.file}:${issue.line}: ${issue.message}${mark}`);
      }
    } else {
      console.log(`warning: prose style: ${list.length} ${rule}; list them with npm run lint:prose -- --report`);
    }
  }

  if (falls.length) {
    console.log(
      `prose style: ${falls.length} page/rule warning count(s) below baseline; lock them in with npm run lint:prose -- --update-baseline`,
    );
  }

  let failed = false;
  if (rises.length) {
    console.error(`Prose style, warnings above baseline (${rises.length}):`);
    for (const r of rises) console.error(`  docs/grammar/${r.page}: ${r.rule} ${r.baseline} → ${r.current}`);
    console.error(
      "Fix: clear the new warnings (list them with npm run lint:prose -- --report), or accept them on purpose with " +
        `npm run lint:prose -- --update-baseline <page> (${ANCHOR})`,
    );
    failed = true;
  }

  const errors = byRule("error");
  if (errors.size) {
    for (const [rule, list] of errors) {
      console.error(`Prose style, ${rule} (${list.length}):`);
      for (const issue of list) console.error(`  ${issue.file}:${issue.line}: ${issue.message}`);
      console.error(`Fix ${rule}: ${RULE_FIX[rule]} (${ANCHOR})`);
    }
    failed = true;
  }

  if (failed) process.exitCode = 1;
  else console.log(`OK: prose style, ${files.length} page(s).`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
