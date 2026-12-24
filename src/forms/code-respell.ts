/**
 * Words built in codes, spelled once (grammar-tables.md#forms-drill): the glosser's index and the realizer build each
 * word as a sequence of codes, each with its part (built.ts), and gloss it under the code tables (`codeTables`); one
 * step, the respeller's word step (`spellSequence`, respell.ts), then writes it as the tables' inventory spells it
 * (`spellBuilt`). The respeller's inventory comes from the tables' `FormInventory` by the parts of
 * the code table (`CODE_TABLE`, code-table.ts), so a part a trade moves needs no edit at any builder. Uses no Node API:
 * the site bundles the glosser and the realizer (code-layout.md#browser-entries).
 */
import { invariant } from "../assert.js";
import type { CompoundRow } from "../lexicon-compounds.js";
import type { OverlayRow, PublishedRow } from "../lexicon-search.js";
import { createClassifyTablesFromRows, overlayPrefix, type ClassifyTables } from "../parse/classify.js";
import { CODE_TABLE } from "./code-table.js";
import { stemParts } from "./series-parts.js";
import { memberSpelling, memberText } from "./set-jobs.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { isParseRejection } from "../parse/try-parse.js";
import { overlaySetOf, readCode } from "./word-codes.js";
import { builtText, type BuiltWord } from "./built.js";
import { defaultFormInventory, membersByJob, type FormInventory, codesByJob, codeText, defaultSpelling, holdsCodes } from "./inventory.js";
import { UnspelledWord } from "./parts.js";
import { DEFAULT_INVENTORY, isDefaultInventory, resumeOnStem, spellSequence, stemOf, type Inventory, type TradeSlot } from "./respell.js";

/** The role letters' codes, each a word's first letter (form.roleLetter). */
const roleCodes = (): string[] => Object.values(codesByJob("form.roleLetter")).map(codeText);

/** The members of `set` that `inventory` spells otherwise than the tree, each as `[code, written]`. */
function movedMembers(set: string, inventory: FormInventory): [string, string][] {
  if (!Object.hasOwn(inventory.sets, set) || !holdsCodes(set)) return [];
  const spelled = membersByJob(inventory, set);
  return Object.entries(codesByJob(set)).flatMap(([job, code]): [string, string][] => {
    const written = Object.hasOwn(spelled, job) ? spelled[job]! : undefined;
    return written === undefined || written === defaultSpelling(code) ? [] : [[codeText(code), written]];
  });
}

/** A `/th/` sense form `inventory` spells, as a holder's host is written: its stem, and its ending as its code (`hostGradeOf`, word-codes.ts). */
function hostSpelling(written: string, inventory: FormInventory): string {
  const parts = stemParts(written, inventory);
  invariant(parts, () => `inventory ${inventory.name}: the sense form ${written} is no stem and one-letter ending`);
  return `${parts.stem}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", parts.ending)}`;
}

/** The resume of a linker `word` that `inventory` spells: its stem on the resume ending; undefined for one that is a resume itself, or no stem and ending. */
function linkerResume(word: string, inventory: FormInventory): string | undefined {
  const parts = stemParts(word, inventory);
  return !parts || parts.ending === ENDING.resume ? undefined : `${parts.stem}${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.resume, inventory)}`;
}

/** The `parser.*` sets of whole content words the respeller trades whole, as it does a closed word set no code table row reads. */
const WHOLE_WORD_PARSER_SETS: ReadonlySet<string> = new Set(["parser.DEGREE_WORDS"]);

/** Sets `from` to `to` in `map`; an error when another set already moves `from` elsewhere. */
function put(map: Map<string, string>, from: string, to: string, set: string): void {
  const had = map.get(from);
  invariant(had === undefined || had === to, () => `code respell: ${from} moves to ${had} and, in ${set}, to ${to}`);
  map.set(from, to);
}

/**
 * The respeller's inventory that `inventory` gives, by each code table row's part (code-table.ts): a `word` or `hook`
 * member by the whole-word rule (a hook also in the `hook` slot, as a hook prefix writes it); a `sense` member by the
 * sense rule on each role letter an overlay row of `overlays` (the code tables') puts it after, or alone for a
 * same-role row, a `rootEnding` member
 * on every role letter, a `seriesEnding` member on each letter its row's `after` names; a `series`, `ending`,
 * `roleLetter` or `seamVowel` member by the per-slot rule (`series`, `ending`, `pos`, `seamVowel`). A row with `same` reads another row's members
 * and adds nothing. A `/th/` sense member is also a holder compound's host (`hosts`), its ending written as its code
 * (`hostSpelling`): a holder's host keeps its ending (`seamHosts`, classify.ts), so `theyomazozor` keeps its
 * `m` when an ending trade writes `theyom` as `theyol`.
 */
export function respellerInventory(inventory: FormInventory, overlays: Iterable<OverlayRow> = []): Inventory {
  const words = new Map<string, string>();
  const senses = new Map<string, string>();
  const hosts = new Map<string, string>();
  const slots: Partial<Record<TradeSlot, Map<string, string>>> = {};
  const slot = (name: TradeSlot): Map<string, string> => (slots[name] ??= new Map());
  const rolesOf = new Map<string, Set<string>>();
  for (const row of overlays) {
    const key = `${overlaySetOf(row.kind)}\0${row.senseForm}`;
    // A same-role word (`abam`, same-role-words.md#before-after-while) is its sense form with no role letter before it.
    (rolesOf.get(key) ?? rolesOf.set(key, new Set()).get(key)!).add(row.pos === "gl" || row.pos === "bl" ? row.pos[0]! : overlayPrefix(row.pos));
  }
  for (const row of CODE_TABLE) {
    if (row.same !== undefined) continue;
    for (const [code, written] of movedMembers(row.set, inventory)) {
      if (row.part === "word") put(words, code, written, row.set);
      else if (row.part === "hook") {
        put(words, code, written, row.set);
        put(slot("hook"), code, written, row.set);
      } else if (row.part === "sense") {
        for (const pos of rolesOf.get(`${row.set}\0${code}`) ?? []) {
          put(senses, pos + code, written, row.set);
          const host = pos === "th" ? hostSpelling(written, inventory) : code;
          if (host !== code) put(hosts, pos + code, host, row.set);
        }
      }
      else if (row.part === "rootEnding") for (const pos of roleCodes()) put(senses, pos + code, written, row.set);
      else if (row.part === "seriesEnding") for (const pos of row.after ?? []) put(senses, memberText("form.roleLetter", pos) + code, written, row.set);
      else put(slot(row.part === "roleLetter" ? "pos" : row.part), code, written, row.set);
    }
  }
  // A closed word set no code table row reads (the linkers, `xahom`) is read as written, so the builders' word in codes
  // is traded whole. A linker resumed on -r (`xezer`, sentence-linkers.md#sentence-linkers) is written on the letters
  // before the ending of the linker it resumes, as that linker is spelled (`xugohul … xugohur`), so it is traded whole
  // too: the word step reads a word alone, never the linker before it (`spellSequence`).
  const rowSets = new Set<string>(CODE_TABLE.map((row) => row.set));
  // So is a set of whole content words that the readers read by their job (`parser.DEGREE_WORDS`: `welazem` is *very*
  // by its job, very-and-slightly.md#grading-a-quality), whose word in codes is its default spelling.
  // default inventory: the words in codes are built for the default, which spells each as its code
  for (const set of Object.keys(defaultFormInventory().sets)) {
    if (!(set.startsWith("closed.") || WHOLE_WORD_PARSER_SETS.has(set)) || rowSets.has(set)) continue;
    for (const [code, written] of movedMembers(set, inventory)) {
      put(words, code, written, set);
      // default inventory: the word in codes is the tree's
      const [from, to] = set === "closed.linker" ? [linkerResume(code, defaultFormInventory()), linkerResume(written, inventory)] : [];
      if (from !== undefined && to !== undefined && from !== to) put(words, from, to, set);
    }
  }
  // The marks inside a word (`form.wordMark`) are no code table row, since no reader asks for one by code; the
  // approximate seam moves with the ending it is made of.
  for (const [code, written] of movedMembers("form.wordMark", inventory)) put(slot("seam"), code, written, "form.wordMark");
  return { name: `${inventory.name} by the code table`, words, senses, hosts, slots };
}

/** Each tables object's code tables, built once. */
const codeTablesOf = new WeakMap<ClassifyTables, ClassifyTables>();

/** The rows a code tables object is built from, in order: its published, overlay and compound rows. */
type CodeRows = readonly [readonly PublishedRow[], readonly OverlayRow[], readonly CompoundRow[]];

/** The code tables built last, each with its rows, newest first: tables whose code rows are equal share one object. */
const sharedCodeTables: { rows: CodeRows; codes: ClassifyTables }[] = [];
/** How many code tables {@link sharedCodeTables} keeps: a drill's traded sets and a search's candidates mostly share one. */
const SHARED_CODE_TABLES = 4;

/** Whether two rows are the same: the same object, or plain rows (strings, arrays, plain objects) with equal fields. */
function sameRow(a: object, b: object): boolean {
  return a === b || JSON.stringify(a) === JSON.stringify(b);
}

/** Whether two lists of code rows are equal, row by row in order. */
function sameCodeRows(a: CodeRows, b: CodeRows): boolean {
  return a.every((list, at) => {
    const other = b[at]!;
    return list === other || (list.length === other.length && list.every((row, i) => sameRow(row, other[i]!)));
  });
}

/**
 * The code tables of `tables`: its lexicon under the default inventory, each overlay row's sense form read back to its
 * code (an overlay row keeps its role letter's code, drill.ts `movedOverlayRows`); `tables` itself when its inventory
 * is the default. A word built in codes is glossed under these, which give it the gloss the tables give its spelling,
 * since a gloss names each part by its job. Tables whose code rows are equal (every traded set of a drill, which moves
 * no root) get one shared object, so what is built once per code tables (the bare gloss index's closed forms and root
 * fills, gloss-inverse.ts) is built once for them all.
 */
export function codeTables(tables: ClassifyTables): ClassifyTables {
  // default inventory: tables built for the default hold codes already
  if (tables.inventory === defaultFormInventory()) return tables;
  let codes = codeTablesOf.get(tables);
  if (codes) return codes;
  const overlays = [...tables.overlays.values()].map((row) => {
    const code = readCode(overlaySetOf(row.kind), row.senseForm, tables.inventory);
    return code === undefined || defaultSpelling(code) === row.senseForm ? row : { ...row, senseForm: defaultSpelling(code) };
  });
  const rows: CodeRows = [[...tables.published.values()], overlays, [...tables.compounds.values()]];
  const shared = sharedCodeTables.findIndex((entry) => sameCodeRows(rows, entry.rows));
  if (shared >= 0) codes = sharedCodeTables.splice(shared, 1)[0]!.codes;
  else codes = createClassifyTablesFromRows([...rows[0]], [...rows[1]], [...rows[2]]);
  sharedCodeTables.unshift({ rows, codes });
  sharedCodeTables.length = Math.min(sharedCodeTables.length, SHARED_CODE_TABLES);
  codeTablesOf.set(tables, codes);
  return codes;
}

/**
 * A tables object's speller: its respeller inventory, the written words it has spelled, and the stems its whole-word sets move
 * (`movedWholeStems`), built on first use.
 */
type Speller = { to: Inventory; spelled: Map<string, string>; stems?: ReadonlyMap<string, string> };

/** Each tables object's speller, built on first use. */
const spellersOf = new WeakMap<ClassifyTables, Speller | null>();

/** The respeller inventory of `tables` and its cache, or null when it spells every code as itself. */
function spellerOf(tables: ClassifyTables): Speller | null {
  let speller = spellersOf.get(tables);
  if (speller !== undefined) return speller;
  // default inventory: tables built for the default hold codes already
  const to = tables.inventory === defaultFormInventory() ? DEFAULT_INVENTORY : respellerInventory(tables.inventory, codeTables(tables).overlays.values());
  speller = isDefaultInventory(to) ? null : { to, spelled: new Map() };
  spellersOf.set(tables, speller);
  return speller;
}

/**
 * A built word as the inventory of `tables` spells it: its sequence of codes (built.ts) spelled by the respeller's word
 * step (`spellSequence`, respell.ts) under `respellerInventory`, which reads the parts it is given and parses none.
 * Only a `written` word, taken from a line as text, is read by parse, and is kept as it is when it is no word.
 */
export function spellBuilt(word: BuiltWord, tables: ClassifyTables): string {
  const speller = spellerOf(tables);
  if (!speller) return builtText(word);
  if (word[0]?.slot !== "written") return spellSequence(word, speller.to);
  const text = builtText(word);
  let out = speller.spelled.get(text);
  if (out !== undefined) return out;
  try {
    out = spellSequence(word, speller.to);
  } catch (error) {
    // fallback: a written word that is none under the default inventory has no reading, and the line's check drops it.
    if (!isParseRejection(error) && !(error instanceof UnspelledWord)) throw error;
    out = text;
  }
  speller.spelled.set(text, out);
  return out;
}

/**
 * The stems the whole-word sets ({@link WHOLE_WORD_PARSER_SETS}) move under `inventory`: each moved member's stem in
 * codes to the stem of its spelling (`elaze` → `ohala` when *very* is spelled `wohalal`), both as the word parser reads them.
 */
function movedWholeStems(inventory: FormInventory): Map<string, string> {
  const out = new Map<string, string>();
  for (const set of WHOLE_WORD_PARSER_SETS) {
    for (const [code, written] of movedMembers(set, inventory)) {
      const [from, to] = [stemOf(code), stemOf(written)];
      if (from !== undefined && to !== undefined && from !== to) out.set(from, to);
    }
  }
  return out;
}

/**
 * The other spellings a word built in codes may take under `tables`: a resume of a whole-word set's member is written
 * on the stem that member is spelled on (say-people-places.md: `delazer` after `welazem`, `dohalar` when *very* is
 * spelled `wohalal`), as the inventory spells it. It is never the word's only spelling, since a resume of another word
 * on the same stem keeps it (`delazer` after `gelazem` *big*): the line's check keeps the one that reads back. Empty
 * when the inventory moves no such stem.
 */
export function movedResumes(word: BuiltWord, tables: ClassifyTables): string[] {
  const speller = spellerOf(tables);
  if (!speller) return [];
  speller.stems ??= movedWholeStems(tables.inventory);
  const moved = speller.stems.size ? resumeOnStem(word, speller.stems) : undefined;
  return moved === undefined ? [] : [spellBuilt(moved, tables)];
}
