/**
 * The trip cache's files and fingerprint (docs/meta/round-trip.md#trip-cache). `npm run round-trip` keeps its trips, and
 * each step of the variant corpus that parses, by text (src/round-trip/trip-cache.ts), in one file per mode under
 * tmp/cache/, under a fingerprint of everything a trip reads: the import closure of the trip's modules and the data
 * folder, by the build job cache's recipe (scripts/lib/test-cache.ts, `unitKeys`), with Node's version and
 * package-lock.json. The grammar pages and the ratchet files are outside it: a trip reads neither. A file under another
 * fingerprint is dropped whole. No CLI.
 */
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { TRIP_SECTIONS, TripCache, type TripCacheData } from "../../src/round-trip/trip-cache.ts";
import { tmpPath } from "../../src/tmp-paths.ts";
import { blobHash, readJson, unitKeys, type FileKey } from "./test-cache.ts";
import { scanImports } from "./test-imports.ts";
import { writeAtomic } from "./write-atomic.ts";

/** Bumped when the file's shape or the fingerprint's recipe changes, so every saved file misses. */
const VERSION = 1;

/**
 * The modules a trip runs, whose import closure the fingerprint hashes: the corpus, the trip and the variant corpus,
 * the tables, and the lookahead cache, so that a fix to a seeded parser drops the trips it made.
 */
export const TRIP_ENTRIES = ["src/round-trip/corpus.ts", "src/round-trip/round-trip.ts", "src/round-trip/variants.ts", "src/parse/default-tables.ts", "src/parse/lookahead-cache.ts"] as const;

/** The folders a trip reads from (the lexicon CSVs, `loadDefaultTables`), hashed whole, so a new read stays covered. */
export const TRIP_TREES = ["data/"] as const;

/** The files every fingerprint hashes besides the closure: the installed packages. */
const TRIP_SHARED = ["package-lock.json"] as const;

/** The trip cache file of a mode (`round-trip-trips.json`, `round-trip-variants-trips.json`). */
export const tripCacheFile = (name: string): string => tmpPath("cache", name);

/** A file's bytes from the checkout, or undefined when there is none. */
export type ReadFile = (path: string) => Buffer | undefined;

/**
 * The bytes of `path` under `root`, or undefined when it is missing or a folder. A stat comes first, so the paths the
 * import scan probes for a specifier are not reads in the build job's record.
 */
export function diskFile(root: string): ReadFile {
  return (path) => {
    let stat;
    try {
      stat = lstatSync(join(root, path), { throwIfNoEntry: false });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOTDIR") throw error;
      return undefined; // fallback: optional data: a path under a file names nothing, as the import scan probes
    }
    return stat && !stat.isDirectory() ? readFileSync(join(root, path)) : undefined;
  };
}

/** Every file under each of `dirs` (each ending in `/`), as paths from `root`, sorted. */
function filesUnder(root: string, dirs: readonly string[]): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(join(root, dir)).sort()) {
      const path = `${dir}${name}`;
      if (lstatSync(join(root, path)).isDirectory()) walk(`${path}/`);
      else out.push(path);
    }
  };
  for (const dir of dirs) walk(dir);
  return out.sort();
}

/**
 * The fingerprint of everything a trip reads, or why there is none (the import scan cannot see all of the closure).
 * `read` gives each file's bytes (a test changes one); the files under {@link TRIP_TREES} are listed from `root`.
 */
export function tripFingerprint(root: string = REPO_ROOT, read: ReadFile = diskFile(root)): FileKey {
  const hashes = new Map<string, string | undefined>();
  const hashOf = (path: string): string | undefined => {
    if (!hashes.has(path)) {
      const bytes = read(path);
      hashes.set(path, bytes && blobHash(bytes));
    }
    return hashes.get(path);
  };
  const tree = new Map<string, string>();
  for (const path of filesUnder(root, TRIP_TREES)) {
    const hash = hashOf(path);
    if (hash !== undefined) tree.set(path, hash);
  }
  const scan = (path: string) => scanImports(read(path)!.toString("utf8"));
  const unit = { name: "trips", entries: TRIP_ENTRIES, reads: [], trees: TRIP_TREES, extra: [`trip cache ${VERSION}`] };
  return unitKeys([unit], { tree, scan, node: process.version, outside: hashOf, shared: TRIP_SHARED }).get("trips")!;
}

/** What a trip cache file holds: its version and fingerprint, then each section. */
type Saved = { version: number; fingerprint: string } & TripCacheData;

/** The trip cache saved in `file` under `fingerprint`; an empty one when the file is missing, cut off, or under another fingerprint. */
export function readTripCache(file: string, fingerprint: string): TripCache {
  const empty = { version: VERSION, fingerprint: "" } as Saved;
  const saved = readJson<Saved>(file, empty, (value) => value?.version === VERSION && value.fingerprint === fingerprint && TRIP_SECTIONS.every((name) => typeof value[name] === "object" && value[name] !== null));
  return saved === empty ? new TripCache() : new TripCache(saved);
}

/** Saves the entries a run used, under `fingerprint`, when it changed anything (a temporary file, then a rename). */
export function saveTripCache(file: string, fingerprint: string, cache: TripCache): boolean {
  if (!cache.changed) return false;
  const saved: Saved = { version: VERSION, fingerprint, ...cache.used() };
  writeAtomic(file, JSON.stringify(saved));
  return true;
}
