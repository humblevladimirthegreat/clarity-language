// The row types of the grammar tables (executable-grammar-tables pilot; a draft that the pilot's rows settle).
//
// Each file under src/grammar/ other than this one, index.ts, check.ts, check-word-shape.ts, expand.ts, registry.ts, render.ts, summary-homes.ts, summary-text.ts, traits.ts, trait-badge.ts and the generated files holds
// literals only: `export const grammar = { … } satisfies GrammarFile;`. A rule no field can state names a function
// by id (`predicate`, `fn`, `realize`), and the code stays with its engine.
import type { BoundaryColumn, BoundaryVia, NestedKind } from "../parse/boundaries.js";
import type { RejectionId } from "./ids.generated.js";
import type { HookJob } from "../parse/hook-jobs.js";
import type { VowelJob } from "../forms/vowel-parts.js";
import type { FamilyOrder, Seat } from "../parse/scope-profiles.js";
import type { FrameFamily, FrameMember, FrameReach } from "../parse/scope.js";
import type { AnaphorKind, LexReading, MorphWordFamily, PointerVowel, Pos, ReachVowel, SayAnswer, Series, Unit, WritingBracket } from "../parse/types.js";
import type { OverlayKind } from "../lexicon-search.js";
import type { BodyPosition, OpeningPosition } from "../realize/body-order.js";
import type { GapKind } from "../realize/realize.js";
import type { NoTruth, TruthRule } from "../truth-check/truth.js";
import type { Traits } from "./traits.js";

export type { FrameFamily, FrameReach };

/** An inventory set's name, and a job id from an inventory row (`closed-words.csv` or `lexicon-overlays.csv`, column `job`): `npm run grammar-sets -- --write`. */
export type { JobId, SetName } from "./sets.generated.js";
import type { ClosedPronounJob, JobId, ParserWordEndingConstructionsJob, SetName } from "./sets.generated.js";
import type { SetJobs } from "./jobs.generated.js";
import type { WORD_GROUPS } from "./word-groups.js";
/** The id of a function kept in an engine's code, registered under the row that names it. */
export type FnName = string;

/** A word ending, by its job in `parser.WORD_ENDING_CONSTRUCTIONS` (`concrete`, `named`, `standInBack`, …). */
export type Ending = ParserWordEndingConstructionsJob;

/**
 * A page sentence a row rests on. `quote` is compared with whitespace and Markdown emphasis removed. `exceptionTo`: the
 * sentence states an exception, which the row holds, to the rule it names (grammar-tables.md#exceptions).
 */
export type Cite = { anchor: string; quote: string; exceptionTo?: ExceptionTo };
/** The rule an exception departs from: the row that states it (its `id`, or `family F`), or the section that teaches it (`page.md#id`) where no row does. */
export type ExceptionTo = string;
/**
 * A cite of a section that teaches the row in no prose sentence, list item or table row, with the reason (`noQuote`).
 * The row check fails a row's cite that has neither a quote nor a reason, and one that has both.
 */
export type BareCite = { anchor: string; noQuote: string };
/** A cite where the page states no single sentence to quote (a family's sub-cite). */
export type AnchorCite = { anchor: string; quote?: string; noQuote?: string; exceptionTo?: ExceptionTo };
/** A row's cite or cites: one, or a list where the row rests on more than one sentence. The first is where the row sits. */
export type Cites = Cite | BareCite | (Cite | BareCite)[];
export type AnchorCites = AnchorCite | AnchorCite[];

/**
 * One sentence of a section's agent summary that a row owns (grammar-tables.md#owned-text): `says`, the sentence as the
 * page prints it, its `{data-form=…}` tags included. `name` tells it from the owner's other sentences in the section.
 */
export type OwnedText = { anchor: string; says: string; name?: string };
/** A summary sentence that states this row's rule too and that another row owns, named as an order list names it ({@link SummaryOrder}). */
export type SharedText = { anchor: string; saidBy: string };
/**
 * A row's note for a reader. `prompt` is the note the translation prompt shows, in gloss notation, where a careful
 * reader still misreads the construction; `says`, the summary sentences that give what the form means, which that
 * prompt does not show (src/grammar/summary-homes.ts). A plain string is a `prompt` alone.
 */
export type ReaderNote = { prompt?: string; says: OwnedText[] };
/**
 * Advice on a choice between forms the parser accepts, for one section's summary: each form with the job that picks it,
 * and what to write when unsure. `form` is written as the page prints it, fragment tags included, or says what to do
 * (*leave the word out*).
 */
export type ChoiceAdvice = { anchor: string; name?: string; picks: { form: string; when: string }[]; unsure?: string };
/**
 * A sentence a row owns. `pending`: why no field can state a part of it yet, though the row states the rest. `home`
 * names the sentence that is to replace it, as an order list names it ({@link UnbackedText}): a template's, or a near
 * miss; a sentence that says the rule of two rows names both.
 */
export type RowText = OwnedText & { pending?: string; home?: string | string[] };
/** The templates that write a sentence from a row's fields (src/grammar/summary-templates.ts), each named for the field it reads. */
export const TEMPLATE_KINDS = ["hosted", "endings", "letters", "members", "slots", "partner", "at", "count", "reach"] as const;
export type TemplateKind = (typeof TEMPLATE_KINDS)[number];
/** A sentence a template writes from the row's fields: an entry with no `says`. An order list names it as it names the row's own text. */
export type TemplateText = { anchor: string; template: TemplateKind; name?: string };
export type AgentText = RowText | SharedText | TemplateText;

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
  /** The `design-decisions.md` anchor that rules the form out (status `closed`): `design-decisions.md#<id>`, `#<id>` or `<id>`. */
  decision?: string;
  /** The row has no spelling to write down (it rejects a shape, or reserves a reading, not a form), so it has no witness. */
  noSpelling?: true;
  /**
   * The rule rejects by giving no word: the parser raises no rejection id (the word grammar has no alternative for the
   * spelling, `word.peggy`). It stands in place of `rejection`, and each plain reject witness must fail with no id,
   * on a status row or a ruled one.
   */
  noWord?: true;
  /** What to write in place of the rejected form, as one sentence; `unassigned-reserved.md` shows it after the note or the decision link. */
  advice?: string;
  /**
   * The one line `ConstructionError` prints for the rejection id the row carries (its `rejection`, else its `id`): the
   * registry's `REJECTIONS` entry (src/grammar/registry.ts). One row per rejection id carries it.
   */
  message?: string;
  /** Where the rejection is taught, `page.md#id`, where that is not the row's first cite (with `message` only). */
  messageAt?: string;
  /**
   * Where the row sits when no cite places it (an open row with only a note): a page anchor, `page.md#id`. The row's
   * block and its `unassigned-reserved.md` group take it in place of a first cite (`rowSite`, expand.ts).
   */
  site?: string;
  /**
   * The shape of the word the row rejects, in the shape terms ({@link WordShape}). A word that fails the word grammar,
   * or passes it and misses the lexicon, is matched against it, and a match reports the row. Nothing else reads it.
   */
  wordShape?: WordShape;
  /**
   * The `wordShape` is laid only over a word that parses and misses the lexicon, never over a word the word grammar
   * rejects or the words of a sentence error: the shape is also the letters of words that parse with another reading
   * (a three-letter root's hook compound spells a five-letter root). Only with `wordShape`.
   */
  wordShapeMiss?: true;
};

// ---- word and construction rows (parser) ----

/** How a parser rule is shaped. */
export type Shape = "word" | "partner" | "placement" | "binding" | "predicate";

/**
 * The positions a rule may run at (a closed list; each is a site of the parse tree, the same for the parser and the
 * hook-job pass): `turn` the words before the body (calls, the act word, polar words); `sentenceStart` the linker's
 * place; `leftEdge` a hook before or right after the act word; `afterJoin`, `afterLinker` the opening hook run of a
 * joined clause, or of the clause after a linker; `afterTopic` the first unit after a linker that introduces or
 * returns a topic; `clauseStart`, `clauseEnd` the first and the last unit of a clause; `beforeVerb` a unit with no
 * verb before it and a verb after it (in a clause with no verb, its predicate); `afterVerb` the unit right after a verb;
 * `afterFreeWord` the unit right after an `/h/` word or a hook that points back, in a clause with a verb; `beforeJoin`
 * the last unit of a clause that a clause join follows; `listFirst` a list's first part, before any item; `listLast` right before a list's join
 * word, and the list's last item; `afterListJoin` what follows a list's join word; `hosted` the `/b/` right after a
 * host; `anywhere` (the default) any unit of a unit list, with its neighbours. A position says nothing of a hook's
 * job: that is `job` on the {@link Slot}. Where a form goes is another list: `preferSlot` ({@link Preference}) names a
 * position of the realizer's clause order (`body-order.ts`) or one of the {@link HOST_SLOTS}, not where a rule runs.
 */
export const POSITIONS = [
  "turn",
  "sentenceStart",
  "leftEdge",
  "afterJoin",
  "afterLinker",
  "afterTopic",
  "clauseStart",
  "beforeVerb",
  "afterVerb",
  "afterFreeWord",
  "beforeJoin",
  "clauseEnd",
  "listFirst",
  "listLast",
  "afterListJoin",
  "hosted",
  "anywhere",
] as const;
export type Position = (typeof POSITIONS)[number];

/**
 * What a partner or a count reads (a closed list): `unitList` the units of one clause, island or verb-list item, top
 * level only; `clause` the clause's own words, not a dependent sentence, an island, a bar or a hosted word, and each
 * member of a clause join on its own; `listPart` the items of one part of a list; `island` an island's units, nested islands included; `sentence` the
 * words between two periods; `talk` what is bound across periods. Each scope's level on the reach scale is
 * `SCOPE_REACH_LEVELS` (traits.ts).
 */
export const SCOPES = ["unitList", "clause", "listPart", "island", "sentence", "talk"] as const;
export type Scope = (typeof SCOPES)[number];

/**
 * The kinds of word a slot may name where no letter or set says it (a closed list): `hook` any hook form (a vowel
 * part and an ending `l`, `m`, `n` or `r`), with a job row or not; `act` the sentence's act word; `standIn` a stand-in
 * (its series is the slot's `root`); `linker` a word of the `/x/` opener's slot (a content root, which is a sentence linker or a topic word; an `x` compound, a topic word; or a numbered point).
 */
export const WORD_KINDS = ["hook", "act", "standIn", "linker"] as const;
export type WordKind = (typeof WORD_KINDS)[number];

/**
 * The kinds of unit a slot may name at a unit position (a closed list, the parser's `Unit` kinds): `np` a noun phrase,
 * `vp` a verb phrase, `predicate` a `/ɡ/` predicate, `adjectiveCoord` a `/ɡ/` join, `adverb` an `/h/` or `/th/` word, `hook` a
 * hook, `linker` an `/x/` linker, `writingSpan` a writing span, `island` a scope island, `clauseCoord` a clause join.
 */
export const UNIT_KINDS = ["np", "vp", "predicate", "adjectiveCoord", "adverb", "hook", "linker", "writingSpan", "island", "clauseCoord"] as const satisfies readonly Unit["kind"][];
export type UnitKind = (typeof UNIT_KINDS)[number];

/** A root a slot names: its letters, or the root of a pronoun by the pronoun's job, whatever root the data gives it (`pronounRoot`). */
export type SlotRoot = string | { pronoun: ClosedPronounJob };

/** One word as a row picks it out. Every field given must hold. */
export type Slot = {
  /** The word's role, by its job, is one of these; `[]` is a word with no role letter (a citation, a hook). */
  roles?: Pos[];
  /** The word's ending is one of these. */
  endings?: Ending[];
  /** The word's ending is none of these (`endings`' twin). */
  notEndings?: Ending[];
  /** The word is a member of this inventory set. */
  set?: SetName;
  /** The word's root, or its join series, where the set is not enough; a hook's vowels are `vowels`. A pronoun's root goes with no `set`. */
  root?: SlotRoot;
  /** The word's root, as `root` reads it, is one of these closed roots (`root` takes one). */
  roots?: string[];
  /** The word is a writing span opened by one of these brackets (`[` in `d[azozon`). */
  bracket?: WritingBracket[];
  /**
   * A seam the word carries (`x` holder seam, `th` a viewpoint lateral's), or a hooked join's seam by the job of its hook's
   * ending (`resume` in `zerxual`, `abstract` in `zemxual`, `concrete` in `zexual`, where the `-l` hook's `l` drops before the
   * `x`); `abstract` is a numeric prefix's approximate seam too (`zragemxezuyel`).
   */
  seam?: "x" | "th" | Ending;
  /** The number body the word carries: a number word's own, or a numeric prefix's body before its `x`. */
  body?: NumberBody;
  /** The kind of word, where no letter or set says it ({@link WORD_KINDS}): `{ kind: "hook", endings: ["n"] }` is the `-n` hooks. */
  kind?: WordKind;
  /** The word is of none of these kinds ({@link WORD_KINDS}): `{ notKind: ["hook", "linker"] }` is any word but a hook or a linker. */
  notKind?: WordKind[];
  /**
   * A hook's vowel part, apart from its ending, its column of the extra-noun grid, named by its member of the vowel
   * series (`openFront` for `ael` … `aer`, hook-members.ts `HookParts`): one of these. A hooked join's hook reads the same.
   */
  vowels?: VowelJob[];
  /** The hook's job (the hook-job pass gives it): one of these. A position names a site only, so a rule on a job says it here. */
  job?: HookJob[];
  /** The word is never a hosted `bl-` word. */
  notBl?: true;
  /** The word is a hosted `bl-` word (`blazozon`; clause.md#extra-nouns): `notBl`'s twin. */
  bl?: true;
  /** The word is never a `gl-` word before its noun (left-bound-adjectives.md): what `notBl` is for `bl-`. */
  notGl?: true;
  /** The word is a `gl-` word before its noun: `notGl`'s twin. */
  gl?: true;
  /**
   * An x-family word's stance vowel (`open` in `guwathal`): a count is how many vowels it has (`2` is a stacked vowel,
   * `guwathaol`; `0` is none), a list is the vowels it may be, by job (`["open"]`). A word with no x family never matches.
   */
  stanceVowel?: number | ReachVowel[];
  /** An x-family word has (`true`: `guwathemol`, horizon `m`) or has no (`false`) sake horizon letter moved mid-word. */
  horizon?: boolean;
  /**
   * Some root left of an x-family word's seam (the host: `uwe` in `zuwethan`) is one of these: any of the word's
   * roots there, not the whole list (`labelReachArrow` reads `some`).
   */
  leftRoots?: SlotRoot[];
  /**
   * Some root right of an x-family word's seam (a role compound's stem `uwe` in `zwazuwen`, a holder's `eye` in
   * `theyomeyenx`) is one of these, as `leftRoots` reads its side. A holder has one right root, so on a holder
   * (`seam: "x"`) `[{ pronoun: "generic" }]` is that root exactly.
   */
  rightRoots?: SlotRoot[];
  /** The word is a lateral with a landmark (a viewpoint lateral, `DIR th e`: `gewuhothel`); a lateral with an anchor root has none. */
  landmark?: true;
  /** The word carries the plural `-x` (`true`: `zwalx`) or does not (`false`); the ending before it is `endings`' to name. */
  plural?: boolean;
  /** The word is a resume pinned to one sense (`true`: `-rl`, `-rm`, whose ending `endings` reads as `resume`) or is not (`false`: plain `-r`, or any other ending). */
  pinned?: boolean;
  /**
   * A role pointer's event vowel is one of these, by job (`back` in `zwuzor`; pronouns.md#role-pointers): the binding's, where the
   * site passes one, else the word's own. A word that is no role pointer never matches.
   */
  pointerVowel?: PointerVowel[];
  /**
   * The part consonant is one of these: a role pointer's (the binding's, where the site passes one), a role compound's
   * (`adverb` in `hwuhowurol`), or a say word's (`object` in `hwudum`), by its job. A word with no part never matches.
   */
  part?: Pos[];
  /** A tag pronoun with this many tag vowels (`1`: `zwal`; `2`, a pair: `zwaol`). A word that is no tag never matches. */
  tagVowels?: number;
  /**
   * The unit is of one of these kinds ({@link UNIT_KINDS}; `unitRole` gives its phrase role), read where the site hands
   * over a unit: `{ unit: ["predicate"] }` is a `/ɡ/` predicate, not a `/ɡ/` join. A word handed over with no unit never
   * matches. The slot's word fields read the unit's own word (a predicate's `/ɡ/`, a hook, an `/h/` word, a linker), or the head of one noun phrase.
   */
  unit?: UnitKind[];
  /** The unit, a `/ɡ/` predicate or an `/h/` word, hosts a `/b/` (`true`: `gegunum blahelan`) or hosts none (`false`); any other unit never matches. */
  hosts?: boolean;
  /** The word's lexicon reading is one of these (`sake` in `thobatham`, `ordinary` in `thavurom`; `LexWord.reading`). */
  reading?: LexReading[];
  /** A say word's answer is one of these, by job (`open` allow, `close` forbid, `back` require, `front` their call: `close` in `hwudum`). A word that is no say word never matches. */
  answer?: SayAnswer[];
  /** A say word's label reach, the vowel after its `w`, is one of these, by job (`close` in `hwudam`, `closeFront` in `hwuevam`). A word that is no say word never matches. */
  reach?: ReachVowel[];
  /** The word's closed overlay is of one of these kinds (`plan` in `thagom`; `LexWord.overlay.kind`). A word with no overlay never matches. */
  overlayKind?: OverlayKind[];
  /**
   * A holder's host is a `/th/` overlay of one of these kinds (`evidential` in `thabelazawan`: the overlay row its left
   * root and grade spell). A word that is no holder, or whose host no overlay row spells, never matches.
   */
  holderKind?: OverlayKind[];
  /** The word's family is of one of these kinds (`content`, `x`, `say`, `number`, …; `MorphWordFamily`'s `kind`). */
  family?: MorphWordFamily["kind"][];
  /** The word is no member of this inventory set, read by the word part `set` reads (`set`'s twin); a word the set reads no part of matches. */
  notSet?: SetName;
};

/** The kinds of binding a row's `bind` names: resolve's {@link AnaphorKind}s. */
export const BIND_KINDS = ["content", "number", "role", "pointer", "tag", "topic", "landmark", "asOf"] as const satisfies readonly AnaphorKind[];

/**
 * The states of a resolved binding a row's `bind` names: `rebind`, a bound tag assigned again while it is live
 * (`boundRebind`); `expired`, a tag recalled after its bound reach ended (`boundExpired`); `unbound`, no antecedent; `ownSlot`, a self pointer that names its own slot (`ownSlot`);
 * `pinnedName`, a `-rl` / `-rm` resume with no earlier word of its sense and a name of its stem (`pinnedName`);
 * `linkerGroup`, a resume with `-x` of a published linker (`linkerGroup`). All but `rebind` and `linkerGroup` are
 * bindings with no antecedent.
 */
export const BIND_STATES = ["rebind", "expired", "unbound", "ownSlot", "pinnedName", "linkerGroup"] as const;
export type BindState = (typeof BIND_STATES)[number];

/** A condition on one resolved binding (`AnaphorBind`, src/parse/types.ts): its kind, and the state it is in where one is named. */
export type BindCondition = { kind: AnaphorKind; state?: BindState };

/**
 * Which row of its anaphor kind a row is (`ConstructionRow.anaphor`): `bound`, the reading where the anaphor finds its
 * antecedent; `unbound`, what happens with none (an open reading or a rejection, as `ANAPHORS` gives for the kind).
 */
export type AnaphorSide = "bound" | "unbound";

/**
 * What every row of one anaphor kind shares (`ANAPHORS`, src/grammar/anaphors.ts; grammar-tables.md#rows): the bound
 * row's `dependsOn`, where it states one, and what the kind does with no antecedent: `open`, a reading with
 * `dependsOn: "none"`; `rejected`, the row raises its own id with `bind: { kind, state: "unbound" }`.
 */
export type AnaphorEntry = { dependsOn?: DependsOn; unbound?: "open" | "rejected" };

/** The fields a folded overlay group states per member (`ConstructionRow.members`); every other field is the row's. */
export type MemberFields = Partial<Pick<ConstructionRow, "summary" | "reader" | "choose" | "taughtAt" | "cite" | "agentText" | "noTeaching" | "accept" | "reject" | "same" | "differ">>;

/** The shared item after a list join (`ConstructionRow.sharedAfter`): the series the list's join word comes from, and its one member where the row names one. */
export type SharedAfter = { series: SetName; root?: string };

/**
 * A spoken number body as a slot picks it out (numeric-derivation.md): its marker syllables (`ra`, `ru`, `ro`,
 * `re`), how many digit syllables follow, and the digitless tails it may end in. Every field given must hold of the
 * body, wherever a row states one: a slot, a `wordShape` or a template's position. Each fails on a word that carries
 * no number body, so `body: {}` is any number or numeric prefix (`bodyStem`, src/forms/number-body.ts).
 */
export type NumberBody = {
  /**
   * The marker syllables, spelled (`ra` for `+`, `ru` for `-`, `ro` for `#`, `re` for `_`). `roe` picks out a date
   * (`_#`) alone, and `re` a date with every other label.
   */
  markers?: string[];
  /**
   * How many digit syllables: `min` to `max` (omit `max` for no bound). The groups' digits, the point not counted,
   * and those folded into a hyperbole's tail (`th#3e` has 1); exponent digits and `mowa`, `bawa` count none.
   */
  digits?: { min: number; max?: number };
  /** The digitless tails, spelled (`wa`, `wu`, `mowa`, …); `[]` for none. */
  tails?: string[];
  /** The tail is none of these (`tails`' twin): `["wu"]` is any body but one ending in `wu`, or with no tail. */
  notTails?: string[];
  /** The value of a plain body (`plain`): `min` to `max`. A body that is not plain never matches. */
  value?: { min?: number; max?: number };
  /** The body is (`true`) or is not (`false`) one group of digits alone: no exponent, point, percent or tail. */
  plain?: boolean;
  /** The body is (`true`) or is not (`false`) a special value: no digit group, and a digitless tail (special-values.md). */
  special?: boolean;
  /** The body has a decimal point (`ye`) in one of its groups. A body that may have one or not leaves the field out. */
  decimal?: true;
  /** The body has a percent (`yo`). */
  percent?: true;
  /** The body has percentage points (`yu`, written `%*`), apart from percent (`yo`). */
  percentPoints?: true;
  /** How many digit groups have `yo` or `yu`, `min` to `max` (`g+2%,300%` has 2, `g+2,300%` has 1). */
  percentGroups?: { min?: number; max?: number };
  /** Some digit group other than the last has `yo` or `yu` (`g+2%,300`, not `g+2,300%`). */
  percentNotLast?: true;
  /** The body has two or more digit groups. */
  groups?: true;
  /** How many digit groups the body has, `min` to `max` (`max: 0` is none, as in the blank `wrar`). */
  groupCount?: { min?: number; max?: number };
  /**
   * The body is signed with one of these and is not zero (`+` is `ra`, `-` is `ru`; a body whose every group's
   * mantissa is zero with no exponent digits has no sign), as an offset from now reads it (`offsetSign`): `brul`
   * is `-`.
   */
  sign?: ("+" | "-")[];
  /**
   * The body has an exponent with its own digits, and that exponent meets every field given (`{}` is any): a group's
   * (`wageyaba`, `+1e3`; `rawubayamo`, `+0e-1`) or a digitless tail's (`rawuba`, `+e-1`, whose digits follow the
   * tail). `sign` is the exponent's own (`+` for `wa`, `-` for `wu`), `value` its digits' value without the sign
   * (`e-10` is 10), `digits` how many digit syllables it has, and `zeroInFront` says that a zero stands before its
   * other digits (`e03`, not `e0`). A bare `wa` or `wu` (`+e`) has none.
   */
  exponent?: { sign?: "+" | "-"; value?: { min?: number; max?: number }; digits?: { min?: number; max?: number }; zeroInFront?: true };
  /**
   * The value of the body's one group of whole digits, before or after an exponent (`3` in `+3e0`, `0` in `+0e-1`,
   * `12` in `#12e`), within `min` to `max`. Where `value` reads plain bodies only, it reads a body with an exponent too.
   * A body with no digits, a point, a percent, a code or two or more groups never matches.
   */
  digit?: { min?: number; max?: number };
};

/** An exception to a word rule, listed by name. */
export type RuleException =
  | { id: string; status: "open"; slot: Slot; note: string; noSpelling?: true; noWord?: true }
  | { id: string; status: "closed"; slot: Slot; decision: string; noSpelling?: true; noWord?: true };

/** One row per feature: the roles and endings it goes on (the parser reads a rule's roles through `wordRuleAllows`). */
export type WordRule = {
  id: string;
  agentText?: AgentText[];
  /** The feature in words, as the row's block prints it (`plural -x after the ending`). */
  feature: string;
  /** The rejection id it raises; a rule that gives no word has `noWord` instead. */
  rejection?: RejectionId;
  /** The roles, by job, the feature goes on. */
  roles?: Pos[];
  /** The endings the feature goes on. */
  endings?: Ending[];
  /** Exceptions to the rule, each a slot with its own status ({@link RuleException}). */
  exceptions?: RuleException[];
  /** A word rule is a rejection row: `open` or `closed` once it is given a status (`--statuses` lists those without). */
  status?: "open" | "closed";
  /** The page sentence or sentences the rule rests on (grammar-tables.md#verdicts). */
  cite?: Cites;
  /** Witnesses the parser must accept, a teaching one marked (grammar-tables.md#rows). */
  accept: Accept[];
  /** Witnesses the parser must reject, each with the row's rejection unless it names its own. */
  reject: Reject[];
} & RejectionStatus;

/** A partner a word needs, forbids or may take. */
export type Partner = {
  /** The side of the host the partner is looked for on. */
  side: "before" | "after" | "both";
  /** `required`: the rule fails when no partner is found; `forbidden`: it fails when one is; `optional`: it never fails. */
  need: "required" | "forbidden" | "optional";
  /** `true`: the partner is the next word or unit on its side (past `skip`); `false`: any one on that side within `scope`. */
  adjacent: boolean;
  /** At most this many partners. */
  count?: number;
  /** What the partner is. */
  slot: Slot;
  /** The rule holds only when the host has one of these endings. */
  whenEnding?: Ending[];
  /** The rule does not hold when the host has one of these endings (on `-r` there is no partner). */
  unlessEnding?: Ending[];
  /** What the rule reads to find the partner, when it is not adjacent ({@link SCOPES}). */
  scope?: Scope;
  /** Words of these roles between the host and the partner are passed over (an `adjacent` partner is the next word that is none of them). */
  skip?: Pos[];
  /**
   * Host and partner pairs the rule does not hold for: the host is one `host` picks out and the partner one `partner`
   * does (`ul` + `barl`).
   */
  except?: { host: Slot; partner: Slot }[];
  /** The rule does not hold when the partner, a hosted `/b/`, is of a kind a job of the host word takes (`ConstructionRow.hosted`, `JOB_KINDS`). */
  unlessHosted?: true;
  /** With `side: "both"`: the word before and the word after agree in their part-of-speech letter, or in the kind of range endpoint they are. */
  agree?: PartnerAgree;
  /**
   * The partner is a hosted `/b/`'s offset: found when the slot picks out the `/b/`, or when the `/b/` is no number
   * and this slot picks out the number word after it (`Hosted.amount`: `gragel` in `thevum blugorum gragel`). The
   * offset is the first number of the two, as `offsetSign` reads it; a `/b/` with no amount after it is read alone.
   */
  amount?: Slot;
  /**
   * The partner is an offset from now (design-decisions D-10; grammar-tables.md#rows): `writeTraitRows` writes `amount`
   * as the partner's `slot`, so the offset is the number partner itself.
   */
  offset?: true;
};

/**
 * The jobs a `/b/` may have right after a `/th/` or `/h/` word (`ConstructionRow.hosted`; grammar-tables.md#rows): a
 * channel's `source`; an `offset` from now, or a `laterOffset` alone (PLAN); a `date`, or `anyDate`, one with no digits
 * too; whose `stake` a sake is; the
 * `sayer` of a say word; what CAUSE names (`causer`); a hinge's or a relation's `partner`; a `price`; the `person` an act
 * is for; the `model` a likeness names; an as-of `snapshot`; an ordinary `/h/` word's `landmark`. A forward stand-in
 * (`blarl`) is no job here: `standInHost` and `groundsChannel` say where it goes.
 */
export const HOSTED_JOBS = ["source", "offset", "laterOffset", "date", "anyDate", "stake", "sayer", "causer", "partner", "price", "person", "model", "snapshot", "landmark"] as const;
export type HostedJob = (typeof HOSTED_JOBS)[number];

/** The jobs of the words `when` picks out, in place of the row's slots: on a row whose words differ in their jobs (a holder, by the kind of its host), or whose slot the parser does not read. */
export type HostedWhen = { when: Slot; jobs: HostedJob[]; anchor?: string };

/** A kind of `/b/` (`HOSTED_KINDS`): the slot that picks out the word, or, with `amountOn`, a word that slot picks out with such a number after it; `thing` on a kind that names a thing, not a time. */
export type HostedKindEntry = { slot: Slot; amountOn?: Slot; english: string; thing?: true };

/** What a job of a `/b/` takes (`JOB_KINDS`): kinds by name, or `thing` for every kind that names one. */
export type HostedJobEntry = { kinds: ("offset" | "date" | "openDate" | "thing")[]; english: string };

/** What a rule depends on beyond the word and its neighbor. */
export type DependsOn = "none" | "antecedent" | "clause" | "fence" | "priorSentence";

/** What the two sides of a partner agree in (`Partner.agree`). */
export type PartnerAgree = "letter" | "endpointKind";

/** What a count is kept by: one count per part-of-speech letter, one per role, or the number of distinct roles. */
export const COUNT_KEYS = ["perWordRole", "perRole", "distinctRoles"] as const;
export type CountKey = (typeof COUNT_KEYS)[number];

/**
 * How many of a kind a scope holds: `min` to `max` of the words or units `slot` picks out (`{}` for any), counted over
 * the whole scope or by `key`. `{ slot: {}, max: 1, key: "perRole", scope: "unitList" }`: one phrase per role.
 */
export type Count = {
  /** What is counted: the words or units this slot picks out (`{}` for any). */
  slot: Slot;
  /** The fewest the scope may hold; omit for no lower bound. */
  min?: number;
  /** Omit for no upper bound. */
  max?: number;
  /** What the count is kept by ({@link COUNT_KEYS}); omit for one count over the whole scope. */
  key?: CountKey;
  /** What the count reads ({@link SCOPES}). */
  scope: Scope;
  /**
   * The count applies only when some unit of the scope is one this slot picks out (a kind subject, a time hinge with an
   * offset): a scope with none passes. Read as a unit slot is (`unitMatches`).
   */
  when?: Slot;
};

/**
 * One place of a failed parse's token pattern (`FailurePattern.before`): a token of one of these types (the token
 * names of `src/parse/tokens.ts`, `HostedB`, `Polar`), or with `not` of none of them; with no `tokens`, any token.
 * With `many`, a run of one or more such tokens, as long as it goes.
 */
export type FailureToken = { tokens?: string[]; not?: true; many?: true };

/**
 * A pattern on the token stream of a parse that failed, as `markContext` retyped it (`ConstructionRow.onFailure`,
 * enforce-failure.ts): the token the parse stopped on and the tokens before it, or the depth of the island braces.
 */
export type FailurePattern = {
  /** The token the parser's first error sits on is of one of these types (token names, as `FailureToken.tokens`). */
  at?: string[];
  /** The tokens right before the failed token, in text order, the last one nearest it. */
  before?: FailureToken[];
  /**
   * The parse may stop on a word that describes the one `at` names (`yel welazem yemem`): the pattern passes over a run
   * of these types from the failed token on, and reads `at` on the token after it. `before` still counts from the failed token.
   */
  past?: string[];
  /**
   * The island braces over the whole stream, apart from where the parse stopped, as the first brace fault in text
   * order: `below`, a `}` with no `{` open; `open`, a sentence end or the text's end with a `{` still open.
   */
  depth?: "below" | "open";
};

/**
 * How two stacked act words agree (`ActCondition.agree`): `word`, the same act word twice (`yul yul`, `stackKind`'s
 * emphasis); `series`, the same join series, the endings aside (`yol yom`, `yal yam`).
 */
export const ACT_AGREES = ["word", "series"] as const;
export type ActAgree = (typeof ACT_AGREES)[number];

/**
 * A condition on a turn's act words (`ConstructionRow.whenAct`, enforce-act.ts), read over the utterance's left edge:
 * the act word is the outer of two stacked act words or the only one (`actWord`, src/parse/series.ts), and the inner
 * one is how the turn sounds. Every field given must hold; the slots read the act word as a word (`root` is its join
 * series' job: `rankMore` in `yol`).
 */
export type ActCondition = {
  /** The act word is one this slot picks out (`{ set: "parser.DIRECTIVE_ACTS" }`); a turn with no act word never matches. */
  act?: Slot;
  /** The act word is none this slot picks out (`{ roots: ["orExactlyOne"], endings: ["l", "m"] }`: `yel`, `yem`); a turn with no act word matches. */
  notAct?: Slot;
  /** The inner of two stacked act words is one this slot picks out (`{}`: any); a turn with one act word or none never matches. */
  inner?: Slot;
  /** The two stacked act words agree so ({@link ACT_AGREES}); a turn with one act word or none never matches. */
  agree?: ActAgree;
};

/** What holds at one of a row's positions only (`ConstructionRow.atOnly`). */
export type AtPosition = {
  /** The row's word may stand here several times in a row: at most `max` (omit `max` for no bound). Without `run`, once. */
  run?: { max?: number };
  /**
   * The row runs here only when this partner test holds: on the word before (after a linker: no `/b/` noun right after
   * the hook), or with `side: "after"` on the units after the row's unit in its unit list (`adjacent`: the next one).
   */
  when?: Partner;
  /**
   * The row passes over the units these slots pick out from the position on (a resume hook after the verb) and reads
   * the first unit after them, at a unit position.
   */
  skip?: Slot[];
};

/** Where a template is laid over the text. `word`: the parts of one word, in spelling order (body, seam, stem, ending). */
export type TemplateScope = "sentence" | "clause" | "list" | "island" | "word";

/** One position of a slot template, in text order. Optional and repeated positions are `min` and `max`. */
export type TemplatePosition = {
  /** Label used in the rendered string and in reports. */
  name: string;
  /** The word or unit that may stand here. */
  slot?: Slot;
  /** In a `word` template: the spellings this part may take (`x`, `mx`). */
  spell?: string[];
  /** In a `word` template: the endings this part may take, by job, shown as the default inventory spells them. */
  endings?: Ending[];
  /** In a `word` template: the part is a content root (`V(CV)+`). */
  root?: true;
  /** In a `word` template: the part is a number body. */
  body?: NumberBody;
  /** Any word not picked out by an earlier position (the rest of the clause). */
  rest?: true;
  /** How many times the position must be filled: `0` makes it optional. */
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

// ---- the shape terms (shape-rows.md#shape-terms) ----

/** A glyph class a `letters` part may name in place of a set: `digit`, the digits `0` to `9`. */
export type GlyphClass = "digit";

/**
 * One part of a word shape that reads letters itself, with an optional `name`: the label the shape's fields name it by,
 * and reports and the rendered string show. It is exactly one of:
 * - `set`: one member of a set (a form table, `form.*` or `parser.*`, or a data set such as `closed.turn`), all of
 *   them, only the `jobs` named, or every one but the `notJobs`; a respelling of the set moves the part with it;
 * - `letters`: one letter (`th` one) of a letter class: the letters a set's members (or those of its `jobs`, or all
 *   but its `notJobs`) are spelled with, or a {@link GlyphClass};
 * - `glyph`: one of these spellings, which no set holds (a written marker `#-`, the bracket `[`, `%*`);
 * - `shape`: the whole of another shape, by its name: a reservation row's id; a rule of the shape rows ({@link ShapeRow}),
 *   any one of its rows; or a rule of `src/forms/word.peggy` that stays hand-written, a key of `WORD_SHAPE_FNS` with
 *   `ends` (the number body's three stems, a span's payload, a hook compound);
 * - `root`: a content root (`V(CV)+`, `th` one letter);
 * - `body`: a number body that the {@link NumberBody} picks out;
 * - `rest`: any letters, at least one;
 * - `joined`: one spelling of each of its atoms (each a `set`, `letters` or `glyph`), read as one: each combination,
 *   the first atom's spellings outermost, is one spelling (`0e-`, `0e`, `1e-`, `1e`), which the word grammar writes as
 *   one literal.
 */
export type ShapeAtom = { name?: string } & (
  | { set: string; jobs?: string[]; notJobs?: string[] }
  | { letters: string; jobs?: string[]; notJobs?: string[] }
  | { glyph: string[] }
  | { shape: string }
  | { root: true }
  | { body: NumberBody }
  | { rest: true }
  | { joined: ShapeAtom[] }
);

/**
 * One part of a word shape: an atom, or one of these over parts.
 * - `seq`: the parts in order; `choice`: exactly one of them;
 * - `optional`: the part, or nothing; `repeat`: the part `min` (default 1) to `max` (default no bound) times, each time
 *   reading at least one letter, with the `separator` part between two of them;
 * - `followedBy`, `notFollowedBy`: a lookahead, which reads nothing: the part does, or does not, match from here on;
 *   a name bound inside one is read only by the job tests and checks inside it;
 * - `capture`: the part, its text kept under its `name` for the fields;
 * - `check`: a named function ({@link WordShape}), a predicate on the word, the place reached and the parts read so
 *   far, which reads nothing; `of`, the parts read before it whose values the grammar's function takes, in order (the
 *   generated rule calls `numericBodyOk(stem)`);
 * - `jobOf`: a job test, which reads nothing: the member the `set` part of that name read, before it, has one of the
 *   `jobs`, or none of the `notJobs` (a spoken marker other than `errorBound`), so the part reads every member and the
 *   test filters it, as a predicate after it does.
 *
 * The word's end, `WordEnd` in the word grammar, is `{ notFollowedBy: { rest: true } }`: no letter follows.
 */
export type ShapePart =
  | ShapeAtom
  | { seq: ShapePart[]; name?: string }
  | { choice: ShapePart[]; name?: string }
  | { optional: ShapePart; name?: string }
  | { repeat: ShapePart; min?: number; max?: number; separator?: ShapePart; name?: string }
  | { followedBy: ShapePart }
  | { notFollowedBy: ShapePart }
  | { capture: ShapePart; name: string }
  | { check: string; of?: string[] }
  | { jobOf: string; jobs?: string[]; notJobs?: string[] };

/**
 * The value of one field of a word's analysis, read off the parts it names by their `name`:
 * - `text`: the letters the part read, a set's member as the tree spells it; `job`: the job of the set member it read;
 * - `constant`: a value the shape gives whatever it read (`gl: true`, the family `kind`, an empty `leftRoots`);
 *   `member`: the text of a set's member, named by its `SET.JOB`, whatever the shape read (a hook prefix's **-l**, which
 *   the seam stands for);
 * - `present`: whether the part read anything (an optional `plural`);
 * - `list`: what each time of a `repeat` read, in order (`rightRoots`), or a list of the one thing a part that is no
 *   repeat read (a lateral's `leftRoots`); `vowels`: the vowels of the vowel-series member the part read, each by its
 *   job, in written order (a tag's `vowels`);
 * - `concat`: the values joined, with a `default` when every one is missing (a hook prefix's hook: its vowels, then its
 *   zone, else **-l**);
 * - `carried`: a value the member the part read carries: the text of the member of `from` with its job, or with the
 *   job `twin` gives it (a spoken marker's written twin, the calendar ordinal's the label's), or the value `values`
 *   gives its job (a digit syllable's digit, `true` for the calendar ordinal), a job it names none for giving no value;
 *   or, on a part that reads no set's member, the value `values` gives the text it read (a writing mark's ending);
 * - `first`: the first of the values that is not missing, else the `default` (several parts that fill one field);
 * - `given`: what a `shape` part's shape gives (its analysis), or the one `field` of it (a body's `ending`), a field
 *   that shape leaves `unset` taken over as unset;
 * - `unset`: a field present with no value, which the drop rule keeps (a stand-in's `plural`, which a prefixed word
 *   takes over as it stands);
 * - `fn`: what a named function computes from the parts `of` names.
 */
export type ShapeValue =
  | { text: string }
  | { job: string }
  | { constant: string | number | boolean | readonly [] }
  | { member: string }
  | { present: string }
  | { list: string }
  | { vowels: string }
  | { concat: ShapeValue[]; default?: string }
  | { carried: string; from: string; twin?: Record<string, string> }
  | { carried: string; values: Record<string, string | true> }
  | { first: ShapeValue[]; default?: ShapeValue }
  | { given: string; field?: string }
  | { unset: true }
  | { fn: string; of?: string[] };

/**
 * A word shape in the shape terms: its parts in spelling order, laid over the whole word; the fields of the word's
 * analysis, each read off parts by their names, keyed by its path in the analysis (`family.kind`) and written in the
 * analysis's key order (a field whose value is missing or `false` is dropped, by one rule for every shape); `inherit`,
 * the `shape` parts whose shapes' fields this shape takes over as its own, before its own fields; `value`, in place of
 * fields, for a shape whose analysis is one value (a root's text, a host's roots); `rewrite`, the named functions that
 * rewrite the analysis the fields give, in order, each taking it and returning it (a number stem's folds); and its
 * `priority` where two shapes can match one string (the higher wins). A named function (a `check` part, a `fn` value,
 * a `rewrite`) is a key of `WORD_SHAPE_FNS` (src/forms/word-shape-fns.ts), held as the functions that stay are
 * (grammar-tables.md#functions-that-stay).
 */
export type WordShape = { parts: ShapePart[]; fields?: Record<string, ShapeValue>; inherit?: string[]; value?: ShapeValue; rewrite?: string[]; priority?: number };

/**
 * One shape row of the word grammar (shape-rows.md#shape-rows): one alternative of a structural rule of
 * `src/forms/word.peggy`, in the shape terms, as its generator will write it. The rows of a rule stand together in
 * the rule's order, which their priorities state where two of them overlap (the higher first); a `shape` part names
 * the rule, so any one of its rows. Every word the top-level rows give takes its text as `raw`, which no row states.
 */
export type ShapeRow = {
  /** The rule, then the row's place among its rows from 1: `prefixedWord.4`. */
  id: string;
  shape: WordShape;
};

/** What the reader gives for a construction. */
export type Reads = {
  /** Classification class: `frame:<family>`, `detail:<kind>`, `label`, `link`, `structure`. */
  class: string;
  /** The frame family the reading is a frame of (with a `frame:<family>` class). */
  family?: FrameFamily;
  /** The reading part it writes (`edge:hook`, `lexReading:joinRelation`, …). */
  edge?: string;
  /** The job: from the word's inventory row, or one fixed id. */
  job?: "fromMember" | JobId;
  /** Today's classification-table key. */
  classKey?: string;
  /**
   * The class row's anchor where it is not the row's first cite (with `classKey` only), taken as written: `page.md#id`,
   * or a page alone (`page.md`).
   */
  classAnchor?: string;
  /** The class row's note (with `classKey` only), on one row per key: no two rows or forms give one key a note. */
  classNote?: string;
  /** How far the frame form reaches (only `clause` forms pair). */
  reach?: FrameReach;
  /** Where a `g` / `h` detail attaches: the noun it describes, the verb, the whole clause, or the one word next to it. */
  attaches?: DetailAttach;
  /**
   * What a discourse link's `to` points at, as the discourse slot it is read from (`sentenceBefore`). A solver
   * template names that reading with the placeholders `T@to` (its claim term) and `@to` (its id).
   */
  to?: string;
  /** On a set row (`eachMember`): `to` by member, for the members that have one or whose `to` is not the row's. The member row gets it as its `to`. */
  toByMember?: Partial<Record<string, string>>;
  /** Values the reader sets on the word (`approx: "mx"`, `built: "numeric"`), by the reader's value name. */
  values?: Partial<Record<string, string>>;
  /** The label the realizer and the glosser give the word's body (a digitless body's `quasi`, `grain`). */
  label?: string;
  /**
   * `false`: the word's `-n` / `-ln` ending marks no name, so the reader gives it no `(named)` mark (`Term.named`): a
   * join relation's `-n` is its adjective or adverb ending.
   */
  named?: false;
};

/** Where a detail attaches (`Reads.attaches`). */
export type DetailAttach = "noun" | "verb" | "clause" | "word";

/** How a reading part fits another, in the matcher and the solver's `fits` facts. */
export type Compare = "byRoot" | "byReferent" | "exactPayload" | "byValue" | "sameKind" | "bySpelling" | "bySite";

/** An equivalence: the two templates read the same. */
export type ReadsAs = { left: string; right: string; cite: Cite };

/**
 * The places beside a host word that `preferSlot` may name, where no clause position says it (a closed list): right
 * before or after the word that hosts it, on its host's seam, after the first phrase a word joins.
 */
export const HOST_SLOTS = ["beforeHost", "afterHost", "onSeam", "afterFirstPhrase"] as const;
export type HostSlot = (typeof HOST_SLOTS)[number];

/**
 * A construction the realizer does not write yet: the kind of gap it throws (`GapKind`, realize.ts) and, in one
 * sentence, why.
 */
export type RealizerGap = { kind: GapKind; why: string };

/** Which form is preferred where several mean the same. */
export type Preference = {
  /**
   * The default one of the positions a template allows: a body or opening position of the realizer's clause order
   * (`BODY_POSITIONS`, `OPENING_POSITIONS` in body-order.ts), or a place beside the host ({@link HOST_SLOTS}).
   */
  preferSlot?: BodyPosition | OpeningPosition | HostSlot;
  /** A member implied when absent. */
  implied?: string;
  /** The marked spelling among those that share a job. */
  preferSpelling?: string;
  /** A realizer function for a choice with a condition or a rewrite. */
  realize?: FnName;
  /** The realizer does not write the construction yet. */
  gap?: RealizerGap;
};

/**
 * An accepted witness: the text alone (a plain witness, a case no learner needs to see), or marked `teach`, a
 * teaching witness, which must stand as an example in a section its row cites (src/grammar/teaching.ts).
 */
export type Accept = string | { text: string; teach: true };

/** A rejected witness: the text, and the rejection id when it is not the row's own. */
export type Reject = string | { text: string; rejection: RejectionId };

/**
 * What the construction registry says of an id (src/grammar/registry.ts): the one line for maintainers (Ageben terms
 * allowed), where it is taught when that is not the row's first cite, and a note for the reader where a careful reader
 * still misreads it (gloss notation, for someone who knows only the translation prompt's fixed core).
 */
export type RegistryEntry = {
  /** The one line for maintainers. */
  summary: string;
  /** `page.md#id`, where that is not the row's first cite. */
  taughtAt?: string;
  /** The note for the reader, where a careful reader still misreads the construction. */
  reader?: string;
};

/** One retired root (`RETIRED_ROOTS`, src/grammar/retired-roots.ts): the words its row rejects, and the one line `ConstructionError` prints for its rejection id. */
export type RetiredRoot = { slots: Slot[]; message: string };

/** A construction row: how words combine, and what that says. */
export type ConstructionRow = {
  /** The construction id, or the rejection id the row enforces. */
  id: string;
  /** How the parser rule is shaped, which says the fields it runs from ({@link Shape}). */
  shape: Shape;
  /** The registry's one line for the row's `id` as a construction id; a row without it is no registry id ({@link RegistryEntry}). */
  summary?: string;
  /** The registry's reader note for the row's `id` (with `summary`, or on an `overlay.*` row, whose summary is its inventory row's). */
  reader?: string | ReaderNote;
  /** Where the construction is taught, `page.md#id`, where that is not the row's first cite (with `summary` only). */
  taughtAt?: string;
  /** On a set row (`eachMember`): the registry entry of each member row that has one, by member. */
  memberEntries?: Partial<Record<string, RegistryEntry>>;
  /**
   * A folded group of rows that differ only in their member (grammar-tables.md#rows), on a row with a `memberId` and no
   * `eachMember`: `writeTraitRows` writes one row per key, in key order and in this row's place, the key as the root of
   * the first slot that names a set and no root, `{member}` filled in `memberId`, `idKey` and the witnesses. A list field
   * of the member's (`cite`, `accept`, `reject`, `same`, `differ`) follows the row's; any other replaces it.
   */
  members?: Readonly<Record<string, MemberFields>>;
  /**
   * Which row of an anaphor kind this is (grammar-tables.md#rows): `writeTraitRows` writes what `ANAPHORS`
   * (src/grammar/anaphors.ts) gives the kind: on the bound row, or an `open` unbound one, whose `reads` states no key,
   * `reads.classKey: "anaphor:<kind>"` and the `dependsOn` (`"none"` when unbound); on a `rejected` unbound row, its id
   * as `rejection` and `bind: { kind, state: "unbound" }`.
   */
  anaphor?: { kind: AnaphorKind; side: AnaphorSide };
  /**
   * The row's word is the shared item after a list join (grammar-tables.md#rows): `writeTraitRows` writes `partner`, a
   * required adjacent word before it from the series (`slot: { set: series, root }`), and `at: ["afterListJoin"]`.
   */
  sharedAfter?: SharedAfter;
  /** The rejection id the parser raises when the row's rule fails. */
  rejection?: RejectionId;
  /** The word or words the row is about. */
  slots?: Slot[];
  /**
   * Which way the slots read, on a `word` row with a `rejection`, slots and no `predicate` (required there, and on no
   * other row): `allowed`, the slots name what the word may be, and the rejection is raised when none picks it out;
   * `rejected`, the slots name the words the row rejects, and the rejection is raised when one picks it out.
   */
  slotsList?: "allowed" | "rejected";
  /**
   * The roles a closed word kind fills, by job, on a `word` row that states no `slots` (grammar-tables.md#rows):
   * `expandRows` writes `slots: [{ roles: seats }]` and `slotsList: "allowed"`. The roles left over are its reserved
   * twins' (`complementOf`).
   */
  seats?: Pos[];
  /** The endings a closed word kind takes, on a `word` row that states no `slots`: `expandRows` writes `slots: [{ endings }]` and `slotsList: "allowed"`. */
  endings?: Ending[];
  /**
   * On a reserved row, the id of the row of the same file whose complement it is (grammar-tables.md#rows):
   * `expandRows` writes the twin's `rejection`, which this row does not state. A row with no `slots` gets, from a twin
   * whose slots list what is allowed (its `seats`), `slots: [{ roles }]` with the roles neither the twin nor its
   * other complements name, and `slotsList: "rejected"`; from any other twin, the twin's `slots` and `slotsList`.
   */
  complementOf?: string;
  /**
   * The row is a retired root (status `closed`): `expandRows` writes its rejection id (the row's id), `slots` and
   * `message` from its entry in `RETIRED_ROOTS` (src/grammar/retired-roots.ts), and `slotsList: "rejected"` unless the
   * row names a `predicate`.
   */
  retired?: true;
  /**
   * On a word row whose form also stands as a numeric prefix (number + `x` + root, numeric-derivation.md): the id of the
   * row of `src/grammar/numeric-prefixes.ts` that rules the prefix. The row check holds the two rows' slots to the same
   * number bodies (check-slots.ts), so a change to one body is made on both.
   */
  prefixTwin?: string;
  /**
   * The row stands for one row per member of the set its first set-naming slot names (`expandRows`, expand.ts): the
   * member row has the id `<id>.<member>`, the member as the slot's `root`, the member's job for `reads.job:
   * "fromMember"`, and each witness with `{member}` replaced by the member. A row written out under a member row's id
   * stands in place of the generated one. Without this field a set-naming row is one row about any member.
   * In a `same` or `differ` pair, `{other}` names a second member: the member row gets the pair once for each member
   * after its own in the set's order, so each two members are compared once.
   */
  eachMember?: true;
  /** A member row's id where it is not `<id>.<member>`: a template with `{member}` (`overlay.{member}.adjective`). */
  memberId?: string;
  /**
   * The classification key the row's id maps to, on a row that states no `reads.classKey` (which names the key itself).
   * On a set row a template with `{member}`, filled for each member row as `memberId` is.
   */
  idKey?: string;
  /** The partner the row's word needs, forbids or may take (shape `partner`). */
  partner?: Partner;
  /**
   * The jobs the row's `/th/` or `/h/` word has for a `/b/` right after it ({@link HOSTED_JOBS}), `[]` for none, or the
   * jobs by kind of word where the row's words differ. Every `/th/` or `/h/` overlay row states it; a word with no such row
   * (an attitude, a number word, an ordinary `/h/` word) has it from the row of its family.
   */
  hosted?: HostedJob[] | HostedWhen[];
  /** Where the row's words may stand, as a slot template. */
  placement?: SlotTemplate;
  /** The positions the rule runs at ({@link POSITIONS}), on a row of shape `placement` or `partner`; omit for `anywhere`. */
  at?: Position[];
  /** On a row that runs `anywhere`: the positions it does not run at. */
  notAt?: Position[];
  /** What holds at one position of `at` only: a run's length, a condition. */
  atOnly?: Partial<Record<Position, AtPosition>>;
  /** A count over a scope, with or without a key. */
  count?: Count;
  /** What the rule depends on beyond the word and its neighbor ({@link DependsOn}). */
  dependsOn?: DependsOn;
  /**
   * A condition on the binding resolve gave the row's word (`enforce-bind-rows.ts`): the rule holds on a binding of
   * this kind in this state, whose pronoun one of the row's slots picks out where it has slots.
   */
  bind?: BindCondition;
  /**
   * A pattern on the tokens of a parse that failed (enforce-failure.ts): the row's rejection names the failure when it
   * matches. The caller gives the rows in its order, and the first that matches wins.
   */
  onFailure?: FailurePattern;
  /**
   * A condition on the utterance's act words (enforce-act.ts): the rule holds, or the reading applies, only in a turn
   * whose act word is as the condition says (`{ act: { set: "parser.DIRECTIVE_ACTS" } }`: a command, request or prohibition).
   */
  whenAct?: ActCondition;
  /** A named test that stays code (shape `predicate`, or a condition no field holds). */
  predicate?: FnName;
  /** What the reader gives for the construction: its class, its classification key and its reading part. */
  reads?: Reads;
  /** One compare, or an ordered list: the first that applies decides (`["byReferent", "byRoot"]`: by referent when both sides resolve, else by root). */
  compare?: Compare | Compare[];
  /** `compare` keeps the ending (a question's channel value). */
  keepEnding?: true;
  /** Pairs of templates that read the same, each with its cite. */
  readsAs?: ReadsAs[];
  /** The form the realizer writes where several mean the same (realizer.md#canonical-choices). */
  prefer?: Preference;
  /** Which of several accepted forms a writer picks, and when ({@link ChoiceAdvice}); `prefer` is the realizer's choice. */
  choose?: ChoiceAdvice[];
  /** What the solver writes for the row: one field, or a list when several rows of the translation table sit on it. */
  solve?: SolverField | SolverField[];
  /**
   * When sentences of the row are true in a small world (truth-check.md#truth-check), each written from the page sentences it
   * quotes and never from `solve`: `npm run truth-check` holds the solver's answers to it. No parser or reader reads it.
   */
  truth?: TruthRule[];
  /** Why a line the row's `solve` gives of the translation table has no `truth` ({@link NoTruth}): the row check asks for one or the other on each. */
  noTruth?: NoTruth[];
  /** `allowed` or `unruled` on a row for something accepted; `open` or `closed` on a rejection row ({@link RowStatus}). */
  status: RowStatus;
  /** Required on an `allowed` or `unruled` row; a rejection row's `note` or `decision` may stand in its place. */
  cite?: Cites;
  /** The agent summary sentences the row owns, or shares with their owner, on pages whose summaries are rendered (grammar-tables.md#owned-text). */
  agentText?: AgentText[];
  /**
   * Why an `allowed` row shows no teaching witness in a section it quotes, keyed by that quoted cite's anchor
   * (`page.md#id`): the row states a rule with no sentence of its own to show, or the section comes before the forms a
   * sentence of the row needs (grammar-tables.md#teaching-witnesses). The teaching report and its gate skip that cite.
   */
  noTeaching?: Readonly<Record<string, string>>;
  /** Witnesses the parser must accept, a teaching one marked (grammar-tables.md#rows). */
  accept: Accept[];
  /** Witnesses the parser must reject, each with the row's rejection unless it names its own. */
  reject: Reject[];
  /** Pairs that must read the same (`sameReadings`). */
  same?: [string, string][];
  /** Pairs that must read differently. */
  differ?: [string, string][];
} & RejectionStatus;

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

// ---- one file ----

/** What one grammar file exports: a rule family's rows, each naming its page through its cite. */
export type GrammarFile = {
  /** This file, from the repo root (`src/grammar/joins/relations.ts`). */
  file: string;
  wordRules?: WordRule[];
  constructions?: ConstructionRow[];
  families?: FamilyRow[];
  /** Rules of every solver program, belonging to no construction. */
  everyProgram?: EveryProgramRule[];
  /** Pairs of frames that do not compose by their wraps. */
  pairExceptions?: PairException[];
  /** How a frame is named as a `FrameRef`, for the pair guards. */
  frameRefs?: FrameRefRow[];
  /** English for the parser-set members this page's rows name. */
  memberEnglish?: MemberEnglish[];
  /** The verdicts on the absolutes of the pages this file judges: a sentence a row's cite quotes is backed; the rest are noise or pending. */
  prose?: JudgedVerdicts;
  /** The agent summary sentences no row states, and the order of the sections' sentences ({@link SummaryTexts}). */
  summaries?: SummaryTexts;
  /** The rules of sound and singing, which no engine reads ({@link SoundRow}). */
  sounds?: SoundRow[];
  /** The registry entries of rejection ids that no row carries yet ({@link UnruledMessage}). */
  unruledMessages?: UnruledMessage[];
  /** The word grammar's shape rows ({@link ShapeRow}), each rule's rows together, in its order. */
  wordShapes?: ShapeRow[];
  /** What the sentences of this file's pages say, as data the build runs ({@link Claim}). */
  claims?: Claim[];
  /** The pages (`page.md`) whose rule sentences each have a claim or a `noise` verdict, so that one with neither fails the build (grammar-tables.md#claimed-pages). */
  claimedPages?: string[];
};

// ---- claims (grammar-tables.md#claims) ----

/** Ageben text with one gap, `…`, that a fill's words stand in. */
export type Frame = `${string}…${string}`;

/** The slot fields a word on its own has: a unit's fields and a hook's job are its site's to give. */
type WordFields = Omit<Slot, "unit" | "hosts" | "job">;

/** A slot as a claim writes it: with a `set`, `root` and `roots` take that set's jobs alone, so a member it lacks is a type error. */
export type WordSlot =
  | { [S in keyof SetJobs]: Omit<WordFields, "set" | "root" | "roots"> & { set: S; root?: SetJobs[S]; roots?: readonly SetJobs[S][] } }[keyof SetJobs]
  | (Omit<WordFields, "set"> & { set?: never });

/** Where a frame puts a word: under a role letter, as a hosted `bl-` word, as a `gl-` word before its noun, or `bare`, with no letter of its own (a citation, a hook, or a word after a letter the frame writes: `x…`). */
export type Place = Pos | "hosted" | "beforeNoun" | "bare";

/**
 * A slot as a group writes it. `feelingTail` names roots by how their letters read after a sake root and `th`: those of a
 * feeling tail on one of these stance vowels (`ale`, in `guwathalel`), which the forms spell (`groupOf`, claim-words.ts).
 */
export type GroupSlot = WordSlot & { feelingTail?: readonly VowelJob[] };

/**
 * A group of words that sentences speak of (src/grammar/word-groups.ts), so that *any noun* is tried on the same nouns
 * wherever it stands. It holds only words that some sentence takes: a word refused wherever it stands is in `except`.
 */
export type WordGroup = {
  /** What the pages call it after *any*, *every*, *all*, *each*, *no* or *other* (`noun`, `` `/th/` word ``). */
  phrases: readonly string[];
  /** Where its words stand: a pick says which (`as`), unless there is one. */
  places: readonly Place[];
  /** The slot that picks its words out, whatever the place. */
  pick: GroupSlot;
  /** Words `pick` takes in that belong to no sentence, or to another group. */
  except?: readonly GroupSlot[];
};

/** A word group, by its id. */
export type GroupId = keyof typeof WORD_GROUPS;

/** What narrows a group in one claim: a slot, and the words of the claim's sentence that say so. A limit that leaves only forms the sentence names in backticks needs no `said`. */
export type Limit = WordSlot & { said?: string };

/** The words of a group in one place of the frame, `only` those its limits leave. */
export type GroupPick = { [G in GroupId]: { group: G; as?: (typeof WORD_GROUPS)[G]["places"][number]; only?: readonly Limit[] } }[GroupId];

/** A word in a frame's gap: any of a group, or one word, which its slot picks out alone and which is part of the frame. */
export type WordPick = GroupPick | WordSlot;

/** What goes in a frame's gap: one word, or two or more in a row. */
export type Fill = WordPick | readonly [WordPick, WordPick, ...WordPick[]];

/**
 * Words of a claim's fills that the parser takes and the solver can't answer for, with the reason. `says` tells that the
 * solver answers *no* to what the claim says follows, and rightly, since the sentence does not speak of these words.
 */
export type Unanswered = WordSlot & { why: string; says?: "no" };

/**
 * What a `refused` claim gives as `by` when no rejection id names the refusal, since one word of the text is at fault:
 * `noWord` when the word grammar has no shape for it, `notInDictionary` when only the dictionary lacks it.
 */
export type WordFault = "noWord" | "notInDictionary";

/** What a claim the build tries holds beside its frames: `leftOut` lists the rules whose refusals leave a word out. */
type Tried = { fill: Fill[]; leftOut?: RejectionId[]; pending?: string };

/**
 * What a sentence of a page says of the grammar, as data the build runs (src/grammar/claims.ts). `cite` quotes the
 * whole sentence, or several that follow each other. A word the parser refuses breaks the claim, unless the refusal is
 * by a rule `leftOut` lists, or for the first of two frames `firstLeavesOut`. `pending` keeps a claim that is false
 * until the user rules which side changes, with the reason; a pending claim that comes true fails.
 *
 * A `refused` claim by a {@link WordFault} holds when that is the fault of the same one word of the frame with every
 * fill (`g~+m`, `z…rl`), and every other word of the text is a word. A text refused by a rejection id breaks it.
 *
 * With `notFollows` the claim says that a sentence does not follow from `given`: `answer` is `"unknown"` when `given`
 * leaves it open and `"no"` when `given` rules it out. `yesFrom` is a text that it does follow from, which shows that
 * the solver can read the question at all.
 *
 * With `widen` the solver is asked with its switch of that name on: a compound, or a numeric prefix that keeps the kind,
 * is also the kind its last root names. A claim whose answers need no such step fails.
 */
export type Claim = { cite: Cite } & (
  | ({ works: Frame } & Tried)
  | ({ refused: Frame; by: RejectionId | WordFault } & Tried)
  | ({ worksIn: Frame; soWorksIn: Frame; firstLeavesOut?: RejectionId[] } & Tried)
  | ({ given: Frame; follows: string; widen?: true; unanswered?: Unanswered[] } & Tried)
  | ({ given: string; notFollows: string; answer: "unknown" | "no"; yesFrom: string; widen?: true; unanswered?: Unanswered[] } & ({ given: Frame } | { notFollows: Frame }) & Tried)
  | { untestable: string }
);

/**
 * The registry entry of a rejection id that the parser raises from code and that no row carries, so the id keeps no
 * status until it is ruled (a row with a cite would rule it). When a row comes to carry the id, the row takes the
 * `message` and this entry goes: the row check fails an id that a row carries and that this list also holds.
 */
export type UnruledMessage = { id: string; message: string; messageAt: string };

/** One page sentence with an absolute that no row backs: its anchor, its quote (checked like a cite), and why. */
export type ProseVerdict = { anchor: string; quote: string; why: string };

/** The pages a file judges (`page.md`), and its noise and pending entries on them. */
export type JudgedVerdicts = { judged: string[]; noise: ProseVerdict[]; pending: ProseVerdict[] };

/** What a sound row's rule is of: a `letter` and its sounds, a `syllable`, `stress`, vowel `pitch`, `timing` (beats, holds and silence), the `voice` a listener goes by, a letter `name`, or `song`. */
export const SOUND_KINDS = ["letter", "syllable", "stress", "pitch", "timing", "voice", "name", "song"] as const;
export type SoundKind = (typeof SOUND_KINDS)[number];

/**
 * One rule of sound or singing (grammar-tables.md#rows). The parser reads written forms, so no engine reads the row and
 * it has no witnesses: its cites hold it to the page, and the sections its cites name take its sentence in their
 * summaries (`soundText`, src/grammar/summary-homes.ts).
 */
export type SoundRow = {
  /** `sound.` and a name in camelCase, unique across the files. */
  id: string;
  of: SoundKind;
  /** The case the rule is for, where it holds only there. */
  when?: string;
  /** What you say, or what a listener hears. */
  rule: string;
  /** What the rule gives each form or part it covers, in the order the page has them. */
  each?: { form: string; says: string }[];
  /** What follows from the rule. */
  so?: string;
  examples?: string[];
  /** The first is where the row sits. */
  cite: Cites;
};

/**
 * What a noise sentence is about (grammar-tables.md#owned-text), a closed list: `reading` what a form means, `advice` which accepted form to choose, `contrast` a near miss set against another form, `pointer` where
 * to look and nothing more, `sound` a rule of sound or singing, `lexicon` a fact of the root or the word, and `remark`
 * the rest: a term defined, a section's overview, a usage note that chooses between no forms.
 */
export const NOISE_KINDS = ["reading", "advice", "contrast", "pointer", "sound", "lexicon", "remark"] as const;
export type NoiseKind = (typeof NOISE_KINDS)[number];

/**
 * A summary sentence no row states, which its file owns: `kind` says whether it states a rule no field can state yet
 * (`pending`) or no rule of form (`noise`, with what it is `about`), and `why` how it is so. `home` names the data
 * home that is to replace the sentence, as an order list names it (src/grammar/summary-homes.ts), or `drop` for one
 * that goes with nothing in its place: the sentence still renders, until the user has reviewed the two.
 */
export type UnbackedText = OwnedText & ({ kind: "pending"; why: string; home?: string } | { kind: "noise"; about: NoiseKind; why: string; home?: string });

/**
 * The order of a section's summary sentences, each named `OWNER`, with `#NAME` where the sentence has a `name` and
 * ` (FILE)` where another file holds it. OWNER is a row's id, `family F`, `pair OVER/UNDER`, `noise` or `pending`. One
 * list names every sentence of the section, whichever files own them.
 */
export type SummaryOrder = { anchor: string; order: string[] };

/**
 * What a file says of the stage pages' agent summaries, beside its rows' `agentText`: `texts`, the sentences no row
 * states, and `order`, the order list of each section of the pages it orders. One file orders a page.
 */
export type SummaryTexts = { texts: UnbackedText[]; order: SummaryOrder[] };

/** One cell of the arity grid (`joins/arity.ts`): a phrase join word's reading with one item before it, or none. */
export type ArityCell = {
  /** The join series, by its job (`and`, `everythingBut`, …; `SERIES`). */
  series: Series;
  ending: Extract<Ending, "concrete" | "abstract" | "named" | "resume">;
  /** How many items come before the join. */
  items: 0 | 1;
  /** What the cell does, in the words of the page that teaches it (*closed add of one*). */
  use: string;
  /** The English reading, as Markdown. */
  english: string;
  /** What a SHARED word right after the join makes of it, as Markdown (`scale → superlative`). */
  shared?: string;
  /** A fixed phrase: a reading the vowel and the ending don't give. Its `cite` is the sentence that teaches it. */
  idiom?: true;
  /** The sentence that teaches the cell, on a fixed phrase or a cell that departs from a rule (its `exceptionTo`). */
  cite?: Cite;
  /** Where the cell is first taught: B on joins.md, I on set-joins.md or rank-joins.md. */
  stage: "B" | "I";
};

/**
 * A member of a form table: its job (an English id in camelCase, unique in its table, never the spelling), and either
 * its spelling (`form`, this table spells it), the member of another set that spells it (`same`, `"<set>.<job>"`:
 * `"closed.turn.command"`, `"parser.JOIN_SERIES.and"`), or the parts it is made of (`parts`), in the order the word
 * spells them, each written as a sequence tag writes one (src/forms/form-tag.ts): a member's `"<set>.<job>"`, or letters
 * no member owns in single quotes (`"'elaze'"`). A member made of parts is spelled by joining them, so it follows a
 * trade of any of them, and it has a code of its own, also when it has one part. With `part: "rootEnding"` the member is
 * the root and the ending of the closed word `same` names (`xahom`: `aho` and **-m**), the parts after the role letter in
 * that word's parse, so its data file stays the one place that spells it. With `written` the member has a written twin
 * too, the member of a `written` table with the same job (`"form.writtenMarker.plus"` beside `"form.numberMarker.plus"`):
 * the set holds both spellings, and an inventory the spoken one. `src/forms/tables.ts` resolves members to spellings.
 */
export type FormMember = { job: string; form: string } | { job: string; same: string; part?: "rootEnding"; written?: string } | { job: string; parts: readonly string[] };

/**
 * A form table under `src/grammar/forms/`: an inventory of spellings, each written once. A table named `parser.*` is
 * the set of that name (the parser export reads it); one named `form.*` is a part other tables and the shape rows name.
 * A `written` table holds the shorthand's glyphs (`#-`, `e-`, `%*`): each member writes the spoken form of its job, and
 * the forms drill holds every member back, since an inventory spells what is said.
 */
export type FormTable = { name: `parser.${string}` | `form.${string}`; written?: true; members: readonly FormMember[] };

/**
 * A job list under `src/grammar/forms/`: members of another set, picked out by the jobs they have there. It spells
 * nothing and has no code; `src/forms/job-lists.ts` resolves it. It names one set and its jobs, one set and the ending
 * its members are made with (`where`, a filter on a member's parts), or each of several sets with its jobs.
 */
export type JobList =
  | { name: FormTable["name"]; of: string; jobs: readonly string[] }
  | { name: FormTable["name"]; of: string; where: { ending: Ending | readonly Ending[] } }
  | { name: FormTable["name"]; of: readonly { set: string; jobs: readonly string[] }[] };

/**
 * A family's literal dimension table (`src/grammar/<family>/dimensions.ts`, or `<family>-dimensions.ts` beside a family
 * of one file; docs/meta/design-search.md#dimensions):
 * a paradigm over the members of some sets of the family's rows, and for each dimension the exponents of a spelling it
 * reads (`letter`, `vowels`, `ending`) and the English of each value they spell, where the sets' jobs do not show it.
 * A value of the ending alone is named by the ending's job (`named`), with ` plural` for the plural mark after it.
 */
export type DimensionTable = {
  paradigm: string;
  sets: readonly string[];
  dimensions: readonly { name: string; exponents: readonly ("letter" | "vowels" | "ending")[]; values: Readonly<Record<string, string>> }[];
};
