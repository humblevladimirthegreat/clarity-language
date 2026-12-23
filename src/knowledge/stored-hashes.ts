/**
 * The hashes kept beside the packs (docs/meta/knowledge-store.md#hash-version), `data/packs/hashes.json`. Every hash can
 * be made again from the text; the file is there for the day what a hash is made from changes, since only it then says
 * which new hash an old one became. Browser-safe: no Node APIs.
 */
import { readText } from "../interpret/read.js";
import type { ClassifyTables } from "../parse/classify.js";
import { digest, hashOf, HASH_VERSION, hexOf, type Hash } from "./hash.js";
import { toolHash } from "./names.js";
import type { Entry } from "./pack.js";
import { spellGloss } from "./spell.js";

/** An entry's hash and a digest of its gloss line, or a tool's and a digest of all its lines. */
type Row = readonly [hash: Hash, gloss: string];

/** Rows by pack, then by the `@ id` or the tool's name. */
type Rows = Readonly<Record<string, Readonly<Record<string, Row>>>>;

/** `senses`: each `concrete` sense the packs' hashes name a root by. */
export type StoredHashes = {
  version: number;
  senses: readonly string[];
  /** Hashes of a few glosses no pack needs, so a change to the canonical form shows in constructions the packs lack. */
  samples: Readonly<Record<string, Hash>>;
  packs: Rows;
  tools: Rows;
  /** From each hash of an earlier version that changed, to what it is now. */
  moved: Readonly<Record<Hash, Hash>>;
};

type HashedEntry = Pick<Entry, "id" | "gloss" | "readings" | "tool">;

export type HashedPack = { name: string; entries: readonly HashedEntry[] };

/** `edited`: entries that say something else now. `tools`: the tools whose description does. `equal`: groups of entries whose hashes were apart and are one now, for a person to review. */
export type Rehash = { next: StoredHashes; edited: string[]; tools: string[]; equal: string[][]; problems: string[] };

const at = (version: number, hash: Hash): Hash => `${version}.${hexOf(hash)}`;

/** What a hash recorded under this version or an earlier one is now. */
export const currentHash = (hash: Hash, { version, moved }: Pick<StoredHashes, "version" | "moved">): Hash => moved[hash] ?? at(version, hash);

/** The tables with each renamed sense under its old name. `renamed`: from the old name to the new one. */
function renamedBack(tables: ClassifyTables, renamed: ReadonlyMap<string, string>): ClassifyTables {
  const old = new Map([...renamed].map(([before, now]) => [now, before]));
  const back = <Row extends { concrete: string }>(rows: Map<string, Row>): Map<string, Row> => new Map([...rows].map(([root, row]) => [root, { ...row, concrete: old.get(row.concrete) ?? row.concrete }]));
  return { ...tables, published: back(tables.published), compounds: back(tables.compounds) };
}

/** Every sense a gloss line can name: the packs' own words that are a row's `concrete` sense. */
function sensesIn(packs: readonly HashedPack[], tables: ClassifyTables): string[] {
  const all = new Set([...tables.published.values(), ...tables.compounds.values()].map((row) => row.concrete));
  const words = packs.flatMap(({ entries }) => entries.flatMap(({ gloss }) => gloss.match(/[a-z]+(?:-[a-z]+)*/g) ?? []));
  // `z-dog` is one run of letters and hyphens, so each end of it that starts after a hyphen is a word too.
  return [...new Set(words.flatMap((word) => word.split("-").map((_, i, parts) => parts.slice(i).join("-"))))].filter((word) => all.has(word)).sort();
}

/** What has a row: an entry, or a tool's lines together. */
type Hashed = { id: string; lines: readonly HashedEntry[]; tool: boolean };

const hashIn = ({ lines, tool }: Hashed, tables: ClassifyTables): Promise<Hash> => (tool ? toolHash(lines, tables) : hashOf(lines[0]!.readings, tables));

/** The same with copies of its readings, since `hashOf` keeps one hash for each list. */
const copied = (of: Hashed): Hashed => ({ ...of, lines: of.lines.map((line) => ({ ...line, readings: [...line.readings] })) });

function hashedIn(entries: readonly HashedEntry[]): Hashed[] {
  const tools = Map.groupBy(entries.filter((e) => e.tool !== undefined), (e) => e.tool!);
  return [...entries.map((e) => ({ id: e.id, lines: [e], tool: false })), ...[...tools].map(([id, lines]) => ({ id, lines, tool: true }))];
}

/**
 * The packs' hashes as the file should hold them. An entry whose hash changed with its text as it was, or with only a
 * sense renamed, is the same claim: its old hash moves to the new one, which takes a new version. Any other change is an
 * edit, and nothing moves. `problems`: why the file must not be written.
 */
export async function rehash(stored: StoredHashes, packs: readonly HashedPack[], tables: ClassifyTables, { renamed = new Map(), version = HASH_VERSION }: { renamed?: ReadonlyMap<string, string>; version?: number } = {}): Promise<Rehash> {
  const problems: string[] = [];
  const became = new Map<string, Hash>();
  const edited: string[] = [];
  const tools: string[] = [];
  const groups = new Map<Hash, { label: string; before?: Hash }[]>();
  const old = renamedBack(tables, renamed);
  const next: Record<"packs" | "tools", Record<string, Record<string, Row>>> = { packs: {}, tools: {} };
  for (const { name, entries } of packs)
    for (const of of hashedIn(entries)) {
      const { id, lines, tool } = of;
      const kind = tool ? "tools" : "packs";
      const hash = at(version, await hashIn(of, tables));
      const text = (await digest(tool ? lines.map((l) => `${l.id} ${l.gloss}`).sort().join("\n") : lines[0]!.gloss)).slice(0, 8);
      const before = stored[kind][name]?.[id];
      (next[kind][name] ??= {})[id] = [hash, text];
      groups.set(hash, [...(groups.get(hash) ?? []), { label: `${name}: ${id}`, ...(before && { before: before[0] }) }]);
      if (!before || hexOf(before[0]) === hexOf(hash)) continue;
      const same = before[1] === text || (renamed.size > 0 && hexOf(await hashIn(copied(of), old)) === hexOf(before[0]));
      if (same) became.set(hexOf(before[0]), hash);
      else if (tool) tools.push(id);
      else edited.push(`${name}: ${id}`);
    }
  const samples: Record<string, Hash> = {};
  for (const [gloss, before] of Object.entries(stored.samples)) {
    const spelled = spellGloss(gloss, tables);
    if ("why" in spelled) {
      problems.push(`the sample ${gloss} does not spell: ${spelled.why}`);
      continue;
    }
    samples[gloss] = at(version, await hashOf(readText(spelled.text, tables), tables));
    if (before && hexOf(before) !== hexOf(samples[gloss])) became.set(hexOf(before), samples[gloss]);
  }
  const senses = sensesIn(packs, tables);
  const known = new Set([...tables.published.values(), ...tables.compounds.values()].map((row) => row.concrete));
  for (const sense of stored.senses) if (!known.has(sense) && !renamed.has(sense)) problems.push(`no root has the sense ${sense} now: name its new one with --renamed ${sense}=NEW`);
  if (version !== stored.version && version !== stored.version + 1) problems.push(`the file has version ${stored.version}, and the code ${version}: the version goes up by one`);
  if (became.size && version === stored.version) problems.push(`${became.size} hashes changed and what they say did not: the canonical form or a sense changed. Raise HASH_VERSION in src/knowledge/hash.ts to ${version + 1}`);
  const now = (hash: Hash): Hash => became.get(hexOf(hash)) ?? at(version, hash);
  const moved: Record<Hash, Hash> = Object.fromEntries(Object.entries(stored.moved).map(([from, to]) => [from, now(to)]));
  if (version > stored.version)
    for (const [hex, hash] of became) for (let v = 1; v <= stored.version; v++) moved[`${v}.${hex}`] ??= hash;
  const equal = [...groups.values()].filter((g) => new Set(g.map((e) => e.before)).size > 1 && g.every((e) => e.before)).map((g) => g.map((e) => e.label));
  return { next: { version, senses, samples, ...next, moved }, edited, tools, equal, problems };
}

/** The file's text: JSON, with each entry's row on one line. */
export const storedHashesText = (stored: StoredHashes): string => `${JSON.stringify(stored, null, 2).replace(/\[\n\s+("[^"]*"),\n\s+("[^"]*")\n\s+\]/g, "[$1, $2]")}\n`;
