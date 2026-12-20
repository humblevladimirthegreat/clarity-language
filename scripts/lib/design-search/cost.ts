/**
 * The cost of a design (docs/meta/design-search.md#cost): its terms, compared in a fixed order and never summed. A design is the
 * grammar rows and the inventories' spellings by set and job; a candidate is a respelling of members by job and a row
 * change, counted by the same function as its base, and against the base's paradigms (dimensions.ts). The speaker and
 * listener cost weigh each member by its rate (frequency.ts), and a move is robust only when it stays an improvement at
 * every estimate's `low` and `high`.
 */
import { readFileSync } from "node:fs";

import { FORM_TABLES, formsByJob } from "../../../src/forms/tables.js";
import { DATA_FORMS } from "../../../src/grammar/data-forms.generated.js";
import { GRAMMAR_FILES } from "../../../src/grammar/index.js";
import { MEMBER } from "../../../src/grammar/expand.js";
import { familyOf } from "../../../src/grammar/render-reserved.js";
import { membersOf } from "../../../src/grammar/sets.generated.js";
import type { ConstructionRow, GrammarFile, Slot } from "../../../src/grammar/types.js";
import { loadParadigmBlocks } from "../../../src/english-helper/load.js";
import { grammarExceptions, type GrammarException } from "../../grammar-exceptions.js";
import { familyRuleCounts } from "./count-rows.js";
import { departures, familyDimensions } from "./dimensions.js";
import { keylessMembers, memberKeys, memberRate, treeRates, FREQUENCY_FILE, type Estimate, type RateTable } from "./frequency.js";

/** The terms a design is ranked by, in the order they are compared: the learner's three, then the speaker's. */
export const RANKED_TERMS = ["exceptions", "rules", "inventory", "speaker"] as const;
export type RankedTerm = (typeof RANKED_TERMS)[number];
/** The terms that are reported and rank nothing. */
export const REPORTED_TERMS = ["listener", "singability"] as const;
export type ReportedTerm = (typeof REPORTED_TERMS)[number];
export type Terms = Record<RankedTerm | ReportedTerm, number>;

/** The first line of every cost report: what the speaker and listener cost are weighed by. */
export function frequencyNote(table: RateTable, sets: Iterable<string>): string {
  const keyed = table.rates.size - table.byBand.length;
  return `Speaker and listener cost weigh each form by its job's rate in ${FREQUENCY_FILE}: ${keyed} keys estimated, ${table.byBand.length} estimated by band, ${keylessMembers(sets)} forms with no key at the median (${table.fallback}).`;
}

/** Two decimals, so a sum of rates compares equal when it is. */
const round = (n: number): number => Math.round(n * 100) / 100;

/** The grammar files and each inventory set's spellings by job. */
export type Design = { files: readonly GrammarFile[]; sets: ReadonlyMap<string, ReadonlyMap<string, string>> };

/** What each term is made of, so a line can say where its count comes from. */
export type Parts = {
  listed: number;
  traitDiffs: number;
  unpredicted: number;
  departures: number;
  rows: number;
  wordRules: number;
  predicates: number;
  closedWords: number;
  pairings: number;
};

export type Cost = { name: string; searchable: boolean; terms: Terms; parts: Parts };

/** A reading change a candidate declares (docs/meta/design-search.md#oracle): a sentence, as the base spells it, and the verdict it is to get. */
export type Declared = { verdict: "changed" | "lost" | "gained"; text: string };

/**
 * A candidate as `--candidate` and `engine-diff --forms` read it: members respelled by set and job, rows removed by id
 * and added to a file, and the reading changes it declares.
 */
export type Candidate = {
  name: string;
  trade?: Record<string, Record<string, string>>;
  rows?: { remove?: string[]; add?: { file: string; row: ConstructionRow }[] };
  declare?: Declared[];
};

/** The letter sheets whose forms are already taught as letter and vowel meanings. */
const LETTER_SHEETS: readonly string[] = ["vowels.md", "consonants.md"];

/** The design in the tree: every grammar file, and every inventory set but the `form.*` parts no row names. */
export function treeDesign(): Design {
  const sets = new Map<string, Map<string, string>>();
  for (const [set, byJob] of Object.entries(DATA_FORMS)) sets.set(set, new Map(Object.entries(byJob)));
  for (const table of FORM_TABLES) if (!table.name.startsWith("form.")) sets.set(table.name, new Map(Object.entries(formsByJob(table))));
  return { files: GRAMMAR_FILES, sets };
}

/** Reads and checks a candidate file. */
export function readCandidate(path: string): Candidate {
  return checkedCandidate(JSON.parse(readFileSync(path, "utf8")), path);
}

/** Checks a candidate read from JSON, `where` naming it in an error: a file, or the entry of a file that holds it. */
export function checkedCandidate(json: unknown, where: string): Candidate {
  const value = json as Candidate;
  if (!value || typeof value !== "object" || typeof value.name !== "string" || !value.name) throw new Error(`${where}: a candidate needs a "name"`);
  for (const d of value.declare ?? []) {
    if (!["changed", "lost", "gained"].includes(d.verdict) || typeof d.text !== "string") throw new Error(`${where}: a declared change needs a "verdict" of changed, lost or gained and a "text"`);
  }
  return value;
}

/** The design with the candidate applied: each traded member respelled, each removed row gone, each added row in its file. */
export function applyCandidate(base: Design, candidate: Candidate): Design {
  const sets = new Map([...base.sets].map(([set, byJob]) => [set, new Map(byJob)]));
  for (const [set, byJob] of Object.entries(candidate.trade ?? {})) {
    const members = sets.get(set);
    if (!members) throw new Error(`candidate ${candidate.name}: no inventory set ${set}`);
    for (const [job, form] of Object.entries(byJob)) {
      if (!members.has(job)) throw new Error(`candidate ${candidate.name}: set ${set} has no job ${job}`);
      members.set(job, form);
    }
  }
  const remove = new Set(candidate.rows?.remove ?? []);
  const found = new Set<string>();
  const files = base.files.map((file) => {
    const add = (candidate.rows?.add ?? []).filter((a) => a.file === file.file).map((a) => a.row);
    const kept = (file.constructions ?? []).filter((row) => (remove.has(row.id) ? (found.add(row.id), false) : true));
    return add.length || kept.length !== (file.constructions ?? []).length ? { ...file, constructions: [...kept, ...add] } : file;
  });
  const missing = [...remove].filter((id) => !found.has(id));
  if (missing.length) throw new Error(`candidate ${candidate.name}: no written row ${missing.join(", ")}`);
  const unknown = (candidate.rows?.add ?? []).filter((a) => !base.files.some((f) => f.file === a.file));
  if (unknown.length) throw new Error(`candidate ${candidate.name}: no grammar file ${unknown.map((a) => a.file).join(", ")}`);
  return { files, sets };
}

/** Syllables of a spelling: one per vowel letter, and one per `l` with no vowel beside it (the syllabic `l`). */
export function syllables(form: string): number {
  const vowel = (ch: string | undefined) => ch !== undefined && "aeiou".includes(ch);
  let n = 0;
  for (let k = 0; k < form.length; k++) if (vowel(form[k]) || (form[k] === "l" && !vowel(form[k - 1]) && !vowel(form[k + 1]))) n++;
  return n;
}

/** A spelling as letters, `th` one letter. */
const letters = (form: string): string[] => form.match(/th|./g) ?? [];

/** Whether two spellings are one letter apart: one letter changed, added or dropped. */
export function oneApart(a: string, b: string): boolean {
  const x = letters(a);
  const y = letters(b);
  if (Math.abs(x.length - y.length) > 1 || a === b) return false;
  let i = 0;
  while (i < x.length && i < y.length && x[i] === y[i]) i++;
  return x.slice(i + (x.length >= y.length ? 1 : 0)).join("") === y.slice(i + (y.length >= x.length ? 1 : 0)).join("");
}

/** Consonant clusters in a spelling: two consonant letters in a row, `th` one letter. */
export function clusters(form: string): number {
  const ls = letters(form);
  let n = 0;
  for (let k = 1; k < ls.length; k++) if (!"aeiou".includes(ls[k]!) && !"aeiou".includes(ls[k - 1]!)) n++;
  return n;
}

/** Every form a letter cheat sheet's tables write in backticks: a member spelled so is no new pairing. */
export function letterSheetForms(): Set<string> {
  const forms = new Set<string>();
  for (const block of loadParadigmBlocks()) {
    if (!LETTER_SHEETS.includes(block.sheet.replace(/^.*\//, ""))) continue;
    for (const row of block.rows) for (const m of `${row.line ?? ""} ${row.lean}`.matchAll(/`-?([a-z]+)-?`/g)) forms.add(m[1]!);
  }
  return forms;
}

/** The set each slot of a row names, the partner's and the count's included. */
function setsNamed(row: ConstructionRow): string[] {
  const slots: (Slot | undefined)[] = [...(row.slots ?? []), row.partner?.slot, row.count?.slot];
  return slots.flatMap((s) => (s?.set ? [s.set] : []));
}

/** A set row's member the row does not predict, and whether it has a row of its own or only a `to`. */
export type UnpredictedCell = { row: string; set: string; member: string; ownRow: boolean };

/** A set row's members the row does not predict: written out under a member id, or given a `to` of their own. */
export function unpredictedCells(file: GrammarFile): UnpredictedCell[] {
  const rows = file.constructions ?? [];
  const ids = new Set(rows.map((r) => r.id));
  const out: UnpredictedCell[] = [];
  for (const row of rows) {
    if (!row.eachMember) continue;
    const set = row.slots?.find((s) => s.set !== undefined && s.root === undefined)?.set;
    if (!set) throw new Error(`grammar row ${row.id}: eachMember, but no slot names a set`);
    const own = new Set(Object.keys(row.reads?.toByMember ?? {}));
    const memberId = (member: string) => (row.memberId ? row.memberId.split(MEMBER).join(member) : `${row.id}.${member}`);
    for (const member of membersOf(set)) if (own.has(member) || ids.has(memberId(member))) out.push({ row: row.id, set, member, ownRow: ids.has(memberId(member)) });
  }
  return out;
}

/** A trait key where a member row's traits differ from its family's. */
export type TraitDiff = { family: string; member: string; key: string };

/** Trait keys where a member row's traits differ from its family's. */
export function traitDiffs(file: GrammarFile): TraitDiff[] {
  const out: TraitDiff[] = [];
  for (const family of file.families ?? []) {
    for (const member of family.members ?? []) {
      for (const [key, value] of Object.entries(member.traits ?? {})) {
        if (JSON.stringify(value) !== JSON.stringify((family.traits as unknown as Record<string, unknown>)[key])) out.push({ family: family.family, member: member.id, key });
      }
    }
  }
  return out;
}

const ZERO_PARTS: Parts = { listed: 0, traitDiffs: 0, unpredicted: 0, departures: 0, rows: 0, wordRules: 0, predicates: 0, closedWords: 0, pairings: 0 };

/** The entries of grammar exceptions the cost counts: an exception the list writes twice (the same row, place and words) is one line of the page, and counts once. */
export function listedExceptions(files: readonly GrammarFile[]): GrammarException[] {
  const seen = new Set<string>();
  return grammarExceptions(files).filter((e) => {
    const key = [e.kind, e.site, e.file, e.row, e.what].join("\u0000");
    return seen.has(key) ? false : (seen.add(key), true);
  });
}

/** The inventory sets each family's rows name in a slot, a partner or a count: the sets its inventory and speaker terms count. */
export function namedSets(design: Design): Map<string, Set<string>> {
  const named = new Map<string, Set<string>>();
  for (const file of design.files) {
    const fam = familyOf({ file: file.file } as GrammarFile);
    const sets = named.get(fam) ?? (named.set(fam, new Set()), named.get(fam)!);
    for (const row of file.constructions ?? []) for (const set of setsNamed(row)) if (design.sets.has(set)) sets.add(set);
  }
  return named;
}

/** The inventory, speaker, listener and singability counts of some sets. */
export function setTerms(design: Design, sets: Iterable<string>, taught: ReadonlySet<string>, table: RateTable): Pick<Parts, "closedWords" | "pairings"> & Pick<Terms, "speaker" | "listener" | "singability"> {
  const out = { closedWords: 0, pairings: 0, speaker: 0, listener: 0, singability: 0 };
  const keys = memberKeys();
  for (const set of sets) {
    const members = [...(design.sets.get(set) ?? [])].map(([job, form]) => ({ form, rate: memberRate(table, keys.get(set)?.get(job)) }));
    for (const { form, rate } of members) {
      if (set.startsWith("closed.")) out.closedWords++;
      else if (!taught.has(form)) out.pairings++;
      out.speaker += syllables(form) * rate;
      out.singability += clusters(form);
    }
    for (let i = 0; i < members.length; i++) for (let j = i + 1; j < members.length; j++) if (oneApart(members[i]!.form, members[j]!.form)) out.listener += members[i]!.rate + members[j]!.rate;
  }
  return { ...out, speaker: round(out.speaker), listener: round(out.listener) };
}

/**
 * The cost of a design, for the whole language and for each family (`familyOf`), families sorted by name, its speaker
 * and listener cost weighed by `table`. Departures are counted against the paradigms of `base` (the design itself
 * when it is the base), each paradigm once in the whole-language line.
 */
export function designCost(design: Design, table: RateTable = treeRates(), base: Design = design): { whole: Cost; families: Cost[] } {
  const taught = letterSheetForms();
  const famOf = (path: string) => familyOf({ file: path } as GrammarFile);
  const parts = new Map<string, Parts>();
  const named = namedSets(design);
  const searchable = new Set<string>();
  const partOf = (fam: string) => parts.get(fam) ?? (parts.set(fam, { ...ZERO_PARTS }), parts.get(fam)!);
  for (const file of design.files) {
    const fam = famOf(file.file);
    const p = partOf(fam);
    p.traitDiffs += traitDiffs(file).length;
    p.unpredicted += unpredictedCells(file).length;
    if (named.get(fam)!.size || (file.constructions ?? []).some((r) => r.eachMember) || (file.families ?? []).some((f) => f.traits || f.members?.some((m) => m.traits))) searchable.add(fam);
  }
  const paradigmDepartures = new Map<string, number>();
  for (const f of familyDimensions(base)) {
    for (const paradigm of f.paradigms) {
      const n = paradigmDepartures.get(paradigm.name) ?? departures(paradigm, design).members.length;
      paradigmDepartures.set(paradigm.name, n);
      partOf(f.family).departures += n;
    }
  }
  for (const e of listedExceptions(design.files)) partOf(famOf(e.file)).listed++;
  const ruleCounts = familyRuleCounts(design.files);
  for (const [fam, r] of ruleCounts) Object.assign(partOf(fam), { rows: r.rows, wordRules: r.wordRules, predicates: r.predicates.size });
  const cost = (name: string, p: Parts, sets: Iterable<string>, isSearchable: boolean): Cost => {
    const s = setTerms(design, sets, taught, table);
    const unpredicted = isSearchable ? p.traitDiffs + p.unpredicted + p.departures : 0;
    const all = { ...p, closedWords: s.closedWords, pairings: s.pairings };
    const terms: Terms = { exceptions: p.listed + unpredicted, rules: p.rows + p.wordRules + p.predicates, inventory: s.closedWords + s.pairings, speaker: s.speaker, listener: s.listener, singability: s.singability };
    return { name, searchable: isSearchable, terms, parts: all };
  };
  const families = [...parts].sort(([a], [b]) => a.localeCompare(b)).map(([fam, p]) => cost(fam, p, named.get(fam) ?? [], searchable.has(fam)));
  const total = { ...ZERO_PARTS };
  for (const f of families) for (const k of ["listed", "traitDiffs", "unpredicted", "rows", "wordRules"] as const) total[k] += f.searchable || (k !== "traitDiffs" && k !== "unpredicted") ? f.parts[k] : 0;
  total.predicates = new Set([...ruleCounts.values()].flatMap((r) => [...r.predicates])).size;
  total.departures = [...paradigmDepartures.values()].reduce((a, b) => a + b, 0);
  return { whole: cost("whole language", total, design.sets.keys(), true), families };
}

export type Verdict = { verdict: "improvement" | "trade" | "worse" | "same"; term?: RankedTerm; by?: number };

/**
 * The design's rule: the ranked terms in order, the first that differs deciding. Lower there is an improvement, ranked
 * by that term and how much it drops; higher there with a later term lower is a trade; higher with none lower is worse.
 */
export function verdictOf(before: Terms, after: Terms): Verdict {
  const first = RANKED_TERMS.find((t) => after[t] !== before[t]);
  if (!first) return { verdict: "same" };
  const by = after[first] - before[first];
  if (by < 0) return { verdict: "improvement", term: first, by };
  const lowered = RANKED_TERMS.slice(RANKED_TERMS.indexOf(first) + 1).find((t) => after[t] < before[t]);
  return lowered ? { verdict: "trade", term: lowered, by: after[lowered] - before[lowered] } : { verdict: "worse", term: first, by };
}

export type Robustness = { robust: boolean; verdicts: Record<Estimate, Verdict> };

/**
 * Whether a move stays an improvement with every estimate it reads at its median, at its `low` and again at its `high`
 * (docs/meta/design-search.md#frequency). `score` gives the terms before and after the move under one rate table.
 */
export function robustness(score: (table: RateTable) => { before: Terms; after: Terms }, tables: Record<Estimate, RateTable>): Robustness {
  const verdicts = {} as Record<Estimate, Verdict>;
  for (const which of ["rate", "low", "high"] as const) {
    const { before, after } = score(tables[which]);
    verdicts[which] = verdictOf(before, after);
  }
  return { robust: Object.values(verdicts).every((v) => v.verdict === "improvement"), verdicts };
}

/** A candidate's robustness against its base, each scored whole under the tree's median, lowest and highest rates. */
export function candidateRobustness(base: Design, after: Design): Robustness {
  const tables = { rate: treeRates("rate"), low: treeRates("low"), high: treeRates("high") };
  return robustness((t) => ({ before: designCost(base, t).whole.terms, after: designCost(after, t, base).whole.terms }), tables);
}
