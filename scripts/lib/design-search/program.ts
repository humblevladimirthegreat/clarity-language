/**
 * The form space as a Clingo program (docs/meta/design-search.md#program): its cells as facts, the hard constraints as
 * rules, and the check of a candidate against them. A constraint derives `refused(Kind, Set, Job, Detail)` for each
 * candidate member that breaks it, and one integrity constraint refuses any program with a refusal, so a solver over
 * the space never proposes one; the check runs the program without it and reads the refusals.
 */
import { invariant } from "../../../src/assert.js";
import { FORM_TABLES, formsOf } from "../../../src/forms/tables.js";
import { call, splitAtom, unquote } from "../../../src/interpret/solve-clingo.js";
import type { Candidate, Design } from "./cost.js";
import { familySets, familySpace, lettersOf, splitForm, type Cell, type SetSpace, type SpaceOptions } from "./form-space.js";
import type { Pinned, RulePin } from "./pins.js";

/** The kinds of refusal, each a hard constraint: a pin's rule block, or a collision. */
export const REFUSALS = ["orthography", "phonotactics", "taken", "collision", "pin", "blocked"] as const;
export type RefusalKind = (typeof REFUSALS)[number];
export type Refusal = { kind: RefusalKind; set: string; job: string; detail: string };

const q = (s: string): string => JSON.stringify(s);
const fact = (name: string, ...args: string[]): string => `${name}(${args.map(q).join(",")}).`;

/** The rules of each pin's block. */
const RULE_BLOCKS: Record<RulePin, string> = {
  orthography: `refused(orthography,S,J,L) :- cand(S,J,F), seg(F,_,L), not alphabet(L).`,
  phonotactics: [
    `vpos(F,I) :- seg(F,I,L), vowel(L).`,
    `first(F,I) :- vpos(F,I), #false : vpos(F,K), K < I.`,
    `last(F,I) :- vpos(F,I), #false : vpos(F,K), K > I.`,
    `refused(phonotactics,S,J,"three vowels") :- cand(S,J,F), vpos(F,I), vpos(F,I+1), vpos(F,I+2).`,
    `refused(phonotactics,S,J,"vowels not a stack") :- cand(S,J,F), seg(F,I,A), seg(F,I+1,B), vowel(A), vowel(B), not stack(A,B).`,
    `refused(phonotactics,S,J,"consonants inside") :- cand(S,J,F), first(F,A), last(F,B), seg(F,I,X), seg(F,I+1,Y), I > A, I+1 < B, not vowel(X), not vowel(Y).`,
    `refused(phonotactics,S,J,"onset") :- cand(S,J,F), first(F,A), A > 1.`,
    `refused(phonotactics,S,J,"ending") :- cand(S,J,F), cand_ending(F,E), not close(E).`,
  ].join("\n"),
  closed: `refused(blocked,S,J,D) :- cand(S,J,F), cell(_,S,_,F,_,_,_,"closed"), decision(S,F,D).`,
};

/** The rules every program holds: collisions, the pins' members and spellings, and the one hard constraint. */
const BASE_RULES = [
  `moved(S,J) :- cand(S,J,_).`,
  `refused(taken,S,J,W) :- cand(S,J,F), cell(_,S,_,F,_,_,_,"taken"), taken_by(S,F,W).`,
  `refused(collision,S,J,F) :- cand(S,J,F), member(S,J2,F), J2 != J, not moved(S,J2).`,
  `refused(collision,S,J,F) :- cand(S,J,F), cand(S,J2,F), J2 != J.`,
  `refused(pin,S,J,W) :- cand(S,J,F), pinned_job(S,J,W), member(S,J,F0), F != F0.`,
  `refused(pin,S,J,W) :- cand(S,J,F), pinned_form(F,W), not member(S,J,F).`,
].join("\n");

export const HARD_CONSTRAINT = ":- refused(_,_,_,_).";

/** The letters, vowels, vowel stacks and word closes the phonotactics rules read, from the form tables. */
function letterFacts(): string[] {
  const table = (name: string) => {
    const t = FORM_TABLES.find((x) => x.name === name);
    if (!t) throw new Error(`no form table ${name}`);
    return t;
  };
  const letters = table("form.letter");
  const vowels = letters.members.filter((m) => m.job.endsWith("Vowel")).map((m) => ("form" in m ? m.form : ""));
  const stacks = formsOf(table("form.vowelSeries")).filter((v) => v.length === 2);
  const endings = formsOf(table("parser.WORD_ENDING_CONSTRUCTIONS"));
  const [plural] = formsOf(table("form.pluralMark"));
  const closes = ["", ...endings, ...endings.map((e) => e + plural)];
  return [...formsOf(letters).map((l) => fact("alphabet", l)), ...vowels.map((v) => fact("vowel", v)), ...stacks.map((s) => fact("stack", s[0]!, s[1]!)), ...closes.map((c) => fact("close", c))];
}

/** What took a taken cell, as its refusal says it: the base parser's accepting its probe, or the root or compound it is. */
export function takenWhy(cell: Pick<Cell, "takenBy" | "probe">): string {
  invariant(cell.takenBy, () => `design search: a taken cell with no takenBy (probe ${cell.probe})`);
  return cell.takenBy === "parser" ? `the parser accepts ${cell.probe}` : cell.takenBy;
}

/** The cells of some spaces as facts: `cell(Family, Set, Position, Spelling, Letter, Vowels, Ending, State)`, with each live cell's job, each closed cell's decision, and what took each taken cell (`takenWhy`). */
export function cellFacts(spaces: readonly SetSpace[]): string[] {
  const out: string[] = [];
  for (const s of spaces) {
    for (const c of s.cells) {
      out.push(fact("cell", c.family, c.set, c.position, c.spelling, c.letter, c.vowels, c.ending, c.state));
      if (c.job !== undefined) out.push(fact("job", c.set, c.spelling, c.job));
      if (c.decision) out.push(fact("decision", c.set, c.spelling, c.decision));
      if (c.state === "taken") out.push(fact("taken_by", c.set, c.spelling, takenWhy(c)));
    }
  }
  return out;
}

/** The program over some spaces: the pins' rule blocks and facts, every member of the design's sets, and the cells. */
export function program(design: Design, spaces: readonly SetSpace[], pins: Pinned, sets: Iterable<string> = design.sets.keys()): string {
  const members = [...sets].flatMap((set) => [...(design.sets.get(set) ?? [])].map(([job, form]) => fact("member", set, job, form)));
  return [
    "% rules",
    BASE_RULES,
    ...[...pins.rules].map((r) => RULE_BLOCKS[r]),
    "% pins",
    ...pins.jobs.map((j) => fact("pinned_job", j.set, j.job, j.why)),
    ...pins.forms.map((f) => fact("pinned_form", f.form, f.why)),
    "% letters",
    ...letterFacts(),
    "% members",
    ...members,
    "% cells",
    ...cellFacts(spaces),
  ].join("\n");
}

/** A spelling's letters and its ending as the orthography and phonotactics rules read them: `seg(Spelling, Index, Letter)`, `cand_ending(Spelling, Ending)`. */
export function spellingFacts(form: string): string[] {
  const out = lettersOf(form).map((l, i) => `seg(${q(form)},${i},${q(l)}).`);
  const parts = splitForm(form);
  if (parts && parts.vowels) out.push(fact("cand_ending", form, parts.ending));
  return out;
}

/** A candidate's respellings as facts: each member's new spelling, its letters, and its ending. */
export function candidateFacts(candidate: Candidate): string[] {
  const out: string[] = [];
  for (const [set, byJob] of Object.entries(candidate.trade ?? {})) {
    for (const [job, form] of Object.entries(byJob)) out.push(fact("cand", set, job, form), ...spellingFacts(form));
  }
  return [...new Set(out)];
}

/** The spaces a candidate is checked over: each family that names a traded set, with each new spelling added to its set's space. */
export function candidateSpaces(design: Design, candidate: Candidate, options: SpaceOptions): SetSpace[] {
  const traded = Object.keys(candidate.trade ?? {});
  const extra = Object.fromEntries(Object.entries(candidate.trade ?? {}).map(([set, byJob]) => [set, Object.values(byJob)]));
  const families = [...familySets(design)].filter(([, sets]) => sets.some((s) => traded.includes(s))).map(([f]) => f);
  return families.flatMap((f) => familySpace(design, f, { ...options, extra })).filter((s) => traded.includes(s.set));
}

/** Runs a program and reads its `refused/4` atoms; `unsat` when the hard constraint left no world. */
export async function solveRefusals(text: string): Promise<{ unsat: boolean; refusals: Refusal[] }> {
  const raw = await call(`${text}\n#show refused/4.`, 1, []);
  if (!raw.ok) throw new Error(raw.why);
  const refusals = (raw.witnesses[0] ?? []).map((atom) => {
    const { args } = splitAtom(atom);
    return { kind: args[0] as RefusalKind, set: unquote(args[1]!), job: unquote(args[2]!), detail: unquote(args[3]!) };
  });
  return { unsat: raw.unsat, refusals: refusals.sort((a, b) => `${a.set}.${a.job}.${a.kind}`.localeCompare(`${b.set}.${b.job}.${b.kind}`)) };
}

/** Every hard constraint a candidate breaks: the program over its sets' spaces, run without the integrity constraint. */
export async function checkCandidate(design: Design, candidate: Candidate, pins: Pinned, options: SpaceOptions): Promise<Refusal[]> {
  const spaces = candidateSpaces(design, candidate, options);
  const text = [program(design, spaces, pins, Object.keys(candidate.trade ?? {})), ...candidateFacts(candidate)].join("\n");
  return (await solveRefusals(text)).refusals;
}

/** One refusal's line: a closed cell as *blocked by* its decision. */
export function refusalLine(r: Refusal): string {
  if (r.kind === "blocked") return `${r.set}.${r.job}: blocked by ${r.detail}`;
  return `${r.set}.${r.job}: ${r.kind} (${r.detail})`;
}
