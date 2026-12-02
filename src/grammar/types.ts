// The row types of the grammar tables (executable-grammar-tables pilot; a draft that the pilot's rows settle).
//
// Each file under src/grammar/ other than this one, index.ts, check.ts, render.ts and the generated files holds
// literals only: `export const grammar = { … } satisfies GrammarFile;`. A rule no field can state names a function
// by id (`predicate`, `fn`, `realize`), and the code stays with its engine.
import type { BoundaryColumn } from "../parse/boundaries.js";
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
};

/** An exception to a word rule, listed by name. */
export type RuleException =
  | { id: string; status: "open"; slot: Slot }
  | { id: string; status: "closed"; slot: Slot; decision: string };

/** One row per feature: the letters and endings it goes on (today's `word-slots.csv` rows). */
export type WordRule = {
  id: string;
  feature: string;
  rejection: RejectionId;
  letters?: Letter[];
  endings?: Ending[];
  exceptions?: RuleException[];
  cite: Cite;
  accept: string[];
  reject: Reject[];
};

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

/** Where a template is laid over the text. */
export type TemplateScope = "sentence" | "clause" | "list" | "island";

/** One position of a slot template, in text order. */
export type TemplatePosition = {
  /** Label used in the rendered string and in reports. */
  name: string;
  slot?: Slot;
  /** Any word not picked out by an earlier position (the rest of the clause). */
  rest?: true;
  min: number;
  /** Omit for no upper bound. */
  max?: number;
};

/** Where a word may stand, and how many of a kind a position holds. */
export type SlotTemplate = { scope: TemplateScope; positions: TemplatePosition[] };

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
};

/** How a reading part fits another, in the matcher and the solver's `fits` facts (`m4-matcher-realizer.md`). */
export type Compare = "byRoot" | "byReferent" | "exactPayload" | "byValue" | "sameKind" | "bySpelling" | "bySite";

/** An equivalence: the two templates read the same. */
export type ReadsAs = { left: string; right: string; cite: Cite };

/** Which form is preferred where several mean the same. */
export type Preference = {
  /** The default one of the positions a template allows. */
  preferSlot?: string;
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
  partner?: Partner;
  placement?: SlotTemplate;
  reach?: Reach;
  /** A named test that stays code (shape `predicate`, or a condition no field holds). */
  predicate?: FnName;
  reads?: Reads;
  compare?: Compare;
  /** `compare` keeps the ending (a question's channel value). */
  keepEnding?: true;
  readsAs?: ReadsAs[];
  prefer?: Preference;
  solve?: SolverField;
  /** First fill: `allowed` has a real reading; `open` accepts with a bare gloss, no job or an `unsettled` reading. */
  status: "allowed" | "open";
  cite: Cite;
  accept: string[];
  reject: Reject[];
  /** Pairs that must read the same (`sameReadings`). */
  same?: [string, string][];
  /** Pairs that must read differently. */
  differ?: [string, string][];
};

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
  "…k",
] as const;
export type Placeholder = (typeof PLACEHOLDERS)[number];

export type RuleKind = "holds" | "choice" | "clash" | "gate" | "marker" | "fact" | "some";

/** One rule template, in the logic language with placeholders. */
export type SolverRule = { head: string; body: string[]; kind: RuleKind };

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
export type Wrap = { kind: WrapKind; premises: "wrapped" | "bare" };

/** A frame over another, as a family name or `family.member`. */
export type FrameRef = FrameFamily | `${FrameFamily}.${string}`;

/** A pair of frames that does not compose: its own templates, no row today, or data-driven. */
export type PairException = {
  over: FrameRef;
  under: FrameRef;
  rules: SolverRule[] | "noRow" | "data";
  cite: AnchorCite;
};

/** A rule of every solver program, belonging to no construction. */
export type EveryProgramRule = { id: string; rule: SolverRule; cite: AnchorCite };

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
  forms: { key: string; reach: FrameReach; anchor: string }[];
  boundaryColumn: Extract<BoundaryColumn, "outerFrames" | "holder" | "binder" | "tone">;
  carries?: { slot: "carriedFrame" | "supposition"; members?: string[]; cite: AnchorCite };
  inShortReply: "carried" | "dropped";
  claims?: false;
  /** Whether it changes what a question asks. */
  asks?: true;
  /** How it wraps what is under it, innermost first. */
  wrap?: Wrap[];
  /** The families it composes with by its wrap; any other pair keeps today's result (an allow list). */
  composesWith?: FrameFamily[];
};

// ---- one file ----

/** What one grammar file exports, for one owning grammar page. */
export type GrammarFile = {
  /** The owning grammar page, by file name (`join-relations.md`). */
  page: string;
  /** This file, from the repo root (`src/grammar/join-relations.ts`). */
  file: string;
  wordRules?: WordRule[];
  constructions?: ConstructionRow[];
  families?: FamilyRow[];
  everyProgram?: EveryProgramRule[];
  pairExceptions?: PairException[];
};
