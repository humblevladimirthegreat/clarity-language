// The construction registry, derived from the grammar rows (`CONSTRUCTIONS`, `constructionRegistry`, `REJECTIONS`). A row with a `summary` is
// a construction id, a set row's `memberEntries` give its member rows theirs, and the row that carries a `message` owns
// its rejection id's entry (an id no row carries takes its entry from the file's `unruledMessages`). An entry's anchor is its `taughtAt` (`messageAt`), else where the row sits (its first
// cite). The row check (`checkRegistryFields`, check.ts) holds the fields to this: one message per rejection id, one
// summary per construction id, and every anchor a section. Pure, with no Node API: it names no grammar path.
import { expandFiles, rowSite } from "./expand.js";
import { GRAMMAR_FILES } from "./index.js";
import type { ConstructionRow, GrammarFile, ReaderNote, RegistryEntry, WordRule } from "./types.js";
import { slotRootText } from "../parse/pronoun-parts.js";

/**
 * `summary` is for maintainers (Ageben terms allowed). `reader`, when set, explains the construction in gloss notation
 * to someone who knows only the translation prompt's fixed core (src/parse/llm-prompt.ts); only constructions a careful
 * reader still misreads get one.
 */
export type ConstructionEntry = { anchor: string; summary: string; reader?: string };

/** The note of a `reader` that the translation prompt shows, which the summary sentences of a {@link ReaderNote} are no part of. */
export const promptNote = (reader: string | ReaderNote | undefined): string | undefined => (typeof reader === "object" ? reader.prompt : reader);

/** What a construction id's entry rests on: the id, the row or member entry that gives it, and where the row sits. */
export type EntrySource = { id: string; file: string; entry: RegistryEntry; site: string | undefined };

/** What a rejection id's entry rests on: the id, the row that carries the message, and where the row sits. */
export type MessageSource = { id: string; file: string; row: string; message: string; messageAt?: string; site: string | undefined };

/** An overlay row's construction id prefix: `overlay.<job>.<role>` (the role by job), whose summary is its inventory row's. */
export const OVERLAY_PREFIX = "overlay.";

/** The slot index a set row expands over: its first slot that names a set and no root (as `expandRows` takes it). */
function setSlot(row: ConstructionRow): number {
  return (row.slots ?? []).findIndex((slot) => slot.set !== undefined && slot.root === undefined);
}

/** A set row's member row ids by member, as `expandFiles` writes them (`<id>.<member>`, or its `memberId`). */
export function memberRowIds(file: string, row: ConstructionRow): Map<string, string> {
  const at = setSlot(row);
  const ids = new Map<string, string>();
  if (!row.eachMember || at < 0) return ids;
  for (const member of expandFiles([{ file, constructions: [row] }])[0]!.constructions ?? []) ids.set(slotRootText(member.slots![at]!.root!), member.id);
  return ids;
}

/** Every construction-id entry the rows give, in `GRAMMAR_FILES` order: a row's own, then its members' (duplicates kept). */
export function entrySources(files: readonly GrammarFile[]): EntrySource[] {
  const out: EntrySource[] = [];
  for (const file of files) {
    for (const row of file.constructions ?? []) {
      const site = rowSite(row);
      if (row.summary !== undefined) {
        const { summary, taughtAt } = row;
        const reader = promptNote(row.reader);
        out.push({ id: row.id, file: file.file, site, entry: { summary, ...(taughtAt ? { taughtAt } : {}), ...(reader ? { reader } : {}) } });
      }
      if (!row.memberEntries) continue;
      const ids = memberRowIds(file.file, row);
      for (const [member, entry] of Object.entries(row.memberEntries)) {
        const id = ids.get(member);
        if (id && entry) out.push({ id, file: file.file, site, entry });
      }
    }
  }
  return out;
}

/** The rejection id a row carries: its `rejection`, else its `id`. */
export const carriedRejection = (row: WordRule | ConstructionRow): string => row.rejection ?? row.id;

/**
 * Every row that carries a `message`, in `GRAMMAR_FILES` order, word rules before construction rows in a file, then the
 * file's `unruledMessages` (each its own `row`; duplicates kept).
 */
export function messageSources(files: readonly GrammarFile[]): MessageSource[] {
  const out: MessageSource[] = [];
  for (const file of files) {
    for (const row of [...(file.wordRules ?? []), ...(file.constructions ?? [])]) {
      if (row.message === undefined) continue;
      const { message, messageAt } = row;
      out.push({ id: carriedRejection(row), file: file.file, row: row.id, message, ...(messageAt ? { messageAt } : {}), site: rowSite(row) });
    }
    for (const { id, message, messageAt } of file.unruledMessages ?? []) out.push({ id, file: file.file, row: id, message, messageAt, site: undefined });
  }
  return out;
}

/** The registry the rows give: construction ids (no `overlay.*`), overlay readers by id, and rejection ids. The first source of an id wins. */
export function registryOf(files: readonly GrammarFile[]): {
  constructions: Map<string, ConstructionEntry>;
  overlayReaders: Map<string, string>;
  rejections: Record<string, ConstructionEntry>;
} {
  const constructions = new Map<string, ConstructionEntry>();
  for (const { id, entry, site } of entrySources(files)) {
    const anchor = entry.taughtAt ?? site;
    if (constructions.has(id) || anchor === undefined || id.startsWith(OVERLAY_PREFIX)) continue;
    constructions.set(id, { anchor, summary: entry.summary, ...(entry.reader ? { reader: entry.reader } : {}) });
  }
  const overlayReaders = new Map<string, string>();
  for (const file of files) {
    for (const row of file.constructions ?? []) {
      const reader = promptNote(row.reader);
      if (row.id.startsWith(OVERLAY_PREFIX) && reader !== undefined && !overlayReaders.has(row.id)) overlayReaders.set(row.id, reader);
    }
  }
  const rejections: Record<string, ConstructionEntry> = {};
  for (const { id, message, messageAt, site } of messageSources(files)) {
    const anchor = messageAt ?? site;
    if (id in rejections || anchor === undefined) continue;
    rejections[id] = { anchor, summary: message };
  }
  return { constructions, overlayReaders, rejections };
}

/** An overlay inventory row, as `constructionRegistry` reads it (`data/lexicon-overlays.csv`, its role read by the tables). */
export type OverlayEntrySource = { job: string; senseForm: string; role: string; anchor: string; kind: string; gloss: string };

/** The registry of the given files with one `overlay.*` entry per overlay row: its anchor and gloss, and its row's `reader`. */
export function constructionRegistryOf(files: readonly GrammarFile[], overlays: Iterable<OverlayEntrySource>): Map<string, ConstructionEntry> {
  const { constructions, overlayReaders } = registryOf(files);
  const registry = new Map(constructions);
  for (const o of overlays) {
    const id = `${OVERLAY_PREFIX}${o.job}.${o.role}`;
    const reader = overlayReaders.get(id);
    registry.set(id, { anchor: o.anchor, summary: `${o.kind} overlay ${o.gloss}`, ...(reader ? { reader } : {}) });
  }
  return registry;
}

const REGISTRY = registryOf(GRAMMAR_FILES);

/** Every construction id → entry the rows give, except `overlay.*` ({@link constructionRegistry}). */
export const CONSTRUCTIONS: ReadonlyMap<string, ConstructionEntry> = REGISTRY.constructions;

/** Every construction id → entry, including one `overlay.*` entry per overlay row. */
export function constructionRegistry(overlays: Iterable<OverlayEntrySource>): Map<string, ConstructionEntry> {
  return constructionRegistryOf(GRAMMAR_FILES, overlays);
}

/** Every rejection id → the line `ConstructionError` prints and the section that states the rule. */
export const REJECTIONS: Readonly<Record<string, ConstructionEntry>> = REGISTRY.rejections;
