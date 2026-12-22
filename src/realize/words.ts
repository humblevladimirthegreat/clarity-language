/**
 * Word labels for the realizer (docs/meta/round-trip.md): the morph-gloss leaf for a root under a role letter
 * and ending, read off the gloss index (`gloss-inverse.ts`), so the realizer never builds an English label or a
 * spelling itself. A thing's root reaches the realizer as its lexicon row's concrete sense (the meaning view's
 * `MeaningRoot`); a detail's root as its spelling in `values.root`.
 *
 * Each form is built as a sequence of codes, each with its part (`BuiltWord`, src/forms/built.ts), the codes the
 * reader reads a word as, and glossed under the code tables (`codeTables`, code-respell.ts): the gloss is the one the
 * tables give the word as their inventory spells it, and the line is spelled from the glosses
 * (grammar-tables.md#forms-drill).
 */
import { built, builtText, endingPart, frontParts, memberParts, part, TH_SEAM, W_SEAM, X_SEAM, type BuiltPart, type BuiltWord } from "../forms/built.js";
import type { ClassifyTables } from "../parse/classify.js";
import { ENDING, endingCode, isEnding } from "../parse/ending-jobs.js";
import { fillAskGloss, indexRootForms, restrictorGloss, seamGloss, seriesGlossIndex, type GlossIndex } from "../parse/gloss-inverse.js";
import { isSeries, seriesCode } from "../parse/series-jobs.js";
import type { MeaningRoot } from "./meaning.js";
import { ROLE, roleCode, type RoleJob } from "../parse/role-jobs.js";
import { HOSTED, refront, splitLeaf, type LeafFront } from "../parse/leaf-front.js";
import type { Code } from "../forms/spelling.js";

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

const hookLabels = new WeakMap<object, ReadonlyMap<string, ReadonlyMap<string, string>>>();

/**
 * The label `table`, keyed by hook code (`hookCodeKeyed`), gives the hook a view's values hold, a tuple of its vowels,
 * as the reader reads them off its code (read-context.ts), and its ending; undefined for a hook it does not list, or a
 * value missing.
 */
export function hookValueLabel(table: Readonly<Record<string, string>>, series: string | undefined, ending: string | undefined): string | undefined {
  if (series === undefined || ending === undefined) return undefined;
  let byVowels = hookLabels.get(table);
  if (!byVowels) {
    const out = new Map<string, Map<string, string>>();
    for (const [hook, label] of Object.entries(table)) {
      const vowels = hook.slice(0, -1);
      (out.get(vowels) ?? out.set(vowels, new Map()).get(vowels)!).set(hook.slice(-1), label);
    }
    hookLabels.set(table, (byVowels = out));
  }
  return byVowels.get(series)?.get(viewEndingCode(ending));
}

/** A view's series value (`values.series`) as code letters; throws on a value that is no series. */
export function viewSeriesCode(value: string): Code {
  if (!isSeries(value)) throw new Error(`no series ${value} in the view`);
  return seriesCode(value);
}

/** A view's ending value (`values.ending`) as a part of a built word; throws on a value that is no ending. */
export function viewEnding(value: string): BuiltPart {
  return part("ending", viewEndingCode(value));
}

/** A view's series value (`values.series`) as a part of a built word; throws on a value that is no series. */
export function viewSeries(value: string): BuiltPart {
  return part("series", viewSeriesCode(value));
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
 * glosses that form; undefined when the index has no such form. The form is only a key into the index: the
 * line the realizer writes is spelled from the gloss by `spell`. A pronoun's or an overlay word's root and ending are
 * its code, which the reader reads it as (`readCode`, src/parse/word-codes.ts), and the index holds it so.
 */
export function leaf(pos: LeafFront, root: string, ending: WordEnding, tables: ClassifyTables): string | undefined {
  return formsOf(root, tables).get(builtText(built(frontParts(pos), part("root", root), endingPart(ending))));
}

const wordLeaves = new WeakMap<ClassifyTables, Map<string, string | undefined>>();

/**
 * The leaf gloss of one built word (`zuwen` → `z-speaker`), as the gloss index glosses it; undefined when it glosses
 * as none. For a closed word built whole (a special pronoun, a bar on **-r**), where `leaf` takes a root and an
 * ending.
 */
export function wordLeaf(word: BuiltWord, tables: ClassifyTables): string | undefined {
  let leaves = wordLeaves.get(tables);
  if (!leaves) wordLeaves.set(tables, (leaves = new Map()));
  const text = builtText(word);
  if (!leaves.has(text)) leaves.set(text, seamGloss(word, tables));
  return leaves.get(text);
}

/** The leaf gloss of a name word (`alazun`, with no role letter) under `pos`; undefined when it glosses as none. */
export function nameLeaf(pos: LeafFront, name: string, tables: ClassifyTables): string | undefined {
  return wordLeaf(built(frontParts(pos), memberParts(name)), tables);
}

const closedLeaves = new WeakMap<ClassifyTables, Map<string, string>>();

/**
 * The first leaf gloss the index's closed forms give a built join word: an act word (`yel` → `y-question`), a
 * speech-act verb (`vaorn` → `v-confirm`) or a stand-in word (`blarl` → `bl-that-clause`), whose gloss there names more
 * than the word alone; undefined when they hold no such word.
 */
export function closedLeaf(word: BuiltWord, tables: ClassifyTables): string | undefined {
  let map = closedLeaves.get(tables);
  if (!map) {
    map = new Map();
    for (const [gloss, words] of seriesGlossIndex(tables).forms) {
      for (const text of [...words].map(builtText)) if (!map.has(text)) map.set(text, gloss);
    }
    closedLeaves.set(tables, map);
  }
  return map.get(builtText(word));
}

/** A say word (permission-consent.md#say-words): `h`, `w`, its reach, whose say, its answer and its ending, if the view has one. */
export function sayWordOf(reach: string, whose: RoleJob, answer: string, ending: string | undefined): BuiltWord {
  return built(frontParts(ROLE.adverb), W_SEAM, part("reach", reach), part("part", roleCode(whose)), part("answer", answer), ending === undefined ? [] : viewEnding(ending));
}

/** An ability word (can-and-cant.md#ability): its letter, its root, `x`, the ability vowel and its ending. */
export function abilityWordOf(pos: LeafFront, root: string, vowel: string, ending: string): BuiltWord {
  return built(frontParts(pos), part("root", root), X_SEAM, part("stance", vowel), viewEnding(ending));
}

/** A sake word (sakes.md#word-shape), or a feeling word with its horizon and urge before the ending (how-you-feel.md#feeling-word). */
export function sakeWordOf(pos: LeafFront, root: string, vowel: string, ending: string, horizon?: string, locus?: string): BuiltWord {
  const urge = horizon ? [part("horizon", viewEndingCode(horizon)), part("locus", locus ?? "")] : [];
  return built(frontParts(pos), part("root", root), TH_SEAM, part("stance", vowel), urge, viewEnding(ending));
}

/**
 * The leaf gloss of a listed hook compound under `pos` (hook-compounds.md#hook-compounds: `vowurolul`, `v-leave`): its
 * stem already ends in its hook, so the form is the role letter and the stem.
 */
export function listedLeaf(pos: LeafFront, stem: string, tables: ClassifyTables): string | undefined {
  return formsOf(stem, tables).get(builtText(built(frontParts(pos), part("root", stem))));
}

/** A root's glossed forms, each built word's text (`builtText`) → its leaf gloss, from the gloss index. */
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
  const word = built(frontParts(pos), hook === undefined ? [] : [part("hook", hook), X_SEAM], viewSeries(series), viewEnding(ending));
  return values["ask"] === undefined ? restrictorGloss(word, tables, listed) : fillAskGloss(word, tables);
}
