// When a sentence is true in a small world (docs/meta/solver.md#truth-check): the type a grammar row writes as `truth`.
// A small world has a few people, a few acts, two times and one kind of person, and says who does which act when, and
// who is of the kind. The solver has no part in it: a rule comes from the page sentence it quotes.
import type { Cite } from "../grammar/types.js";

/** The gaps a pattern may hold, by what fills them: two people, two acts, a time other than the plain one, a kind. */
export const GAPS = { person: ["A", "B"], act: ["P", "Q"], time: ["T"], kind: ["K"] } as const satisfies Record<string, readonly string[]>;
export type Sort = keyof typeof GAPS;
export type Gap = (typeof GAPS)[Sort][number];
type GapOf<S extends Sort> = (typeof GAPS)[S][number];

/** The variables of `every` and `any`, one for each sort they range over. */
export const VARS = { person: "X", act: "Y", time: "W" } as const satisfies Partial<Record<Sort, string>>;
type VarOf<S extends keyof typeof VARS> = (typeof VARS)[S];

/** A person: one a gap names, or the variable. */
export type Who = GapOf<"person"> | VarOf<"person">;
/** An act: one a gap names, or the variable. */
export type Act = GapOf<"act"> | VarOf<"act">;
/** A time: the one `{T}` names, the variable, or `plain`, the time a sentence with no time word is about. The two may be one time. */
export type When = GapOf<"time"> | VarOf<"time"> | "plain";

/**
 * When a sentence is true. `does` with no `when` is at the plain time; `oneOf` is exactly one; `open` is what the
 * sentence names and says nothing of (a claim it takes back), true either way. `every` and `any` range over the people,
 * the people of the kind (`of: "K"`), the acts or the times, those in `but` left out.
 */
export type Truth =
  | { does: Act; who: Who; when?: When }
  | { isA: GapOf<"kind">; who: Who }
  | { not: Truth }
  | { all: readonly Truth[] }
  | { some: readonly Truth[] }
  | { oneOf: readonly Truth[] }
  | { open: Truth }
  | { every: VarOf<"person">; of: "people" | GapOf<"kind">; but?: readonly GapOf<"person">[]; holds: Truth }
  | { every: VarOf<"act">; of: "acts"; but?: readonly GapOf<"act">[]; holds: Truth }
  | { every: VarOf<"time">; of: "times"; but?: readonly GapOf<"time">[]; holds: Truth }
  | { any: VarOf<"person">; of: "people" | GapOf<"kind">; but?: readonly GapOf<"person">[]; holds: Truth }
  | { any: VarOf<"act">; of: "acts"; but?: readonly GapOf<"act">[]; holds: Truth }
  | { any: VarOf<"time">; of: "times"; but?: readonly GapOf<"time">[]; holds: Truth };

/** A pattern of sentences (`{A} zul {P}.`), when each is true, and the whole sentences of the page that say so. */
export type TruthRule = { cite: Cite; says: string; truth: Truth };
