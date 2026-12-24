/**
 * The headings of a structural search (docs/meta/structural-search.md#headings): a match's heading is its standing, read
 * from `standingOf` and `commitment` (standing.ts), and the search adds no frame rule of its own. Browser-safe: no Node APIs.
 */
import { throughAntecedent } from "../interpret/match.js";
import { commitment, type Mode, type Step } from "../interpret/standing.js";
import type { Term } from "../interpret/types.js";
import { memberText } from "../forms/set-jobs.js";
import type { Ending } from "../parse/types.js";

/** The modes in the order of `Mode` in standing.ts: the order of the mode headings. */
export const MODE_ORDER: readonly Mode[] = ["denied", "asked", "directed", "ought", "proposed", "disputed", "supposed", "conditional", "possible", "aimed", "former", "ruled", "scoped", "unsaid"];

/** A heading's kind: the speaker's plain claim or denial, a path held back by steps, or one no order settles. */
export type HeadingKind = "asserted" | "denied" | "steps" | "not-settled";

/** One heading: its title, its kind, and the key the headings sort by. */
export type Heading = {
  /** What the heading reads, as `Asserted`, `Denied, told by azozon` or `Supposed`. */
  title: string;
  kind: HeadingKind;
  /** The sort key: Asserted, Denied, then the steps outermost first (an owner before the modes), Not settled last. */
  order: readonly number[];
};

/**
 * A term as a bare citation, through a pronoun's antecedent: a thing as its root and ending with no role letter
 * (`azozon`, whatever role or seam word named it), any other term as its word.
 */
export function termText(term: Term | undefined): string {
  if (!term) return "someone"; // fallback: an owner step may name no party (a quote with no speaker named)
  const t = throughAntecedent(term);
  if (t.kind === "thing") return `${t.root}${t.values?.["ending"] === undefined ? "" : memberText("parser.WORD_ENDING_CONSTRUCTIONS", t.values["ending"] as Ending)}`; // fallback: a thing with no ending (a bare compound part) shows its root
  if (t.kind === "list") return t.members.map(termText).join(", ");
  return "word" in t ? t.word.raw : t.kind;
}

/** The modes whose name does not say how the clause is put forward. */
const MODE_WORDS: Partial<Record<Mode, string>> = { ought: "ought to happen" };

/**
 * The words of one step: `told by X`, `held by X`, `content of V by X` (what X's `V` is about, `V` the verb as a bare
 * citation; no *by* when no one is named), or the mode's words.
 */
export function stepWords(step: Step): string {
  if (step.kind === "owner" && step.owner === "act") return `content of ${step.act ? termText(step.act) : "another clause"}${step.party ? ` by ${termText(step.party)}` : ""}`;
  if (step.kind === "owner") return `${step.owner === "told" ? "told by" : "held by"} ${termText(step.party)}`;
  if (step.kind === "mode") return MODE_WORDS[step.mode] ?? step.mode;
  return step.kind === "unsettled" ? "unsettled" : "not classified";
}

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * The heading of a path's steps (outermost first). *Asserted* when `commitment` gives the speaker `yes`, *Denied* on
 * `denial`; *Not settled* on an unsettled pair or a frame no standing row holds, so such a match is never asserted.
 * Otherwise the steps read innermost first (*Denied, told by azozon* is an owner step, then a `denied` step).
 */
export function headingOf(steps: readonly Step[]): Heading {
  const said = commitment(steps);
  if (said.value === "yes") return { title: "Asserted", kind: "asserted", order: [0] };
  if (said.value === "denial") return { title: "Denied", kind: "denied", order: [1] };
  if (said.why === "unsettled" || said.why === "unclassified") return { title: "Not settled", kind: "not-settled", order: [3] };
  const title = capital([...steps].reverse().map(stepWords).join(", "));
  return { title, kind: "steps", order: [2, ...steps.map((s) => (s.kind === "mode" ? MODE_ORDER.indexOf(s.mode) : -1))] };
}

/** Sort headings: by their `order` keys, a shorter key (an owner alone) before the longer ones beneath it. */
export function compareHeadings(a: Heading, b: Heading): number {
  for (let i = 0; i < Math.max(a.order.length, b.order.length); i++) {
    const x = a.order[i];
    const y = b.order[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    if (x !== y) return x - y;
  }
  return 0;
}
