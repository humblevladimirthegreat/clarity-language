/**
 * A cluster's size, for a phase owner choosing its work (`.claude/agents/phase-owner.md`, *Choosing your work*): the
 * tokens of the files and line ranges it reads, times `CLUSTER_FACTOR` for what the work adds on top (test and verify
 * output, searches, edits, the owner's own reasoning). `npm run -s outline -- --cluster PATH[:START-END] …` prints it,
 * and `token-report`'s *Cluster growth* section measures the factor against runs (`token-report-clusters.ts`).
 */
import { readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { FOLLOW_UPS_FILE } from "../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";

/**
 * What a cluster's work adds to the tokens of the files it reads. The rulings stories from 2026-12-15 to
 * `rulings-pages-and-data` measured a span-weighted mean of about 3.26 over 36 spans (OPT-064's **Runs:** in
 * `docs/meta/optimization-ledger.md`), 30% over the earlier 2.5. Recalibrate from more phases as they run:
 * `token-report`'s *Cluster growth* section prints the mean ratio beside this factor.
 */
export const CLUSTER_FACTOR = 3.25;

/** The token estimate every size figure uses: a quarter of the character count. */
export const tokensOf = (s: string): number => Math.round(s.length / 4);

/** A cluster larger than this splits at a seam where the tests still pass. */
export const SPLIT_TOKENS = 100_000;

/** One `--cluster` argument: a path, and a 1-based inclusive line range when given as `PATH:START-END`. */
export type ClusterPath = { path: string; start?: number; end?: number };

/** `PATH` or `PATH:START-END` as a `ClusterPath`; `null` for a range that is not two whole numbers in order. */
export function parseClusterPath(arg: string): ClusterPath | null {
  const m = /^(.*):(\d+)-(\d+)$/.exec(arg);
  if (!m) return { path: arg };
  const start = Number(m[2]);
  const end = Number(m[3]);
  return start >= 1 && end >= start ? { path: m[1]!, start, end } : null;
}

/** The text a `ClusterPath` names in `text`: the whole text, or its lines `start` to `end`. */
export function clusterText(p: ClusterPath, text: string): string {
  return p.start === undefined ? text : text.split("\n").slice(p.start - 1, p.end).join("\n");
}

/** The report lines for paths each with its token count: one line a path, the total read, and the cluster size. */
export function clusterLines(entries: { label: string; tokens: number }[]): string[] {
  const read = entries.reduce((n, e) => n + e.tokens, 0);
  const size = Math.round(read * CLUSTER_FACTOR);
  const k = (n: number): string => `${Math.round(n / 1000)}k`;
  const out = [`cluster: ${entries.length} path${entries.length === 1 ? "" : "s"}, ~${k(read)} tokens read, size ~${k(size)} (× ${CLUSTER_FACTOR})`];
  for (const e of [...entries].sort((a, b) => b.tokens - a.tokens)) out.push(`  ~${k(e.tokens)}  ${e.label}`);
  if (size > SPLIT_TOKENS) out.push(`over ~${k(SPLIT_TOKENS)}: split it at a seam where the tests still pass`);
  return out;
}

/** The most follow-ups `followUpLines` prints before it counts the rest, and the characters of each. */
const FOLLOW_UPS_SHOWN = 5;
const FOLLOW_UP_CHARS = 200;

/** Whether `text` names the repo-relative `path` whole, not as part of a longer path. */
function namesPath(text: string, path: string): boolean {
  const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\w./-])${escaped}(?![\\w/-]|\\.\\w)`).test(text);
}

/**
 * One line for each bullet under `## Items` of the follow-ups page `text` that names one of the repo-relative `paths`:
 * its line number and its start; past `FOLLOW_UPS_SHOWN`, a count of the rest. Empty when none does.
 */
export function followUpLines(text: string, paths: readonly string[]): string[] {
  const found: string[] = [];
  let inItems = false;
  text.split("\n").forEach((line, i) => {
    if (line.startsWith("## ")) inItems = line.trim() === "## Items";
    else if (inItems && line.startsWith("- ") && paths.some((p) => namesPath(line, p))) {
      const item = line.slice(2);
      found.push(`open follow-up, ${FOLLOW_UPS_FILE}:${i + 1}: ${item.length > FOLLOW_UP_CHARS ? `${item.slice(0, FOLLOW_UP_CHARS)}…` : item}`);
    }
  });
  const rest = found.length - FOLLOW_UPS_SHOWN;
  return rest > 0 ? [...found.slice(0, FOLLOW_UPS_SHOWN), `and ${rest} more in ${FOLLOW_UPS_FILE}`] : found;
}

/**
 * What `--cluster` prints for `args`: `clusterLines` and `followUpLines` of each argument that is a file, and a line in
 * `wrong` for each that is not one (a missing file, a directory, a bad range). No `lines` when none is a file.
 */
export function clusterReport(args: readonly string[], tokensOf: (s: string) => number): { lines: string[]; wrong: string[] } {
  const entries: { label: string; tokens: number }[] = [];
  const paths: string[] = [];
  const wrong: string[] = [];
  for (const arg of args) {
    const p = parseClusterPath(arg);
    if (p === null || statSync(p.path, { throwIfNoEntry: false })?.isFile() !== true) {
      wrong.push(`--cluster takes files, each as PATH or PATH:START-END, not ${JSON.stringify(arg)}`);
      continue;
    }
    entries.push({ label: arg, tokens: tokensOf(clusterText(p, readFileSync(p.path, "utf8"))) });
    paths.push(relative(REPO_ROOT, p.path).split(sep).join("/"));
  }
  const lines = entries.length === 0 ? [] : [...clusterLines(entries), ...followUpLines(readFileSync(join(REPO_ROOT, FOLLOW_UPS_FILE), "utf8"), paths)];
  return { lines, wrong };
}

/** `--cluster`: prints `clusterReport`, what is wrong on stderr; exits 1 when an argument is no file, once the others are sized. */
export function clusterMain(args: string[], tokensOf: (s: string) => number): void {
  const { lines, wrong } = clusterReport(args, tokensOf);
  for (const line of lines) console.log(line);
  for (const line of wrong) console.error(line);
  if (wrong.length > 0) process.exitCode = 1;
}
