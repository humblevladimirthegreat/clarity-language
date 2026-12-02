/**
 * Writing spans whose words the meaning view keeps as text (spans.md#writing, spans-as-words.md): a literal term in a
 * role (`d@[onuren alazun]`, `d<kimchi>`), and the span label every span word's gloss starts with, from the marks the
 * reader copies into its `values` (`bracket`, `marks`, `close`, `payload`).
 */
import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningTerm } from "./meaning.js";
import { termEntry } from "./entries.js";
import { noRule, type RolePos } from "./terms.js";
import type { Ending } from "./words.js";

/** A span's package label by its bracket (spans.md#writing): `[…]` a cite, `<…>` opaque writing, `(…)` an aside. */
const SPAN_TYPE: Record<string, string> = { "[": "CITE", "<": "OPAQUE", "(": "ASIDE" };

/** The values a span word carries that its label writes; the role letter and ending are the word's own. */
const SPAN_KEYS = new Set(["bracket", "marks", "close", "payload", "pos", "ending"]);

/**
 * A span's label and close (glosses.md#round-trip): `NAME.` for a proper span (`@`, spans.md#exact-approximate-proper),
 * the package by its bracket, `.instance` for `^@`, `.about` for the approximate `~`; the editorial close (`#`,
 * span-nesting.md) after the bracket. A value it does not know is a gap.
 */
export function spanLabel(values: Readonly<Record<string, string>>): { label: string; close: string } {
  for (const key of Object.keys(values)) if (!SPAN_KEYS.has(key)) throw noRule(`a span with ${key}`);
  const type = SPAN_TYPE[values.bracket ?? ""];
  if (!type) throw noRule(`a span in ${values.bracket ?? "no"} brackets`);
  const marks = values.marks ?? "";
  if (/[^~^@]/.test(marks) || (marks.includes("^") && !marks.includes("@"))) throw noRule(`a span marked ${marks}`);
  const label = `${marks.includes("@") ? "NAME." : ""}${type}${marks.includes("^") ? ".instance" : ""}${marks.includes("~") ? ".about" : ""}`;
  return { label, close: values.close ?? "" };
}

/**
 * The words of a span the view keeps as text: opaque writing quoted (`OPAQUE["kimchi"]`), a proper cite as its name
 * words (`NAME.CITE[Onuren | Alazun]`, spans.md#exact-approximate-proper), any other cite quoted (`CITE["odoze"]`).
 */
export function payloadGloss(pos: string, values: Readonly<Record<string, string>>): string {
  const payload = values.payload;
  if (payload === undefined) throw noRule("a span whose words the view does not hold");
  const { label, close } = spanLabel(values);
  const words = payload.split(/\s+/).filter(Boolean);
  const named = label.startsWith("NAME.CITE") && words.every((word) => /^[a-z]+$/.test(word));
  const inner = named ? words.map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`).join(" | ") : `"${payload}"`;
  return `${pos}-${label}[${inner}]${close}`;
}

/** A literal term in a role (spans.md#writing): its span under the role letter, with nothing on it. */
function literalRoleWord(term: Extract<MeaningTerm, { kind: "literal" }>, pos: RolePos, _ending: Ending | undefined, _tables: ClassifyTables): string {
  if ("details" in term && (term.details as readonly unknown[] | undefined)?.length) throw noRule("a literal with a word on it");
  const values: Record<string, string> = { ...(term.values ?? {}), payload: term.payload };
  if (values.pos !== undefined && values.pos !== pos) throw noRule(`a literal under /${values.pos}/ in a /${pos}/ role`);
  return payloadGloss(pos, values);
}

export const LITERAL_TERMS = termEntry(["literal"], literalRoleWord);
