// The data homes an agent summary's sentence is rendered from in place of text a grammar file owns
// (grammar-tables.md#owned-text), each named in a section's order list as a sentence of the section is:
//
// - `reader ROW`: what a form means, a sentence of the row's reader note (`ReaderNote.says`)
// - `choose ROW`: which accepted form to choose, a row's `choose` entry in the words of `adviceText`
// - `near ROW`: a near miss, the `advice` of a rejection row
// - `sound ROW`: a rule of sound or singing, a sound row in the words of `soundText`
// - `root NAME`: a root's shape, a sentence over the tail and place-name rules (root-text.ts)
//
// Pure, with no Node API.
import { ROOT_TEXTS } from "./root-text.js";
import type { ChoiceAdvice, GrammarFile } from "./types.js";
import type { SoundRow } from "./claim-types.js";

export const HOME_KINDS = ["reader", "choose", "near", "sound", "root"] as const;
export type HomeKind = (typeof HOME_KINDS)[number];

/** A home's name that gives no sentence: a `near` row with no advice, a `sound` row or a `root` sentence there is none of. */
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

/** A sound row as a summary says it: the case, the rule, what it gives each form, what follows, then its examples. */
export function soundText(r: SoundRow): string {
  const each = r.each ? `: ${r.each.map((e) => `${e.form} ${e.says}`).join(", ")}` : "";
  return capital(`${r.when === undefined ? "" : `${r.when} → `}${r.rule}${each}${r.so === undefined ? "" : `; ${r.so}`}${r.examples ? ` (${r.examples.join(", ")})` : ""}.`);
}

/** The one sound row of that id; throws where there is none, or two. */
export function soundRow(id: string, files: readonly GrammarFile[]): SoundRow {
  const held = files.flatMap((f) => f.sounds ?? []).filter((r) => r.id === id);
  if (held.length !== 1) throw new HomeNameError(`${id} is no one sound row`);
  return held[0]!;
}

function rootText(name: string): string {
  const text = ROOT_TEXTS.get(name);
  if (text === undefined) throw new HomeNameError(`${name} is no sentence of root-text.ts`);
  return text;
}

/** The homes an order list names with no anchor of its own: what each gives by the name after its kind. */
const BY_NAME = {
  near: nearText,
  sound: (id: string, files: readonly GrammarFile[]) => soundText(soundRow(id, files)),
  root: rootText,
} satisfies Partial<Record<HomeKind, (name: string, files: readonly GrammarFile[]) => string>>;

/** What a `near`, `sound` or `root` entry of an order list renders, or undefined for the name of a sentence an owner holds. */
export function homeByName(ref: string, files: readonly GrammarFile[]): { kind: keyof typeof BY_NAME; says: string } | undefined {
  for (const kind of Object.keys(BY_NAME) as (keyof typeof BY_NAME)[]) if (ref.startsWith(`${kind} `)) return { kind, says: BY_NAME[kind](ref.slice(kind.length + 1), files) };
  return undefined;
}

/** Whether an order list's entry names a home by its kind and a name ({@link homeByName}), whether or not there is one. */
export const namesHome = (ref: string): boolean => Object.keys(BY_NAME).some((kind) => ref.startsWith(`${kind} `));
