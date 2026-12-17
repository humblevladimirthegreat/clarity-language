/**
 * A cluster's size, for a phase owner choosing its work (`.claude/agents/phase-owner.md`, *Choosing your work*): the
 * tokens of the files and line ranges it reads, times `CLUSTER_FACTOR` for what the work adds on top (test and verify
 * output, searches, edits, the owner's own reasoning). `npm run -s outline -- --cluster PATH[:START-END] …` prints it,
 * and `token-report`'s *Cluster growth* section measures the factor against runs (`token-report-clusters.ts`).
 */
import { readFileSync, statSync } from "node:fs";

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

/** `--cluster`: reads each argument's file and prints `clusterLines`; exits 1 on a bad range, a missing file or a directory. */
export function clusterMain(args: string[], tokensOf: (s: string) => number): void {
  const entries: { label: string; tokens: number }[] = [];
  for (const arg of args) {
    const p = parseClusterPath(arg);
    const isFile = p !== null && statSync(p.path, { throwIfNoEntry: false })?.isFile() === true;
    if (p === null || !isFile) {
      console.error(`--cluster takes files, each as PATH or PATH:START-END, not ${JSON.stringify(arg)}`);
      process.exit(1);
    }
    entries.push({ label: arg, tokens: tokensOf(clusterText(p, readFileSync(p.path, "utf8"))) });
  }
  for (const line of clusterLines(entries)) console.log(line);
}
