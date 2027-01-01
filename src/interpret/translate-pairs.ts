// The solver's pair guards for the holder, MAY, the say words, the hinges and the residue frames (residue, notional,
// contrary to, MIRATIVE) and *no longer* over a say word, read from the rows (src/grammar/): a frame is named by the frame → `FrameRef` mapping
// (`frameRefs`, a hinge by its member); a pair exception gives the pair its own rules, data or no row; else the pair
// composes when either side's row lists the other in `composesWith`; any other pair has no row (an allow list). Which
// order a pair is in is the reading's scope order.
import { grammar as hinge } from "../grammar/hinge.js";
import { grammar as holder } from "../grammar/knowing/holder.js";
import { grammar as may } from "../grammar/knowing/may.js";
import { grammar as say } from "../grammar/knowing/say.js";
import { grammar as contrary } from "../grammar/residue/contrary.js";
import { grammar as residue } from "../grammar/residue/core.js";
import { grammar as phase } from "../grammar/residue/phase.js";
import type { GrammarFile } from "../grammar/types.js";
import type { FamilyRow, FrameRef, FrameRefRow, PairException, PairSide, SolverRule } from "../grammar/solver-types.js";
import type { Frames } from "./translate-types.js";
import { over } from "./translate-helpers.js";
import type { Frame, Reading } from "./types.js";

const FILES: GrammarFile[] = [holder, may, say, hinge, residue, contrary, phase];
const PAIRS: PairException[] = FILES.flatMap((f) => f.pairExceptions ?? []);
const FAMILIES: FamilyRow[] = FILES.flatMap((f) => f.families ?? []);
const REFS: FrameRefRow[] = FILES.flatMap((f) => f.frameRefs ?? []);

/** A frame as the pair rows name it: its ref, and whether it is the word that carries the holder seam. */
export type PairFrame = { ref: FrameRef; seam: boolean };

/** What a pair of frames does: composes by its wraps, its own rules (an exception), data only, or no row. */
export type PairRule = "composes" | "rules" | "data" | "noRow";

/** How specific a `frameRefs` line is: by member and seam over by family. */
function refRowWeight(row: FrameRefRow): number {
  return (row.member ? 2 : 0) + (row.seam ? 1 : 0);
}

/** The member of a family row a frame's gloss names: the member of that id, or whose id is the gloss's first part. */
function memberOf(row: FamilyRow | undefined, gloss: string | undefined): string | undefined {
  if (!gloss) return undefined;
  return row?.members?.find((m) => m.id === gloss || gloss.startsWith(`${m.id}.`))?.id;
}

/** The ref of one of the reading's frames, by the `frameRefs` line that fits it best; a hinge then by its member. */
export function pairFrame(frames: Frames, f: Frame): PairFrame {
  const seam = f === frames.mayHost || f === frames.channel;
  const member = f === frames.may || f === frames.mayHost ? "may" : f === frames.channel || f === frames.heldChannel ? "channel" : undefined;
  const fits = REFS.filter((r) => r.family === f.family && (!r.member || r.member === member) && (!r.seam || seam));
  const row = fits.sort((a, b) => refRowWeight(b) - refRowWeight(a))[0];
  if (!row) throw new Error(`translate-pairs: no frameRefs line for the ${f.family} frame ${f.key}`);
  const sub = row.member ? undefined : memberOf(FAMILIES.find((r) => r.family === f.family), f.values["gloss"]);
  return { ref: sub ? (`${row.ref}.${sub}` as FrameRef) : row.ref, seam };
}

/** How well a ref in a row names a frame's ref: 2 the same ref, 1 its family, 0 not at all. */
function refFit(side: FrameRef, ref: FrameRef): number {
  return side === ref ? 2 : ref.startsWith(`${side}.`) ? 1 : 0;
}

/** How well a pair side names a frame: a ref names only a frame off the seam; `seam: true` only the seam word. */
function sideFit(side: PairSide, f: PairFrame): number {
  const refs = typeof side === "string" ? [side] : side.anyOf;
  const seam = typeof side === "string" ? false : !!side.seam;
  if (seam !== f.seam) return 0;
  return Math.max(...refs.map((r) => refFit(r, f.ref)));
}

/** The `composesWith` refs of a frame's family row and of its member row. */
function composesWith(f: PairFrame): FrameRef[] {
  const [family, member] = f.ref.split(".") as [string, string | undefined];
  const row = FAMILIES.find((r) => r.family === family);
  const own = member ? row?.members?.find((m) => m.id === member)?.composesWith : undefined;
  return [...(row?.composesWith ?? []), ...(own ?? [])];
}

/** The pair exception that names `o` over `u` best (in `within` of `o`, where given), if any. */
export function pairException(o: PairFrame, u: PairFrame, within?: "condition" | "outcome"): PairException | undefined {
  let best: PairException | undefined;
  let weight = 0;
  for (const p of PAIRS) {
    if (p.in && p.in !== within) continue;
    const a = sideFit(p.over, o);
    const b = sideFit(p.under, u);
    if (a && b && a + b > weight) [best, weight] = [p, a + b];
  }
  return best;
}

/**
 * What `o` over `u` does by the rows. A frame under a hinge in the same reading sits in its outcome (the condition is a
 * reading of its own), so a hinge over a frame is `in: "outcome"` unless `within` says otherwise.
 */
export function pairRule(o: PairFrame, u: PairFrame, within?: "condition" | "outcome"): PairRule {
  const p = pairException(o, u, within ?? (o.ref.startsWith("hinge") ? "outcome" : undefined));
  if (p) return Array.isArray(p.rules) ? "rules" : p.rules;
  const lists = (a: PairFrame, b: PairFrame): boolean => !b.seam && composesWith(a).some((r) => refFit(r, b.ref) > 0);
  return lists(o, u) || lists(u, o) ? "composes" : "noRow";
}

/** Two of the reading's frames in scope order, with what the one over the other does; no row when neither covers the other. */
export function readingPair(reading: Reading, frames: Frames, a: Frame, b: Frame): { over: Frame; rule: PairRule } {
  if (over(reading, a, b)) return { over: a, rule: pairRule(pairFrame(frames, a), pairFrame(frames, b)) };
  if (over(reading, b, a)) return { over: b, rule: pairRule(pairFrame(frames, b), pairFrame(frames, a)) };
  return { over: a, rule: "noRow" };
}

/** The say term as a pair text spells it, around the term it is said of: say row 4's fields by their names. */
const SAY_TERM = /say\(Who, Part, Reach, Answer, Ending, (\w+)\)/g;

/**
 * R4a-9: the rules of a hinge over a say word, from the pair's own texts (hinge.ts); undefined when the pair has none.
 * Each text states the say term once, on the outcome's slot: around `Out` in its head, or around the variable its
 * body fits to `o(Id)`. The rules come back with that term bare, in the shape of rows 5 to 7 less the conditional
 * term, so the caller signs and swaps the slot as it does there and its wrap writes the say term on it; a text with
 * the say term anywhere else throws.
 */
export function sayOutcomeRules(hinge: PairFrame, say: PairFrame): SolverRule[] | undefined {
  const rules = pairException(hinge, say, "outcome")?.rules;
  if (!Array.isArray(rules)) return undefined;
  return rules.map((rule) => {
    const said: string[] = [];
    const bare = (text: string): string => text.replace(SAY_TERM, (_, inner: string) => (said.push(inner), inner));
    const out = { ...rule, head: bare(rule.head), body: rule.body.map(bare) };
    const fitted = rule.body.map((l) => /^fits\((\w+), o\(Id\)\)$|^fits\(o\(Id\), (\w+)\)$/.exec(l)).find((m) => m);
    const slot = /\bOut\b/.test(rule.head) ? "Out" : (fitted?.[1] ?? fitted?.[2]);
    if (said.length !== 1 || said[0] !== slot) throw new Error(`translate-pairs: a hinge over a say word states the say term once, on the outcome's slot: ${rule.head} :- ${rule.body.join(", ")}`);
    return out;
  });
}

/**
 * What two remarks of the reading do beside each other (an attitude, MIRATIVE, a motive word): neither covers the
 * other, so the pair is the rows' in either order.
 */
export function besidePair(frames: Frames, a: Frame, b: Frame): PairRule {
  const [x, y] = [pairFrame(frames, a), pairFrame(frames, b)];
  const rule = pairRule(x, y);
  return rule === "noRow" ? pairRule(y, x) : rule;
}

/**
 * What MAY inside a hinge's condition does under the hinge: only a pair exception `in: "condition"` gives it a row
 * (an allow list; `composesWith` says nothing of a condition). `frames` are the hinge's reading's, `condFrames` the
 * condition's own reading's.
 */
export function conditionRule(frames: Frames, hinge: Frame, condFrames: Frames, f: Frame): PairRule {
  // Only MAY as the condition's reading names it (the `in: "condition"` rows are MAY's; a hinge inside the condition is
  // not the Because 13 pair, which has no `in`).
  const named = [condFrames.may, condFrames.mayHost];
  if (!named.includes(f) || !REFS.some((r) => r.family === f.family)) return "noRow";
  const p = pairException(pairFrame(frames, hinge), pairFrame(condFrames, f), "condition");
  return p ? (Array.isArray(p.rules) ? "rules" : p.rules) : "noRow";
}
