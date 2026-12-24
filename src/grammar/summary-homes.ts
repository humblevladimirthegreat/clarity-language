// The data homes an agent summary's sentence is rendered from in place of text a grammar file owns
// (grammar-tables.md#owned-text), each named in a section's order list as a sentence of the section is:
//
// - `reader ROW`: what a form means, a sentence of the row's reader note (`ReaderNote.says`)
// - `choose ROW`: which accepted form to choose, a row's `choose` entry in the words of `adviceText`
// - `cue SET.JOB+SET.JOB`: the memory cues of inventory members (`cue` of a form table member or of
//   data/closed-words.csv, `mnemonic` of data/lexicon-overlays.csv) in the words of `cueText`
// - `near ROW`: a near miss, the `advice` of a rejection row
//
// Pure, with no Node API.
import { FORM_TABLES, formOf } from "../forms/tables.js";
import { DATA_CUE_LETTERS, DATA_CUES } from "./data-cues.generated.js";
import type { ChoiceAdvice, GrammarFile } from "./types.js";

export const HOME_KINDS = ["reader", "choose", "cue", "near"] as const;
export type HomeKind = (typeof HOME_KINDS)[number];

/** A `cue` or `near` name that gives no sentence: the member has no cue, or the row no advice. */
export class HomeNameError extends Error {}

const capital = (text: string): string => text.replace(/^\*?\p{Ll}/u, (c) => c.toUpperCase());

/** A choice between accepted forms as a summary says it: when to pick each, then what to do when unsure. */
export const adviceText = (a: ChoiceAdvice): string =>
  capital([...a.picks.map((p) => `${p.when} → ${p.form}`), ...(a.unsure === undefined ? [] : [`unsure → ${a.unsure}`])].join("; ")) + ".";

/** A member's cue and how it is written: a form table's own, or its data row's, with the role letter when its rows all have the one (`wubam`). Throws on a member with none. */
export function memberCue(ref: string, tables: typeof FORM_TABLES = FORM_TABLES, dataCues: Readonly<Record<string, Readonly<Record<string, string>>>> = DATA_CUES): { form: string; cue: string; inTable: boolean } {
  const dot = ref.lastIndexOf(".");
  const [set, job] = [ref.slice(0, dot), ref.slice(dot + 1)];
  const table = tables.find((t) => t.name === set);
  const cue = table ? table.members.find((m) => m.job === job)?.cue : dataCues[set]?.[job];
  if (!cue) throw new HomeNameError(`${ref} has no cue of its own${table ? "" : " (data-cues.generated.ts holds the members whose data rows agree on one)"}`);
  // fallback: a table member, and a data member written with several letters, has no letter of its own
  return { form: `${table ? "" : (DATA_CUE_LETTERS[ref] ?? "")}${formOf(ref)}`, cue, inTable: table !== undefined };
}

/** The cues of one or more members (`SET.JOB+SET.JOB`) as a summary says them: ``Cues: `u` ≈ undo, `a` ≈ add.`` */
export function cueText(refs: string): string {
  const cues = refs.split("+").map((ref) => {
    const { form, cue, inTable } = memberCue(ref);
    return inTable ? `\`${form}\`{data-form=${ref}} ≈ ${cue}` : `\`${form}\` = ${cue}`;
  });
  return `Cue${cues.length > 1 ? "s" : ""}: ${cues.join(", ")}.`;
}

/** The near miss a rejection row's `advice` gives; throws on a row with none, or that rejects nothing. */
export function nearText(row: string, files: readonly GrammarFile[]): string {
  const held = files.flatMap((f) => [...(f.wordRules ?? []), ...(f.constructions ?? [])]).filter((r) => r.id === row && r.advice !== undefined);
  if (held.length !== 1) throw new HomeNameError(`${row} is no one rejection row with an \`advice\``);
  return `Near miss: ${held[0]!.advice}`;
}

/** What a `cue` or `near` entry of an order list renders, or undefined for the name of a sentence an owner holds. */
export function homeByName(ref: string, files: readonly GrammarFile[]): { kind: "cue" | "near"; says: string } | undefined {
  if (ref.startsWith("cue ")) return { kind: "cue", says: cueText(ref.slice(4)) };
  if (ref.startsWith("near ")) return { kind: "near", says: nearText(ref.slice(5), files) };
  return undefined;
}
