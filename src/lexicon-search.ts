/**
 * Lexicon rows and their CSVs: published roots (data/lexicon-published.csv) with their role-letter
 * English, overlay senses (data/lexicon-overlays.csv) and the check that each hosted overlay spells a
 * published root, plus the query and overlay helpers lexicon search uses.
 */

import { parseCsv } from "./csv.js";
import { ENDING, ROLE } from "./grammar/jobs.generated.js";
import { memberOfTextIn, memberText } from "./forms/set-jobs.js";
import type { Pos } from "./parse/types.js";
import type { Spelling } from "./forms/spelling.js";
import { asSpelling } from "./forms/spelling.js";

/** The roles in the order `posEnglishLemmaList` lists their English. */
const POS_ENGLISH_ORDER: readonly Pos[] = [ROLE.subject, ROLE.object, ROLE.extraNoun, ROLE.verb, ROLE.adjective, ROLE.nextDescriber, ROLE.adverb, ROLE.stance, ROLE.act, ROLE.joiner];

const POS_ENGLISH_LEMMA_RE = /^[a-z]+(?:-[a-z]+)*$/;
const POS_ENGLISH_PIECE_RE = /^(m\.)?([a-z]+):([a-z]+(?:-[a-z]+)*)$/;

/** Each role's English, by role: the CSV's role letters are read as roles (`memberOfTextIn`) when the cell is parsed. */
export type PosEnglishMap = {
  concrete: Partial<Record<Pos, string>>;
  abstract: Partial<Record<Pos, string>>;
};

/** The `event` column's values: which senses of a root name an event (docs/meta/procedures/lexicon.md#event-senses). */
export const EVENT_SENSES = ["none", "concrete", "abstract", "both"] as const;
export type EventSenses = (typeof EVENT_SENSES)[number];

/** A row's `event` cell. An empty one is a root nobody has judged, and fails like any other value outside the set. */
export function parseEventSenses(raw: string, { abstract, label }: { abstract: string; label: string }): EventSenses {
  const senses = EVENT_SENSES.find((s) => s === raw);
  if (!senses) throw new Error(`${label}: bad event "${raw}" (want ${EVENT_SENSES.join(", ")}; docs/meta/procedures/lexicon.md#event-senses)`);
  if (!abstract && (senses === "abstract" || senses === "both")) throw new Error(`${label}: event "${senses}", but the root has no abstract sense`);
  return senses;
}

/** One row of data/lexicon-published.csv, with its `english_by_pos` and `english_aliases` cells parsed. */
export type PublishedRow = {
  emoji: string;
  /** English label of the concrete sense (`glasses`). */
  concrete: string;
  /** The Ageben root, spelled without a PoS letter (`agebe`). */
  root: string;
  /** Root tail: the kind of the concrete sense (`kind`), five-letter rows only (src/root-tails.ts). */
  kind?: string;
  /** Root tail: the job (`shape`), five-letter rows except named ones. */
  shape?: string;
  /** Middle-vowel preference: what the thing measures against a person (src/root-tails.ts). */
  size?: string;
  /** English echo: the Ageben letter for the concrete label's first consonant (`onset`), five-letter tail rows only; the placer reads it as the first consonant to aim for (src/root-tails-place.ts). */
  onset?: string;
  /** English label of the abstract sense (`clarity`); empty when the root has none. */
  abstract: string;
  /** Which of the root's senses name an event (`event`), so that the sense on `/ɡ/` is under way: *is walking*. Every row of the CSV has it. */
  event?: EventSenses;
  /** Learner hint tying the emoji to both senses. */
  mnemonic: string;
  /** The raw `english_by_pos` cell: per-role-letter English where a sense's label does not fit (`v:see; m.v:intuit`). */
  englishByPos: string;
  /** `englishByPos` parsed by parseEnglishByPos: bare keys under `concrete`, `m.` keys under `abstract`. */
  posEnglish: PosEnglishMap;
  /** Search-only English cues (`english_aliases`); never used for morph glosses. */
  englishAliases?: string[];
  /** Core vocabulary: anchor of the checkpoint that introduces this root (`core`); empty when not core. */
  core?: string;
};

// Adding a kind: every place it touches is listed at docs/meta/parser-pipeline.md#adding-an-overlay-kind.
export const OVERLAY_KINDS = [
  "sake",
  "ability",
  "list_verb",
  "join_relation",
  "evidential",
  "residue",
  "former_climate",
  "phasal",
  "may",
  "notional",
  "plan",
  "predict",
  "decision",
  "attempt",
  "want",
  "cause",
  "clause_hinge",
  "identity",
  "locative",
  "pairing",
  "likeness",
  "of_relation",
  "exchange",
  "proxy",
  "stimulus",
  "mirative",
  "mention",
  "unpicked",
] as const;

export type OverlayKind = (typeof OVERLAY_KINDS)[number];

const OVERLAY_KIND_SET = new Set<string>(OVERLAY_KINDS);

export function isJoinOverlayKind(kind: OverlayKind): boolean {
  return kind === "list_verb" || kind === "join_relation";
}

/** One row of data/lexicon-overlays.csv: a fixed sense an overlay kind gives a form in one PoS slot. */
export type OverlayRow = {
  /** The form without its PoS letter (`unam`); a hosted one starts with its published root. */
  senseForm: Spelling;
  /** The PoS letter the sense holds in (`th`, `w`, …). */
  pos: string;
  /** The emoji of the published row it is hosted on; empty for an unhosted overlay. */
  emoji: string;
  kind: OverlayKind;
  /** Short English reading (`autonomy`). */
  gloss: string;
  /** Longer English reading, the one search and flashcards show (`autonomy sake (choice / agency)`). */
  definition: string;
  /** Learner hint for the sense. */
  mnemonic: string;
  /** Home section (`page.md#heading-id`) that teaches this overlay. */
  anchor: string;
  /** The sense's job in its overlay set (`clues`; a join relation's is one per series, shared by `g` and `h`): what a reader and a construction id name. */
  job: string;
};

export { parseCompoundCsv, type CompoundRow } from "./lexicon-compounds.js";

const PUBLISHED_HEADERS = [
  "emoji",
  "concrete",
  "root",
  "kind",
  "shape",
  "size",
  "onset",
  "abstract",
  "event",
  "mnemonic",
  "english_by_pos",
  "english_aliases",
  "core",
] as const;
const OVERLAY_HEADERS = [
  "sense_form",
  "pos",
  "emoji",
  "kind",
  "gloss",
  "definition",
  "mnemonic",
  "anchor",
] as const;
/** Last overlay column: the sense's job in its overlay set. */
const OVERLAY_JOB_HEADER = "job";

export function emptyPosEnglish(): PosEnglishMap {
  return { concrete: {}, abstract: {} };
}

export function posEnglishLemmaList(map: PosEnglishMap): string[] {
  const lemmas: string[] = [];
  for (const pos of POS_ENGLISH_ORDER) {
    const lit = map.concrete[pos];
    if (lit) lemmas.push(lit);
    const met = map.abstract[pos];
    if (met) lemmas.push(met);
  }
  return lemmas;
}

/**
 * Packed role-English packaging: `v:see; m.v:intuit; m.h:inside`.
 * Bare keys are concrete-sense mismatches; `m.` keys are abstract-sense mismatches.
 * Neither copies onto the other sense.
 */
export function parseEnglishByPos(
  raw: string,
  opts?: { concrete?: string; abstract?: string; label?: string },
): PosEnglishMap {
  const packed = raw.trim();
  const map = emptyPosEnglish();
  if (!packed) return map;

  const label = opts?.label ? `${opts.label}: ` : "";
  const concreteSense = (opts?.concrete ?? "").trim().toLowerCase();
  const abstractSense = (opts?.abstract ?? "").trim().toLowerCase();
  const seenLit = new Set<Pos>();
  const seenMet = new Set<Pos>();

  for (const chunk of packed.split(";")) {
    const piece = chunk.trim();
    if (!piece) {
      throw new Error(`${label}empty piece in english_by_pos`);
    }
    const match = piece.match(POS_ENGLISH_PIECE_RE);
    if (!match) {
      throw new Error(
        `${label}bad english_by_pos piece "${piece}" (want v:see or m.v:intuit)`,
      );
    }
    const metaphor = Boolean(match[1]);
    const letter = match[2]!;
    const pos = memberOfTextIn("form.roleLetter", letter);
    const lemma = match[3]!;
    if (pos === undefined || !POS_ENGLISH_LEMMA_RE.test(lemma)) {
      throw new Error(`${label}bad english_by_pos piece "${piece}"`);
    }
    if (metaphor) {
      if (!abstractSense) {
        throw new Error(`${label}m.${letter} packing needs an abstract sense`);
      }
      if (lemma === abstractSense) {
        throw new Error(
          `${label}m.${letter}:${lemma} matches the abstract field; omit transparent conversions`,
        );
      }
      if (seenMet.has(pos)) {
        throw new Error(`${label}duplicate m.${letter} in english_by_pos`);
      }
      seenMet.add(pos);
      map.abstract[pos] = lemma;
    } else {
      if (concreteSense && lemma === concreteSense) {
        throw new Error(
          `${label}${letter}:${lemma} matches the literal field; omit transparent conversions`,
        );
      }
      if (seenLit.has(pos)) {
        throw new Error(`${label}duplicate ${letter} in english_by_pos`);
      }
      seenLit.add(pos);
      map.concrete[pos] = lemma;
    }
  }

  return map;
}

const ENGLISH_ALIAS_RE = /^[a-z][a-z' -]*$/;

/**
 * Search-only English cues, `;`-separated (`say; speak`). They help lexicon search find a root
 * by an English word the gloss does not use. They never change a morph gloss, so they carry no
 * part of speech, and a cue that repeats the concrete or abstract sense is redundant.
 */
export function parseEnglishAliases(
  raw: string,
  opts?: { concrete?: string; abstract?: string; label?: string },
): string[] {
  const packed = raw.trim();
  if (!packed) return [];
  const label = opts?.label ? `${opts.label}: ` : "";
  const concrete = (opts?.concrete ?? "").trim().toLowerCase();
  const abstract = (opts?.abstract ?? "").trim().toLowerCase();
  const seen = new Set<string>();
  const aliases: string[] = [];
  for (const chunk of packed.split(";")) {
    const alias = chunk.trim();
    if (!alias) throw new Error(`${label}empty piece in english_aliases`);
    if (!ENGLISH_ALIAS_RE.test(alias)) {
      throw new Error(`${label}bad english_aliases piece "${alias}" (lowercase English words only)`);
    }
    if (alias === concrete || alias === abstract) {
      throw new Error(`${label}english_aliases "${alias}" repeats the concrete or abstract sense`);
    }
    if (seen.has(alias)) throw new Error(`${label}duplicate english_aliases "${alias}"`);
    seen.add(alias);
    aliases.push(alias);
  }
  return aliases;
}

export function parsePublishedCsv(text: string): PublishedRow[] {
  const { headers, rows } = parseCsv(text, "data/lexicon-published.csv");
  if (headers.join(",") !== PUBLISHED_HEADERS.join(",")) {
    throw new Error(`Unexpected CSV header: ${headers.join(",")}`);
  }

  return rows.map((row, index) => {
    const concrete = row["concrete"] ?? "";
    const abstract = row["abstract"] ?? "";
    const englishByPos = (row["english_by_pos"] ?? "").trim();
    const label = `lexicon-published.csv row ${index + 2}`;
    return {
      emoji: row["emoji"] ?? "",
      concrete,
      root: row["root"] ?? "",
      kind: row["kind"] ?? "",
      shape: row["shape"] ?? "",
      size: row["size"] ?? "",
      onset: row["onset"] ?? "",
      abstract,
      event: parseEventSenses(row["event"] ?? "", { abstract, label }),
      mnemonic: row["mnemonic"] ?? "",
      englishByPos,
      posEnglish: parseEnglishByPos(englishByPos, { concrete, abstract, label }),
      englishAliases: parseEnglishAliases(row["english_aliases"] ?? "", { concrete, abstract, label }),
      core: row["core"] ?? "",
    };
  });
}

export type OverlayHostError = {
  row?: number;
  senseForm: string;
  pos: string;
  emoji: string;
  reason: string;
};

const ROLE_PREFIX = /^w[aeuo]{1,2}(?:th|[zdbhgywxv])/;

/**
 * Hosted overlays must spell a published root (same emoji; sense_form starts with
 * that root). Join-series rows are exempt.
 */
export function validateOverlayPublishedHosts(
  overlays: OverlayRow[],
  published: PublishedRow[],
): OverlayHostError[] {
  const byEmoji = new Map<string, PublishedRow>();
  for (const row of published) {
    const emoji = row.emoji.trim();
    if (emoji && !byEmoji.has(emoji)) {
      byEmoji.set(emoji, row);
    }
  }

  const errors: OverlayHostError[] = [];
  const seen = new Set<string>();

  for (let index = 0; index < overlays.length; index++) {
    const overlay = overlays[index]!;
    if (isJoinOverlayKind(overlay.kind)) {
      continue;
    }

    const rowNum = index + 2;
    const key = `${overlay.senseForm}\0${overlay.emoji}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);

    const emoji = overlay.emoji.trim();
    if (!emoji) {
      errors.push({
        row: rowNum,
        senseForm: overlay.senseForm,
        pos: overlay.pos,
        emoji,
        reason: `hosted overlay ${overlay.senseForm} has no emoji and no published host`,
      });
      continue;
    }

    const host = byEmoji.get(emoji);
    if (!host) {
      errors.push({
        row: rowNum,
        senseForm: overlay.senseForm,
        pos: overlay.pos,
        emoji,
        reason: `overlay ${overlay.senseForm} (${emoji}) has no published lexicon row for that emoji`,
      });
      continue;
    }

    const root = host.root.trim();
    if (!root) {
      errors.push({
        row: rowNum,
        senseForm: overlay.senseForm,
        pos: overlay.pos,
        emoji,
        reason: `published host for ${emoji} has an empty root`,
      });
      continue;
    }

    // A role-compound overlay (`waderenel`) spells the root after `w` + reach + part.
    if (!overlay.senseForm.replace(ROLE_PREFIX, "").startsWith(root)) {
      errors.push({
        row: rowNum,
        senseForm: overlay.senseForm,
        pos: overlay.pos,
        emoji,
        reason: `overlay ${overlay.senseForm} does not start with published root ${root} (${emoji} ${host.concrete})`,
      });
    }
  }

  return errors;
}

export function parseOverlayCsv(text: string): OverlayRow[] {
  const { headers, rows } = parseCsv(text, "data/lexicon-overlays.csv");
  const expected = OVERLAY_HEADERS.join(",");
  if (headers.join(",") !== expected && headers.join(",") !== `${expected},${OVERLAY_JOB_HEADER}`) {
    throw new Error(`Unexpected overlay CSV header: ${headers.join(",")}`);
  }

  const seen = new Set<string>();
  const overlays: OverlayRow[] = [];

  for (const row of rows) {
    const senseForm = (row["sense_form"] ?? "").trim();
    const pos = (row["pos"] ?? "").trim();
    if (!senseForm || !pos) {
      throw new Error(
        `Overlay row is missing ${!senseForm ? "sense_form" : "pos"}: ${senseForm || "(empty)"} + ${pos || "(empty)"}`,
      );
    }

    const key = `${senseForm}\0${pos}`;
    if (seen.has(key)) {
      throw new Error(`Duplicate overlay key: ${senseForm} + ${pos}`);
    }
    seen.add(key);

    const kindRaw = (row["kind"] ?? "").trim();
    if (!OVERLAY_KIND_SET.has(kindRaw)) {
      throw new Error(`Unknown overlay kind for ${senseForm} + ${pos}: ${kindRaw || "(empty)"}`);
    }
    const kind = kindRaw as OverlayKind;
    const gloss = (row["gloss"] ?? "").trim();
    if (!gloss) {
      throw new Error(`Overlay ${senseForm} + ${pos} is missing gloss`);
    }
    const anchor = (row["anchor"] ?? "").trim();
    if (!anchor) {
      throw new Error(`Overlay ${senseForm} + ${pos} is missing anchor`);
    }
    const job = (row[OVERLAY_JOB_HEADER] ?? "").trim();
    if (!job) {
      throw new Error(`Overlay ${senseForm} + ${pos} is missing job`);
    }

    overlays.push({
      senseForm: asSpelling(senseForm),
      pos,
      emoji: (row["emoji"] ?? "").trim(),
      kind,
      gloss,
      definition: (row["definition"] ?? "").trim(),
      mnemonic: (row["mnemonic"] ?? "").trim(),
      anchor,
      job,
    });
  }

  return overlays;
}

export function senseFormRoot(senseForm: string): string {
  const match = senseForm.match(new RegExp(`^(.+)(${SENSE_FORM_ENDINGS().join("|")})$`));
  return match ? match[1]! : senseForm;
}

/** The one-letter endings a sense form can end in, as the letters of its code. */
const SENSE_FORM_ENDINGS = (): string[] => [ENDING.concrete, ENDING.abstract, ENDING.named, ENDING.resume].map((ending) => memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending));

export function senseFormEnding(senseForm: string): string | null {
  const match = senseForm.match(new RegExp(`(${SENSE_FORM_ENDINGS().join("|")})$`));
  return match ? match[1]! : null;
}

/**
 * If the query looks like a spelled Ageben word (PoS + vowel-initial sense-form
 * ending in a reference letter), return that PoS and the sense-form stem.
 * Otherwise pos is null and stem is the whole query.
 */
export function splitPosPrefixedQuery(query: string): { pos: string | null; stem: string } {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return { pos: null, stem: q };
  const pos = q.startsWith("th") ? "th" : q[0]!;
  const stem = q.slice(pos.length);
  if (memberOfTextIn("form.roleLetter", pos) !== undefined && /^[aeiou]/.test(stem) && senseFormEnding(stem) !== null) {
    return { pos, stem };
  }
  return { pos: null, stem: q };
}

export function tokenizeConcrete(literal: string): string {
  const base = literal.trim().toLowerCase();
  if (!base) return "";

  const parts = base.split("-").filter(Boolean);
  if (parts.length <= 1) return base;
  return `${parts.join(" ")} ${base}`;
}

export function attachOverlays(rows: PublishedRow[], overlays: OverlayRow[]): Map<number, OverlayRow[]> {
  const byEmoji = new Map<string, OverlayRow[]>();
  const byRootEnding = new Map<string, OverlayRow[]>();

  for (const overlay of overlays) {
    if (overlay.emoji) {
      const list = byEmoji.get(overlay.emoji) ?? [];
      list.push(overlay);
      byEmoji.set(overlay.emoji, list);
    }

    const ending = senseFormEnding(overlay.senseForm);
    const root = senseFormRoot(overlay.senseForm);
    if (ending) {
      const key = `${root}\0${ending}`;
      const list = byRootEnding.get(key) ?? [];
      list.push(overlay);
      byRootEnding.set(key, list);
    }
  }

  const attached = new Map<number, OverlayRow[]>();

  rows.forEach((row, index) => {
    const matched = new Map<string, OverlayRow>();

    if (row.emoji) {
      for (const overlay of byEmoji.get(row.emoji) ?? []) {
        matched.set(`${overlay.senseForm}\0${overlay.pos}`, overlay);
      }
    }

    const keys: Array<[string, string]> = [
      [`${row.root}\0${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete)}`, ENDING.concrete],
      ...(row.abstract ? [[`${row.root}\0${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.abstract)}`, ENDING.abstract] as [string, string]] : []),
    ];

    for (const [key] of keys) {
      for (const overlay of byRootEnding.get(key) ?? []) {
        matched.set(`${overlay.senseForm}\0${overlay.pos}`, overlay);
      }
    }

    if (matched.size > 0) {
      attached.set(
        index,
        [...matched.values()].sort((a, b) => a.senseForm.localeCompare(b.senseForm) || a.pos.localeCompare(b.pos)),
      );
    }
  });

  return attached;
}
