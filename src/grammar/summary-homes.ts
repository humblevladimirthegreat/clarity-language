// The data homes an agent summary's sentence is rendered from in place of text a grammar file owns
// (grammar-tables.md#owned-text), each named in a section's order list as a sentence of the section is:
//
// - `reader ROW`: what a form means, a sentence of the row's reader note (`ReaderNote.says`)
// - `choose ROW`: which accepted form to choose, a row's `choose` entry in the words of `adviceText`
// - `near ROW`: a near miss, the `advice` of a rejection row
//
// Pure, with no Node API.
import type { ChoiceAdvice, GrammarFile } from "./types.js";

export const HOME_KINDS = ["reader", "choose", "near"] as const;
export type HomeKind = (typeof HOME_KINDS)[number];

/** A `near` name that gives no sentence: the row has no advice. */
export class HomeNameError extends Error {}

const capital = (text: string): string => text.replace(/^\*?\p{Ll}/u, (c) => c.toUpperCase());

/** A choice between accepted forms as a summary says it: when to pick each, then what to do when unsure. */
export const adviceText = (a: ChoiceAdvice): string =>
  capital([...a.picks.map((p) => `${p.when} → ${p.form}`), ...(a.unsure === undefined ? [] : [`unsure → ${a.unsure}`])].join("; ")) + ".";

/** The near miss a rejection row's `advice` gives; throws on a row with none, or that rejects nothing. */
export function nearText(row: string, files: readonly GrammarFile[]): string {
  const held = files.flatMap((f) => [...(f.wordRules ?? []), ...(f.constructions ?? [])]).filter((r) => r.id === row && r.advice !== undefined);
  if (held.length !== 1) throw new HomeNameError(`${row} is no one rejection row with an \`advice\``);
  return `Near miss: ${held[0]!.advice}`;
}

/** What a `near` entry of an order list renders, or undefined for the name of a sentence an owner holds. */
export function homeByName(ref: string, files: readonly GrammarFile[]): { kind: "near"; says: string } | undefined {
  if (ref.startsWith("near ")) return { kind: "near", says: nearText(ref.slice(5), files) };
  return undefined;
}
