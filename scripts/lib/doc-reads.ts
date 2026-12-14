/**
 * Which tests read which files: the map `npm run test-doc-reads -- --write` records, the lookup
 * `npm run verify -- --changed` uses to run, for a changed Markdown file, the tests that read it, and
 * the reads part of the result cache's key (scripts/lib/test-cache.ts).
 *
 * The map (scripts/lib/test-doc-reads.json) gives each test file the hash of its source when it was
 * recorded and the paths it read, repo-relative: every tracked or untracked file of the checkout
 * (`tracked: true`; an older entry has only the docs), less the modules its own imports reach. A path
 * ending in `/` is a directory the test listed, and stands for every file under it; `./` is the root.
 * A test with no entry, or whose source has changed since, counts as reading every doc: it runs for
 * any doc change until it is recorded again.
 */
import { createHash } from "node:crypto";

/** Each test file's record: `tracked` when its reads cover every file of the checkout, not the docs alone. */
export type DocReads = Record<string, { hash: string; reads: string[]; tracked?: true }>;

/** The hash the map stores for a test file's source. */
export function sourceHash(text: string): string {
  return createHash("sha1").update(text).digest("hex").slice(0, 12);
}

/** A test's logged paths as the map stores them: sorted, unique, and without the files a listed directory already covers. */
export function normalizeReads(lines: readonly string[]): string[] {
  const all = [...new Set(lines.map((l) => l.trim()).filter(Boolean))];
  const dirs = all.filter((p) => p.endsWith("/"));
  if (dirs.includes("./")) return ["./"];
  return all.filter((p) => !dirs.some((dir) => dir !== p && p.startsWith(dir))).sort();
}

/** Whether a recorded read list covers the path: the file itself, or a listed directory above it. */
export function readsCover(reads: readonly string[], path: string): boolean {
  return reads.some((r) => r === path || r === "./" || (r.endsWith("/") && path.startsWith(r)));
}

/** Whether a changed path is one the map tracks: Markdown under docs/ outside the site's code folder, AGENTS.md or TODO.md. */
export function isTrackedDoc(path: string): boolean {
  if (path === "AGENTS.md" || path === "TODO.md") return true;
  return path.startsWith("docs/") && !path.startsWith("docs/grammar/.vitepress/") && path.endsWith(".md");
}

export type DocTests = { tests: string[]; unrecorded: string[] };

/**
 * The tests to run for the changed docs: each recorded test that read one of them, and each test
 * with no current entry (`unrecorded`, also in `tests`). `hashOf` gives a test file's current source
 * hash; no changed doc selects nothing.
 */
export function docTests(map: DocReads, testFiles: readonly string[], hashOf: (test: string) => string, changedDocs: readonly string[]): DocTests {
  const tests: string[] = [];
  const unrecorded: string[] = [];
  if (changedDocs.length === 0) return { tests, unrecorded };
  for (const test of testFiles) {
    const entry = map[test];
    if (!entry || entry.hash !== hashOf(test)) {
      unrecorded.push(test);
      tests.push(test);
    } else if (changedDocs.some((doc) => readsCover(entry.reads, doc))) tests.push(test);
  }
  return { tests: tests.sort(), unrecorded: unrecorded.sort() };
}
