/**
 * An entry's hash (docs/meta/knowledge-store.md#hash): a digest of what it says. Two texts that `sameReadings` calls the
 * same have one hash, and a respelled root changes none, since the hash names each root by its row's `concrete` sense.
 * Browser-safe: Web Crypto makes the digest, so a hash is a promise.
 */
import { hookColumnOfText } from "../forms/hook-members.js";
import { canonicalViews } from "../interpret/equal.js";
import { normalize } from "../interpret/normalize.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { project, type MeaningReading, type MeaningRoot } from "../realize/meaning.js";

/** The version of what a hash is made from: the canonical form, and the `concrete` senses that name the roots in it. */
export const HASH_VERSION = 5;

/** `<version>.<SHA-256 in hex>`. */
export type Hash = string;

/** A hash without its version. */
export const hexOf = (hash: Hash): string => hash.slice(hash.indexOf(".") + 1);

/** The values that hold a root's spelling, or several joined by `x`. */
const ROOT_VALUES = ["root", "anchor"] as const;

/** A spelling with each lexicon root in it named by its sense; as it was when it holds none, as a foreign name does. */
function bySense(spelling: string, tables: ClassifyTables): string {
  const parts = spelling.split("x").map((root): MeaningRoot => {
    const sense = tables.published.get(root)?.concrete || tables.compounds.get(root)?.concrete;
    return sense ? { sense } : { spelling: root };
  });
  return parts.some((part) => "sense" in part) ? JSON.stringify(parts) : spelling;
}

/**
 * Names by its sense each root the views still spell: a name, and the root of a detail, a frame or a link. A thing's
 * stem has its senses already, and a closed word's stem goes, since its `series` and `ending` say it by job. A hook's
 * `series`, which a reading writes as its vowels, is named by their job, so a trade of the vowels changes no hash. A
 * quoted Ageben word keeps its spelling, which is what the sentence is about. Changes the views, so they must be the
 * caller's own.
 */
function nameRoots(views: readonly MeaningReading[], tables: ClassifyTables): void {
  const seen = new Set<unknown>();
  const visit = (value: unknown): void => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    const part = value as { kind?: unknown; name?: unknown; stem?: MeaningRoot[][]; values?: Record<string, string> };
    if (part.kind === "thing" && part.values?.["series"] !== undefined && part.stem?.flat().every((root) => "spelling" in root)) delete part.stem;
    if (part.kind === "thing" && typeof part.name === "string") part.name = bySense(part.name, tables);
    const column = hookColumnOfText(part.values?.["series"] ?? ""); // fallback: a part with no series
    if (column !== undefined) part.values!["series"] = column;
    for (const key of ROOT_VALUES) {
      const spelling = part.values?.[key];
      if (spelling !== undefined) part.values![key] = bySense(spelling, tables);
    }
    Object.values(value).forEach(visit);
  };
  visit(views);
}

/** SHA-256 of a text, in hex. */
export async function digest(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * What the hash digests: the canonical sentences, and each unordered pair in its text order, since two texts that differ
 * in that order alone are `unsettled` and not the same.
 */
function hashedText(readings: readonly Reading[], tables: ClassifyTables): string {
  const normal = normalize([...readings]);
  const views = project(normal, tables);
  nameRoots(views, tables);
  const { sentences, unordered } = canonicalViews(normal, views);
  const pairs = new Set(unordered.map(({ first, second }) => JSON.stringify([first, second])));
  return JSON.stringify([sentences, [...pairs].sort()]);
}

const hashes = new WeakMap<readonly Reading[], Promise<Hash>>();

/** The hash of an entry's readings, made once for each list of readings, which an entry keeps when a store copies it. */
export function hashOf(readings: readonly Reading[], tables: ClassifyTables): Promise<Hash> {
  let hash = hashes.get(readings);
  if (!hash) hashes.set(readings, (hash = digest(hashedText(readings, tables)).then((hex) => `${HASH_VERSION}.${hex}`)));
  return hash;
}
