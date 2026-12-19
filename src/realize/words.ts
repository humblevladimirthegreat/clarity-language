/**
 * Word labels for the realizer (docs/meta/round-trip.md): the morph-gloss leaf for a root under a role letter
 * and ending, read off the gloss index (`gloss-inverse.ts`), so the realizer never builds an English label or a
 * spelling itself. A thing's root reaches the realizer as its lexicon row's concrete sense (the meaning view's
 * `MeaningRoot`); a detail's root as its spelling in `values.root`.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { codeMember, codeSets, spellCode, spellFront } from "../parse/word-codes.js";
import { fillAskGloss, indexRootForms, listedCompoundForm, restrictorGloss, seamGloss, type GlossIndex } from "../parse/gloss-inverse.js";
import type { MeaningRoot } from "./meaning.js";

/** The word endings a plain content word takes: first mention concrete, abstract, and named (word-endings.md). */
export type Ending = "l" | "m" | "n";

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
 * The leaf gloss of `root` under role letter `pos` with `ending` (`z-dog`, `v-see`, `h-haste`), as the gloss index
 * glosses that form; undefined when the index has no such form. The form is only a key into the index: the line the
 * realizer writes is spelled from the gloss by `spell`. A pronoun's root and ending are its code, which the reader reads
 * it as (`readCode`, src/parse/word-codes.ts): where the tables' inventory spells its job otherwise (`uwen`
 * *speaker* as `uwenx`), that spelling is glossed whole, its ending as the inventory spells it.
 */
export function leaf(pos: string, root: string, ending: Ending, tables: ClassifyTables): string | undefined {
  const pronoun = codeMember("closed.pronoun", `${root}${ending}`, tables.inventory);
  if (pronoun !== undefined && pronoun.member !== `${root}${ending}`) return wordLeaf(`${spellFront(pos, tables.inventory)}${spellCode("closed.pronoun", `${root}${ending}`, tables.inventory)}`, tables);
  const spelled = spelledOverlayCode(pos, root, ending, tables);
  // The ending is its code, written as the tables' inventory spells it, unless an overlay spelling gave it.
  const written = spelled.root === root && spelled.ending === ending ? spellCode("parser.WORD_ENDING_CONSTRUCTIONS", ending, tables.inventory) : spelled.ending;
  const surface = `${spellFront(pos, tables.inventory)}${spelled.root}${written}`;
  // A spelling on **-r** is no plain content form the index holds by root (`thevur`), so it is glossed whole.
  return formsOf(spelled.root, tables).get(surface) ?? (written === ending ? undefined : wordLeaf(surface, tables));
}

/**
 * An overlay word's root and ending as the tables' inventory spells them: the reader reads an overlay word as its job's
 * code, the default sense form (`readCode`, src/parse/word-codes.ts), so the realizer writes that code as the
 * inventory spells its job, where an overlay row on `pos` holds the spelling (`thevum` *memory* is `thevur` when a trade
 * puts it there). Any other root and ending as they are.
 */
export function spelledOverlayCode(pos: string, root: string, ending: string, tables: ClassifyTables): { root: string; ending: string } {
  const form = codeMember(codeSets("sense"), `${root}${ending}`, tables.inventory, { pos, overlays: tables.overlays })?.member;
  if (form === undefined || form === `${root}${ending}`) return { root, ending };
  const split = /^(.*[aeiou])([lmnr])$/.exec(form);
  if (!split) throw new Error(`an overlay sense form is a stem and a one-letter ending: ${form}`);
  return { root: split[1]!, ending: split[2]! };
}

const wordLeaves = new WeakMap<ClassifyTables, Map<string, string | undefined>>();

/**
 * The leaf gloss of one whole word (`zuwen` → `z-speaker`), as the gloss index glosses it; undefined when it glosses as
 * none. For a closed word whose spelling the tables' inventory gives whole (a special pronoun), where `leaf` takes a
 * root and an ending.
 */
export function wordLeaf(surface: string, tables: ClassifyTables): string | undefined {
  let leaves = wordLeaves.get(tables);
  if (!leaves) wordLeaves.set(tables, (leaves = new Map()));
  if (!leaves.has(surface)) leaves.set(surface, seamGloss(surface, tables));
  return leaves.get(surface);
}

/**
 * The leaf gloss of a listed hook compound under `pos` (hook-compounds.md#hook-compounds: `vowurolul`, `v-leave`): its
 * stem already ends in its hook, so the form is the role letter and the stem, its last letter the ending as the
 * inventory spells it.
 */
export function listedLeaf(pos: string, stem: string, tables: ClassifyTables): string | undefined {
  return formsOf(stem, tables).get(`${spellFront(pos, tables.inventory)}${listedCompoundForm(stem, tables.inventory)}`);
}

/** A root's glossed forms, form → leaf gloss, from the gloss index. */
function formsOf(root: string, tables: ClassifyTables): Map<string, string> {
  const lex = lexicon(tables);
  let forms = lex.forms.get(root);
  if (!forms) {
    const index: GlossIndex = { inventory: tables.inventory, forms: new Map(), roots: new Map() };
    indexRootForms(index, root, tables);
    forms = new Map();
    for (const [gloss, surfaces] of index.forms) for (const surface of surfaces) forms.set(surface, gloss);
    lex.forms.set(root, forms);
  }
  return forms;
}

/**
 * A restrictor's leaf under `pos` (`h` on the clause, `w` on the next adjective; restrictors.md#on-the-following-adjective-w):
 * `pos`, the series and the ending, a hooked one's hook before the seam (`hoexual`, hooked-joins.md#hooked-joins), read
 * off the gloss index as it reads with occasions before it (`listed`) or bare (restrictors.md#only-when-never-hal); an
 * asked one (`values.ask`, questions.md#fill-ask, fill-ask-jobs.md#when) by its fill-ask gloss (`har` → `h-when`). The
 * hook is its code, as the reader read it (`hookShape`, src/parse/classify.ts), written as the tables' inventory spells it.
 */
export function restrictorLeaf(values: Readonly<Record<string, string>>, pos: string, listed: boolean, tables: ClassifyTables): string | undefined {
  const { series, ending } = values;
  if (!series || !ending) return undefined;
  const hook = values["hook"] === undefined ? undefined : spellCode(codeSets("hook"), values["hook"], tables.inventory);
  const letter = spellFront(pos, tables.inventory);
  const front = hook === undefined ? letter : `${letter}${hook.endsWith("l") ? hook.slice(0, -1) : hook}x`;
  // The series and ending are codes, written as the tables' inventory spells them (a bare restrictor on `/h/` by
  // `parser.TIME_JOINS`, `restrictorShape`, classify.ts).
  const join = spellCode("parser.TIME_JOINS", series + ending, tables.inventory, { pos });
  const surface = `${front}${join}`;
  return values["ask"] === undefined ? restrictorGloss(surface, tables, listed) : fillAskGloss(surface, tables);
}
