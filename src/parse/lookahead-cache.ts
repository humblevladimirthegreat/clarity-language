/**
 * The sentence parser's lookahead cache (docs/meta/parser-pipeline.md#lookahead-cache): the ALL(*) DFAs a process
 * learned, saved under `tmp/cache/` and seeded into a later process's parser, so that process skips the warm-up. A
 * process opts in with {@link useLookaheadCache}. Node only: the site bundles the parser, never this module.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { writeAtomic } from "../../scripts/lib/write-atomic.ts";
import { tmpPath } from "../tmp-paths.js";
import type { SavedDFA } from "./allstar/all-star-lookahead.js";
import { type LookaheadHost, whenSentenceParserBuilt } from "./sentence-parser.js";

/** Where the cache lives. Deleting it costs only the next process's warm-up. */
export const LOOKAHEAD_CACHE_FILE = tmpPath("cache", "lookahead.json");

/** The largest file a process saves, in characters; a process whose DFAs pass it keeps the file it found. */
export const LOOKAHEAD_CACHE_CAP = 64 * 1024 * 1024;

/** The version of the file's format; a file of another version is not a saved cache. */
const VERSION = 2;

/** The file: its format's version, the grammar's key, and the DFAs. */
type SavedCache = { version: number; key: string; dfas: SavedDFA[] };

const keys = new WeakMap<LookaheadHost["strategy"], string>();

/** The grammar's key: a hash of what the parser's DFAs are built over (`grammarKeyMaterial`), once per parser. */
export function grammarKey(host: LookaheadHost): string {
  let key = keys.get(host.strategy);
  if (key === undefined) {
    key = createHash("sha256").update(host.strategy.grammarKeyMaterial(host.tokens)).digest("hex");
    keys.set(host.strategy, key);
  }
  return key;
}

/** The DFAs saved under `key`; undefined when the file is missing, is not a saved cache, or has another key. */
export function readLookahead(file: string, key: string): SavedDFA[] | undefined {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (error) { // fallback: optional data, a cache not saved yet
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
  let saved: unknown;
  try {
    saved = JSON.parse(text);
  } catch (error) { // fallback: optional data, a cut-off or foreign file is no cache, and the parser starts cold
    if (error instanceof SyntaxError) return undefined;
    throw error;
  }
  return isSavedCache(saved) && saved.key === key ? saved.dfas : undefined;
}

function isSavedCache(value: unknown): value is SavedCache {
  if (typeof value !== "object" || value === null) return false;
  const { version, key, dfas } = value as Partial<SavedCache>;
  return version === VERSION && typeof key === "string" && Array.isArray(dfas);
}

/** Seeds the parser's DFAs from the file; false when it seeded nothing (no file, another key, data that does not fit). */
export function seedLookahead(host: LookaheadHost, file: string = LOOKAHEAD_CACHE_FILE): boolean {
  const dfas = readLookahead(file, grammarKey(host));
  return dfas !== undefined && host.strategy.seedDFAs(dfas);
}

/**
 * Saves the parser's DFAs to the file through a temporary file and a rename, so processes that save at once leave one
 * whole file. False, with the file left as it was, when the text would pass `cap`.
 */
export function saveLookahead(host: LookaheadHost, file: string = LOOKAHEAD_CACHE_FILE, cap = LOOKAHEAD_CACHE_CAP): boolean {
  const saved: SavedCache = { version: VERSION, key: grammarKey(host), dfas: host.strategy.exportDFAs() };
  const text = JSON.stringify(saved);
  if (text.length > cap) return false;
  writeAtomic(file, text);
  return true;
}

/**
 * Seeds the shared sentence parser from the cache when it is built, and saves its DFAs when the process exits if it
 * learned states the file did not hold (`learnedStates`). With `save: false` it only seeds: a worker thread, which
 * fires no `exit` when its pool terminates it, leaves the save to a process. A process that reads ALL(*) ambiguity
 * reports (`scripts/grammar-check.ts`) never calls it: a parser reports an ambiguity only on the miss path, the first
 * time a sentence reaches it.
 */
export function useLookaheadCache(file: string = LOOKAHEAD_CACHE_FILE, { save = true }: { save?: boolean } = {}): void {
  whenSentenceParserBuilt((host) => {
    seedLookahead(host, file);
    if (save) process.once("exit", () => {
      if (host.strategy.learnedStates() > 0) saveLookahead(host, file);
    });
  });
}
