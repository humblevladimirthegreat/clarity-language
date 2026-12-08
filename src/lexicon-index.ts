// The MiniSearch index over the published roots, compounds and overlays, and the
// ranked search that the lexicon page and `npm run lexicon-search` run.
import MiniSearch from "minisearch";

import type { CompoundRow } from "./lexicon-compounds.js";
import {
  attachOverlays,
  emptyPosEnglish,
  posEnglishLemmaList,
  senseFormEnding,
  senseFormRoot,
  splitPosPrefixedQuery,
  tokenizeConcrete,
  type OverlayRow,
  type PublishedRow,
} from "./lexicon-search.js";

export type LexiconSearchResult = PublishedRow & {
  score: number;
  matchFields: string[];
  overlays: OverlayRow[];
  overlayOnly?: boolean;
  compoundOnly?: boolean;
};

type IndexedDoc = PublishedRow & {
  id: number;
  concreteTokens: string;
  posEnglishLemmas: string;
  englishAliasesText: string;
};

type CompoundIndexedDoc = {
  id: number;
  stem: string;
  concrete: string;
  concreteTokens: string;
  abstract: string;
  mnemonic: string;
};

type OverlayIndexedDoc = {
  id: number;
  senseForm: string;
  pos: string;
  emoji: string;
  /** Published root the sense form is hosted on. */
  hostRoot: string;
  kind: string;
  gloss: string;
  definition: string;
  mnemonic: string;
};

const SEARCH_FIELDS = [
  "concrete",
  "concreteTokens",
  "root",
  "abstract",
  "mnemonic",
  "posEnglishLemmas",
  "englishAliasesText",
] as const;

const COMPOUND_SEARCH_FIELDS = ["concrete", "concreteTokens", "stem", "abstract", "mnemonic"] as const;

const OVERLAY_SEARCH_FIELDS = [
  "senseForm",
  "hostRoot",
  "pos",
  "kind",
  "gloss",
  "definition",
  "mnemonic",
] as const;

const FIELD_BOOSTS: Record<(typeof SEARCH_FIELDS)[number], number> = {
  concrete: 2,
  abstract: 2,
  root: 1.5,
  concreteTokens: 1.5,
  posEnglishLemmas: 1.8,
  englishAliasesText: 1.6,
  mnemonic: 1,
};

const COMPOUND_FIELD_BOOSTS: Record<(typeof COMPOUND_SEARCH_FIELDS)[number], number> = {
  concrete: 2,
  abstract: 2,
  stem: 1.5,
  concreteTokens: 1.5,
  mnemonic: 1,
};

const OVERLAY_FIELD_BOOSTS: Record<(typeof OVERLAY_SEARCH_FIELDS)[number], number> = {
  senseForm: 2,
  hostRoot: 1.5,
  gloss: 2,
  definition: 2,
  kind: 1.5,
  mnemonic: 1,
  pos: 1,
};

const SEARCH_OPTIONS = {
  boost: FIELD_BOOSTS,
  fuzzy: 0.2,
  prefix: true,
};

const COMPOUND_SEARCH_OPTIONS = {
  boost: COMPOUND_FIELD_BOOSTS,
  fuzzy: 0.2,
  prefix: true,
};

const OVERLAY_SEARCH_OPTIONS = {
  boost: OVERLAY_FIELD_BOOSTS,
  fuzzy: 0.2,
  prefix: true,
};

const EMOJI_QUERY_RE = /\p{Extended_Pictographic}/u;

const MATCH_FIELD_LABELS: Record<string, string> = {
  concrete: "concrete",
  concreteTokens: "concrete",
  root: "root",
  abstract: "abstract",
  mnemonic: "mnemonic",
  posEnglishLemmas: "english_by_pos",
  englishByPos: "english_by_pos",
  englishAliasesText: "english_aliases",
  englishAliases: "english_aliases",
  emoji: "emoji",
  senseForm: "sense_form",
  hostRoot: "sense_form",
  pos: "pos",
  kind: "kind",
  gloss: "gloss",
  stem: "stem",
  definition: "definition",
};

export function createCompoundIndex(rows: CompoundRow[]): MiniSearch<CompoundIndexedDoc> {
  const docs: CompoundIndexedDoc[] = rows.map((row, id) => ({
    id,
    stem: row.stem.toLowerCase(),
    concrete: row.concrete.toLowerCase(),
    concreteTokens: tokenizeConcrete(row.concrete),
    abstract: row.abstract.toLowerCase(),
    mnemonic: row.mnemonic.toLowerCase(),
  }));

  const index = new MiniSearch<CompoundIndexedDoc>({
    fields: [...COMPOUND_SEARCH_FIELDS],
    storeFields: ["stem", "concrete", "abstract", "mnemonic"],
    searchOptions: COMPOUND_SEARCH_OPTIONS,
  });

  index.addAll(docs);
  return index;
}

export function createLexiconIndex(rows: PublishedRow[]): MiniSearch<IndexedDoc> {
  const docs: IndexedDoc[] = rows.map((row, id) => ({
    id,
    emoji: row.emoji,
    concrete: row.concrete.toLowerCase(),
    concreteTokens: tokenizeConcrete(row.concrete),
    root: row.root.toLowerCase(),
    abstract: row.abstract.toLowerCase(),
    mnemonic: row.mnemonic.toLowerCase(),
    englishByPos: row.englishByPos,
    posEnglish: row.posEnglish,
    posEnglishLemmas: posEnglishLemmaList(row.posEnglish).join(" "),
    englishAliasesText: (row.englishAliases ?? []).join(" "),
  }));

  const index = new MiniSearch<IndexedDoc>({
    fields: [...SEARCH_FIELDS],
    storeFields: ["emoji", "concrete", "root", "abstract", "mnemonic", "englishByPos", "englishAliases"],
    searchOptions: SEARCH_OPTIONS,
  });

  index.addAll(docs);
  return index;
}

export function createOverlayIndex(overlays: OverlayRow[]): MiniSearch<OverlayIndexedDoc> {
  const docs: OverlayIndexedDoc[] = overlays.map((overlay, id) => ({
    id,
    senseForm: overlay.senseForm.toLowerCase(),
    pos: overlay.pos.toLowerCase(),
    emoji: overlay.emoji,
    hostRoot: senseFormRoot(overlay.senseForm).toLowerCase(),
    kind: overlay.kind,
    gloss: overlay.gloss.toLowerCase(),
    definition: overlay.definition.toLowerCase(),
    mnemonic: overlay.mnemonic.toLowerCase(),
  }));

  const index = new MiniSearch<OverlayIndexedDoc>({
    fields: [...OVERLAY_SEARCH_FIELDS],
    storeFields: ["senseForm", "pos", "emoji", "hostRoot", "kind", "gloss", "definition", "mnemonic"],
    searchOptions: OVERLAY_SEARCH_OPTIONS,
  });

  index.addAll(docs);
  return index;
}

function normalizeMatchFields(match: Record<string, unknown> | undefined): string[] {
  if (!match) return [];
  const labels = new Set<string>();
  for (const field of Object.keys(match)) {
    const label = MATCH_FIELD_LABELS[field] ?? field;
    labels.add(label);
  }
  return [...labels].sort();
}

function queryHasEmoji(query: string): boolean {
  return EMOJI_QUERY_RE.test(query);
}

function findEmojiMatches(rows: PublishedRow[], query: string): LexiconSearchResult[] {
  if (!queryHasEmoji(query)) return [];

  return rows
    .map((row, id) => ({ row, id }))
    .filter(({ row }) => row.emoji.includes(query))
    .map(({ row, id }) => ({
      ...row,
      score: 10,
      matchFields: ["emoji"],
      overlays: [],
    }));
}

function exactMatchBoost(row: PublishedRow, query: string): { boost: number; fields: string[] } {
  const q = query.toLowerCase();
  let boost = 0;
  const fields: string[] = [];

  if (row.concrete.toLowerCase() === q) {
    boost += 100;
    fields.push("concrete");
  }
  if (row.root.toLowerCase() === q) {
    boost += 100;
    fields.push("root");
  }
  if (row.abstract.toLowerCase() === q) {
    boost += 100;
    fields.push("abstract");
  }
  if (row.mnemonic.toLowerCase() === q) {
    boost += 50;
    fields.push("mnemonic");
  }
  if (posEnglishLemmaList(row.posEnglish).some((lemma) => lemma === q)) {
    boost += 90;
    fields.push("english_by_pos");
  }
  if ((row.englishAliases ?? []).some((alias) => alias === q)) {
    boost += 80;
    fields.push("english_aliases");
  }

  return { boost, fields };
}

function exactOverlayBoost(
  overlay: OverlayRow,
  query: string,
  split: { pos: string | null; stem: string },
): { boost: number; fields: string[] } {
  const q = query.toLowerCase();
  let boost = 0;
  const fields: string[] = [];
  const sense = overlay.senseForm.toLowerCase();
  const pos = overlay.pos.toLowerCase();

  if (split.pos && pos === split.pos && sense === split.stem) {
    boost += 140;
    fields.push("sense_form", "pos");
  } else if (sense === q || sense === split.stem) {
    boost += 120;
    fields.push("sense_form");
  }
  if (overlay.gloss.toLowerCase() === q) {
    boost += 90;
    fields.push("gloss");
  }
  if (overlay.kind === q) {
    boost += 70;
    fields.push("kind");
  }
  if (overlay.definition.toLowerCase() === q) {
    boost += 80;
    fields.push("definition");
  }
  if (overlay.mnemonic.toLowerCase() === q) {
    boost += 50;
    fields.push("mnemonic");
  }
  if (pos === q) {
    boost += 40;
    fields.push("pos");
  }

  return { boost, fields };
}

function overlayResultFromPublished(
  row: PublishedRow,
  overlays: OverlayRow[],
  score: number,
  matchFields: string[],
): LexiconSearchResult {
  return {
    ...row,
    score,
    matchFields,
    overlays,
  };
}

function overlayOnlyResult(overlay: OverlayRow, score: number, matchFields: string[]): LexiconSearchResult {
  return {
    emoji: overlay.emoji,
    concrete: overlay.definition,
    root: overlay.senseForm,
    abstract: "",
    mnemonic: overlay.mnemonic,
    englishByPos: "",
    posEnglish: emptyPosEnglish(),
    englishAliases: [],
    score,
    matchFields,
    overlays: [overlay],
    overlayOnly: true,
  };
}

function exactCompoundBoost(row: CompoundRow, query: string): { boost: number; fields: string[] } {
  const q = query.toLowerCase();
  let boost = 0;
  const fields: string[] = [];

  if (row.concrete.toLowerCase() === q) {
    boost += 100;
    fields.push("concrete");
  }
  if (row.stem.toLowerCase() === q) {
    boost += 100;
    fields.push("stem");
  }
  if (row.abstract.toLowerCase() === q) {
    boost += 100;
    fields.push("abstract");
  }
  if (row.mnemonic.toLowerCase() === q) {
    boost += 50;
    fields.push("mnemonic");
  }

  return { boost, fields };
}

function compoundResultFromRow(
  row: CompoundRow,
  score: number,
  matchFields: string[],
): LexiconSearchResult {
  return {
    emoji: "",
    concrete: row.concrete,
    root: row.stem,
    abstract: row.abstract,
    mnemonic: row.mnemonic,
    englishByPos: "",
    posEnglish: emptyPosEnglish(),
    englishAliases: [],
    score,
    matchFields,
    overlays: [],
    compoundOnly: true,
  };
}

export function searchLexicon(
  index: MiniSearch<IndexedDoc>,
  rows: PublishedRow[],
  query: string,
  opts?: {
    limit?: number;
    overlays?: OverlayRow[];
    overlayIndex?: MiniSearch<OverlayIndexedDoc>;
    compoundRows?: CompoundRow[];
    compoundIndex?: MiniSearch<CompoundIndexedDoc>;
  },
): LexiconSearchResult[] {
  const trimmed = query.trim();
  const limit = opts?.limit;
  const overlays = opts?.overlays ?? [];
  const overlayIndex = opts?.overlayIndex;
  const compoundRows = opts?.compoundRows ?? [];
  const compoundIndex = opts?.compoundIndex;
  const attached = attachOverlays(rows, overlays);

  if (!trimmed) {
    const all = rows.map((row, id) => ({
      ...row,
      score: 0,
      matchFields: [] as string[],
      overlays: attached.get(id) ?? [],
    }));
    return limit === undefined ? all : all.slice(0, limit);
  }

  const emojiResults = findEmojiMatches(rows, trimmed);
  const merged = new Map<string, LexiconSearchResult>();

  const publishedKey = (id: number) => `p:${id}`;
  const overlayKey = (senseForm: string, pos: string) => `o:${senseForm}:${pos}`;
  const compoundKey = (stem: string) => `c:${stem}`;

  for (const hit of index.search(trimmed, SEARCH_OPTIONS)) {
    const id = hit.id as number;
    const row = rows[id]!;
    const exact = exactMatchBoost(row, trimmed);
    const key = publishedKey(id);
    merged.set(key, overlayResultFromPublished(
      row,
      attached.get(id) ?? [],
      hit.score + exact.boost,
      [...new Set([...normalizeMatchFields(hit.match), ...exact.fields])].sort(),
    ));
  }

  for (const result of emojiResults) {
    const id = result.emoji ? rows.findIndex((row) => row.emoji === result.emoji) : -1;
    if (id < 0) continue;
    const exact = exactMatchBoost(rows[id]!, trimmed);
    const key = publishedKey(id);
    const boosted = overlayResultFromPublished(
      rows[id]!,
      attached.get(id) ?? [],
      result.score + exact.boost,
      [...new Set([...result.matchFields, ...exact.fields])].sort(),
    );
    const existing = merged.get(key);
    if (existing) {
      merged.set(key, {
        ...existing,
        score: Math.max(existing.score, boosted.score),
        matchFields: [...new Set([...existing.matchFields, ...boosted.matchFields])].sort(),
      });
    } else {
      merged.set(key, boosted);
    }
  }

  if (merged.size === 0) {
    rows.forEach((row, id) => {
      const exact = exactMatchBoost(row, trimmed);
      if (exact.boost > 0) {
        merged.set(publishedKey(id), overlayResultFromPublished(row, attached.get(id) ?? [], exact.boost, exact.fields));
      }
    });
  }

  if (compoundIndex && compoundRows.length > 0) {
    for (const hit of compoundIndex.search(trimmed, COMPOUND_SEARCH_OPTIONS)) {
      const row = compoundRows[hit.id as number]!;
      const exact = exactCompoundBoost(row, trimmed);
      const key = compoundKey(row.stem);
      merged.set(
        key,
        compoundResultFromRow(
          row,
          hit.score + exact.boost,
          [...new Set([...normalizeMatchFields(hit.match), ...exact.fields])].sort(),
        ),
      );
    }

    for (const row of compoundRows) {
      const exact = exactCompoundBoost(row, trimmed);
      if (exact.boost > 0) {
        const key = compoundKey(row.stem);
        const existing = merged.get(key);
        merged.set(
          key,
          compoundResultFromRow(
            row,
            Math.max(existing?.score ?? 0, exact.boost),
            [...new Set([...(existing?.matchFields ?? []), ...exact.fields])].sort(),
          ),
        );
      }
    }
  }

  if (overlayIndex) {
    const split = splitPosPrefixedQuery(trimmed);
    const overlayQueries = new Set<string>([trimmed.toLowerCase()]);
    if (split.pos) overlayQueries.add(split.stem);

    for (const overlayQuery of overlayQueries) {
      const fromStem = Boolean(split.pos && overlayQuery === split.stem);
      for (const hit of overlayIndex.search(overlayQuery, OVERLAY_SEARCH_OPTIONS)) {
        const overlay = overlays[hit.id as number]!;
        if (fromStem && overlay.pos.toLowerCase() !== split.pos) continue;

        const exact = exactOverlayBoost(overlay, trimmed, split);
        const score = hit.score + exact.boost;
        const matchFields = [...new Set([...normalizeMatchFields(hit.match), ...exact.fields])].sort();

        const publishedIndex = rows.findIndex(
          (row) =>
            (overlay.emoji !== "" && row.emoji === overlay.emoji) ||
            row.root === senseFormRoot(overlay.senseForm) ||
            `${row.root}${senseFormEnding(overlay.senseForm) ?? ""}` === overlay.senseForm,
        );

        if (publishedIndex >= 0) {
          const key = publishedKey(publishedIndex);
          const row = rows[publishedIndex]!;
          const rowOverlays = attached.get(publishedIndex) ?? [];
          const existing = merged.get(key);
          const next = overlayResultFromPublished(
            row,
            rowOverlays.length > 0 ? rowOverlays : [overlay],
            Math.max(existing?.score ?? 0, score),
            [...new Set([...(existing?.matchFields ?? []), ...matchFields])].sort(),
          );
          merged.set(key, next);
        } else {
          const key = overlayKey(overlay.senseForm, overlay.pos);
          const existing = merged.get(key);
          const next = overlayOnlyResult(overlay, Math.max(existing?.score ?? 0, score), matchFields);
          merged.set(key, next);
        }
      }
    }
  }

  const sorted = [...merged.values()].sort((a, b) => b.score - a.score);
  const effectiveLimit = limit ?? 20;
  return sorted.slice(0, effectiveLimit);
}
