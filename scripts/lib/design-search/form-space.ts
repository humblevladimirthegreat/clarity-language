/**
 * The form space (docs/meta/design-search.md#form-space): a generated model of the closed forms, from three things only:
 * the inventories, the reservation rows, and the base parser's verdict on each spelling. A cell is one spelling of one
 * set in one position, split into its letter, its vowels and its ending; its state is live, open, closed, taken or free.
 * The parser is asked, never read: a cell's spelling is put where a live member of its set stands in an accept witness
 * of a row that names the set, and the witness is parsed, one batch per family.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { expandFiles } from "../../../src/grammar/expand.js";
import { familyOf, reservedEntries, type ReservedEntry } from "../../../src/grammar/render-reserved.js";
import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { setsBehind } from "../../../src/forms/job-lists.js";
import { membersByJob, perInventory, type FormInventory } from "../../../src/forms/inventory.js";
import { parseCompoundCsv } from "../../../src/lexicon-compounds.js";
import { parsePublishedCsv } from "../../../src/lexicon-search.js";
import { tryParse } from "../../../src/parse/index.js";
import { REPO_ROOT } from "../../../src/repo-paths.js";
import type { Design } from "./cost.js";
import { keyBands, memberKeys, memberRate, type RateTable } from "./frequency.js";
import { bareWord, treeAlphabet } from "./letters.js";

/** The five states of a cell, in the order a cell takes the first that holds. */
export const CELL_STATES = ["live", "closed", "open", "taken", "free"] as const;
export type CellState = (typeof CELL_STATES)[number];

/** The three exponents a spelling is split into. */
export const EXPONENTS = ["letter", "vowels", "ending"] as const;
export type Exponent = (typeof EXPONENTS)[number];
export type Exponents = Record<Exponent, string>;

/**
 * Where a cell sits, read off the frame that placed its set's members: a whole word, after a word's letter to its end
 * (an overlay's sense form, a restrictor's series and ending), between a word's letter and its ending (a join word's
 * series), or at a word's end (an ending).
 */
export const PLACES = ["word", "afterLetter", "middle", "ending"] as const;
export type Place = (typeof PLACES)[number];

export type Cell = {
  family: string;
  set: string;
  /** The place, and for a part after a word's letter the letter the frame's word starts with (`afterLetter:th`). */
  position: string;
  spelling: string;
  state: CellState;
  /** A live cell's job, keys, band and rate. */
  job?: string;
  keys?: string[];
  band?: string;
  rate?: number;
  /** An open or closed cell's reservation row, and a closed row's decision. */
  row?: string;
  decision?: string;
  /** What made a taken cell taken: `parser`, or the lexicon row it collides with. */
  takenBy?: string;
  /** The lexicon row whose stem the spelling is before its ending ({@link hostRow}), for a live or a taken cell. */
  host?: string;
  /** The frame's witness with the cell's spelling in it: the sentence the parser was asked about. */
  probe: string;
} & Exponents;

/** One set's space in a family: its cells, or why it has none. */
export type SetSpace = { family: string; set: string; position?: string; frame?: string; cells: Cell[]; why?: string };

/**
 * A spelling's letters split into its letter (the consonants before the first vowel), its ending (the consonants after
 * the last) and its vowels (what lies between: the vowels, with any consonant inside, as in an overlay's `uge`). One
 * with no vowel is all letter.
 */
export function splitLetters(ls: readonly string[]): Exponents {
  const { isVowel } = treeAlphabet();
  const first = ls.findIndex(isVowel);
  if (first < 0) return { letter: ls.join(""), vowels: "", ending: "" };
  const last = ls.findLastIndex(isVowel);
  return { letter: ls.slice(0, first).join(""), vowels: ls.slice(first, last + 1).join(""), ending: ls.slice(last + 1).join("") };
}

/** A spelling's exponents ({@link splitLetters}); undefined for one not written in the alphabet (letters.ts). */
export function splitForm(form: string): Exponents | undefined {
  const { lettersOf, spells } = treeAlphabet();
  return spells(form) ? splitLetters(lettersOf(form)) : undefined;
}

/** The sets a row names anywhere in it: a slot's, a partner's, a count's, a template position's, an exception's; for a job list, the sets it is of. */
export function setsNamed(row: ConstructionRow): string[] {
  const out = new Set<string>();
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) for (const v of value) walk(v);
    else if (value && typeof value === "object") {
      for (const [k, v] of Object.entries(value)) {
        if (k === "set" && typeof v === "string") for (const set of setsBehind(v)) out.add(set);
        else if (k !== "accept" && k !== "reject") walk(v);
      }
    }
  };
  walk(row);
  return [...out];
}

const searchedIn = perInventory((inventory): ReadonlySet<string> => new Set(Object.keys(inventory.sets).filter((set) => !set.startsWith("form."))));

/** The sets the search searches and the inventory term counts: every set of the design's inventory but the `form.*` parts. */
export function searchedSets(design: Design): ReadonlySet<string> {
  return searchedIn(design.inventory);
}

/** The sets of `among` (default the searched ones) each family's rows name, families sorted by name. */
export function familySets(design: Design, among: ReadonlySet<string> = searchedSets(design)): Map<string, string[]> {
  const out = new Map<string, Set<string>>();
  for (const file of design.files) {
    const fam = familyOf(file);
    const sets = out.get(fam) ?? (out.set(fam, new Set()), out.get(fam)!);
    for (const row of file.constructions ?? []) for (const set of setsNamed(row)) if (among.has(set)) sets.add(set);
  }
  return new Map([...out].sort(([a], [b]) => a.localeCompare(b)).map(([f, s]) => [f, [...s].sort()]));
}

const textOf = (a: string | { text: string }): string => (typeof a === "string" ? a : a.text);

/** Where a member's spelling sits in a word: the text before it and after it, or undefined when it sits at no place. */
export function placeIn(word: string, member: string, place: Place): { lead: string; trail: string } | undefined {
  const s = splitForm(word);
  if (!s) return undefined;
  if (place === "word") return word === member ? { lead: "", trail: "" } : undefined;
  if (place === "afterLetter") return s.letter && word === s.letter + member ? { lead: s.letter, trail: "" } : undefined;
  if (place === "middle") return s.letter && s.vowels === member ? { lead: s.letter, trail: s.ending } : undefined;
  if (!word.endsWith(member)) return undefined;
  const lead = word.slice(0, word.length - member.length);
  const { isVowel, lettersOf } = treeAlphabet();
  return isVowel(lettersOf(lead).at(-1)) ? { lead, trail: "" } : undefined;
}

/** A frame: a witness, the index of the word a member stands in, and what is around the member in that word. */
export type Frame = { witness: string; word: number; member: string; place: Place; lead: string; trail: string };

/** The frame's witness with `spelling` where its member stands. */
export function framed(frame: Frame, spelling: string): string {
  const words = frame.witness.split(" ");
  const w = words[frame.word]!;
  const core = bareWord(w);
  const at = w.indexOf(core);
  words[frame.word] = w.slice(0, at) + frame.lead + spelling + frame.trail + w.slice(at + core.length);
  return words.join(" ");
}

/**
 * The first frame of a set: the accept witnesses of the rows that name it, in row order, each word tried against each
 * member in the order of {@link PLACES}, and kept only when the witness parses as it stands.
 */
export function findFrame(rows: readonly ConstructionRow[], set: string, members: readonly string[], parses: (text: string) => boolean = (t) => tryParse(t) !== undefined): Frame | undefined {
  const byLength = [...members].sort((a, b) => b.length - a.length);
  for (const place of PLACES) {
    for (const row of rows) {
      if (row.status !== "allowed" || !setsNamed(row).includes(set)) continue;
      for (const accept of row.accept ?? []) {
        const witness = textOf(accept);
        const words = witness.split(" ");
        for (let i = 0; i < words.length; i++) {
          for (const member of byLength) {
            const at = placeIn(bareWord(words[i]!), member, place);
            if (at && parses(witness)) return { witness, word: i, member, place, ...at };
          }
        }
      }
    }
  }
  return undefined;
}

/** The vowels of the vowel series, single and stacked. */
function seriesVowels(inventory: FormInventory): string[] {
  return Object.values(membersByJob(inventory, "form.vowelSeries"));
}

/**
 * The spellings of a set's space: each letter, each vowels and each ending its members spell, crossed; where every
 * member's vowels are of the vowel series, the vowels range over the whole series.
 */
export function spaceSpellings(members: readonly string[], inventory: FormInventory): string[] {
  const parts = members.map(splitForm).filter((p): p is Exponents => p !== undefined);
  const uniq = (k: Exponent) => [...new Set(parts.map((p) => p[k]))].sort();
  const series = seriesVowels(inventory);
  const vowels = parts.every((p) => series.includes(p.vowels)) ? series : uniq("vowels");
  const out = new Set<string>();
  for (const letter of uniq("letter")) for (const v of vowels) for (const ending of uniq("ending")) if (v) out.add(letter + v + ending);
  for (const m of members) if (splitForm(m)) out.add(m);
  return [...out].sort();
}

/** The lexicon's stems: each published root and each dictionary compound, with its row's English. */
export function lexiconStems(): Map<string, string> {
  const out = new Map<string, string>();
  for (const r of parsePublishedCsv(readFileSync(join(REPO_ROOT, "data/lexicon-published.csv"), "utf8"))) out.set(r.root, `root ${r.root} (${r.concrete})`);
  for (const r of parseCompoundCsv(readFileSync(join(REPO_ROOT, "data/lexicon-compounds.csv"), "utf8"))) out.set(r.stem, `compound ${r.stem} (${r.concrete})`);
  return out;
}

/**
 * The lexicon row a spelling is hosted on: the stem before its ending, as an overlay sense or a pronoun is spelled
 * (`avel` on *ave*). None for a spelling that is a stem itself.
 */
export function hostRow(spelling: string, stems: ReadonlyMap<string, string>): string | undefined {
  const ending = splitForm(spelling)?.ending;
  return ending && !stems.has(spelling) ? stems.get(spelling.slice(0, -ending.length)) : undefined;
}

/** The lexicon row a spelling collides with: a stem, or a stem and an ending. */
export function lexiconCollision(spelling: string, stems: ReadonlyMap<string, string>): string | undefined {
  return stems.get(spelling) ?? hostRow(spelling, stems);
}

/** The reservation row whose reject witnesses spell the probe or the bare spelling, a closed row before an open one. */
function reservationOf(entries: readonly ReservedEntry[], spelling: string, probe: string): ReservedEntry | undefined {
  const strip = (t: string) => t.trim().replace(/[.!?]$/, "");
  const names = (e: ReservedEntry) => e.spellings.some((w) => strip(w) === strip(probe) || strip(w) === spelling);
  return entries.find((e) => e.status === "closed" && names(e)) ?? entries.find((e) => e.status === "open" && names(e));
}

let keyCache: { keys: ReturnType<typeof memberKeys>; bands: ReturnType<typeof keyBands> } | undefined;
/** The tree's member keys and key bands, read once a process: they come from the rows, which a run never changes. */
function treeKeys(): NonNullable<typeof keyCache> {
  keyCache ??= { keys: memberKeys(), bands: keyBands() };
  return keyCache;
}

/** What the space needs beside the design: the parser, the frequency table and the lexicon, so a test can pass its own. */
export type SpaceOptions = {
  parses?: (text: string) => boolean;
  table: RateTable;
  stems?: ReadonlyMap<string, string>;
  /** The member keys and key bands, where not the tree's. */
  keys?: { keys: ReturnType<typeof memberKeys>; bands: ReturnType<typeof keyBands> };
  /** Spellings to add to a set's space, by set: a candidate's new spellings. */
  extra?: Readonly<Record<string, readonly string[]>>;
};

/** The space of one family: each set its rows name, with its frame and its cells. */
export function familySpace(design: Design, family: string, options: SpaceOptions): SetSpace[] {
  const parses = options.parses ?? ((t: string) => tryParse(t) !== undefined);
  const stems = options.stems ?? lexiconStems();
  const files = design.files.filter((f: GrammarFile) => familyOf(f) === family);
  const rows = expandFiles(files).flatMap((f) => f.constructions ?? []);
  const entries = reservedEntries(files);
  const { keys, bands } = options.keys ?? treeKeys();
  const out: SetSpace[] = [];
  for (const set of familySets(design).get(family) ?? []) {
    const byJob = membersByJob(design.inventory, set);
    const jobOf = new Map<string, string>(Object.entries(byJob).map(([job, form]) => [form, job]));
    const members = Object.values(byJob);
    if (!members.some((m) => splitForm(m))) {
      out.push({ family, set, cells: [], why: "its members are not spelled with letters" });
      continue;
    }
    const frame = findFrame(rows, set, members, parses);
    if (!frame) {
      out.push({ family, set, cells: [], why: "no accept witness of its rows spells a member" });
      continue;
    }
    const position = frame.place === "word" || frame.place === "ending" ? frame.place : `${frame.place}:${frame.lead}`;
    const spellings = [...new Set([...spaceSpellings(members, design.inventory), ...(options.extra?.[set] ?? []).filter((f) => splitForm(f))])].sort();
    const cells = spellings.map((spelling): Cell => {
      const probe = framed(frame, spelling);
      const cell: Cell = { family, set, position, spelling, state: "free", probe, ...splitForm(spelling)! };
      const host = hostRow(spelling, stems);
      const job = jobOf.get(spelling);
      if (job !== undefined) {
        const k = keys.get(set)?.get(job);
        Object.assign(cell, { state: "live", job, keys: k ?? [], rate: memberRate(options.table, k) });
        const band = (k ?? []).map((key) => bands.get(key)).find((b) => b && b !== "none");
        if (band) cell.band = band;
        if (host) cell.host = host;
        return cell;
      }
      const reserved = reservationOf(entries, spelling, probe);
      if (reserved) {
        cell.state = reserved.status;
        cell.row = reserved.id;
        if (reserved.decision) cell.decision = reserved.decision;
        return cell;
      }
      const lexicon = lexiconCollision(spelling, stems);
      if (lexicon) return { ...cell, state: "taken", takenBy: lexicon, ...(host ? { host } : {}) };
      if (parses(probe)) return { ...cell, state: "taken", takenBy: "parser" };
      return cell;
    });
    out.push({ family, set, position, frame: framed(frame, frame.member), cells });
  }
  return out;
}
