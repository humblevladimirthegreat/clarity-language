// The row types of the grammar tables (executable-grammar-tables pilot; a draft that the pilot's rows settle).
//
// Each file under src/grammar/ other than this one, index.ts, check.ts, expand.ts, render.ts and the generated files holds
// literals only: `export const grammar = { … } satisfies GrammarFile;`. A rule no field can state names a function
// by id (`predicate`, `fn`, `realize`), and the code stays with its engine.
import type { BoundaryColumn, BoundaryVia, NestedKind } from "../parse/boundaries.js";
import type { RejectionId } from "../parse/constructions.js";
import type { FamilyOrder, Seat } from "../parse/scope-profiles.js";
import type { FrameFamily, FrameMember, FrameReach } from "../parse/scope.js";

export type { FrameFamily, FrameMember, FrameReach, RejectionId };

/** An inventory set's name, and a job id from an inventory row (`closed-words.csv` or `lexicon-overlays.csv`, column `job`): `npm run grammar-sets -- --write`. */
export type { JobId, SetName } from "./sets.generated.js";
import type { JobId, SetName } from "./sets.generated.js";
/** The id of a function kept in an engine's code, registered under the row that names it. */
export type FnName = string;

/** A part-of-speech letter. */
export type Letter = "z" | "d" | "b" | "v" | "g" | "w" | "h" | "th" | "y" | "x";
/** A word ending or seam spelling (`l`, `m`, `n`, `r`, `x`, `ln`, …). */
export type Ending = string;

/** A page sentence a row rests on. `quote` is compared with whitespace and Markdown emphasis removed. */
export type Cite = { anchor: string; quote: string };
/** A cite where the page states no single sentence to quote (a family's sub-cite). */
export type AnchorCite = { anchor: string; quote?: string };
/** A row's cite or cites: one, or a list where the row rests on more than one sentence. The first is where the row sits. */
export type Cites = Cite | Cite[];
export type AnchorCites = AnchorCite | AnchorCite[];

/**
 * What a row says of its rule today. A row for something accepted: `allowed` (it has a real reading) or `unruled`
 * (accepted with a bare gloss, no job or an `unsettled` reading). A rejection row or exception: `open` (no reading
 * yet; its `note` says what is missing) or `closed` (ruled out; its `decision` names the reason).
 */
export type RowStatus = "allowed" | "unruled" | "open" | "closed";

/**
 * The status fields of a rejection row. `open` takes a `note`, `closed` a `decision`, and either stands in place
 * of `cite` (the row check holds a row to this, since the fields are flat).
 */
export type RejectionStatus = {
  /** Why there is no reading yet (status `open`). */
  note?: string;
  /** The `design-decisions.md` anchor that rules the form out (status `closed`): `design-decisions.md#id`, `#id` or `id`. */
  decision?: string;
  /** The rule has no spelling to write down (it rejects a shape, not a form), so the row has no witness. */
  noSpelling?: true;
  /**
   * The rule rejects by giving no word: the parser raises no rejection id (the word grammar has no alternative for the
   * spelling, `word.peggy`). It stands in place of `rejection`, and each plain reject witness must fail with no id,
   * on a status row or a ruled one.
   */
  noWord?: true;
};

// ---- word and construction rows (parser) ----

/** How a parser rule is shaped (`m1-parser.md` § Shapes). */
export type Shape = "word" | "partner" | "placement" | "reach" | "predicate";

/** One word as a row picks it out. Every field given must hold. */
export type Slot = {
  letters?: Letter[];
  endings?: Ending[];
  notEndings?: Ending[];
  /** The word is a member of this inventory set. */
  set?: SetName;
  /** The word's root, or its join series / vowel, where the set is not enough. */
  root?: string;
  /** A seam the word carries (`x` holder seam, `th` reach seam). */
  seam?: string;
  /** A number body inside the word (a numeric prefix's body before its `x`). */
  body?: NumberBody;
};

/**
 * A spoken number body as a slot picks it out (numeric-derivation.md): its marker syllables (`ra`, `ru`, `ro`,
 * `re`), how many digit syllables follow, and the digitless tails it may end in. Every field given must hold.
 */
export type NumberBody = {
  /** The marker syllables, spelled (`ra` for `+`, `ru` for `-`, `ro` for `#`, `re` for `_`). */
  markers?: string[];
  /** How many digit syllables: `min` to `max` (omit `max` for no bound). */
  digits?: { min: number; max?: number };
  /** The digitless tails, spelled (`wa`, `wu`, `mowa`, …); `[]` for none. */
  tails?: string[];
  /** Decimal, percent or digit groups allowed. */
  decimal?: true;
  percent?: true;
  groups?: true;
};

/** An exception to a word rule, listed by name. */
export type RuleException =
  | { id: string; status: "open"; slot: Slot; note: string; noSpelling?: true; noWord?: true }
  | { id: string; status: "closed"; slot: Slot; decision: string; noSpelling?: true; noWord?: true };

/** One row per feature: the letters and endings it goes on (today's `word-slots.csv` rows). */
export type WordRule = {
  id: string;
  feature: string;
  /** The rejection id it raises; a rule that gives no word has `noWord` instead. */
  rejection?: RejectionId;
  letters?: Letter[];
  endings?: Ending[];
  exceptions?: RuleException[];
  /** A word rule is a rejection row: `open` or `closed` once it is given a status (`--statuses` lists those without). */
  status?: "open" | "closed";
  cite?: Cites;
  accept: string[];
  reject: Reject[];
} & RejectionStatus;

/** A partner a word needs, forbids or may take. */
export type Partner = {
  side: "before" | "after" | "both";
  need: "required" | "forbidden" | "optional";
  adjacent: boolean;
  /** At most this many partners. */
  count?: number;
  /** What the partner is. */
  slot: Slot;
  /** The rule holds only when the host has one of these endings. */
  whenEnding?: Ending[];
  /** The rule does not hold when the host has one of these endings (on `-r` there is no partner). */
  unlessEnding?: Ending[];
};

/** What a rule depends on beyond the word and its neighbor. */
export type Reach = "none" | "antecedent" | "clause" | "fence" | "priorSentence";

/** Where a template is laid over the text. `word`: the parts of one word, in spelling order (body, seam, stem, ending). */
export type TemplateScope = "sentence" | "clause" | "list" | "island" | "word";

/** One position of a slot template, in text order. Optional and repeated positions are `min` and `max`. */
export type TemplatePosition = {
  /** Label used in the rendered string and in reports. */
  name: string;
  slot?: Slot;
  /** In a `word` template: the spellings this part may take (`x`, `mx`; an ending `l`). */
  spell?: string[];
  /** In a `word` template: the part is a content root (`V(CV)+`). */
  root?: true;
  /** In a `word` template: the part is a number body. */
  body?: NumberBody;
  /** Any word not picked out by an earlier position (the rest of the clause). */
  rest?: true;
  min: number;
  /** Omit for no upper bound. */
  max?: number;
};

/**
 * One item of a slot template: a position, or a combinator over items. The combinators are these five and no more
 * (enough for a sentence's left edge, discourse-hooks.md):
 * - `choice`: exactly one of the items;
 * - `group`: the items in order, as one item;
 * - `optional`: the item, or nothing;
 * - `repeat`: the item `min` (default 1) to `max` (default no bound) times;
 * - `item` with `except`: what `item` takes, unless a word of it is one an `except` slot picks out.
 */
export type TemplateItem =
  | TemplatePosition
  | { choice: TemplateItem[] }
  | { group: TemplateItem[] }
  | { optional: TemplateItem }
  | { repeat: TemplateItem; min?: number; max?: number }
  | { item: TemplateItem; except: Slot[] };

/** Where a word may stand, and how many of a kind a position holds. */
export type SlotTemplate = { scope: TemplateScope; positions: TemplateItem[] };

/** What the reader gives for a construction. */
export type Reads = {
  /** Classification class: `frame:<family>`, `detail:<kind>`, `label`, `link`, `structure`. */
  class: string;
  family?: FrameFamily;
  /** The reading part it writes (`edge:hook`, `lexReading:joinRelation`, …). */
  edge?: string;
  /** The job: from the word's inventory row, or one fixed id. */
  job?: "fromMember" | JobId;
  /** Today's classification-table key. */
  classKey?: string;
  reach?: FrameReach;
  /** Where a `g` / `h` detail attaches: the noun it describes, the verb, the whole clause, or the one word next to it. */
  attaches?: DetailAttach;
  /**
   * What a discourse link's `to` points at, as the discourse slot it is read from (`sentenceBefore`). A solver
   * template names that reading with the placeholders `T@to` (its claim term) and `@to` (its id).
   */
  to?: string;
  /** Values the reader sets on the word (`approx: "mx"`, `built: "numeric"`), by the reader's value name. */
  values?: Partial<Record<string, string>>;
  /** The label the realizer and the glosser give the word's body (a digitless body's `quasi`, `grain`). */
  label?: string;
};

/** Where a detail attaches (`Reads.attaches`). */
export type DetailAttach = "noun" | "verb" | "clause" | "word";

/** How a reading part fits another, in the matcher and the solver's `fits` facts (`m4-matcher-realizer.md`). */
export type Compare = "byRoot" | "byReferent" | "exactPayload" | "byValue" | "sameKind" | "bySpelling" | "bySite";

/** An equivalence: the two templates read the same. */
export type ReadsAs = { left: string; right: string; cite: Cite };

/**
 * The places `preferSlot` may name (a closed list): the row's own `hook` position; `first` or `last` in the body;
 * after the first phrase a word joins; after the roles; right before or after the verb; right before or after the
 * word that hosts it; on its host's seam.
 */
export const PREFER_SLOTS = ["hook", "first", "afterFirstPhrase", "afterRoles", "beforeVerb", "afterVerb", "last", "beforeHost", "afterHost", "onSeam"] as const;
export type PreferSlot = (typeof PREFER_SLOTS)[number];

/** Which form is preferred where several mean the same. */
export type Preference = {
  /** The default one of the positions a template allows. */
  preferSlot?: PreferSlot;
  /** A member implied when absent. */
  implied?: string;
  /** The marked spelling among those that share a job. */
  preferSpelling?: string;
  /** A realizer function for a choice with a condition or a rewrite. */
  realize?: FnName;
};

/** A rejected witness: the text, and the rejection id when it is not the row's own. */
export type Reject = string | { text: string; rejection: RejectionId };

/** A construction row: how words combine, and what that says. */
export type ConstructionRow = {
  /** The construction id, or the rejection id the row enforces. */
  id: string;
  shape: Shape;
  rejection?: RejectionId;
  /** The word or words the row is about. */
  slots?: Slot[];
  /**
   * The row stands for one row per member of the set its first set-naming slot names (`expandRows`, expand.ts): the
   * member row has the id `<id>.<member>`, the member as the slot's `root`, the member's job for `reads.job:
   * "fromMember"`, and each witness with `{member}` replaced by the member. A row written out under a member row's id
   * stands in place of the generated one. Without this field a set-naming row is one row about any member.
   */
  eachMember?: true;
  /** A member row's id where it is not `<id>.<member>`: a template with `{member}` (`overlay.{member}.g`). */
  memberId?: string;
  partner?: Partner;
  placement?: SlotTemplate;
  reach?: Reach;
  /** A named test that stays code (shape `predicate`, or a condition no field holds). */
  predicate?: FnName;
  reads?: Reads;
  /** One compare, or an ordered list: the first that applies decides (`["byReferent", "byRoot"]`: by referent when both sides resolve, else by root). */
  compare?: Compare | Compare[];
  /** `compare` keeps the ending (a question's channel value). */
  keepEnding?: true;
  readsAs?: ReadsAs[];
  prefer?: Preference;
  solve?: SolverField;
  /** `allowed` or `unruled` on a row for something accepted; `open` or `closed` on a rejection row ({@link RowStatus}). */
  status: RowStatus;
  /** Required on an `allowed` or `unruled` row; a rejection row's `note` or `decision` may stand in its place. */
  cite?: Cites;
  accept: string[];
  reject: Reject[];
  /** Pairs that must read the same (`sameReadings`). */
  same?: [string, string][];
  /** Pairs that must read differently. */
  differ?: [string, string][];
} & RejectionStatus;

// ---- solver ----

/** The placeholders a solver template may use (`m3-solver.md` § Placeholders). Logic variables stay as written. */
export const PLACEHOLDERS = [
  "Id",
  "T",
  "T[X]",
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
  "Say",
  "Z",
  "T@to",
  "@to",
  "…k",
] as const;
export type Placeholder = (typeof PLACEHOLDERS)[number];

export type RuleKind = "holds" | "choice" | "clash" | "gate" | "marker" | "fact" | "some";

/**
 * One rule template, in the logic language with placeholders. `trace` is the id of the rule's `fired` / `used`
 * twins (`widen`, `place`), which are built from it and from the head and body, so no template states them.
 */
export type SolverRule = { head: string; body: string[]; kind: RuleKind; trace?: string };

/** What the solver writes for a row: a pattern over reading parts and rule templates, or a kept function. */
export type SolverField =
  | {
      /** The reading parts the row takes. */
      takes: string[];
      rules: SolverRule[];
      /** The row writes no rule of its own (it only hosts or gates). */
      noRule?: true;
      /** Earlier claims the row withdraws (a retraction). */
      withdraws?: string[];
    }
  | { fn: FnName };

export type WrapKind = "view" | "say" | "mayChoice" | "mayGate" | "mayTerm" | "deny" | "marker" | "bind" | "members" | "mark";

/** How a frame wraps whatever is under it (`m3-solver.md` § The wraps). */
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
  rules: SolverRule[] | "noRow" | "data";
  /** Where `under` sits in `over`, when `over` has parts (a hinge's condition or outcome); omit for anywhere. */
  in?: "condition" | "outcome";
  cite: AnchorCites;
};

/**
 * One line of the frame → `FrameRef` mapping: a frame of this family (of this member, and carrying the seam, where
 * given) is named `ref` in `composesWith` and the pair exceptions. The most specific line that fits a frame names it.
 */
export type FrameRefRow = { family: FrameFamily; member?: FrameMember; seam?: true; ref: FrameRef };

/** A rule of every solver program, belonging to no construction. */
export type EveryProgramRule = { id: string; rule: SolverRule; cite: AnchorCites };

/** One boundary cell a family row states: whether its column crosses into a nested kind, and how (boundaries.ts). */
export type BoundaryCellRow =
  | { nested: NestedKind; verdict: "passes"; via: BoundaryVia; cite: AnchorCite }
  | { nested: NestedKind; verdict: "blocks"; cite: AnchorCite };

/** English for one member of a parser set, which has no inventory row; `form` is the written form where the member is a kind (`may` → the host form). */
export type MemberEnglish = { set: SetName; member: string; form?: string; english: string };

// ---- family rows (scope stage, reader, solver) ----

/** A member of a family that a row or a reader tells apart (today's `MemberProfile`). */
export type MemberRow = {
  id: string;
  member?: FrameMember;
  keys?: string[];
  feeling?: true;
  escapes?: ("holder" | "carried")[];
  claims?: false;
  cases?: { with: FrameFamily; order: "commutes" | "over"; cites: AnchorCite[] }[];
  anchor: string;
  /** How this member wraps what is under it, where it differs from its family's `wrap` (MAY in `stance`). */
  wrap?: Wrap[];
  /** The frames this member composes with by its wrap (an allow list, as on the family row). */
  composesWith?: FrameRef[];
};

/** What a frame family does: today's `FamilyProfile` plus the forms, the boundary, the carry and the wrap. */
export type FamilyRow = {
  family: FrameFamily;
  anchor: string;
  seat: Seat;
  order: FamilyOrder;
  orderCite?: AnchorCite;
  remark?: AnchorCite;
  escapes?: { holder?: AnchorCite };
  underForce?: AnchorCite;
  holderSeam?: AnchorCite;
  seamHost?: true;
  self?: true;
  textCites?: { cites: AnchorCite[]; with?: FrameFamily[]; except?: FrameFamily[] }[];
  members?: MemberRow[];
  never?: true;
  /** The forms that are this family (today's `FRAME_KEYS` rows). */
  forms: { key: string; reach: FrameReach; anchor: string; inShortReply?: "carried" | "dropped" }[];
  boundaryColumn: Extract<BoundaryColumn, "outerFrames" | "holder" | "binder" | "tone">;
  /** The cells of `boundaryColumn` that this family's page states, one per nested kind. */
  boundaryCells?: BoundaryCellRow[];
  carries?: { slot: "carriedFrame" | "supposition"; members?: string[]; cite: AnchorCite };
  inShortReply: "carried" | "dropped";
  claims?: false;
  /** Whether it changes what a question asks. */
  asks?: true;
  /** How it wraps what is under it, innermost first. */
  wrap?: Wrap[];
  /** The frames it composes with by its wrap (a family, or `family.member`); any other pair keeps today's result (an allow list). */
  composesWith?: FrameRef[];
};

// ---- one file ----

/** What one grammar file exports: a rule family's rows, each naming its page through its cite. */
export type GrammarFile = {
  /** This file, from the repo root (`src/grammar/join-relations.ts`). */
  file: string;
  wordRules?: WordRule[];
  constructions?: ConstructionRow[];
  families?: FamilyRow[];
  everyProgram?: EveryProgramRule[];
  pairExceptions?: PairException[];
  /** How a frame is named as a `FrameRef`, for the pair guards. */
  frameRefs?: FrameRefRow[];
  /** English for the parser-set members this page's rows name. */
  memberEnglish?: MemberEnglish[];
  /** The verdicts on the absolutes of the pages this file judges: a sentence a row's cite quotes is backed; the rest are noise or pending. */
  prose?: { judged: string[]; noise: ProseVerdict[]; pending: ProseVerdict[] };
};

/** One page sentence with an absolute that no row backs: its anchor, its quote (checked like a cite), and why. */
export type ProseVerdict = { anchor: string; quote: string; why: string };
