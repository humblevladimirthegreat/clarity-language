// When a sentence is true in a small world (docs/meta/truth-check.md#truth-check): the type a grammar row writes as `truth`.
// A small world has a few people, a few acts, three times and two kinds of person, and says who does which act when, who
// is of a kind, and the named facts of facts.ts. The solver has no part in it: a rule comes from the page sentence it quotes.
import type { Cite } from "../grammar/types.js";
import type { FACTS, FactName, FactPart } from "./facts.js";

/**
 * The gaps a pattern may hold, by what fills them: two people, two acts, a time other than the plain one, two kinds. A gap
 * may name another role for its word, and another ending after that: `{K:z}` is the kind as who acts, `{K:z:r}` the same
 * resumed, and `{A:}` the bare stem.
 */
export const GAPS = { person: ["A", "B"], act: ["P", "Q"], time: ["T"], kind: ["K", "J"] } as const satisfies Record<string, readonly string[]>;
export type Sort = keyof typeof GAPS;
export type Gap = (typeof GAPS)[Sort][number];
type GapOf<S extends Sort> = (typeof GAPS)[S][number];

/** The variables of `every` and `any`, one for each sort they range over. */
export const VARS = { person: "X", act: "Y", time: "W" } as const satisfies Partial<Record<Sort, string>>;
type VarOf<S extends keyof typeof VARS> = (typeof VARS)[S];

/** A person: one a gap names, the variable, or `S`, the speaker, whom no gap names (`zuwen`). */
export type Who = GapOf<"person"> | VarOf<"person"> | "S";
/** An act: one a gap names, or the variable. */
export type Act = GapOf<"act"> | VarOf<"act">;
/** A time: the one `{T}` names, the variable, `plain`, the time a sentence with no time word is about, or `earlier`, a time before it. The first and the third may be one time. */
export type When = GapOf<"time"> | VarOf<"time"> | "plain" | "earlier";

/** How many a `count` finds. */
export type Amount = { exactly: number } | { atLeast: number };

type PartOf = { who: Who; to: Who; claim: Truth; from: Truth };
/** A fact of facts.ts, with the parts it is about. */
export type NamedFact = { [F in FactName]: { fact: F } & { [R in Extract<(typeof FACTS)[F]["of"][number], FactPart>]: PartOf[R] } }[FactName];

/**
 * When a sentence is true. `does` with no `when` is at the plain time, and with `to` it is done to someone, so the person
 * does it; `isA` with no `when` is of no time; `oneOf` is exactly one; `open` is what the sentence names and says nothing of
 * (a claim it takes back), true either way. `more` ranks two people on the world's one scale. `may` is so in one of the ways
 * things may be, this world's own way among them, and `if … then` in each of them. `every`, `any` and `count` range over the
 * people, the people of a kind (`of: "K"`), the acts or the times, those in `but` left out. `event` is all of its parts, the
 * first of them the act and the others how, when or where it is done: a denial or a closed list among those who do the act,
 * or among the acts, is of the parts together, so that *not walking at the house* leaves open whether they walk (pairs.ts).
 */
export type Truth =
  | { does: Act; who: Who; when?: When; to?: Who }
  | { isA: GapOf<"kind">; who: Who; when?: When }
  | { more: Who; than: Who; when?: When; thanWhen?: When }
  | NamedFact
  | { may: Truth }
  | { if: Truth; then: Truth }
  | { count: VarOf<"person">; of: "people" | GapOf<"kind">; is: Amount; holds: Truth }
  | { not: Truth }
  | { all: readonly Truth[] }
  | { event: readonly [Truth, ...Truth[]] }
  | { some: readonly Truth[] }
  | { oneOf: readonly Truth[] }
  | { open: Truth }
  | { every: VarOf<"person">; of: "people" | GapOf<"kind">; but?: readonly GapOf<"person">[]; holds: Truth }
  | { every: VarOf<"act">; of: "acts"; but?: readonly GapOf<"act">[]; holds: Truth }
  | { every: VarOf<"time">; of: "times"; but?: readonly GapOf<"time">[]; holds: Truth }
  | { any: VarOf<"person">; of: "people" | GapOf<"kind">; but?: readonly GapOf<"person">[]; holds: Truth }
  | { any: VarOf<"act">; of: "acts"; but?: readonly GapOf<"act">[]; holds: Truth }
  | { any: VarOf<"time">; of: "times"; but?: readonly GapOf<"time">[]; holds: Truth };

/**
 * A pattern of sentences (`{A} zul {P}.`), when each is true, and the whole sentences of the page that say so. `line` is the
 * row of the translation table (`TranslationRow.row`) the rule is of, on a grammar row whose `solve` gives more than one.
 * `asks` is what the sentence asks as a question, with the page sentence that says so, where that is not all it claims.
 * `granted` is what whoever asks it takes to be so, with the page sentence that says so: it holds in the worlds the answer is
 * counted in, unless the talk before it says otherwise.
 */
export type TruthRule = { cite: Cite; says: string; truth: Truth; asks?: { cite: Cite; truth: Truth }; granted?: { cite: Cite; truth: Truth }; line?: number };

/** What a rule's sentence asks as a question: all it claims, unless a page says otherwise. */
export const askedTruth = ({ truth, asks }: TruthRule): Truth => asks?.truth ?? truth;

/** Why a row of the translation table has no truth rule: what about it is not true or false of a small world, never that the rule is hard to write. `line` is as on a {@link TruthRule}. */
export type NoTruth = { why: string; line?: number };
