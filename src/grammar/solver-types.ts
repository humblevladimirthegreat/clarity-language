// The types of the solver's rows (rules, templates, wraps, pairs of frames, every-program rules) and of the family and
// member rows that the scope stage, the reader and the solver read.
import type { NestedKind, BoundaryVia, BoundaryColumn } from "../parse/boundaries.js";
import type { Seat, FamilyOrder } from "../parse/scope-profiles.js";
import type { FrameMember } from "../parse/scope.js";
import type { SetName } from "./sets.generated.js";
import type { Traits } from "./traits.js";
import type { FrameFamily, FrameReach, FnName, AnchorCites, AgentText, AnchorCite, Slot } from "./types.js";

// ---- solver ----

/** The placeholders a solver template may use. Logic variables stay as written. */
export const PLACEHOLDERS = [
  "Id",
  "T",
  "T[X]",
  "T[X,Y]",
  "T[k]",
  "T[a][b]",
  "T[v]",
  "c(Id)",
  "o(Id)",
  "c(Id,X)",
  "o(Id,X)",
  "i(Id,k)",
  "Cond",
  "Out",
  "K",
  "H",
  "Z",
  "T@to",
  "@to",
  "…k",
] as const;

/**
 * A rule's kind. `always` and `never` are the restrictor markers (`always(T)`, `never(T)`); `via` a channel fact
 * (`via(Id, Channel)`); `source` and `at` the facts of a channel's `bl-` word (`source(Id, S)`, `at(Id, When)`);
 * `mark` what a word says beside its claim (`mark(Id, M)`).
 */
export type RuleKind = "holds" | "choice" | "clash" | "gate" | "marker" | "fact" | "some" | "always" | "never" | "via" | "source" | "at" | "mark";

/**
 * One rule template, in the logic language with placeholders. `trace` is the id of the rule's `fired` / `used`
 * twins (`widen`, `place`), which are built from it and from the head and body, so no template states them. `heldBy`
 * goes on a marker with a wrapper inside it, and on every such one (`markerProblem`, check.ts): what holds it.
 */
export type SolverRule = { head: string; body: string[]; kind: RuleKind; trace?: string; heldBy?: HeldBy };

/**
 * What holds a marker over a part of the times (solver.md#translation-table): the marker that says at least as much, over a
 * part of its term (`always(T)` holds `always(except(T, O))`), or `nothing`, with the reason why no marker does.
 */
export type HeldBy = string | { nothing: string };

/**
 * A rule a kept function writes, as its row states it: a {@link SolverRule}, and `when`, the key the function picks
 * it by where it writes one of several (a sign, `hual` or `hal`, a branch). Rules with no `when` are written always.
 */
export type FnRule = SolverRule & { when?: string };

/** How many heads a function writes from one head template: one, one per pair of members (or ordered pair), per member, per verb. */
export const HEAD_OVER = ["one", "pair", "orderedPair", "each", "verb"] as const;

export type HeadOver = (typeof HEAD_OVER)[number];

/**
 * A head a kept function writes: a bare term (no `holds(..)`), since the function applies the sign, the wrap and
 * `on(Id)`; `over`, how many it writes; `body`, literals the function adds to the rule's body.
 */
export type FnHead = { term: string; over: HeadOver; body?: string[] };

/**
 * One row of the translation table (`solver.md#translation-table`): its number and its four other cells, each as the
 * page has it, character for character, links and backticks included.
 */
export type TranslationRow = {
  /** The `#` cell. */
  row: number;
  /** The *Row* cell. */
  title: string;
  /** The *Classification row* cell. */
  keys: string;
  /** The *Grammar anchor* cell. */
  anchors: string;
  /** The *Program* cell. */
  program: string;
};

/** What the solver writes for a row: a pattern over reading parts and rule templates, or a kept function. */
export type SolverField =
  | {
      /** The reading parts the row takes. */
      takes: string[];
      /** The rule templates the row writes. */
      rules: SolverRule[];
      /** The row writes no rule of its own (it only hosts or gates). */
      noRule?: true;
      /** Earlier claims the row withdraws (a retraction). */
      withdraws?: string[];
      /** The row of the translation table this entry is. */
      table?: TranslationRow;
    }
  | {
      /** The kept function that writes the row's rules: a key of `SOLVE_FNS` (grammar-tables.md#rows). */
      fn: FnName;
      /** The reading parts the function takes. */
      takes?: string[];
      /** The rules the function writes, read from the row (`translate-rows.ts`, `fnRules`); the function stays the guard. */
      rules?: FnRule[];
      /** The heads the function writes, read from the row (`translate-rows.ts`, `fnHeads`). */
      heads?: FnHead[];
      /** The row of the translation table this entry is. */
      table?: TranslationRow;
    };

export type WrapKind = "view" | "say" | "mayChoice" | "mayGate" | "mayTerm" | "deny" | "marker" | "bind" | "members" | "mark";

/** How a frame wraps whatever is under it. */
export type Wrap = {
  kind: WrapKind;
  premises: "wrapped" | "bare";
  /** The term a term wrap writes, with `T` for the term under it (`say(W, P, R, A, E, T)`, `view(H, T)`). */
  term?: string;
};

/** A frame over another, as a family name or `family.member`. */
export type FrameRef = FrameFamily | `${FrameFamily}.${string}`;

/**
 * One side of a pair exception: a frame ref, or `anyOf` a list of refs (an *or* list; `family.member` refs name less
 * than a whole family). `seam: true`: the side is the frame whose word carries the holder seam.
 */
export type PairSide = FrameRef | { anyOf: FrameRef[]; seam?: true };

/**
 * A pair of frames that does not compose: its own templates, no row today, or data-driven. `over` and `under`
 * follow scope order: `over` is the frame that covers.
 */
export type PairException = {
  over: PairSide;
  under: PairSide;
  /** The pair's own rule templates, `noRow` for no solver row today, or `data` for data-driven. */
  rules: SolverRule[] | "noRow" | "data";
  /** Where `under` sits in `over`, when `over` has parts (a hinge's condition or outcome); omit for anywhere. */
  in?: "condition" | "outcome";
  /**
   * The pair is `over` right before `under`, where it covers only the link and not the two claims it joins: a departure
   * from text order that a learner is taught. Every other pair exception is the solver's own, and no page teaches one.
   */
  rightBefore?: true;
  /** The `design-decisions.md` entry that keeps a `rightBefore` pair, written as a rejection row's `decision` is. */
  decision?: string;
  cite: AnchorCites;
  agentText?: AgentText[];
};

/**
 * One line of the frame → `FrameRef` mapping: a frame of this family (of this member, and carrying the seam, where
 * given) is named `ref` in `composesWith` and the pair exceptions. The most specific line that fits a frame names it.
 */
export type FrameRefRow = { family: FrameFamily; member?: FrameMember; seam?: true; ref: FrameRef };

/** A rule of every solver program, belonging to no construction. */
export type EveryProgramRule = {
  id: string;
  rule: SolverRule;
  cite: AnchorCites;
  /** The row of the translation table the rule is; two every-program rules may give one row (row 3, the clashes). */
  table?: TranslationRow;
  /** Why the rule has no truth rule: no sentence says it. Every rule with a `table` states it. */
  noTruth?: string;
};

/**
 * One boundary cell a family row states: whether its column crosses into a nested kind, and how (boundaries.ts). `only`
 * says which of the kind it speaks of, where the page tells some of them apart.
 */
export type BoundaryCellRow =
  | { nested: NestedKind; verdict: "passes"; via: BoundaryVia; only?: string; cite: AnchorCite }
  | { nested: NestedKind; verdict: "blocks"; cite: AnchorCite };

/** English for one member of a parser set, which has no inventory row; `form` is the written form where the member is a kind (`may` → the host form). */
export type MemberEnglish = { set: SetName; member: string; form?: string; english: string };

// ---- family rows (scope stage, reader, solver) ----

/** A member of a family that a row or a reader tells apart (today's `MemberProfile`). */
export type MemberRow = {
  id: string;
  /** The resolve stage's member tag, where pair rows match on it or `word` tells the member. */
  member?: FrameMember;
  /** The classification keys that are this member, where a reader matches on the key. */
  keys?: string[];
  /**
   * The words that are this member, where no key tells it from its family: a feeling word, a prescription, an attitude
   * about something still open. The scope stage tries it on a frame's word and writes `member`, which such a member must
   * state, on the frame (scope-profiles.ts `wordMember`); every reader takes the member from that tag.
   */
  word?: Slot;
  /** What the member stays outside of because it stays the speaker's: a holder's view, a frame carried from an earlier statement. */
  escapes?: ("holder" | "carried")[];
  /**
   * The carried frames, by their carry kind, that the member stays inside though it escapes `carried`: a frame carried
   * from an earlier statement covers it as the same frame in its own clause would (a feeling word under a carried
   * NOTIONAL, notional.md#follow-up-endings-notional). The cite is the page that says so.
   */
  insideCarried?: { kinds: ("channel" | "holder" | "notional")[]; cite: AnchorCite };
  /** `false`: its content is not asserted, so the clause claims nothing. */
  claims?: false;
  /**
   * The member's own cases against one family each, before the row's text order: it commutes, or its family covers. The
   * cases its traits derive are not written here (traits.ts `groundCases`); their cites are `caseCites`. A case with
   * `member` holds only against that member of the family (the hand count in the channel's own `stance`).
   */
  cases?: { with: FrameFamily; member?: FrameMember; order: "commutes" | "over"; cites: AnchorCite[] }[];
  /** The cite of each case the member's traits derive (traits.ts `groundCases`), by the family the case is against. */
  caseCites?: Partial<Record<FrameFamily, AnchorCite[]>>;
  /**
   * The cite of the member's own `layer: claim` where its family is a remark: the page that says a question asks about
   * it. The act word then covers it, and beside another remark it keeps text order (scope-profiles.ts `claimCases`).
   */
  layerCite?: AnchorCite;
  /** The act under which a member with a `layerCite` is a remark again, as its family is, with the page that says so. */
  remarkUnder?: { act: "command"; cite: AnchorCite };
  /**
   * The act of the sentence before that a short reply carries the member from, though it drops the family's `/th/` word
   * (`inShortReply`), with the page that says so: a *should* from the question that asks about it.
   */
  carriedUnder?: { act: "question"; cite: AnchorCite };
  /** The page section that teaches the member, `page.md#id`. */
  anchor: string;
  /** How this member wraps what is under it, where it differs from its family's `wrap` (MAY in `stance`). */
  wrap?: Wrap[];
  /** The frames this member composes with by its wrap (an allow list, as on the family row). */
  composesWith?: FrameRef[];
  /**
   * The scope traits where this member's differ from its family's (traits.ts; `effectiveTraits` lays them over the
   * family's). A `layer: ground` of its own derives its cases (`caseCites`), and with `carry: frame` the family's
   * `carries`; traits.test.ts holds the rest to `escapes`.
   */
  traits?: Partial<Traits>;
};

/**
 * What a frame family does: today's `FamilyProfile` plus the forms, the boundary, the carry and the wrap. Its traits
 * derive the profile's `seat`, `order`, `remark`, `escapes.holder` and `asks`, and the row's `carries` and
 * `inShortReply` (traits.ts `deriveFamilyRow`), each derived field's cite beside them.
 */
export type FamilyRow = {
  family: FrameFamily;
  /** The page section the family row sits in (its block and its trait badge go there), `page.md#id`. */
  anchor: string;
  agentText?: AgentText[];
  /** The cite of the order `traits.order` gives, where it is not `text` (`covers`, `free`); a text order may cite its page too. */
  orderCite?: AnchorCite;
  /**
   * The cite of `traits.layer: remark`: a remark of the speaker's on the claim escapes the act word (it stays yours and
   * outside what is asked) and commutes with another remark. The cite is the page that says it stays outside a question.
   */
  layerCite?: AnchorCite;
  /** The cite of `traits.owner: speaker` on a body word: it stays outside a holder's view. */
  ownerCite?: AnchorCite;
  /** The cite a pair row with the act word over the family cites, where its page states the pair (default: the act edge). */
  underForce?: AnchorCite;
  /** A holder seam sits on its word: the holder over it is fixed by word shape, citing this. */
  holderSeam?: AnchorCite;
  /** Its word can carry the holder seam (holder.md#naming-a-holder), and covers every frame its holder owns wherever it sits. */
  seamHost?: true;
  /**
   * The families whose word, right after this family's own word, is its operand: the two words are one frame about just
   * that word, so a frame of those families elsewhere in the clause commutes with it.
   */
  operand?: { families: FrameFamily[]; cite: AnchorCite };
  /**
   * Two frames of the family have a pair row of their own: by the family's `order` (`true`), or commuting, with the cite
   * of the section that says neither covers the other (two say words, each a say on the one act).
   */
  self?: true | { commutes: AnchorCite };
  /** Extra cites a text-order pair row cites: against each `with` family (default: every family), never against `except`. */
  textCites?: { cites: AnchorCite[]; with?: FrameFamily[]; except?: FrameFamily[] }[];
  /** The members a row or a reader tells apart. */
  members?: MemberRow[];
  /** The family never pairs (interpreter.md#pair-table). */
  never?: true;
  /**
   * The forms that are this family (today's `FRAME_KEYS` rows). A frame key's `anchor` is stated here and nowhere else:
   * the section where a learner first meets the key's frame. A construction row that reads the key cites where that
   * row sits, which may be a later section (the set row of the channels sits on evidentiality.md, and LIVE and MEMORY
   * teach the evidential on knowing.md), and never moves the key's anchor. An empty `anchor` is the one key whose page
   * has no section for it (`lexReading:unknown`); `note` is the key's classification note.
   */
  forms: { key: string; reach: FrameReach; anchor: string; inShortReply?: "carried" | "dropped"; note?: string }[];
  /** The column of the boundary table (boundaries.ts) whose cells say whether the family's frames pass into a nested reading. */
  boundaryColumn: Extract<BoundaryColumn, "outerFrames" | "holder" | "binder" | "tone">;
  /** The cells of `boundaryColumn` that this family's page states, one per nested kind. */
  boundaryCells?: BoundaryCellRow[];
  /**
   * The cite of the carried frame its traits derive (traits.ts `carriesOf`): `layer: ground` with `carry: frame`, on the
   * family or on the members that state it.
   */
  carryCite?: AnchorCite;
  /** The slot that carries the family's frame where the carry rule's `carriedFrame` is not it (NOTIONAL's `supposition`), with its cite. */
  carrySlot?: { slot: "supposition"; cite: AnchorCite };
  /**
   * Whether the family's frame carries into a short reply, where its layer does not give it (traits.ts
   * `shortReplyOf`: `claim` carries, any other drops), with its cite.
   */
  shortReply?: { value: "carried" | "dropped"; cite: AnchorCite };
  /** `false`: its content is not asserted, so the clause claims nothing. */
  claims?: false;
  /** How it wraps what is under it, innermost first. */
  wrap?: Wrap[];
  /** The frames it composes with by its wrap (a family, or `family.member`); any other pair keeps today's result (an allow list). */
  composesWith?: FrameRef[];
  /**
   * The family's scope traits: reach, order, layer, owner, and its carry and doubling where it has them (traits.ts),
   * from which the profile's fields, `carries` and `inShortReply` derive.
   */
  traits: Traits;
};

/**
 * A family row with the fields its traits derive, as the rows wrote them before (traits.ts `deriveFamilyRow`): what the
 * scope stage, the row blocks, the section stamps and the tools read. Its members' `cases` hold the derived cases too.
 */
export type DerivedFamilyRow = Omit<FamilyRow, "carrySlot" | "shortReply"> & {
  /** `edge`: outside the body, on the turn's left edge; `body`: in the body. */
  seat: Seat;
  /** `text`: the earlier covers the later; `covers`: over everything in its clause; `commutes`: with every frame. */
  order: FamilyOrder;
  /** A remark, with the cite of the page that says it stays outside a question. */
  remark?: AnchorCite;
  /** What else it stays outside of (a holder's view), with the cite that says so. */
  escapes?: { holder: AnchorCite };
  /** It changes what a question asks. */
  asks?: true;
  /**
   * The discourse slot that carries the family's frame on to later sentences, and the members it carries (omit
   * `members` for all of them).
   */
  carries?: { slot: "carriedFrame" | "supposition"; members?: string[]; cite: AnchorCite };
  /** Whether the family's frame carries into a short reply or drops from it (a form may state its own); read-reply.ts decides it today. */
  inShortReply: "carried" | "dropped";
};
