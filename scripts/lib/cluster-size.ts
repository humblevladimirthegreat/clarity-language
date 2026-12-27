/**
 * A cluster's size, for a phase owner choosing its work (`.claude/agents/phase-owner.md`, *Choosing your work*): the
 * tokens of the files and line ranges it reads, times `CLUSTER_FACTOR` for what the work adds on top (test and verify
 * output, searches, edits, the owner's own reasoning). `npm run -s outline -- --cluster PATH[:START-END] …` prints it
 * (`new:PATH` for a file not yet written),
 * and `token-report`'s *Cluster growth* section measures the factor against runs (`token-report-clusters.ts`).
 */
import { readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.ts";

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

/** The tokens a file not yet written counts as: a guess at a small module or its test. */
export const NEW_FILE_TOKENS = 3000;

/**
 * One `--cluster` argument: a path, a 1-based inclusive line range when given as `PATH:START-END`, and `fresh` when
 * given as `new:PATH`, a file the cluster will write.
 */
export type ClusterPath = { path: string; start?: number; end?: number; fresh?: true };

/**
 * `PATH`, `PATH:START-END` or `new:PATH` as a `ClusterPath`; `null` for a range that is not two whole numbers in order.
 * The `new:` may follow a folder, since the command line resolves the whole argument as a path.
 */
export function parseClusterPath(arg: string): ClusterPath | null {
  const fresh = /^(.*\/)?new:(.+)$/.exec(arg);
  if (fresh) return { path: resolve(fresh[1] ?? "", fresh[2]!), fresh: true };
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

/** A line that says the list is probably short, when it names no test file and no file not yet written; else none. */
export function shortListLines(paths: readonly ClusterPath[]): string[] {
  if (paths.some((p) => p.fresh || /\.test\.[cm]?[jt]sx?$/.test(p.path))) return [];
  return ["no test file and no new file listed, so the size is probably short: add the tests the cluster edits, and each file it will write as new:PATH"];
}

/** The open follow-ups, relative to the repo root. */
const FOLLOW_UPS = "docs/backlog/follow-ups.md";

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
      found.push(`open follow-up, ${FOLLOW_UPS}:${i + 1}: ${item.length > FOLLOW_UP_CHARS ? `${item.slice(0, FOLLOW_UP_CHARS)}…` : item}`);
    }
  });
  const rest = found.length - FOLLOW_UPS_SHOWN;
  return rest > 0 ? [...found.slice(0, FOLLOW_UPS_SHOWN), `and ${rest} more in ${FOLLOW_UPS}`] : found;
}

/** `--cluster`: reads each argument's file and prints `clusterLines`, then `shortListLines` and `followUpLines`; exits 1 on a bad range, a missing file, a directory, or a `new:PATH` that exists. */
export function clusterMain(args: string[], tokensOf: (s: string) => number): void {
  const entries: { label: string; tokens: number }[] = [];
  const paths: string[] = [];
  const listed: ClusterPath[] = [];
  for (const arg of args) {
    const p = parseClusterPath(arg);
    if (p?.fresh) {
      const path = relative(REPO_ROOT, p.path).split(sep).join("/");
      if (statSync(p.path, { throwIfNoEntry: false })) {
        console.error(`--cluster takes new:PATH for a file not yet written, and ${path} exists: give it as PATH`);
        process.exit(1);
      }
      entries.push({ label: `new:${path}`, tokens: NEW_FILE_TOKENS });
      listed.push(p);
      continue;
    }
    const isFile = p !== null && statSync(p.path, { throwIfNoEntry: false })?.isFile() === true;
    if (p === null || !isFile) {
      console.error(`--cluster takes files, each as PATH, PATH:START-END or new:PATH, not ${JSON.stringify(arg)}`);
      process.exit(1);
    }
    entries.push({ label: arg, tokens: tokensOf(clusterText(p, readFileSync(p.path, "utf8"))) });
    listed.push(p);
    paths.push(relative(REPO_ROOT, p.path).split(sep).join("/"));
  }
  for (const line of [...clusterLines(entries), ...shortListLines(listed)]) console.log(line);
  for (const line of followUpLines(readFileSync(join(REPO_ROOT, FOLLOW_UPS), "utf8"), paths)) console.log(line);
}
