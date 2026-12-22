/**
 * Word labels for the realizer (docs/meta/round-trip.md): the morph-gloss leaf for a root under a role letter
 * and ending, read off the gloss index (`gloss-inverse.ts`), so the realizer never builds an English label or a
 * spelling itself. A thing's root reaches the realizer as its lexicon row's concrete sense (the meaning view's
 * `MeaningRoot`); a detail's root as its spelling in `values.root`.
 *
 * Each form is built in codes, as the default inventory spells it, the codes the reader reads a word as, and glossed
 * under the code tables (`codeTables`, code-respell.ts): the gloss is the one the tables give the word as their
 * inventory spells it, and the line is spelled from the glosses (grammar-tables.md#forms-drill).
 */
import { builtText } from "../forms/built.js";
import type { ClassifyTables } from "../parse/classify.js";
import { ENDING, endingCode, isEnding } from "../parse/ending-jobs.js";
import { fillAskGloss, indexRootForms, restrictorGloss, seamGloss, type GlossIndex } from "../parse/gloss-inverse.js";
import { isSeries, seriesCode } from "../parse/series-jobs.js";
import type { MeaningRoot } from "./meaning.js";
import { ROLE } from "../parse/role-jobs.js";
import { frontCode, HOSTED, refront, splitLeaf, type LeafFront } from "../parse/leaf-front.js";
import { type Code, asCode } from "../forms/spelling.js";

/** The word endings a plain content word takes: first mention concrete, abstract, and named (word-endings.md). */
export type Ending = Extract<WordEnding, "concrete" | "abstract" | "named">;

/** A word's ending of any job (`ENDING`, src/parse/ending-jobs.ts), as the reader records it. */
export type WordEnding = (typeof ENDING)[keyof typeof ENDING];

/** Whether a view value is a plain content word's ending, and one of `among` when given (`isPlainEnding(ending, [ENDING.concrete])`). */
export function isPlainEnding(value: string | undefined, among?: readonly WordEnding[]): value is Ending {
  return (value === ENDING.concrete || value === ENDING.abstract || value === ENDING.named) && (among === undefined || among.includes(value));
}

/** A view value that holds an ending (`values.ending`), as its code letters for a code built from parts; throws on a value that is no ending. */
export function viewEndingCode(value: string): Code {
  if (!isEnding(value)) throw new Error(`no ending ${value} in the view`);
  return endingCode(value);
}

/** The code of the hook a view's values hold: its vowels, held as their code, and its ending; `?` for one missing, which no hook table lists. */
export function hookValueCode(series: string | undefined, ending: string | undefined): Code {
  return asCode(`${series ?? "?"}${ending === undefined ? "?" : viewEndingCode(ending)}`);
}

/** A view's series value (`values.series`) as code letters; throws on a value that is no series. */
export function viewSeriesCode(value: string): Code {
  if (!isSeries(value)) throw new Error(`no series ${value} in the view`);
  return seriesCode(value);
}

/** A gloss whose first word is a `b-` leaf, in brackets or not, with that leaf hosted (`[b-dog-x | g-five]` → `[bl-dog-x | g-five]`); any other gloss as it is. */
export function hostedUnit(gloss: string): string {
  const open = gloss.startsWith("[") ? "[" : "";
  const first = gloss.slice(open.length);
  return splitLeaf(first).front === ROLE.extraNoun ? `${open}${refront(first, HOSTED)}` : gloss;
}

type Lexicon = {
  /** Concrete sense → root; a sense two rows share maps to `undefined`. */
  rootOf: Map<string, string | undefined>;
  /** Root → its glossed forms, form → leaf gloss. */
  forms: Map<string, Map<string, string>>;
};

const lexicons = new WeakMap<ClassifyTables, Lexicon>();

function lexicon(tables: ClassifyTables): Lexicon {
  let lex = lexicons.get(tables);
  if (lex) return lex;
  const rootOf = new Map<string, string | undefined>();
  const note = (sense: string | undefined, root: string): void => {
    if (!sense) return;
    rootOf.set(sense, rootOf.has(sense) && rootOf.get(sense) !== root ? undefined : root);
  };
  for (const [root, row] of tables.published) note(row.concrete, root);
  for (const [root, row] of tables.compounds) if (!tables.published.get(root)?.concrete) note(row.concrete, root);
  lex = { rootOf, forms: new Map() };
  lexicons.set(tables, lex);
  return lex;
}

/** The root a meaning-view root names: its row's root for a sense, else its own spelling; undefined when a sense is shared. */
export function rootOf(root: MeaningRoot, tables: ClassifyTables): string | undefined {
  return "sense" in root ? lexicon(tables).rootOf.get(root.sense) : root.spelling;
}

/**
 * The leaf gloss of `root` under the front `pos` with `ending` (`z-dog`, `v-see`, `h-haste`), as the gloss index
 * glosses that form; undefined when the index has no such form. The form is only a key into the index, in codes: the
 * line the realizer writes is spelled from the gloss by `spell`. A pronoun's or an overlay word's root and ending are
 * its code, which the reader reads it as (`readCode`, src/parse/word-codes.ts), and the index holds it so.
 */
export function leaf(pos: LeafFront, root: string, ending: WordEnding, tables: ClassifyTables): string | undefined {
  return formsOf(root, tables).get(`${frontCode(pos)}${root}${endingCode(ending)}`);
}

const wordLeaves = new WeakMap<ClassifyTables, Map<string, string | undefined>>();

/**
 * The leaf gloss of one whole word in codes (`zuwen` → `z-speaker`), as the gloss index glosses it; undefined when it
 * glosses as none. For a closed word built whole (a special pronoun, a bar on **-r**), where `leaf` takes a root and an
 * ending.
 */
export function wordLeaf(surface: string, tables: ClassifyTables): string | undefined {
  let leaves = wordLeaves.get(tables);
  if (!leaves) wordLeaves.set(tables, (leaves = new Map()));
  if (!leaves.has(surface)) leaves.set(surface, seamGloss(surface, tables));
  return leaves.get(surface);
}

/**
 * The leaf gloss of a listed hook compound under `pos` (hook-compounds.md#hook-compounds: `vowurolul`, `v-leave`): its
 * stem already ends in its hook, so the form is the role letter and the stem.
 */
export function listedLeaf(pos: LeafFront, stem: string, tables: ClassifyTables): string | undefined {
  return formsOf(stem, tables).get(`${frontCode(pos)}${stem}`);
}

/** A root's glossed forms in codes, form → leaf gloss, from the gloss index. */
function formsOf(root: string, tables: ClassifyTables): Map<string, string> {
  const lex = lexicon(tables);
  let forms = lex.forms.get(root);
  if (!forms) {
    const index: GlossIndex = { tables, inventory: tables.inventory, forms: new Map(), roots: new Map() };
    indexRootForms(index, root, tables);
    forms = new Map();
    for (const [gloss, surfaces] of index.forms) for (const surface of surfaces) forms.set(builtText(surface), gloss);
    lex.forms.set(root, forms);
  }
  return forms;
}

/**
 * A restrictor's leaf under `pos` (`h` on the clause, `w` on the next adjective; restrictors.md#on-the-following-adjective-w):
 * `pos`, the series and the ending, a hooked one's hook before the seam (`hoexual`, hooked-joins.md#hooked-joins), read
 * off the gloss index as it reads with occasions before it (`listed`) or bare (restrictors.md#only-when-never-hal); an
 * asked one (`values.ask`, questions.md#fill-ask, fill-ask-jobs.md#when) by its fill-ask gloss (`har` → `h-when`). The
 * hook, series and ending are codes, as the reader read them (`readHookMembers`, src/parse/word.ts; `restrictorShape`, src/parse/classify.ts).
 */
export function restrictorLeaf(values: Readonly<Record<string, string>>, pos: LeafFront, listed: boolean, tables: ClassifyTables): string | undefined {
  const { series, ending, hook } = values;
  if (!series || !ending) return undefined;
  const concrete = endingCode(ENDING.concrete);
  const front = hook === undefined ? frontCode(pos) : `${frontCode(pos)}${hook.endsWith(concrete) ? hook.slice(0, -concrete.length) : hook}x`;
  const surface = `${front}${viewSeriesCode(series)}${viewEndingCode(ending)}`;
  return values["ask"] === undefined ? restrictorGloss(surface, tables, listed) : fillAskGloss(surface, tables);
}
