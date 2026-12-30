/**
 * Cites as role terms (spans.md#writing): the `TERM_REALIZERS` entry for the `quote` kind, the role letter and the
 * quoted words in square brackets. The words inside are a sentence of their own, which keeps its own act word and frames
 * (quote-contents.md#quote-acts), so each is written as a whole reading; words that are no sentence are written as the
 * view keeps them (`fragmentGloss`). The cite's mark is its `quote` frame's (frames-span.ts).
 */
import type { ClassifyTables } from "../parse/classify.js";
import { bracketInside } from "./brackets.js";
import { termEntry } from "./entries.js";
import type { MeaningFragmentPart, MeaningReading, MeaningTerm } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import type { Ending } from "./words.js";
import { claimGloss } from "./claim.js";
import { nameLabel, spanLabel, spellsAs } from "./terms-literal.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { frontLeaf, type LeafFront } from "../forms/leaf-front.js";
import type { ClaimRole } from "../interpret/claim-roles.js";

/** Each cite's span values (`bracket`, `marks`, `close`), set by its `quote` frame (frames-span.ts) before its term is written. */
const citeValues = new WeakMap<MeaningTerm, Readonly<Record<string, string>>>();

/** Record a cite's span values from its `quote` frame, for the cite's word. */
export function markCite(term: MeaningTerm, values: Readonly<Record<string, string>>): void {
  citeValues.set(term, values);
}

/**
 * A cite under `pos` (spans.md#writing: `d[zalazun vezuvel]`, `d-CITE[z-Alazun | v-sleep]`): the quoted sentence,
 * written by `write`, in square brackets after the role letter, labeled by its span `values` (the approximate `~`
 * as `CITE.about`, the editorial close `#` after the bracket; terms-literal.ts `spanLabel`). A cite of several
 * sentences has no gloss yet.
 */
export function citeGloss(pos: LeafFront, readings: readonly MeaningReading[], write: (reading: MeaningReading) => string, values: Readonly<Record<string, string>> = { bracket: "[" }): string {
  if (readings.length !== 1) throw new Unrealized("noRule", `a cite of ${readings.length} readings`);
  const { label, close } = spanLabel(values);
  // A sentence that is one bracketed unit is written as its inside, the label's bracket standing for its own
  // (`d[al blabahal]`, `d-CITE[in | bl-bank]`), as details-aside.ts `labeled` writes an aside.
  const written = write(readings[0]!);
  return frontLeaf(pos, `${label}[${bracketInside(written) ?? written}]${close}`);
}

/**
 * A cite whose words are no sentence under `pos` (spans.md#writing: `d[onuren alazun]`, `d-CITE[Onuren | Alazun]`), its
 * words in written order, as the morph gloss shows them: each spelling as the name it spells, and an aside among them
 * as `POS-ASIDE[…]`, its sentence written by `write` (span-nesting.md#nesting: `d-CITE[th-ASIDE[h-quiet] | Azozon]`).
 * Words that are not all names, with no aside among them, are quoted as written (`d-CITE["odoze"]`); with an aside
 * they have no gloss yet.
 */
export function fragmentGloss(pos: LeafFront, fragment: readonly MeaningFragmentPart[], write: (reading: MeaningReading) => string, tables: ClassifyTables, values: Readonly<Record<string, string>> = { bracket: "[" }): string {
  const { label, close } = spanLabel(values);
  const capital = (word: string): string => nameLabel(word, tables);
  const names = fragment.every((part) => !("spelling" in part) || (/^[a-z]+$/.test(part.spelling) && spellsAs(capital(part.spelling), part.spelling, tables)));
  if (!names) {
    const spellings = fragment.map((part) => ("spelling" in part ? part.spelling : undefined));
    if (spellings.includes(undefined)) throw new Unrealized("noRule", "a cite of words that are no sentence, not all names, with an aside");
    return frontLeaf(pos, `${label}["${spellings.join(" ").replace(/"/g, '""')}"]${close}`);
  }
  const words = fragment.map((part) => {
    if ("spelling" in part) return capital(part.spelling);
    const [reading, ...rest] = part.readings;
    if (!reading || rest.length) throw new Unrealized("noRule", `an aside in a cite with ${part.readings.length} sentences`);
    return frontLeaf(part.aside, `ASIDE[${write(reading)}]`);
  });
  return frontLeaf(pos, `${label}[${words.join(" | ")}]${close}`);
}

/** A cite's words under `pos`: its sentence, or the words that are no sentence (`fragmentGloss`). */
function quoteGloss(term: Extract<MeaningTerm, { kind: "quote" }>, pos: LeafFront, tables: ClassifyTables): string {
  if (term.details?.length) throw new Unrealized("noRule", "a cite with a word on it");
  const write = (reading: MeaningReading): string => claimGloss(reading, tables);
  return term.fragment ? fragmentGloss(pos, term.fragment, write, tables, citeValues.get(term)) : citeGloss(pos, term.readings, write, citeValues.get(term));
}

/** A cite in a role: its sentence written as a reading of its own, with no end mark. */
export function quoteRoleWord(term: Extract<MeaningTerm, { kind: "quote" }>, pos: ClaimRole, _ending: Ending | undefined, tables: ClassifyTables): string {
  return quoteGloss(term, pos, tables);
}

export const QUOTE_TERMS = termEntry(["quote"], quoteRoleWord);

/** A cite in the verb slot (spans.md#pos: `v[vezohul]`, `v-CITE[v-stop]`): its sentence under `v`. */
export function quoteVerbWord(term: Extract<MeaningTerm, { kind: "quote" }>, tables: ClassifyTables): string {
  return quoteGloss(term, ROLE.verb, tables);
}
