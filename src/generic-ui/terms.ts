/**
 * What the generic UI host makes of a term before any application is asked (docs/meta/generic-ui.md#handles): what it
 * looks for, or why it cannot read it. Reads readings only, never the parse tree (interpreter.md#reader-rules).
 */
import { assertNever } from "../assert.js";
import { throughAntecedent } from "../interpret/steps.js";
import { isAndList, isEvery } from "../interpret/host.js";
import { termValue } from "../interpret/value.js";
import type { Detail, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { memberText } from "../forms/set-jobs.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { Look } from "./adapter.js";
import { holderIn, type Names } from "./narrow.js";

/** What a term asks for: the host itself, the person, a value the term writes out, or something to look for, in the application `of` when the term names one. */
export type Sought = { kind: "host" | "person" } | { kind: "value"; value: string | number } | { kind: "look"; look: Look; of?: string };

/** The root of a plain one-word adjective; undefined for any other detail. */
function adjectiveRoot(d: Detail, tables: ClassifyTables): string | undefined {
  const family = d.words.length === 1 ? d.words[0]!.family : undefined;
  if (d.kind !== "adjective" || d.hosted || d.content || d.details?.length || d.frames?.length || family?.kind !== "content" || family.roots.length !== 1) return undefined;
  const root = family.roots[0]!;
  return tables.published.has(root) ? root : undefined;
}

/** What a term asks for, or `unread`: why the host cannot tell. */
export function soughtBy(term: Term, names: Names): Sought | { unread: string } {
  const { tables } = names;
  const t = throughAntecedent(term);
  // The word itself may name the application where what it points back to does not (`danar gwedovonal blobohan`).
  const own = term !== t && "details" in term ? (term.details ?? []) : [];
  const split = (all: readonly Detail[]): { rest: Detail[]; of?: string } => {
    const of = [...own, ...all].map((d) => holderIn(d, names)).find((name) => name);
    return { rest: [...all, ...own].filter((d) => holderIn(d, names) === undefined), ...(of === undefined ? {} : { of }) };
  };
  const look = (noun: string, all: readonly Detail[]): Sought | { unread: string } => {
    const { rest: details, ...of } = split(all);
    const traits = details.map((d) => adjectiveRoot(d, tables));
    const lost = details.find((_, i) => traits[i] === undefined);
    return lost ? { unread: `${lost.kind} (${lost.words.map((w) => w.raw).join(" ")}) on a noun` } : { kind: "look", look: { noun, traits: traits as string[] }, ...of };
  };
  switch (t.kind) {
    case "listener":
      return { kind: "host" };
    case "speaker":
      return { kind: "person" };
    case "literal":
      return { kind: "value", value: t.payload };
    case "number": {
      const value = termValue(t);
      return value?.kind === "scalar" && !value.percent ? { kind: "value", value: value.value } : { unread: "this number" };
    }
    case "thing": {
      if (t.head.plural) return { unread: `a group (${t.head.raw})` };
      if (!t.named) return look(t.root, t.details);
      const { rest, ...of } = split(t.details);
      return rest.length ? { unread: "a description on a name" } : { kind: "look", look: { name: `${t.root}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named)}` }, ...of };
    }
    case "pronoun": {
      const root = t.values?.["root"];
      return root === undefined ? { unread: `this pronoun (${t.word.raw})` } : look(root, t.details ?? []);
    }
    case "list": {
      const shared = t.sharedDetails ?? [];
      const kinds = shared.filter((d) => d.values["role"] === "kind" && holderIn(d, names) === undefined);
      const family = kinds[0]?.words[0]?.family;
      if (!isEvery(t) || kinds.length !== 1 || family?.kind !== "content" || family.roots.length !== 1) return { unread: "a list" };
      return look(family.roots[0]!, shared.filter((d) => d !== kinds[0]));
    }
    case "we":
    case "blank":
    case "clause":
    case "quote":
      return { unread: `a ${t.kind} in a role` };
    default:
      return assertNever(t, "term");
  }
}

/** Why the host cannot read a term in a command's role: an *every* and an and-list run once per item, so each item is read. */
export function unreadIn(term: Term, names: Names): string | undefined {
  const why = (t: Term): string | undefined => {
    const s = soughtBy(t, names);
    return "unread" in s ? s.unread : undefined;
  };
  if (term.kind !== "list" || !(isEvery(term) || isAndList(term))) return why(term);
  return (isAndList(term) ? undefined : why(term)) ?? term.members.map(why).find((w) => w);
}
