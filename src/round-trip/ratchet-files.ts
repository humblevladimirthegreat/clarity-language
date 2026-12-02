/**
 * The stored ratchet's three files (docs/meta/realizer.md#round-trip), each laid out so that git merges two branches'
 * changes without a conflict: `NAME-ratchet.json`, the key counts, with a blank line between entries so changes to
 * different keys merge apart; `NAME-ratchet-ok.txt`, the ok list, one `okLine` per line; and `NAME-ratchet-notes.tsv`,
 * the accepted notes, key and note tab-separated. The ok list and the notes merge with git's union driver
 * (`.gitattributes`): a merge keeps both sides' lines, and the next `--lower` drops any that no longer apply.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lineId, noteCount, type StoredRatchet } from "./round-trip.js";

/** The doc corpus's ratchet (`round-trip`) or the variant corpus's (`variant`). */
export type RatchetName = "round-trip" | "variant";

const here = dirname(fileURLToPath(import.meta.url));

/** The three files of a ratchet, as absolute paths. */
export function ratchetPaths(name: RatchetName): { keys: string; ok: string; notes: string } {
  return { keys: join(here, `${name}-ratchet.json`), ok: join(here, `${name}-ratchet-ok.txt`), notes: join(here, `${name}-ratchet-notes.tsv`) };
}

/**
 * Read a stored ratchet. The ok list keeps the first line of each id; the notes keep, for a key a merge left two notes
 * on, the one that matches the key's count, else the last.
 */
export function readRatchet(name: RatchetName): StoredRatchet {
  const paths = ratchetPaths(name);
  const keys = JSON.parse(readFileSync(paths.keys, "utf8")) as Record<string, number>;
  const ok = new Map<string, string>();
  for (const line of lines(paths.ok)) if (!ok.has(lineId(line))) ok.set(lineId(line), line);
  const accepted: Record<string, string> = {};
  for (const line of lines(paths.notes)) {
    const tab = line.indexOf("\t");
    if (tab < 0) continue;
    const key = line.slice(0, tab);
    const note = line.slice(tab + 1);
    if (accepted[key] === undefined || noteCount(accepted[key]) !== keys[key]) accepted[key] = note;
  }
  return { ok: [...ok.values()].sort(), keys, ...(Object.keys(accepted).length ? { accepted } : {}) };
}

/** Write a stored ratchet's three files. */
export function writeRatchet(name: RatchetName, ratchet: StoredRatchet): void {
  const paths = ratchetPaths(name);
  writeFileSync(paths.keys, formatKeys(ratchet.keys));
  writeFileSync(paths.ok, ratchet.ok.map((line) => `${line}\n`).join(""));
  const notes = Object.entries(ratchet.accepted ?? {}).sort(([a], [b]) => a.localeCompare(b));
  writeFileSync(paths.notes, notes.map(([key, note]) => `${key}\t${note}\n`).join(""));
}

/** The key counts as JSON with a blank line between entries, so git merges changes to neighbouring keys apart. */
export function formatKeys(keys: Readonly<Record<string, number>>): string {
  const entries = Object.entries(keys).map(([key, count]) => `  ${JSON.stringify(key)}: ${count}`);
  return entries.length ? `{\n${entries.join(",\n\n")}\n}\n` : "{}\n";
}

/** A file's non-empty lines. */
function lines(path: string): string[] {
  return readFileSync(path, "utf8").split("\n").filter((line) => line.trim());
}
