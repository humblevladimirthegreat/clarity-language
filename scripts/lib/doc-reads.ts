/**
 * Which tests read which files: the map `npm run test-doc-reads -- --write` records, the lookup
 * `npm run verify -- --changed` uses to run, for a changed file, the tests that read it, and
 * the reads part of the result cache's key (scripts/lib/test-cache.ts).
 *
 * The map (scripts/lib/test-doc-reads.json) gives each test file the hash of its source when it was
 * recorded and the paths it read, repo-relative: every tracked or untracked file of the checkout
 * (`tracked: true`; an older entry has only the docs), less the modules its own imports reach. A path
 * ending in `/` is a directory the test listed, itself or through `git ls-files`, and stands for every file under it; `./` is the root.
 * `scripts` names each script a process of the test ran that `reads` holds only through its directory.
 * `unread` marks the files its code named and it did not read ({@link pathMark} of each), so that a name the code gains
 * later is seen.
 * A test whose reads follow from data (the pages a table names) states them on a `// reads:` line of its
 * own ({@link statedReads}), and its record holds them whatever the recorded run read.
 * A test with no entry, or whose source has changed since, counts as reading every doc: it runs for
 * any doc change until it is recorded again. For a changed file that is not a doc, a test runs when its
 * entry, current or not, covers the file: a stale entry's reads are still the best guess, and running
 * every unrecorded test for every code change would make a scoped check a full one.
 */
import { createHash } from "node:crypto";

/** Each test file's record: `tracked` when its reads cover every file of the checkout, not the docs alone. */
export type DocReads = Record<string, { hash: string; reads: string[]; scripts?: string[]; unread?: string; tracked?: true }>;

/** The mark a record's `unread` holds for a path: the start of its hash, since a test's code names a score of files. */
export function pathMark(path: string): string {
  return createHash("sha1").update(path).digest("hex").slice(0, 8);
}

/** The hash the map stores for a test file's source. */
export function sourceHash(text: string): string {
  return createHash("sha1").update(text).digest("hex").slice(0, 12);
}

/**
 * Whether a test has a current record: an entry that covers the whole checkout (`tracked`) made from the source whose
 * hash is `hash`. The rule `npm run test-doc-reads` lists by and `verify --since` reports by.
 */
export function recorded(map: DocReads, test: string, hash: string): boolean {
  const entry = map[test];
  return entry !== undefined && entry.tracked === true && entry.hash === hash;
}

/** A test's logged paths as the map stores them: sorted, unique, and without the files a listed directory already covers. */
export function normalizeReads(lines: readonly string[]): string[] {
  const all = [...new Set(lines.map((l) => l.trim()).filter(Boolean))];
  const dirs = all.filter((p) => p.endsWith("/"));
  if (dirs.includes("./")) return ["./"];
  return all.filter((p) => !dirs.some((dir) => dir !== p && p.startsWith(dir))).sort();
}

/** The paths a test file states it reads, on lines of its own: `// reads: docs/grammar/ data/x.csv`. */
export function statedReads(source: string): string[] {
  return [...source.matchAll(/^\/\/ reads: (.+)$/gm)].flatMap((line) => line[1]!.trim().split(/\s+/));
}

/** Whether a recorded read list covers the path: the file itself, or a listed directory above it. */
export function readsCover(reads: readonly string[], path: string): boolean {
  return reads.some((r) => r === path || r === "./" || (r.endsWith("/") && path.startsWith(r)));
}

/** Whether a changed path is one the map tracks: Markdown under docs/ outside the site's code folder or under runner/docs/, AGENTS.md or TODO.md. */
export function isTrackedDoc(path: string): boolean {
  if (path === "AGENTS.md" || path === "TODO.md") return true;
  return (path.startsWith("docs/") || path.startsWith("runner/docs/")) && !path.startsWith("docs/grammar/.vitepress/") && path.endsWith(".md");
}

/**
 * Files nearly every test reads (the compiler's and npm's settings): a change to one selects no test here, since it
 * would select them all; the result cache of a full `npm test` keys every test on them (`SHARED_INPUTS`).
 */
export const READ_BY_ALL: ReadonlySet<string> = new Set(["package.json", "tsconfig.json"]);

export type DocTests = { tests: string[]; unrecorded: string[] };

/**
 * The tests to run for the changed files: each test whose recorded reads cover one of them (a changed doc only
 * through a current entry), and, when a doc changed, each test with no current entry (`unrecorded`, also in
 * `tests`). `hashOf` gives a test file's current source hash, asked only when a doc changed. A path in
 * {@link READ_BY_ALL} selects nothing.
 */
export function docTests(map: DocReads, testFiles: readonly string[], hashOf: (test: string) => string, changed: readonly string[]): DocTests {
  const docs = changed.filter(isTrackedDoc);
  const others = changed.filter((path) => !isTrackedDoc(path) && !READ_BY_ALL.has(path));
  const tests: string[] = [];
  const unrecorded: string[] = [];
  for (const test of testFiles) {
    const entry = map[test];
    if (docs.length && (!entry || entry.hash !== hashOf(test))) {
      unrecorded.push(test);
      tests.push(test);
    } else if (entry && (docs.some((doc) => readsCover(entry.reads, doc)) || (entry.tracked && others.some((path) => readsCover(entry.reads, path))))) tests.push(test);
  }
  return { tests: tests.sort(), unrecorded: unrecorded.sort() };
}
