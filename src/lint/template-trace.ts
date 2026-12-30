/**
 * Traces the constructions a template or fragment span exercises, by parsing it with sample words
 * in its slots.
 *
 * To trace a template or fragment span ([learning-order check](../../docs/meta/learning-levels.md#learning-order-check)):
 * fill each slot with sample Ageben, parse, and keep only the constructions
 * every successful filling shares. What varies between fillings came from a filler,
 * so the intersection is what the template's own words exercise.
 *
 * Slots:
 * - `…` / `...` / an all-caps placeholder (`A`, `HOOK₁`, `BODY`) standing alone → a word or clause.
 * - `…` / a placeholder glued to letters (`…axal`, `h+…`, `#Nx…`) → part of one word.
 * - a fragment (no slots) gets an implicit slot before and after it.
 */

import { CLOSED, closedDerived } from "../closed-roots.js";
import type { ClassifyTables } from "../parse/classify.js";
import { tryParseWithTables } from "../parse/parse-core.js";
import { type MemberJob, memberText } from "../forms/set-jobs.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { onEnding, PLAIN_ENDINGS } from "../forms/word-endings.js";

/** A template or fragment with no filling that parses: the span's finding, not a bug. */
export class TraceError extends Error {}

/** A slot in a template: an ellipsis or an all-caps placeholder. */
const SLOT_RE = /…|\.\.\.|[A-Z][A-Z0-9₀-₉]*/g;
/** A character that continues a word (so a slot next to it is part of that word). */
const WORD_CHAR_RE = /[a-z0-9#+_~@=±-]/;

/** The hooks a `HOOK` slot is filled with. */
const HOOK_FILLERS: readonly MemberJob<"closed.discourseHook">[] = ["add", "addOpen", "except", "replace", "reword", "instance"];

/** `rest` after a role's letter (with no letter for ""). */
const onRole = (role: MemberJob<"form.roleLetter"> | "", rest: string): string => (role === "" ? rest : `${memberText("form.roleLetter", role)}${rest}`);
/** A sample word in a role (with no role letter for ""), as a thing or as a name. */
const thing = (role: MemberJob<"form.roleLetter"> | "", root: string): string => onEnding(onRole(role, root), ENDING.concrete);
const named = (role: MemberJob<"form.roleLetter"> | "", root: string): string => onEnding(onRole(role, root), ENDING.named);

/** The roles a slot before letters is filled with, in the order tried: the first fillings that parse decide the trace. */
const LEADING_ROLES = [ROLE.subject, ROLE.object, ROLE.verb, ROLE.adjective, ROLE.extraNoun, ROLE.adverb, ROLE.nextDescriber, ROLE.joiner, ROLE.act, ROLE.stance] as const;

/** Sample fillers, spelled from the closed roots of the lexicon being read. */
const fillers = closedDerived(() => {
  const swan = CLOSED.swan;
  const walk = CLOSED.walk;
  return {
    swan,
    word: [named(ROLE.subject, swan), thing(ROLE.verb, walk), thing(ROLE.adjective, swan), named(ROLE.extraNoun, swan), `${named(ROLE.subject, swan)} ${thing(ROLE.verb, walk)}`, named(ROLE.object, swan), thing(ROLE.adverb, swan), thing(ROLE.nextDescriber, swan)],
    named: {
      HOOK: HOOK_FILLERS.map((member) => memberText("closed.discourseHook", member)),
      BODY: [`${named(ROLE.subject, swan)} ${thing(ROLE.verb, walk)}`, thing(ROLE.verb, walk)],
      LINKER: ["xal", "xel"],
      JOIN: ["zal", "zel", "zol"],
    } as Record<string, string[]>,
    leading: [
      ...LEADING_ROLES.map((role) => onRole(role, "")),
      onRole(ROLE.subject, swan), onRole(ROLE.verb, walk), onRole(ROLE.adjective, swan), onRole(ROLE.adjective, CLOSED.knot), onRole(ROLE.adjective, CLOSED.tool), onRole(ROLE.stance, CLOSED.knot), onRole(ROLE.nextDescriber, CLOSED.ballot),
      ...["+", "+2", "~+", "#", "rawozozo"].map((rest) => onRole(ROLE.adjective, rest)),
    ],
    trailing: ["", ...PLAIN_ENDINGS.map((ending) => onEnding("", ending)), "2", thing("", "2"), named("", "2"), thing("", swan), named("", swan), thing("", walk), "a", onEnding("u", ENDING.concrete)],
    root: [swan, walk],
    /** Sake roots, for sake patterns (`g…tha…`). */
    sake: [CLOSED.knot, CLOSED.tool],
    fragmentBefore: ["", named(ROLE.subject, swan), `${named(ROLE.subject, swan)} ${thing(ROLE.verb, walk)}`],
    fragmentAfter: ["", named(ROLE.subject, swan), thing(ROLE.verb, walk)],
  };
});
const NUMBER_FILLERS = ["2", "3"].flatMap((digit) => [digit, thing("", digit), named("", digit)]);

type Slot = { start: number; end: number; options: string[] };

function slotOptions(text: string, start: number, end: number): string[] {
  const name = text.slice(start, end);
  const before = start > 0 && WORD_CHAR_RE.test(text[start - 1]!);
  const after = end < text.length && WORD_CHAR_RE.test(text[end]!);
  if (!before && !after) {
    if (name === "…" || name === "...") return fillers().word;
    return fillers().named[name.replace(/[0-9₀-₉]+$/, "")] ?? fillers().word;
  }
  if (name === "N") return NUMBER_FILLERS;
  if (name === "ROOT") return fillers().root;
  if (name === "DIR") return [CLOSED.west, CLOSED.north];
  if (name === "ANCHOR") return [CLOSED.headphones, fillers().swan];
  if (before && after) return ["", ...fillers().root, ...fillers().sake, "a", "x", onEnding("", ENDING.concrete)];
  return after ? fillers().leading : fillers().trailing;
}

function findSlots(text: string): Slot[] {
  return [...text.matchAll(SLOT_RE)].map((match) => {
    const start = match.index!;
    const end = start + match[0].length;
    return { start, end, options: slotOptions(text, start, end) };
  });
}

function fill(text: string, slots: Slot[], picks: number[]): string {
  let out = "";
  let at = 0;
  slots.forEach((slot, i) => {
    out += text.slice(at, slot.start) + slot.options[picks[i]!]!;
    at = slot.end;
  });
  return out + text.slice(at);
}

const MAX_TRIES = 4000;
const MAX_SUCCESSES = 6;

function traceFilled(template: string, slots: Slot[], tables: ClassifyTables): string[] | null {
  let shared: Set<string> | null = null;
  let successes = 0;
  const picks = slots.map(() => 0);
  for (let tries = 0; tries < MAX_TRIES && successes < MAX_SUCCESSES; tries++) {
    const text = fill(template, slots, picks).replace(/\s+/g, " ").trim();
    // A template with no end mark is a phrase, not a sentence (a verbless sentence would be a short reply with nothing before).
    // A filling the parser rejects is skipped: try the next one.
    const result = tryParseWithTables(text, tables, { constructions: true });
    if (result) {
      const ids = result.constructions ?? [];
      shared = shared ? new Set(ids.filter((id) => shared!.has(id))) : new Set(ids);
      successes += 1;
    }
    // Odometer over the slot options, last slot fastest.
    let i = slots.length - 1;
    while (i >= 0 && ++picks[i]! >= slots[i]!.options.length) picks[i--] = 0;
    if (i < 0) break;
  }
  return shared ? [...shared].sort() : null;
}

/** `+0x…` / `#Nmx…`: numeric-prefix shape in shorthand (numeric-derivation.md; real words are spelled). */
const DERIVATION_SHAPE_RE = /^([+\-#_±~@=][^x]*?)m?x(?:ROOT|…)$/;

/** The prefix shape exercises what the free number `g+0` does, on a numeric-prefix word. */
function traceDerivationShape(num: string, tables: ClassifyTables): string[] | null {
  const word = onRole(ROLE.adjective, num);
  const ids = traceFilled(word, findSlots(word), tables);
  if (!ids) return null;
  const derived = ids.map((id) => (id === "word.family.number" ? "word.family.x" : id));
  return [...new Set([...derived, "word.xFamily.numeric"])].sort();
}

/**
 * Retries when the template as written leaves out something every real use supplies:
 * the role letter before a bare fence (`[…]`, `{…}`), or the word ending (`…yo`).
 */
function variants(template: string): string[] {
  const out: string[] = [];
  // A shape that starts mid-word (`axROOT`, `DIRthANCHOR`) gets its role letter first, not a citation reading.
  if (/^([aeiou]|[A-Z]+[a-z])/.test(template)) out.push(...[ROLE.subject, ROLE.adjective, ROLE.object].map((role) => onRole(role, template)));
  out.push(template);
  if (/^[[{(<^]/.test(template)) out.push(onRole(ROLE.object, template), onRole(ROLE.stance, template));
  for (const word of [...out]) {
    if (/([a-z0-9]|[a-z][A-Z]+)$/.test(word)) out.push(thing("", word), named("", word));
  }
  return out;
}

/**
 * Word-shape notation written with spaces (`ROOT x ROOT`, `DIR th ANCHOR`) is one word,
 * and `a/e/u/o` lists alternatives; this rewrites both into the slot syntax.
 */
function normalizeShape(template: string): string[] {
  const alternation = /(?<![a-z])([a-z]+(?:\/[a-z]+)+)(?![a-z])/.exec(template);
  const options = alternation
    ? alternation[1]!.split("/").map((option) => template.replace(alternation[1]!, option))
    : [template];
  return options.map((option) =>
    option.replace(/\b([A-Z][A-Z0-9₀-₉]*|[a-z]) (x|th) ([A-Z][A-Z0-9₀-₉]*)\b/g, "$1$2$3"),
  );
}

/** Constructions a template span exercises, or an error when no filling parses. */
export function traceTemplate(text: string, tables: ClassifyTables): string[] {
  const trimmed = text.trim();
  const shape = DERIVATION_SHAPE_RE.exec(trimmed);
  if (shape) {
    const ids = traceDerivationShape(shape[1]!.replace(/N/g, "2"), tables);
    if (ids) return ids;
  }
  // Each alternative (`a/e/u/o`) must parse; together they exercise what the template shows.
  const alternatives = normalizeShape(trimmed).map((shape) => {
    for (const variant of variants(shape)) {
      const ids = traceFilled(variant, findSlots(variant), tables);
      if (ids) return ids;
    }
    // A shape that leans on a neighbor (`w(…)` before its host, `gl(…)` before its noun) gets context, as a fragment does.
    return traceFilled(...withContext(shape), tables);
  });
  if (alternatives.every((ids) => ids)) return [...new Set(alternatives.flat() as string[])].sort();
  throw new TraceError("no filling of the template's slots parses");
}


/** A shape with sample context slots before and after it, plus any slots of its own. */
function withContext(shape: string): [string, Slot[]] {
  const template = `\u0000 ${shape} \u0001`;
  const inner = findSlots(template).filter((slot) => slot.start > 0 && slot.end < template.length);
  return [
    template,
    [
      { start: 0, end: 1, options: fillers().fragmentBefore },
      ...inner,
      { start: template.length - 1, end: template.length, options: [...fillers().fragmentAfter, thing(ROLE.adverb, fillers().swan)] },
    ],
  ];
}

/** Constructions a fragment exercises: the fragment with context supplied before and after. */
export function traceFragment(text: string, tables: ClassifyTables): string[] {
  const [template] = withContext(text.trim());
  const slots: Slot[] = [
    { start: 0, end: 1, options: fillers().fragmentBefore },
    { start: template.length - 1, end: template.length, options: fillers().fragmentAfter },
  ];
  const ids = traceFilled(template, slots, tables);
  if (!ids) throw new TraceError("the fragment does not parse with any context before or after it");
  return ids;
}

/**
 * A fragment with the first sample context around it that parses, tried in `traceFragment`'s order, and where the
 * fragment's own words start in it; undefined when no context parses.
 */
export function fragmentContext(text: string, tables: ClassifyTables): { text: string; start: number } | undefined {
  const own = text.trim();
  for (const before of fillers().fragmentBefore) {
    for (const after of fillers().fragmentAfter) {
      const filled = [before, own, after].filter(Boolean).join(" ");
      if (tryParseWithTables(filled, tables)) return { text: filled, start: before ? before.length + 1 : 0 };
    }
  }
  return undefined;
}
