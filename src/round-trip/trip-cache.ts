/**
 * The trip cache (docs/meta/round-trip.md#trip-cache): what a round-trip run keeps by text for the next one, each trip and
 * each step of the variant corpus that parses. `npm run round-trip` reads and saves it under a fingerprint of everything
 * a trip reads (scripts/lib/trip-cache-file.ts); the functions of src/round-trip/ take it as an optional parameter and,
 * with none, compute everything, as `npm test` calls them. No file access.
 */
import { createHash } from "node:crypto";
import type { ClassifyTables } from "../parse/classify.js";
import type { Trip } from "./round-trip.js";
import type { Candidate } from "./variants.js";

/** A trip as kept: all but its `source`, which is that of the entry it is served for, and its non-enumerable `error`. */
export type KeptTrip = Omit<Trip, "source" | "error">;

/** A parse rejection as kept: its rejection id, or null when it carries none, and its message's first line. */
export type KeptRejection = { rejection: string | null; message: string };

/** The cache's sections, each by text. */
export type TripCacheData = {
  /** A doc text's turn: `true` when it read, else the message it was rejected with (`TurnRejected`). */
  turns: Record<string, true | string>;
  /** A text's trip (`tripEntry`). */
  trips: Record<string, KeptTrip>;
  /** An original's gloss, or `null` when the parser rejects it. */
  glosses: Record<string, string | null>;
  /** A text's slot values over its placed words, as `[domain key, value]` pairs in order (`slotDomains`). */
  slots: Record<string, [string, string][]>;
  /** An example's candidate texts, by a hash of the slot domains and its text. */
  candidates: Record<string, Candidate[]>;
  /** A candidate's gloss when it makes a variant (`variantOf`), else `null`. */
  variants: Record<string, string | null>;
  /** A doc text's context candidates (`contextCandidates`): none when it is no statement. */
  contexts: Record<string, Candidate[]>;
  /** A context candidate that makes no variant: its rejection (`contextRejections`), or `null` when it parses. */
  rejections: Record<string, KeptRejection | null>;
  /** Whether a variant reads the same as its original (`sameAsOriginal`), by both texts as a JSON pair. */
  same: Record<string, boolean>;
};

/** The section names, in the order a saved file holds them. */
export const TRIP_SECTIONS = ["turns", "trips", "glosses", "slots", "candidates", "variants", "contexts", "rejections", "same"] as const satisfies readonly (keyof TripCacheData)[];

/** One section: the entries a saved file holds, and those this run looked up or added, which a save keeps. */
export class TripSection<T> {
  readonly used = new Map<string, T>();
  hits = 0;
  misses = 0;

  constructor(private readonly stored: Readonly<Record<string, T>> = {}) {}

  /** The value kept for `key` (this run's, else the stored one), or undefined; a stored value found joins `used`. */
  find(key: string): T | undefined {
    if (this.used.has(key)) {
      this.hits++;
      return this.used.get(key);
    }
    if (!Object.hasOwn(this.stored, key)) return undefined;
    const value = this.stored[key]!;
    this.used.set(key, value);
    this.hits++;
    return value;
  }

  /** Keeps a value computed for `key` this run. */
  keep(key: string, value: T): T {
    this.used.set(key, value);
    this.misses++;
    return value;
  }

  /** The value kept for `key`, or `compute()`'s, kept. */
  get(key: string, compute: () => T): T {
    const found = this.find(key);
    return found !== undefined ? found : this.keep(key, compute());
  }

  /** How many entries the saved file held. */
  get size(): number {
    return Object.keys(this.stored).length;
  }
}

/**
 * A run's trip cache: each section of a saved file (or empty ones), and what the run used of them. A run that misses
 * or leaves an entry unused has `changed`, and its save keeps only the entries it used, so texts no longer in the
 * corpus drop out.
 */
export class TripCache {
  readonly turns: TripSection<true | string>;
  readonly trips: TripSection<KeptTrip>;
  readonly glosses: TripSection<string | null>;
  readonly slots: TripSection<[string, string][]>;
  readonly candidates: TripSection<Candidate[]>;
  readonly variants: TripSection<string | null>;
  readonly contexts: TripSection<Candidate[]>;
  readonly rejections: TripSection<KeptRejection | null>;
  readonly same: TripSection<boolean>;
  private readonly domainKeys = new WeakMap<ReadonlyMap<string, readonly string[]>, string>();

  constructor(stored: Partial<TripCacheData> = {}) {
    this.turns = new TripSection(stored.turns);
    this.trips = new TripSection(stored.trips);
    this.glosses = new TripSection(stored.glosses);
    this.slots = new TripSection(stored.slots);
    this.candidates = new TripSection(stored.candidates);
    this.variants = new TripSection(stored.variants);
    this.contexts = new TripSection(stored.contexts);
    this.rejections = new TripSection(stored.rejections);
    this.same = new TripSection(stored.same);
  }

  private sections(): TripSection<unknown>[] {
    return TRIP_SECTIONS.map((name) => this[name] as TripSection<unknown>);
  }

  /** The key of an example's candidates: a hash of the slot domains they were drawn from, then its text. */
  candidateKey(domains: ReadonlyMap<string, readonly string[]>, text: string): string {
    let hash = this.domainKeys.get(domains);
    if (hash === undefined) this.domainKeys.set(domains, (hash = createHash("sha1").update(JSON.stringify([...domains])).digest("hex")));
    return `${hash}\n${text}`;
  }

  /** Whether a save would write anything new: an entry was computed, or a stored one went unused. */
  get changed(): boolean {
    return this.sections().some((section) => section.misses > 0 || section.used.size !== section.size);
  }

  /** The entries this run used, to be saved. */
  used(): TripCacheData {
    return Object.fromEntries(TRIP_SECTIONS.map((name) => [name, Object.fromEntries(this[name].used)])) as TripCacheData;
  }

  /** Entries found and computed, over every section. */
  counts(): { hits: number; misses: number } {
    return this.sections().reduce((sum, s) => ({ hits: sum.hits + s.hits, misses: sum.misses + s.misses }), { hits: 0, misses: 0 });
  }
}

/** A trip to keep: all but its `source` (its `error` is not enumerable, so it is left out too). */
export function keptTrip(trip: Trip): KeptTrip {
  const { source, ...kept } = trip;
  void source;
  return kept;
}

/** A kept trip served for an entry: its `source` first, as a fresh trip has it. */
export const servedTrip = (source: string, kept: KeptTrip): Trip => ({ source, ...kept });

/**
 * A per-process memo of what `build` makes, by tables and trip cache: a corpus built with a cache holds entries whose
 * readings are read only when asked for, so it is kept apart from one built without.
 */
export function memoByCache<T>(): (tables: ClassifyTables, cache: TripCache | undefined, build: () => T) => T {
  const plain = new WeakMap<ClassifyTables, T>();
  const byCache = new WeakMap<TripCache, WeakMap<ClassifyTables, T>>();
  return (tables, cache, build) => {
    const memo = cache ? (byCache.get(cache) ?? byCache.set(cache, new WeakMap()).get(cache)!) : plain;
    let value = memo.get(tables);
    if (value === undefined) memo.set(tables, (value = build()));
    return value;
  };
}
