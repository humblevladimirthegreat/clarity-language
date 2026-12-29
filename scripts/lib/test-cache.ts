/**
 * The result cache of a full `npm test` (docs/meta/test-caches.md#result-cache): a test file whose inputs are unchanged since
 * it last passed is skipped, and its times carry over.
 *
 * A test file's key hashes three parts: its import closure (scripts/lib/test-imports.ts, `scanGraph`), the files it reads
 * that it does not import (the tracked-file record of scripts/lib/test-doc-reads.json, scripts/lib/doc-reads.ts) with the
 * import closure of each module among them, and the inputs every test shares ({@link SHARED_INPUTS}, Node's version).
 * The record is older than the run, so the key holds what may have come since without the test changing: an import of a
 * script the test starts, a file in a folder it lists (which the folder's hash holds), and each file its code names, read
 * or not ({@link testCovers}). A file's hash is its git blob hash: `git ls-files
 * -s` gives every tracked file's, and only the files `git status` names are read and hashed. Each module's scan is cached
 * by its blob hash, so a run scans only what changed since the last.
 *
 * A file has no key, and always runs, when the scan is blind to part of its closure, or when its record is missing or
 * older than its source. The check loads no test code. Both caches live in tmp/cache/ ({@link RESULTS_FILE}, {@link SCANS_FILE}).
 */
import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, readlinkSync, renameSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

import { tmpPath } from "../../src/tmp-paths.ts";
import { readsCover, recorded, sourceHash, type DocReads } from "./doc-reads.ts";
import { EVERY_CASE_ENV } from "./every-case.ts";
import { readIndex } from "./git-files.ts";
import { gitRaw, type GitRun } from "./git-run.ts";
import { changedPaths, statusEntries } from "./git-status.ts";
import { scanGraph, scanImports, scanKey, type GraphNode, type ImportScan } from "./test-imports.ts";

/** Bumped when the key's recipe changes, so every stored key misses. */
const CACHE_VERSION = 4;

/** The files every test depends on: a change to one runs every test file. */
export const SHARED_INPUTS = [
  "package-lock.json",
  ".runner/package-lock.json",
  "package.json",
  "tsconfig.json",
  "scripts/test.mjs",
  "scripts/lib/test-shards.ts",
  "scripts/lib/test-times-reporter.mjs",
  "scripts/lib/test-cache.ts",
  "scripts/lib/git-files.ts",
  "scripts/lib/git-status.ts",
  // Loaded into every one-process shard with --import (scripts/test.mjs), and the one file it imports.
  "scripts/lib/lookahead-preload.ts",
  "src/parse/lookahead-cache.ts",
] as const;

/**
 * Environment variables that turn the cache off for a run. The first two leave the tests as they are, so the run still
 * saves its passes: `TEST_NO_CACHE=1` is `--no-cache` set through the build, and `TEST_BUDGETS` needs every file's
 * times. The rest change what a test does or prints (`UPDATE_GOLDEN` rewrites goldens, and {@link EVERY_CASE_ENV} runs the
 * cases a test file leaves to the full check), so that run saves nothing, whichever of the first two is set beside it.
 */
export const CACHE_OFF_ENV = ["TEST_NO_CACHE", "TEST_BUDGETS", EVERY_CASE_ENV, "UPDATE_GOLDEN", "AGEBEN_TRACE", "AGEBEN_DEBUG"] as const;
const SAVING_ENV = new Set<string>(["TEST_NO_CACHE", "TEST_BUDGETS"]);

/** Where each test file's last passing key and times are kept. */
export const RESULTS_FILE = tmpPath("cache", "test-results.json");
/** Where each module's import scan is kept, by blob hash. */
export const SCANS_FILE = tmpPath("cache", "test-imports.json");

/** The record of the files each test reads (scripts/test-doc-reads.ts). */
const READS_FILE = "scripts/lib/test-doc-reads.json";

/** What a file hashes as when it does not exist. */
const ABSENT = "absent";

const sha = (text: string): string => createHash("sha1").update(text).digest("hex");

// ── The tree ──

/** git's blob hash of a file's bytes: the hash `git ls-files -s` prints for it. */
export function blobHash(bytes: Buffer | string): string {
  const body = typeof bytes === "string" ? Buffer.from(bytes) : bytes;
  return createHash("sha1").update(`blob ${body.length}\0`).update(body).digest("hex");
}

/** The blob hash of the file at `path` on disk (a link hashes as its target, as git stores it), or undefined when there is none. */
function diskHash(root: string, path: string): string | undefined {
  const full = join(root, path);
  let stat;
  try {
    stat = lstatSync(full, { throwIfNoEntry: false });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOTDIR") throw error;
    return undefined; // fallback: optional data: a path under a file (`x.json/index.ts`, a probe of the import scan) names nothing
  }
  if (!stat || stat.isDirectory()) return undefined;
  return blobHash(stat.isSymbolicLink() ? readlinkSync(full) : readFileSync(full));
}

/**
 * Every tracked and untracked (not ignored) file of the checkout at `root`, with the blob hash of what is on disk: the
 * index's hash, and a read for each path `git status` names, whatever it says happened there; or why git failed or could
 * not be read, so the caller runs everything.
 */
export function readTree(root: string, git: GitRun = gitRaw): { tree: Map<string, string> } | { error: string } {
  let tree: Map<string, string>;
  let named: string[];
  try {
    const index = readIndex(root, git);
    if (!index.ok) return { error: `git ls-files failed: ${index.out}` };
    // A path in conflict has an entry for each side, and git's status names it, so the disk's hash replaces them below.
    tree = new Map(index.entries.map((e) => [e.path, e.hash]));
    named = changedPaths(statusEntries(root, git, "--untracked-files=all"));
    // fallback: with no tree there is no key, so every check runs, and the caller prints why
  } catch (error) {
    return { error: (error as Error).message };
  }
  // The disk alone says what a named path holds: a merge conflict's `DU` leaves a file git calls deleted.
  for (const path of named) {
    const hash = diskHash(root, path);
    if (hash === undefined) tree.delete(path);
    else tree.set(path, hash);
  }
  return { tree };
}

// ── Keys ──

/** Why a file has no key and must run, or its key. */
export type FileKey = { key: string } | { reason: string };

/** What {@link fileKeys} reads: the tree, each module's scan, the tracked-file record, and each test file's source. */
export type KeyInputs = {
  tree: ReadonlyMap<string, string>;
  /** A module's scan; the tree's hash names it. */
  scan: (path: string) => ModuleScan;
  reads: DocReads;
  /** A test file's source text, for its record's hash. */
  source: (test: string) => string;
  /** Node's version. */
  node: string;
  /** The hash of a path outside the tree (ignored, or gone), or undefined when there is none. */
  outside?: (path: string) => string | undefined;
};

/** The key part every unit shares: the key's recipe, Node's version and the `shared` files. */
function sharedPart(node: string, shared: readonly string[], hashOf: (path: string) => string): string {
  return [`version ${CACHE_VERSION}`, `node ${node}`, ...shared.map((path) => `shared ${path} ${hashOf(path)}`)].join("\n");
}

/** One thing a key is made for: a test file, or a build job (scripts/lib/build-job-cache.ts). */
export type KeyUnit = {
  name: string;
  /** The files whose import closure the key hashes. */
  entries: readonly string[];
  /** Why the unit has no key even when the scan sees all of its closure (no record of its reads, a stale one), if it has none. */
  reason?: string;
  /**
   * The files it reads that it does not import. A path ending in `/` is a directory it listed: it stands for every file
   * under it, or with {@link UnitKeyInputs.listing} `names`, for the names in it alone.
   */
  reads: readonly string[];
  /** Directories it read whole, as a glob or a recursive copy does: each stands for every file under it. */
  trees?: readonly string[];
  /** More lines for the key, such as a job's command line. */
  extra?: readonly string[];
};

/** What {@link unitKeys} reads: the tree, each module's import scan, Node's version, and the files every unit depends on. */
export type UnitKeyInputs = Pick<KeyInputs, "tree" | "node" | "outside"> & {
  scan: (path: string) => ImportScan;
  shared: readonly string[];
  /**
   * What a listed directory in `reads` stands for: `tree` (the default), every file under it; `names`, the names in it,
   * for a unit whose record logs each file it reads, and whose whole-tree reads are its `trees`.
   */
  listing?: "tree" | "names";
};

/** The files `entries` reach through their imports, and what the scan cannot see of them, if anything. */
function closureOf(entries: readonly string[], graph: ReadonlyMap<string, GraphNode>): { files: Set<string>; blind: string | undefined } {
  const files = new Set<string>();
  const queue = [...entries];
  let blind: string | undefined;
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    if (files.has(file)) continue;
    files.add(file);
    const node = graph.get(file)!;
    if (node.blind.length) blind ??= `${file} holds ${node.blind[0]}`;
    queue.push(...node.imports);
  }
  return { files, blind };
}

/**
 * Each unit's key, or why it has none: its import closure, its reads and its extra lines, over the shared part. A unit
 * has no key when the scan is blind to part of its closure, or when it states a reason. `graph` is filled with the
 * scan of every module the units reach.
 */
export function unitKeys(units: readonly KeyUnit[], inputs: UnitKeyInputs, graph = new Map<string, GraphNode>()): Map<string, FileKey> {
  const { tree } = inputs;
  const hashOf = (path: string): string => tree.get(path) ?? inputs.outside?.(path) ?? ABSENT;
  const exists = (path: string): boolean => tree.has(path) || inputs.outside?.(path) !== undefined;
  for (const [file, node] of scanGraph(units.flatMap((unit) => unit.entries), inputs.scan, exists)) graph.set(file, node);
  const shared = sharedPart(inputs.node, inputs.shared, hashOf);
  const paths = [...tree.keys()].sort();
  const dirs = new Map<string, string>();
  // A listed directory stands for every file under it; `./` is the checkout's root.
  const dirHash = (dir: string): string => {
    let hash = dirs.get(dir);
    if (hash === undefined) {
      const under = dir === "./" ? paths : paths.filter((path) => path.startsWith(dir));
      hash = sha(under.map((path) => `${path} ${tree.get(path)}`).join("\n"));
      dirs.set(dir, hash);
    }
    return hash;
  };

  // The names in each folder that holds a file of the tree: its files, and its folders with a `/`.
  let children: Map<string, Set<string>> | undefined;
  const namesIn = (dir: string): ReadonlySet<string> | undefined => {
    if (!children) {
      children = new Map();
      for (const path of paths) {
        const parts = path.split("/");
        for (let depth = 0; depth < parts.length; depth++) {
          const parent = depth === 0 ? "./" : `${parts.slice(0, depth).join("/")}/`;
          const name = depth === parts.length - 1 ? parts[depth]! : `${parts[depth]}/`;
          let set = children.get(parent);
          if (!set) children.set(parent, (set = new Set()));
          set.add(name);
        }
      }
    }
    return children.get(dir);
  };
  const namesHash = (dir: string): string => sha([...(namesIn(dir) ?? [])].sort().join("\n"));
  // A read of a path with no hash asked only whether it is there: a folder that comes or goes changes the answer.
  const readHash = (path: string): string => {
    const hash = hashOf(path);
    return hash === ABSENT && namesIn(`${path}/`) ? "folder" : hash;
  };
  const listingHash = inputs.listing === "names" ? namesHash : dirHash;

  const keys = new Map<string, FileKey>();
  for (const unit of units) {
    const { files: closure, blind } = closureOf(unit.entries, graph);
    if (blind !== undefined) keys.set(unit.name, { reason: `the import scan cannot see all it loads: ${blind}` });
    else if (unit.reason !== undefined) keys.set(unit.name, { reason: unit.reason });
    else {
      const lines = [
        shared,
        ...[...closure].sort().map((path) => `import ${path} ${hashOf(path)}`),
        ...unit.reads.map((path) => `read ${path} ${path.endsWith("/") ? listingHash(path) : readHash(path)}`),
        ...(unit.trees ?? []).map((path) => `tree ${path} ${path.endsWith("/") ? dirHash(path) : hashOf(path)}`),
        ...(unit.extra ?? []),
      ];
      keys.set(unit.name, { key: sha(lines.join("\n")) });
    }
  }
  return keys;
}

/** A module, whose imports the scan follows: a TypeScript or JavaScript file that is no declaration file. */
const isModule = (path: string): boolean => /\.[cm]?[jt]sx?$/.test(path) && !/\.d\.[cm]?ts$/.test(path);

/** One module's scan for a test's key: its imports, and the end of each quoted text that ends as a file's path does. */
export type ModuleScan = ImportScan & { names: string[] };

/** Where each template of a module's code ends: the place of its closing backtick. */
function templateEnds(text: string): Set<number> {
  const ts = createRequire(import.meta.url)("typescript") as typeof import("typescript");
  const ends = new Set<number>();
  const visit = (node: import("typescript").Node): void => {
    if (ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateTail(node)) ends.add(node.end - 1);
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile("module.ts", text, ts.ScriptTarget.Latest));
  return ends;
}

/**
 * {@link scanImports}, with the names the module quotes at the end of a call or a statement, where a path to read stands:
 * `"data/x.csv";`, `join(DATA, "x.csv")`, `read(\`${dir}/x.csv\`)`. One in a comment, a list or a table is left out: the
 * grammar rows alone cite over a hundred pages, and a test that reads the files its data names states them. So is one in
 * backticks inside a quoted text, as a row's note writes a path: a closing backtick counts only where the parsed module
 * ends a template.
 */
export function scanModule(text: string): ModuleScan {
  // Blanked, not cut, so that a match's place is its place in the module.
  const code = text.replace(/^\s*(?:\/\/|\/?\*).*$/gm, (comment) => " ".repeat(comment.length));
  let ends: Set<number> | undefined;
  const names: string[] = [];
  for (const match of code.matchAll(/([\w@.\-/]*[\w@\-]\.[a-zA-Z]\w*)["'`](?=\s*(?:\)|;|, import\.meta))/g)) {
    const close = match.index + match[0].length - 1;
    if (code[close] === "`" && !(ends ??= templateEnds(text)).has(close)) continue;
    names.push(match[1]!.replace(/^(?:\.{0,2}\/)+/, ""));
  }
  return { ...scanImports(text), names: [...new Set(names)] };
}

/** What a test's key follows from its record: `files`, the import closure of the test and of each module it read or ran; `blind`, what the scan cannot see of it; `named`, the files that closure names, which neither it nor the record's reads hold. */
export type TestCover = { files: ReadonlySet<string>; blind: string | undefined; named: string[] };

/**
 * Each test's {@link TestCover} by its record. The key holds `named` whole, though the recorded run read none of them: a
 * change to any module or data file the test loads may make it read one, with nothing new in the names. `paths` are the
 * files a name can stand for: each whose path ends with it. A module that is gone has no closure.
 */
export function testCovers(records: ReadonlyMap<string, Pick<DocReads[string], "reads" | "scripts">>, inputs: { paths: Iterable<string>; scan: (path: string) => ModuleScan; exists: (path: string) => boolean }, graph = new Map<string, GraphNode>()): Map<string, TestCover> {
  const entries = new Map([...records].map(([test, record]) => [test, [test, ...[...record.reads, ...(record.scripts ?? [])].filter((path) => isModule(path) && inputs.exists(path))]]));
  for (const [file, node] of scanGraph([...new Set([...entries.values()].flat())], inputs.scan, inputs.exists)) graph.set(file, node);
  const byBase = new Map<string, string[]>();
  for (const path of inputs.paths) {
    const base = path.slice(path.lastIndexOf("/") + 1);
    const same = byBase.get(base);
    if (same) same.push(path);
    else byBase.set(base, [path]);
  }
  const namedBy = new Map<string, string[]>();
  const namesOf = (module: string): string[] => {
    let found = namedBy.get(module);
    if (!found) {
      found = inputs.scan(module).names.flatMap((name) => (byBase.get(name.slice(name.lastIndexOf("/") + 1)) ?? []).filter((path) => path === name || path.endsWith(`/${name}`)));
      namedBy.set(module, found);
    }
    return found;
  };
  const out = new Map<string, TestCover>();
  for (const [test, from] of entries) {
    const { files, blind } = closureOf(from, graph);
    const named = new Set<string>();
    for (const module of files) for (const path of namesOf(module)) if (!files.has(path)) named.add(path);
    const { reads } = records.get(test)!;
    out.set(test, { files, blind, named: [...named].filter((path) => !readsCover(reads, path)).sort() });
  }
  return out;
}

/**
 * Each test file's key, or why it has none ({@link unitKeys} over {@link SHARED_INPUTS}). `graph` is filled with the
 * scan of every module the files reach, and so gives the import graph back to the caller.
 */
export function fileKeys(tests: readonly string[], inputs: KeyInputs, graph = new Map<string, GraphNode>()): Map<string, FileKey> {
  const { tree, scan, node, outside } = inputs;
  const exists = (path: string): boolean => tree.has(path) || outside?.(path) !== undefined;
  const current = (test: string): boolean => recorded(inputs.reads, test, sourceHash(inputs.source(test)));
  const covers = testCovers(new Map(tests.filter(current).map((test) => [test, inputs.reads[test]!])), { paths: tree.keys(), scan, exists }, graph);
  const units = tests.map((test): KeyUnit => {
    const record = inputs.reads[test];
    if (!record?.tracked) return { name: test, entries: [test], reads: [], reason: "no record of the files it reads: npm run test-doc-reads -- --write FILE" };
    const cover = covers.get(test);
    if (!cover) return { name: test, entries: [test], reads: [], reason: "its record of the files it reads is older than it: npm run test-doc-reads -- --write FILE" };
    // The closure is whole already, so its files are the entries; a script that is gone is a read of its path.
    return { name: test, entries: [...cover.files], reads: [...record.reads, ...(record.scripts ?? []), ...cover.named] };
  });
  return unitKeys(units, { tree, scan, node, ...(outside ? { outside } : {}), shared: SHARED_INPUTS }, graph);
}

// ── The stored results ──

/** A test file's last passing run: its key, its seconds, and each of its tests' seconds, keyed `<file> :: <name>`. */
export type CacheEntry = { key: string; seconds: number; tests: Record<string, number> };
export type ResultCache = { version: number; files: Record<string, CacheEntry> };

export const EMPTY_CACHE: ResultCache = { version: CACHE_VERSION, files: {} };

/** The files to run (key differs, none, no passing key) and those to skip, each list in the order of `files`. */
export function selectRuns(files: readonly string[], keys: ReadonlyMap<string, FileKey>, cache: ResultCache): { run: string[]; skip: string[] } {
  const run: string[] = [];
  const skip: string[] = [];
  for (const file of files) {
    const key = keys.get(file);
    const entry = cache.files[file];
    (key && "key" in key && entry?.key === key.key ? skip : run).push(file);
  }
  return { run, skip };
}

/** What a run's times logs say of the files it ran: each file's seconds and tests', and the files with a failing test. */
export type RunOutcome = { files: ReadonlyMap<string, number>; tests: ReadonlyMap<string, number>; failed: ReadonlySet<string> };

/**
 * The cache after a run: each file that ran and passed (it has times and no failing test, and `trusted` holds it) gets
 * its key and times; each other file that ran loses its entry, so it runs next time; a skipped file keeps its own; a file
 * no longer in `files` is dropped.
 */
export function updateCache(cache: ResultCache, files: readonly string[], keys: ReadonlyMap<string, FileKey>, ran: readonly string[], outcome: RunOutcome, trusted: ReadonlySet<string>): ResultCache {
  const out: ResultCache = { version: CACHE_VERSION, files: {} };
  const ranSet = new Set(ran);
  for (const file of files) {
    if (!ranSet.has(file)) {
      if (cache.files[file]) out.files[file] = cache.files[file]!;
      continue;
    }
    const key = keys.get(file);
    const seconds = outcome.files.get(file);
    if (!key || !("key" in key) || seconds === undefined || outcome.failed.has(file) || !trusted.has(file)) continue;
    const prefix = `${file} :: `;
    const tests = Object.fromEntries([...outcome.tests].filter(([name]) => name.startsWith(prefix)));
    out.files[file] = { key: key.key, seconds, tests };
  }
  return out;
}

/** The skipped files' times, in the shape of a shard's times log, so `npm run test-times` and the cost check see every file. */
export function carriedTimes(cache: ResultCache, skip: readonly string[]): { files: Record<string, number>; tests: Record<string, number> } {
  const files: Record<string, number> = {};
  const tests: Record<string, number> = {};
  for (const file of skip) {
    const entry = cache.files[file]!;
    files[file] = entry.seconds;
    Object.assign(tests, entry.tests);
  }
  return { files, tests };
}

// ── When the cache is on ──

/** How a run uses the cache: `use`, to skip files; `save`, to keep its passes for later runs; `why`, why it does not skip. */
export type CacheMode = { use: boolean; save: boolean; why: string | null };

/**
 * How a run uses the cache. Only a full run with no flag for node uses it, and not with `--no-cache`, `--budgets`, or
 * one of {@link CACHE_OFF_ENV} set; a full run that runs every file only because of the first two or `TEST_NO_CACHE` or
 * `TEST_BUDGETS` still saves its passes.
 */
export function cacheMode(run: { named: boolean; nodeFlags: boolean; noCache: boolean; budgets: boolean; memory?: boolean; env: NodeJS.ProcessEnv }): CacheMode {
  if (run.named) return { use: false, save: false, why: "a run of named files" };
  if (run.nodeFlags) return { use: false, save: false, why: "a flag passed to node" };
  const [set, changing] = [CACHE_OFF_ENV.find((name) => run.env[name]), CACHE_OFF_ENV.find((name) => run.env[name] && !SAVING_ENV.has(name))];
  if (changing) return { use: false, save: false, why: `${changing} is set` };
  if (run.noCache) return { use: false, save: true, why: "--no-cache" };
  if (run.budgets) return { use: false, save: true, why: "--budgets, which needs every file's times" };
  if (run.memory) return { use: false, save: true, why: "--memory, which needs every file's heap" };
  if (set) return { use: false, save: true, why: `${set} is set` };
  return { use: true, save: true, why: null };
}

// ── Reading and writing the caches ──

/** Reads a cache's JSON, or `fallback` when the file is missing, cut off, or fails `valid`. */
export function readJson<T>(file: string, fallback: T, valid: (value: T) => boolean): T {
  let value: T;
  try {
    value = JSON.parse(readFileSync(file, "utf8")) as T;
  } catch (error) {
    if (!(error instanceof SyntaxError) && (error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return fallback; // fallback: optional data: a missing or cut-off cache starts empty, so everything it keyed runs again
  }
  return valid(value) ? value : fallback;
}

/** Writes `value` as JSON by a rename, so a reader never sees half a file. */
export function writeJson(file: string, value: unknown): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.next`, `${JSON.stringify(value)}\n`);
  renameSync(`${file}.next`, file);
}

export const readResults = (file = RESULTS_FILE): ResultCache => readJson(file, EMPTY_CACHE, (value) => value?.version === CACHE_VERSION && typeof value.files === "object");
export const writeResults = (cache: ResultCache, file = RESULTS_FILE): void => writeJson(file, cache);

/** A full run's plan: the files to run and skip, each file's key, the import graph, and the check's seconds. */
export type CachePlan = { run: string[]; skip: string[]; keys: Map<string, FileKey>; graph: Map<string, GraphNode>; cache: ResultCache; seconds: number };

/**
 * The cache check of a full run over `files` in the checkout at `root`: reads the tree and the record of what each test
 * reads, scans the modules (from the scan cache where it can), keys each file, and picks the files to run. An error
 * when git fails, so the run runs every file.
 */
export function planFromCache(root: string, files: readonly string[], git: GitRun = gitRaw): CachePlan | { error: string } {
  const start = performance.now();
  const reads = JSON.parse(readFileSync(join(root, READS_FILE), "utf8")) as DocReads;
  const read = readTree(root, git);
  if ("error" in read) return read;
  const { tree } = read;
  const stored = readJson<Record<string, ModuleScan>>(SCANS_FILE, {}, (value) => typeof value === "object" && value !== null);
  const scans: Record<string, ModuleScan> = {};
  const outsideHashes = new Map<string, string | undefined>();
  const outside = (path: string): string | undefined => {
    if (!outsideHashes.has(path)) outsideHashes.set(path, diskHash(root, path));
    return outsideHashes.get(path);
  };
  const scan = (path: string): ModuleScan => {
    const hash = tree.get(path) ?? outside(path)!;
    const key = `names 2:${scanKey(hash)}`;
    scans[key] ??= stored[key] ?? scanModule(readFileSync(join(root, path), "utf8"));
    return scans[key]!;
  };
  const graph = new Map<string, GraphNode>();
  const keys = fileKeys(files, { tree, scan, reads, source: (test) => readFileSync(join(root, test), "utf8"), node: process.version, outside }, graph);
  writeJson(SCANS_FILE, scans);
  const cache = readResults();
  const { run, skip } = selectRuns(files, keys, cache);
  return { run, skip, keys, graph, cache, seconds: (performance.now() - start) / 1000 };
}
