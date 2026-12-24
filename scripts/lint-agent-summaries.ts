// Agent summaries on grammar pages (docs/meta/grammar-docs.md#agent-summaries): format and placement on every page
// under docs/grammar/, coverage of teaching headings on stage pages, recipe pages and Claritish lessons
// (src/lint/agent-summaries.ts), no labelled memory cue on a stage page, and on every page each backticked summary form held by its section (summaryFormMisses).
// The Ageben span checks skip HTML comments, so backticked forms in a summary are run through them here.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { lintAgebenSpans } from "../src/lint/ageben-docs.js";
import { lintAgebenMarkdown } from "../src/lint/ageben-words.js";
import { AGENT_SUMMARIES_ANCHOR, lintAgentSummaries, summaryBodiesOnly, summaryFormMisses, summaryPageKind } from "../src/lint/agent-summaries.js";
import { listMarkdown } from "../src/markdown-files.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { useLookaheadCache } from "../src/parse/lookahead-cache.js";
import { fillSelf } from "../src/learner-name.js";
import { lineNumberAt } from "../src/retie/tokens.js";
import { GRAMMAR_DIR, REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";

const FORMS_LOG = ["agent-summary-forms.txt"] as const;
const cli = defineCli({
  summary:
    "Checks every agent summary on the grammar pages: its format, placement and forms, the Ageben in its body,\n" +
    "and that each stage page, recipe page and Claritish lesson covers its teaching headings.",
  flags: {
    forms: {
      type: "boolean",
      help:
        `list the summary forms their sections do not hold, each as \`page:line  form\` in ${tmpRel("logs", ...FORMS_LOG)},\n` +
        "with a count by page on stdout; a listing: it does not fail, and skips the other checks",
    },
  },
  exits: { 0: ["every summary passes", "--forms: always"], 1: "a summary has a problem; each is listed on stderr" },
});
const { flags } = cli.parse(process.argv.slice(2));

// Seed only: a build job leaves the cache file to the processes that save it.
useLookaheadCache(undefined, { save: false });

if (flags.forms) reportFormMisses();
else lintSummaries();

/** Format, placement, coverage and forms, and the Ageben span checks on summary bodies; fails on any problem. */
function lintSummaries(): void {
  const tables = loadDefaultTables();
  const problems: string[] = [];
  let summaries = 0;

  for (const file of listMarkdown(GRAMMAR_DIR)) {
    const text = readFileSync(file, "utf8");
    const rel = relative(REPO_ROOT, file);
    const key = relative(GRAMMAR_DIR, file).replaceAll("\\", "/");
    for (const f of lintAgentSummaries(key, text)) problems.push(`  ${rel}:${f.line + 1}  agent-summary ${f.kind}  (${f.detail})`);

    const bodies = fillSelf(summaryBodiesOnly(text));
    if (!bodies.trim()) continue;
    summaries += bodies.split("\n").filter((l) => l.trim()).length;
    for (const issue of lintAgebenMarkdown(bodies, tables)) {
      const label = issue.kind === "parse" ? "does not parse" : "unknown root";
      problems.push(`  ${rel}:${lineNumberAt(bodies, issue.index)}  \`${issue.token}\`  agent-summary ${label}  (${issue.detail})`);
    }
    for (const issue of lintAgebenSpans(bodies, tables)) {
      problems.push(`  ${rel}:${lineNumberAt(bodies, issue.index)}  \`${issue.text}\`  agent-summary ${issue.kind}  (${issue.detail})`);
    }
  }

  if (problems.length) {
    console.error(`Agent summaries (${problems.length}):`);
    for (const p of problems) console.error(p);
    console.error(`Fix: put one \`<!-- Agent summary: … -->\` line directly under each teaching heading, none elsewhere, and write its forms as its section does, row block included, with no memory cue on a stage page (${AGENT_SUMMARIES_ANCHOR}).`);
    process.exitCode = 1;
  } else {
    console.log(`OK: ${summaries} agent summaries are well formed and placed, their forms are in their sections, and every stage page, recipe page and Claritish lesson covers its teaching headings.`);
  }
}

/** The summary forms their sections do not hold: the full list in a log, a count by page (and by page kind) on stdout. */
function reportFormMisses(): void {
  const lines: string[] = [];
  const byPage = new Map<string, number>();
  const byKind = new Map<string, number>();
  for (const file of listMarkdown(GRAMMAR_DIR)) {
    const rel = relative(REPO_ROOT, file);
    const key = relative(GRAMMAR_DIR, file).replaceAll("\\", "/");
    const misses = summaryFormMisses(readFileSync(file, "utf8"));
    if (!misses.length) continue;
    for (const m of misses) lines.push(`${rel}:${m.line + 1}  ${m.form}`);
    byPage.set(rel, misses.length);
    const kind = summaryPageKind(key) ?? "other";
    byKind.set(kind, (byKind.get(kind) ?? 0) + misses.length);
  }
  const path = tmpPath("logs", ...FORMS_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, lines.map((l) => `${l}\n`).join(""));
  console.log(`Summary forms not in their section: ${lines.length} on ${byPage.size} pages (${[...byKind].map(([k, n]) => `${k} ${n}`).join(", ") || "none"}); each in ${tmpRel("logs", ...FORMS_LOG)}.`);
  for (const [page, n] of [...byPage].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) console.log(`  ${String(n).padStart(3)}  ${page}`);
}
