/**
 * Listed compounds (data/lexicon-compounds.csv): reading and writing the CSV, the splits a stem can
 * take, the row checks, and remapping member roots after a respelling.
 */

import { escapeCsvField, parseCsv } from "./csv.js";
import { defaultFormInventory, type FormInventory } from "./forms/inventory.js";
import { isExtraNounHook } from "./forms/hook-compounds.js";
import { isAgebenRootShape } from "./root-shape.js";
import { KIND_LETTERS, NO_SUFFIX_KINDS, SHAPE_VOWELS, type Kind, type Shape } from "./root-tails.js";
import { memberSpelling } from "./forms/set-jobs.js";
import { asSpelling } from "./forms/spelling.js";
import { PLAIN_ENDINGS } from "./forms/word-endings.js";
import { ENDING } from "./grammar/jobs.generated.js";

export const COMPOUND_HEADERS = [
  "stem",
  "left",
  "join",
  "right",
  "concrete",
  "abstract",
  "mnemonic",
  "core",
] as const;

/** The plain ending that joins a compound's members, by its job: the left root's own ending (compounds.md#dictionary-compounds). */
export type CompoundJoin = (typeof PLAIN_ENDINGS)[number];

/** A tail-suffix row has no join: `left + suffix`. */
export type CompoundRowJoin = CompoundJoin | "";

/** Whether a cell or a draft names a join by its job. */
export function isCompoundJoin(text: string): text is CompoundJoin {
  return PLAIN_ENDINGS.some((ending) => ending === text);
}

/** The letter a join is written with, its ending's as `inventory` spells it; nothing for a tail-suffix row. */
// default inventory: the compound list is spelled as the tree is, unless a retie names another
export function joinText(join: CompoundRowJoin, inventory: FormInventory = defaultFormInventory()): string {
  return join === "" ? "" : memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", join, inventory);
}

/** The join a letter inside a stem writes, or undefined when it is no plain ending. */
function joinOfLetter(letter: string, inventory?: FormInventory): CompoundJoin | undefined {
  return PLAIN_ENDINGS.find((ending) => joinText(ending, inventory) === letter);
}

/** A compound's stem as its parts spell it. */
export function compoundStem({ left, join, right }: { left: string; join: CompoundRowJoin; right: string }): string {
  return `${left}${joinText(join)}${right}`;
}

/** One row of data/lexicon-compounds.csv. */
export type CompoundRow = {
  /** The whole compound without its PoS letter: `left + join + right`, the join as its ending is spelled (`compoundStem`). */
  stem: string;
  /** The published root the compound starts with. */
  left: string;
  /** The ending that joins the members, by its job; empty on a tail-suffix row. */
  join: CompoundRowJoin;
  /** A published root, a two-letter extra-noun hook, or (with an empty join) a tail suffix. */
  right: string;
  /** English label of the concrete sense (`bedroom`). */
  concrete: string;
  /** English label of the abstract sense (`sanctum`); empty when the compound has none. */
  abstract: string;
  /** Learner hint built from the members (`bed + ha …`). */
  mnemonic: string;
  /** Core vocabulary: anchor of the checkpoint that introduces this stem; empty when not core. */
  core?: string;
};

export type CompoundValidationError = {
  row?: number;
  stem?: string;
  reason: string;
};

export type CompoundRetieChange = {
  row: number;
  field: "left" | "right" | "stem";
  from: string;
  to: string;
};

/** Remap published member roots and recompute `stem = left + join + right`. */
export function retieCompoundRows(
  rows: CompoundRow[],
  map: ReadonlyMap<string, string>,
): { rows: CompoundRow[]; changes: CompoundRetieChange[] } {
  const changes: CompoundRetieChange[] = [];
  const next = rows.map((row, index) => {
    const left = map.get(row.left) ?? row.left;
    // default inventory: the compound list spells its hooks as the tree does
    const right = isExtraNounHook(asSpelling(row.right), defaultFormInventory()) || isTailSuffix(row.right) ? row.right : (map.get(row.right) ?? row.right);
    const stem = compoundStem({ left, join: row.join, right });
    const rowNum = index + 2;
    if (left !== row.left) {
      changes.push({ row: rowNum, field: "left", from: row.left, to: left });
    }
    if (right !== row.right) {
      changes.push({ row: rowNum, field: "right", from: row.right, to: right });
    }
    if (stem !== row.stem) {
      changes.push({ row: rowNum, field: "stem", from: row.stem, to: stem });
    }
    if (left === row.left && right === row.right && stem === row.stem) {
      return row;
    }
    return { ...row, left, right, stem };
  });
  return { rows: next, changes };
}

/**
 * Rewrite listed tail-suffix last vowels from a vowel→shape map (CSV-learned old
 * letters) onto {@link SHAPE_VOWELS}. Recomputes `stem` and `+ suffix` in the mnemonic.
 */
export function remapTailSuffixVowels(
  rows: CompoundRow[],
  vowelToShape: ReadonlyMap<string, Shape>,
): { rows: CompoundRow[]; changes: CompoundRetieChange[] } {
  const changes: CompoundRetieChange[] = [];
  const next = rows.map((row, index) => {
    if (row.join !== "" || !isTailSuffix(row.right)) return row;
    const shape = vowelToShape.get(row.right[1]!);
    if (!shape) return row;
    const newRight = row.right[0] + SHAPE_VOWELS[shape];
    if (newRight === row.right) return row;
    const stem = compoundStem({ left: row.left, join: row.join, right: newRight });
    const rowNum = index + 2;
    changes.push({ row: rowNum, field: "right", from: row.right, to: newRight });
    if (stem !== row.stem) changes.push({ row: rowNum, field: "stem", from: row.stem, to: stem });
    const mnemonic = row.mnemonic.replaceAll(`+ ${row.right}`, `+ ${newRight}`);
    return { ...row, right: newRight, stem, mnemonic };
  });
  return { rows: next, changes };
}

export function serializeCompoundCsv(rows: CompoundRow[]): string {
  const headers = [...COMPOUND_HEADERS];
  const lines = [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => escapeCsvField(row[h] ?? "")).join(",")),
  ];
  return `${lines.join("\n")}\n`;
}

/**
 * Tail-suffix heads: a kind consonant plus a job vowel (src/root-tails.ts). No `l` / `m` (the
 * hook-compound clash) or `r` (counting wants a specific head).
 */
const SUFFIX_CONSONANTS = new Set<string>((Object.keys(KIND_LETTERS) as Kind[]).filter((kind) => !NO_SUFFIX_KINDS.has(kind)).map((kind) => KIND_LETTERS[kind]));
const SUFFIX_VOWELS = new Set<string>(Object.values(SHAPE_VOWELS));

/** A two-letter kind + job tail that heads a listed compound on a five-letter left root. */
export function isTailSuffix(right: string): boolean {
  return right.length === 2 && SUFFIX_CONSONANTS.has(right[0]!) && SUFFIX_VOWELS.has(right[1]!);
}

/** Two three-letter members: never a listed shape, since that stem is also five letters + suffix. */
function isShortPair(left: string, right: string): boolean {
  return left.length === 3 && right.length === 3;
}

/** Content roots are `V(CV)+` and not a bare single vowel (join / reviser shape). */
export function isCompoundMemberRoot(root: string): boolean {
  return isAgebenRootShape(root) && root.length >= 3;
}

export type CompoundSplit = { left: string; join: CompoundJoin; right: string };

/** Every `left + join + right` reading of an x-less stem whose members pass `isRoot`, its join and hook as `inventory` spells them. */
export function potentialCompoundSplits(
  stem: string,
  isRoot: (root: string) => boolean,
  inventory: FormInventory = defaultFormInventory(), // default inventory: the compound list is spelled as the tree is, unless a retie names another
): CompoundSplit[] {
  const splits: CompoundSplit[] = [];
  for (let i = 1; i < stem.length - 1; i++) {
    const join = joinOfLetter(stem[i]!, inventory);
    if (join === undefined) continue;
    const left = stem.slice(0, i);
    const right = stem.slice(i + 1);
    if (!isCompoundMemberRoot(left) || !isRoot(left)) continue;
    if (!isExtraNounHook(asSpelling(right), inventory) && (!isCompoundMemberRoot(right) || !isRoot(right))) continue;
    if (isShortPair(left, right)) continue;
    splits.push({ left, join, right });
  }
  return splits;
}

export function parseCompoundCsv(text: string): CompoundRow[] {
  const { headers, rows } = parseCsv(text, "data/lexicon-compounds.csv");
  if (headers.join(",") !== COMPOUND_HEADERS.join(",")) {
    throw new Error(`Unexpected compound CSV header: ${headers.join(",")}`);
  }

  const joinOf = (row: Record<string, string>): CompoundRowJoin => {
    const join = row["join"] ?? "";
    if (join !== "" && !isCompoundJoin(join)) throw new Error(`data/lexicon-compounds.csv: ${row["stem"]}: join is an ending's job, ${PLAIN_ENDINGS.join(", ")}, or empty (got ${join})`);
    return join;
  };
  return rows.map((row) => ({
    stem: row["stem"] ?? "",
    left: row["left"] ?? "",
    join: joinOf(row),
    right: row["right"] ?? "",
    concrete: row["concrete"] ?? "",
    abstract: row["abstract"] ?? "",
    mnemonic: row["mnemonic"] ?? "",
    core: row["core"] ?? "",
  }));
}

/** All published-root splits `L + join + R` that equal `stem`. */
export function factorizationsForStem(
  stem: string,
  publishedRoots: ReadonlySet<string>,
): Array<{ left: string; join: CompoundJoin; right: string }> {
  const hits: Array<{ left: string; join: CompoundJoin; right: string }> = [];
  for (let i = 1; i < stem.length - 1; i++) {
    const join = joinOfLetter(stem[i]!);
    if (join === undefined) continue;
    const left = stem.slice(0, i);
    const right = stem.slice(i + 1);
    if (!publishedRoots.has(left) || !publishedRoots.has(right)) continue;
    if (!isCompoundMemberRoot(left) || !isCompoundMemberRoot(right)) continue;
    hits.push({ left, join, right });
  }
  return hits;
}

/**
 * `publishedSenses` (lowercase concrete and abstract glosses of the published rows) lets the check
 * catch a compound that only repeats a word the lexicon already has.
 */
export function validateCompoundRows(
  rows: CompoundRow[],
  publishedRoots: ReadonlySet<string>,
  publishedSenses: ReadonlySet<string> = new Set(),
): CompoundValidationError[] {
  const errors: CompoundValidationError[] = [];
  const seenStems = new Set<string>();
  const seenSenses = new Map<string, string>();

  for (let index = 0; index < rows.length; index++) {
    const row = rows[index]!;
    const rowNum = index + 2;
    const stem = row.stem.trim();
    const left = row.left.trim();
    const right = row.right.trim();
    const { join } = row;

    if (!stem) {
      errors.push({ row: rowNum, reason: "missing stem" });
      continue;
    }

    if (seenStems.has(stem)) {
      errors.push({ row: rowNum, stem, reason: `duplicate stem ${stem}` });
    }
    seenStems.add(stem);

    const suffix = !join && isTailSuffix(right);
    if (!join && !suffix) {
      errors.push({ row: rowNum, stem, reason: `join must be ${PLAIN_ENDINGS.join(", ")} (got (empty))` });
    }

    const expected = compoundStem({ left, join, right });
    if (stem !== expected) {
      errors.push({
        row: rowNum,
        stem,
        reason: `stem must equal left+join+right (${expected})`,
      });
    }

    if (!publishedRoots.has(left)) {
      errors.push({ row: rowNum, stem, reason: `left root not published: ${left}` });
    }
    if (!isCompoundMemberRoot(left)) {
      errors.push({ row: rowNum, stem, reason: `left is not a content root: ${left}` });
    }

    // default inventory: the compound list spells its hooks as the tree does
    const hookRight = isExtraNounHook(asSpelling(right), defaultFormInventory());
    if (suffix) {
      if (left.length !== 5) {
        errors.push({ row: rowNum, stem, reason: `a tail suffix takes a five-letter left root (got ${left})` });
      }
    } else if (hookRight) {
      if (join !== ENDING.concrete && join !== ENDING.abstract) {
        errors.push({
          row: rowNum,
          stem,
          reason: `hook compound join must be ${ENDING.concrete} or ${ENDING.abstract} (got ${join})`,
        });
      }
    } else {
      if (!publishedRoots.has(right)) {
        errors.push({ row: rowNum, stem, reason: `right root not published: ${right}` });
      }
      if (!isCompoundMemberRoot(right)) {
        errors.push({ row: rowNum, stem, reason: `right is not a content root: ${right}` });
      }
      if (isShortPair(left, right)) {
        errors.push({ row: rowNum, stem, reason: "3 + join + 3 is not a listed shape (use a tail suffix or a five-letter member)" });
      }
    }

    if (publishedRoots.has(stem)) {
      errors.push({ row: rowNum, stem, reason: "stem is already a published simple root" });
    }

    if (!hookRight && !suffix) {
      const factorizations = factorizationsForStem(stem, publishedRoots);
      if (factorizations.length === 0) {
        errors.push({ row: rowNum, stem, reason: "no legal published-root factorization" });
      } else if (factorizations.length > 1) {
        const alts = factorizations.map((f) => `${f.left}+${joinText(f.join)}+${f.right}`).join(", ");
        errors.push({ row: rowNum, stem, reason: `ambiguous factorization (${alts})` });
      } else {
        const only = factorizations[0]!;
        if (only.left !== left || only.join !== join || only.right !== right) {
          errors.push({
            row: rowNum,
            stem,
            reason: `declared parts do not match unique factorization (${only.left}+${joinText(only.join)}+${only.right})`,
          });
        }
      }
    }

    if (left && left === right) {
      errors.push({ row: rowNum, stem, reason: `left and right are the same root (${left})` });
    }

    if (!row.concrete.trim()) {
      errors.push({ row: rowNum, stem, reason: "missing literal gloss" });
    }
    if (!row.mnemonic.trim()) {
      errors.push({ row: rowNum, stem, reason: "missing mnemonic" });
    }

    for (const sense of [row.concrete, row.abstract]) {
      const key = sense.trim().toLowerCase();
      if (!key) continue;
      if (publishedSenses.has(key)) {
        errors.push({ row: rowNum, stem, reason: `gloss "${key}" is already a published sense` });
      }
      const earlier = seenSenses.get(key);
      if (earlier && earlier !== stem) {
        errors.push({ row: rowNum, stem, reason: `gloss "${key}" is already the sense of ${earlier}` });
      }
      seenSenses.set(key, stem);
    }
  }

  return errors;
}
