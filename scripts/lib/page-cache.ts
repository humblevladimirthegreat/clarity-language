/**
 * A per-page result cache for a lint whose work on one page depends only on that page's text, the
 * code, and the data files. An entry is reused while three things hold: the page's path and text
 * hash the same, the code key (a hash of the given source trees) is the same, and every other file
 * a page computation was seen to read still has the hash it had then. Any change to the code key or
 * to one of those files empties the whole cache, so a stale entry is never served. The lookahead cache of a seeded
 * parser (docs/meta/parser-pipeline.md#lookahead-cache) changes no result, so a read of it is never recorded.
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { syncBuiltinESMExports } from "node:module";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { tmpRel } from "../../src/tmp-paths.ts";
import { scanGraph, scanImports } from "./test-imports.ts";

const VERSION = 1;
const MISSING = "missing";

/** The lookahead cache's file, from the root. */
const LOOKAHEAD_FILE = tmpRel("cache", "lookahead.json");

const sha = (text: string | Buffer): string => createHash("sha1").update(text).digest("hex");

/** `read` is the unpatched `readFileSync` while {@link PageCache.traced} watches reads, so hashing is not traced. */
function fileHash(path: string, read: (path: string) => Buffer = fs.readFileSync): string {
  try {
    return sha(read(path));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return MISSING; // fallback: optional data: a deleted dependency hashes as missing, which invalidates the cache
  }
}

function listFiles(path: string, out: string[]): void {
  let stat: fs.Stats;
  try {
    stat = fs.statSync(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return; // fallback: optional data: a covered path that does not exist adds no files
  }
  if (!stat.isDirectory()) {
    if (!/\.test\.ts$/.test(path)) out.push(path);
    return;
  }
  for (const name of fs.readdirSync(path).sort()) listFiles(join(path, name), out);
}

/** A hash of every file under `paths` (files or directories, relative to `root`), test files left out, plus `extra`. */
export function treeKey(root: string, paths: readonly string[], extra: readonly string[] = []): string {
  const hash = createHash("sha1");
  for (const item of extra) hash.update(`${item}\0`);
  const files: string[] = [];
  for (const path of paths) listFiles(join(root, path), files);
  for (const file of files) hash.update(`${relative(root, file)}\0${fileHash(file)}\0`);
  return hash.digest("hex");
}

/**
 * The files a cache's code key should hash for a script: the import closure of `entries` (scripts/lib/test-imports.ts,
 * `scanGraph`), each a path from `root`, then `extra`. When the scan is blind to part of the closure (an `import()` of a
 * computed path, a specifier that names no file), `blindFallback` stands in for what it cannot see.
 */
export function closureCode(root: string, entries: readonly string[], extra: readonly string[], blindFallback: readonly string[]): string[] {
  const graph = scanGraph(entries, (path) => scanImports(fs.readFileSync(join(root, path), "utf8")), (path) => fs.existsSync(join(root, path)));
  const blind = [...graph.values()].some((node) => node.blind.length > 0);
  return [...new Set([...[...graph.keys()].sort(), ...extra, ...(blind ? blindFallback : [])])];
}

type Stored<T> = { version: number; codeKey: string; deps: Record<string, string>; pages: Record<string, { key: string; value: T }> };

export class PageCache<T> {
  private readonly pages = new Map<string, { key: string; value: T }>();
  private readonly deps = new Map<string, string>();
  private dirty = false;
  hits = 0;
  misses = 0;

  /**
   * `file` is where the cache lives; `covered` are the trees `codeKey` already hashes (relative to
   * `root`), so a read inside them is not recorded again as a dependency.
   */
  constructor(
    private readonly file: string,
    private readonly root: string,
    private readonly codeKey: string,
    private readonly covered: readonly string[],
  ) {
    let stored: Stored<T>;
    try {
      stored = JSON.parse(fs.readFileSync(file, "utf8")) as Stored<T>;
    } catch (error) {
      if (!(error instanceof SyntaxError) && (error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      return; // fallback: optional data: a missing or unreadable cache starts empty
    }
    if (stored.version !== VERSION || stored.codeKey !== codeKey) return;
    if (Object.entries(stored.deps).some(([path, hash]) => fileHash(join(root, path)) !== hash)) return;
    for (const [path, hash] of Object.entries(stored.deps)) this.deps.set(path, hash);
    for (const [rel, entry] of Object.entries(stored.pages)) this.pages.set(rel, entry);
  }

  private static pageKey(rel: string, source: string): string {
    return sha(`${rel}\0${source}`);
  }

  /** The stored result for the page at `rel` with text `source`, or `compute()`'s, stored for next time. */
  get(rel: string, source: string, compute: () => T): T {
    const key = PageCache.pageKey(rel, source);
    const entry = this.pages.get(rel);
    if (entry?.key === key) {
      this.hits += 1;
      return entry.value;
    }
    this.misses += 1;
    const value = this.traced(compute);
    this.pages.set(rel, { key, value });
    this.dirty = true;
    return value;
  }

  /** Runs `compute`, recording each file it reads outside the covered trees as a dependency of the whole cache. */
  private traced(compute: () => T): T {
    const original = fs.readFileSync;
    const note = (target: unknown): void => {
      const path = typeof target === "string" ? target : target instanceof URL ? fileURLToPath(target) : undefined;
      if (path === undefined) return;
      const rel = relative(this.root, resolve(path));
      if (rel === LOOKAHEAD_FILE || this.covered.some((c) => rel === c || rel.startsWith(`${c}/`)) || this.deps.has(rel)) return;
      // A file outside the repo (a temp file, a package) is not this cache's to watch.
      if (rel.startsWith("..") || isAbsolute(rel) || rel.startsWith("node_modules/")) return;
      this.deps.set(rel, fileHash(resolve(path), (p) => original(p)));
      this.dirty = true;
    };
    fs.readFileSync = ((...args: Parameters<typeof fs.readFileSync>) => {
      note(args[0]);
      return original(...args);
    }) as typeof fs.readFileSync;
    syncBuiltinESMExports();
    try {
      return compute();
    } finally {
      fs.readFileSync = original;
      syncBuiltinESMExports();
    }
  }

  /** Writes the cache if anything changed. Pages not asked for this run keep their entries. */
  save(): void {
    if (!this.dirty) return;
    const stored: Stored<T> = { version: VERSION, codeKey: this.codeKey, deps: Object.fromEntries(this.deps), pages: Object.fromEntries(this.pages) };
    fs.mkdirSync(dirname(this.file), { recursive: true });
    // Written beside the target and renamed, so a scoped run reading at the same moment sees a whole file.
    const partial = `${this.file}.${process.pid}.tmp`;
    fs.writeFileSync(partial, JSON.stringify(stored));
    fs.renameSync(partial, this.file);
    this.dirty = false;
  }
}
