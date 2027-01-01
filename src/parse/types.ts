/**
 * The parser's data types, stage by stage: the word as spelled (stage 1), the word as the lexicon reads it (stage 2),
 * the sentence tree (stage 3), and the discourse layer that resolve adds (stage 4), with the parse options and result.
 */

import type { WrittenLetters } from "../forms/spelling.js";
import type { ClauseScope } from "./scope.js";
import type { AsideContext } from "./resolve.js";
import type { OverlayKind } from "../lexicon-search.js";
import type { StanceGrade } from "./overlay-grade.js";
import type { SetJobs } from "../grammar/jobs.generated.js";
import type { JobSet, MemberJob } from "../forms/set-jobs.js";
import type { HookMembers } from "../forms/hook-members.js";
import type { SingleVowelJob, VowelJob } from "../forms/vowel-parts.js";

/** An extra-noun hook, by its job in `parser.HOOK_EXTRA_NOUN` (`in` for `al`): a hook prefix's, a hook compound's. */
export type ExtraNounMember = MemberJob<"parser.HOOK_EXTRA_NOUN">;

/**
 * Role word part (roles.md#role-compounds), by its role's job: the slot the participant had in the event (`subject`
 * doer, `object` undergoer, `extraNoun` the extra party), or a quality of the event (`adverb` manner, `adjective`
 * state, `stance`, `nextDescriber` extent, `act` speech move, `joiner` outcome, `verb` the event itself;
 * role-parts.md#content-of-the-event). Compare with `ROLE.subject`, never with letters.
 */
export type RolePart = Pos;

/**
 * Role pointer vowel, by its job in `form.vowelSeries`: `front` same, `open` other, `back` self, `close` unsaid
 * (pronouns.md#role-pointers). Compare with `VOWEL.front`, never with letters, as for every seam vowel below.
 */
export type PointerVowel = SingleVowelJob;

/** Label-reach seam, by its job in `form.vowelSeries`: simplex or the six stacks (label-seams.md#reach-vowels). */
export type ReachVowel = VowelJob;

/** A word's role, by its job in `form.roleLetter` (the role stamp; its letters come from the lookups of `src/forms/set-jobs.ts`). */
export type Pos = SetJobs["form.roleLetter"];

/** Word endings, plus the name instance `-ln` and the stand-in clusters: the members of `parser.WORD_ENDING_CONSTRUCTIONS`. */
export type Ending = SetJobs["parser.WORD_ENDING_CONSTRUCTIONS"];

/** A join word's series, as `family.series` holds it: its job. */
export type Series = SetJobs["parser.JOIN_SERIES"];

/** The two sense endings, concrete and abstract (a left word's own ending, a resume pinned to one sense). */
export type SenseEnding = Extract<Ending, "concrete" | "abstract">;

/** Writing-style number marker symbols. */
export type WritingMarker = "+" | "-" | "#" | "#-" | "_" | "+-" | "_-";

/** A number's marker: the written symbol (a spoken marker parses to its symbol). */
export type NumberMarker = WritingMarker;

/** One digit group inside a number stem (mantissa ± exponent, percent closers). */
export type NumberGroup = {
  /** Speech exponent prefix: `wa` positive, `wu` negative. */
  exponentSign?: "wa" | "wu";
  /** Exponent digits (Arabic in writing, CV syllables in speech). */
  exponentDigits?: string;
  /** Mantissa digits (Arabic or CV syllables). */
  mantissa?: string;
  /** Speech `ya` between exponent and mantissa. */
  hasJa?: boolean;
  /** Decimal point (speech `ye` / writing `.`). */
  decimal?: boolean;
  /** Percent (`yo` / `%`) or percentage-point (`yu` / `%*`) closer. */
  percent?: "yo" | "yu";
  /** A code field with a letter (`b12`, `thw`), written lowercase with `th` as one letter; digits-only fields use `mantissa`. */
  code?: string;
};

/**
 * PoS-less number stem (used inside free number words and numeric prefixes).
 * Writing and speech surface forms normalize to this structure.
 */
export type NumberStem = {
  /** The marker that opens the stem, written or spoken. */
  marker: NumberMarker;
  /** Digit groups after the marker (empty = digitless). */
  groups: NumberGroup[];
  /**
   * Calendar-ordinal reading (dates): written `_` + `#`, spoken `roe`.
   * Fields then read positionally day, month, optional year
   * ([numbers.md § Time](../../docs/grammar/numbers.md#time)).
   */
  calendarOrdinal?: boolean;
  /**
   * Digitless exponent shorthand not folded into groups
   * (e.g. `e`, `e-`, `+0e`, `+1e`, speech `rawa`…).
   */
  digitlessExp?: string;
};

/** Which construction an `x` word's mid-word seam builds: a role compound or pointer, a hook prefix, a sake, scope, lateral, holder, ability or numeric seam, or a plain compound. */
export type XFamily = "role" | "pointer" | "hookPrefix" | "sake" | "scope" | "lateral" | "holder" | "ability" | "numeric" | "compound";

/** The bracket that opens a written span: `[`, `(` or `<`. */
export type WritingBracket = "[" | "(" | "<";

/** What a word is built from, by kind: content roots, a number, an `x` seam word, a hook, a hook compound, a join word, a written span, a foreign word, a tag pronoun or a say word. */
export type MorphWordFamily =
  /** Content word: its root or roots. */
  | { kind: "content"; roots: string[] }
  /** Number word: its stem, and `writingEndingMark`, a written mark that stands for an ending (`~` for **-m**, `@` for **-n**, `=` for **-r**). */
  | { kind: "number"; stem: NumberStem; writingEndingMark?: "~" | "@" | "=" }
  | {
      kind: "x";
      /** Which construction the mid-word seam builds. */
      xFamily: XFamily;
      /** Host root(s) left of the first mid-word `x`. */
      leftRoots: string[];
      /** Roots right of the seam (a compound, prefix, or role-compound stem; a lateral or holder anchor). */
      rightRoots?: string[];
      /** Viewpoint lateral `DIR th e`: the hosted `/b/` landmark's own facing (viewpoint.md#landmark-facing). */
      landmark?: boolean;
      /** Role compound or role pointer: the part consonant. */
      part?: RolePart;
      /** Role pointer: which event (same, other, self, unsaid; pronouns.md#role-pointers). */
      pointerVowel?: PointerVowel;
      /** Values / label-reach / ability stance vowel (also role + ability on `/ɡ/`, `gwezuduyexal`). */
      stanceVowel?: ReachVowel;
      /** Role compound or role pointer: the label reach vowel(s) after `w` (`zwozuduyel`; role-parts.md#reach). Hook prefix: reach after the stem's `th` seam (`zuexavuvuthol`). Landmark facing: pair reach after `th` (`gazuhothel`; viewpoint.md#landmark-facing). */
      reachVowel?: ReachVowel;
      /** Emotion compose: sake horizon letter moved mid-word (how-you-feel.md#feeling-word). */
      horizon?: Extract<Ending, "concrete" | "abstract" | "resume">;
      /** Emotion compose urge, by its job in `form.vowelSeries`: hook vowel(s) for what the feeling pulls toward (how-you-feel.md#feeling-word). */
      locus?: VowelJob;
      /** Numeric prefix: the number body left of the seam (numeric-derivation.md). */
      numberStem?: NumberStem;
      /** Numeric prefix: the `mx` seam, approximately that number (`zragemxezuyel`). */
      approx?: boolean;
      /** Hook prefix: the extra-noun hook it spells, by job, **-l** for the `x` seam, **-m** for `mx` (`uol`, `uom`; hook-compounds.md#hook-prefixes). */
      hook?: ExtraNounMember;
      /** Hook prefix on a hook-compound citation (`guexowurelul`): the stem root's own ending and its fused hook, by job. */
      stemHook?: { leftEnding: SenseEnding; hook: ExtraNounMember };
      /** Holder seam: the host's own ending before the holder, its grade (holder.md#naming-a-holder). */
      grade?: Extract<Ending, "concrete" | "abstract" | "resume">;
    }
  /**
   * Hook word, by its member in each hook set its spelling is in, by job (`{ discourseHook: "add", extraNoun: "in" }` for
   * `al`; hook-members.ts): a reader asks for the set its position reads, never the word's letters.
   */
  | { kind: "hook"; members: HookMembers }
  /** Hook compound: an extra-noun hook fused after a cited left word, given as that word's root and ending and the hook's job. */
  | {
      kind: "hookCompound";
      leftRoot: string;
      leftEnding: SenseEnding;
      hook: ExtraNounMember;
    }
  /**
   * Join word. `hook`: a hooked join's hook, by its members (hook-members.ts; an extra-noun or a range hook: `ol`, `om`,
   * `or`, `oer`): the hook bounds the join's set, and its landmark is the `bl-` word right after (`zexual blawahal`,
   * hooked-joins.md#hooked-joins).
   */
  | { kind: "joinMarker"; series: Series; hook?: HookMembers }
  /** Written span: its bracket, the text inside it, and its marks (`@` a name, `^@` one bearer of a name). */
  | {
      kind: "writingSpan";
      bracket: WritingBracket;
      payload: string;
      marks: ("^@" | "@" | "~")[];
    }
  /** Foreign word: its payload as written. */
  | { kind: "foreign"; payload: string }
  /**
   * Tag pronoun: role letter + `w` + tag vowel (A, E, O, U) + ending (`zwal`, `zwar`, `zwam`; tag-pronouns.md#naming-with-a-tag).
   * A stacked vowel is two tags at once (`zwaor` *A and O*), in written order.
   */
  | { kind: "tag"; vowels: TagVowel[] }
  /**
   * Say word: `h` + `w` + label reach + whose say + answer + ending (`hwuvam` *you may*, `hwudum` *they refused*;
   * permission-consent.md#say-words). The part is the doer (`subject`), the one it's done to (`object`), the recipient
   * (`extraNoun`), or someone over the act (`verb`).
   */
  | { kind: "say"; reach: ReachVowel; part: SayPart; answer: SayAnswer };

/** Whose say a say word gives, by its role's job (permission-consent.md#say-words). */
export type SayPart = Extract<Pos, "subject" | "object" | "extraNoun" | "verb">;
/** What they said, by its job in `form.vowelSeries`: `open` allow, `close` forbid, `back` require, `front` their call (permission-consent.md#say-words). */
export type SayAnswer = SingleVowelJob;

/** Tag pronoun vowel, by its job in `form.vowelSeries`: the tag A, E, O or U (tag-pronouns.md#naming-with-a-tag). */
export type TagVowel = SingleVowelJob;

/**
 * Stage-1 morphological word (characters → structure).
 * No lexicon classification — that is Stage 2.
 */
export type MorphWord = {
  /** The word as written. */
  raw: WrittenLetters["raw"];
  pos?: Pos;
  /** Left-bound `/ɡ/` only (`gl-`). */
  gl?: boolean;
  /** Hosted `/b/` only (`bl-`): the extra noun that completes the word before it (clause.md#extra-nouns). */
  bl?: boolean;
  ending?: Ending;
  /** A content resume pinned to one sense of the stem: **-rl** concrete, **-rm** abstract (`ending` is then `r`; resume-sense.md#resume-sense). */
  resumeSense?: SenseEnding;
  plural?: boolean;
  /**
   * The `closed.pronoun` member the word is (`speaker` for `zuwen`), set by `pronounShape` (classify.ts), whose root,
   * ending and plural are then its job's (pronoun-parts.ts). A reader tests the job, never the word's letters.
   */
  pronoun?: MemberJob<"closed.pronoun">;
  /** What the word is built from. */
  family: MorphWordFamily;
};

/** Stage-2 lexicon reading (tables + thin PoS/ending branches). */
export type LexReading =
  | "ordinary"
  | "sake"
  | "ability"
  | "greeting"
  | "restrictor"
  /** Any closed overlay row that is not a join-series form, sake or ability; read `word.overlay.kind`. */
  | "overlay"
  /** The mention marker: a `gl-` word right before a written span (spans-as-words.md#mention). */
  | "mention"
  /** A same-role relation word: a listed citation between two phrases of one role, `A CITE B` (same-role-words.md). */
  | "sameRole"
  | "join"
  | "standIn"
  | "standInNamed"
  | "standInBack"
  | "listVerb"
  | "joinRelation"
  | "number"
  | "unknown";

/** An overlay sense set of the code table (`overlay.evidential`). */
export type OverlaySet = Extract<JobSet, `overlay.${string}`>;

/** An overlay row's job in its set (`clues`): one job is in one set, and with its PoS names one row. */
export type OverlayJob = MemberJob<OverlaySet>;

/**
 * The closed overlay row a word reads as: its job, form, part of speech, kind, gloss, and the section that teaches it.
 * A reader tests the job, never the sense form's letters, so a trade of the sense forms changes no reading.
 */
export type LexOverlay = {
  /** The row's job (its `job`), what a reader and a construction id (`overlay.<job>.<role>`) name. */
  job: OverlayJob;
  /** The row's listed form (its `sense_form`), as the tree spells it: for showing, never for a test. */
  senseForm: WrittenLetters["senseForm"];
  /** The row's `pos` letters as the CSV writes them (`th`, `cite`): for showing, never for a test or a key. */
  pos: string;
  /** The role the row's `pos` spells, by job (`stance`), or its `pos` when it names none (`cite`): what ids and keys name. */
  role: string;
  kind: OverlayKind;
  gloss: string;
  definition: string;
  /** The row's memory aid. */
  mnemonic: string;
  /** Home section (`page.md#heading-id`) that teaches this overlay. */
  anchor: string;
  /** Settled-to-passing grade from the ending (overlay-grade.ts `stanceGrade`); absent when ungraded. */
  grade?: StanceGrade;
};

/** A content root's glosses: its concrete sense and its abstract sense. */
export type RootGloss = {
  concrete?: string;
  abstract?: string;
};

/**
 * Stage-2 classified word (morph structure + lexicon readings).
 */
export type LexWord = MorphWord & {
  /** Position among the words of the parsed text (surface order). Set by `classifyAll`. */
  at?: number;
  /** The closed overlay row this word reads as, when it is one. */
  overlay?: LexOverlay;
  /** Sake / hostless-ability row whose host this `x` sake or ability word spells (`thonogothem`). */
  hostOverlay?: LexOverlay;
  /** The glosses of its content root, when the lexicon lists it. */
  rootGloss?: RootGloss;
  /** What kind of reading the lexicon gave the word. */
  reading: LexReading;
  /** Lexicon-only x-less compound lemma from lexicon-compounds.csv. */
  dictionaryCompound?: boolean;
  /** Unlisted stem that splits into published `left + join + right` (display only). */
  potentialCompounds?: {
    left: string;
    join: string;
    right: string;
    gloss: string;
  }[];
  /** Extra-noun hook fused after a cited left word (`awalalul`). */
  hookCompound?: {
    leftRoot: string;
    leftEnding: SenseEnding;
    hook: ExtraNounMember;
    /** The whole compound as spelled, left word and hook together (`owurolul`). */
    stem: string;
  };
};

// ── Stage 3 sentence AST ────────────────────────────────────────────────────

import type { HookJob } from "./hook-jobs.js";
import type { OpeningPosition } from "./enforce-rows.js";

/**
 * The act a sentence with no act word reads as, by its job: the statement turn word (`closed.turn` `statement`), or
 * the *for what it's worth* stance word (`closed.stance` `forWhatItsWorth`) when its last polar word ends in **-m**.
 */
export type ImpliedForce = "statement" | "forWhatItsWorth";

/** The mark that ends a sentence: `.` (`period`), `?` (`qmark`) or `!` (`bang`). */
export type PunctKind = "period" | "qmark" | "bang";

/** Left-edge cluster before a clause body. */
export type LeftEdge = {
  /** Calls: `/y/` names (-n), named spans (`y@<…>`), and `/y/` resumes (-r, read through their antecedent). */
  vocatives: LexWord[];
  /** `/ɡ/` words on each call, parallel to `vocatives` (`yohun galuden`, speech-moves.md#vocative); absent when none. */
  vocativeAdjs?: TurnWordMods[];
  /** Reactions: `/y/` words in -l / -m (numbers included) and unnamed spans (`y<…>`). */
  interjections: LexWord[];
  /** `gl-`, `/w/`, and `/ɡ/` words on each reaction, parallel to `interjections` (`yezul gelavam`, more-turn-words.md#describe-turn-word); absent when none. */
  interjectionMods?: TurnWordMods[];
  /** Polar words (*yes*, *no*, *sure*; questions.md#polar-particle). */
  polars: LexWord[];
  /** The first opening discourse hook, before or right after the act word (`al yal …`, `yal al …`). */
  hook?: LexWord | undefined;
  /** Later opening hooks, in text order: each hook covers the next and the rest of the sentence (`er al …`, discourse-hooks.md#discourse-placements). */
  moreHooks?: LexWord[];
  /** `/w/` immediately before a left-edge hook. */
  hookModifiers?: LexWord[] | undefined;
  /** Outer of two stacked act words: the real act, with `force` how the turn sounds, or a repeat for emphasis ([stackKind](./enforce-act.ts)). */
  leadForce?: LexWord;
  /** The act word, when one is written. */
  force?: LexWord;
  /** The act read when no act word is written. */
  impliedForce?: ImpliedForce | undefined;
};

/** A later item of a list that fills a hosted `/b/` slot, with the plain adjectives on it and the tag that names it. */
export type BoundMember = { word: LexWord; adjs?: AdjectivePackage[]; tag?: LexWord };

/**
 * The hosted `/b/` slot filled by a join: the adjectives on the first item (`hedam bledavol gelazem blezahol bal`) and
 * the tag that names it, the later items, and the closing `/b/` join word.
 */
export type BoundJoin = { firstAdjs?: AdjectivePackage[]; firstTag?: LexWord; members: BoundMember[]; join: LexWord };

/**
 * The hosted `/b/` slot of a host word (`/ɡ/`, `/h/`, a `tho` verb, a hook on a join item):
 * the `/b/` itself, a join filling the slot, a measure amount, and the adjectives that describe
 * the landmark (clause.md § Complex chaining).
 */
export type Hosted = {
  /** The hosted `/b/` word, or a list's first member when a join fills the slot. */
  bound: LexWord;
  boundJoin?: BoundJoin;
  /** Number word right after the hosted `/b/` (measure amount, e.g. a signed time offset). */
  amount?: LexWord;
  /** Plain adjectives after the hosted pair describe the landmark, not the host's noun; after a list's join, each of its items; after a stand-in, its unpicked marker (`hewem blarm gohevem`). */
  adjs?: AdjectivePackage[];
  /**
   * Present when a `/ɡ/` join closes the adjectives on the lone landmark of an `/h/` or `/th/` word (`hewem blodozel gelazem gamahum gal`):
   * order and fences, as on a noun package; `adjs` holds them flat (longer-chains.md#complex-chaining).
   */
  adjCoord?: AdjectiveCoord;
  /**
   * A plain tag **-l** after the landmark and its adjectives (`gorel blohahal bwol`): it names the landmark, or, with a
   * `boundJoin`, the whole group (tag-pronouns.md#naming-with-a-tag). A tag on one item of the list is that item's.
   */
  tag?: LexWord;
  /** `barl` after an evidential's offset: the next sentence is the grounds (evidentiality.md#evidence-clause). */
  grounds?: LexWord;
  /** A stance join sits between the host and its `barl` (`thoyem thul barl`), closing the stance words before it: the join's {@link HUnit.closes} holds this host's position. */
  afterJoin?: true;
};

/** An adjective with what attaches to it: its hosted `/b/`, the `/w/` words that grade it, and an as-of or likeness pair. */
export type AdjectivePackage = {
  word: LexWord;
  hosted?: Hosted;
  /** The `/w/` words that grade it. */
  modifiers: LexWord[];
  /** `/w/` *as-of* pair immediately before this `/ɡ/` adjective. */
  asOf?: { word: LexWord; bound?: LexWord | undefined } | undefined;
  /** `/w/` likeness pair immediately before this `/ɡ/` adjective: *as … as* its `/b/` model (relations.md#likeness). */
  likeness?: { word: LexWord; bound?: LexWord | undefined } | undefined;
};

/** What describes one call or reaction: the `gl-` adjectives before it, `/w/` words right before it, and the plain adjectives after it. */
export type TurnWordMods = { glAdjs: AdjectivePackage[]; w?: LexWord[]; adjs: AdjectivePackage[] };

/** The head word of a noun phrase. */
export type NpHead = LexWord;

/** A noun phrase: its head, the adjectives on it, and a tag that names it. */
export type NpPackage = {
  /** The `gl-` adjectives before the head, in text order, each leaning on it (left-bound-adjectives.md#left-bound-adjectives). */
  glAdjs: AdjectivePackage[];
  head: NpHead;
  /** Every adjective on the head, flat (including those inside `adjCoord` islands). */
  adjs: AdjectivePackage[];
  /** Present when the adjectives form a joined list (`garedel gumuzem gul gelem gal`): order and fences. */
  adjCoord?: AdjectiveCoord;
  /** Tag pronoun **-l** right after the phrase in the same role: names it (`zodogal zwal`, tag-pronouns.md#naming-with-a-tag). */
  tag?: LexWord;
};

/** One item of an adjective list: an adjective or a scope island. */
export type GItem = { kind: "adj"; adj: AdjectivePackage } | { kind: "island"; island: IslandUnit };

/** A `/ɡ/` list with right-close fences, attributive (on a noun package) or predicate (its own unit). */
export type AdjectiveCoord = {
  parts: { items: GItem[]; join?: LexWord; shared: CoordShared[]; joinModifiers?: LexWord[] }[];
};

/** An `/h/` or `/th/` word as a unit: the word, the `/w/` words that grade it, and its hosted `/b/`. */
export type HUnit = {
  word: LexWord;
  /** The `/w/` words that grade it. */
  modifiers: LexWord[];
  hosted?: Hosted;
  /**
   * On a `/th/` join word only, the stance join node: the word positions (`at`) of the stance words right before it that
   * it closes, in text order, with nothing between (verb-and-stance-joins.md#stance-join-reach). An earlier stance join
   * in the run stands for its whole fence and ends the run. Empty: a standalone join (verb-and-stance-joins.md#standalone-stance-joins).
   * Positions, not the units, so the tree stays a tree: each unit sits once, in its unit list.
   */
  closes?: number[];
};

/**
 * A digitless `+` number right after a rank join: the scale of the comparison, and what it ranks by
 * its PoS: how many `/ɡ/`, how often `/h/`, how late `/b/` (comparatives.md § amount / frequency / time scale).
 * The ordinary `/ɡ/` or `/h/` shape, tagged; a `/b/` scale has no hosted slot.
 */
export type ScaleShared = (AdjectivePackage | HUnit) & { kind: "scale" };

/** A word right after a list's join that the whole list shares: an adjective, an `/h/` or `/th/` word, or a scale. */
export type CoordShared = AdjectivePackage | HUnit | ScaleShared;

/** One item of a noun list: a noun phrase, a scope island, or a bar. */
export type NpItem =
  | { kind: "package"; package: NpPackage }
  | { kind: "island"; island: IslandUnit }
  /**
   * A `/th/` stance word as the comparee of a rank fence: the bar (comparatives.md § bars). `holder` is a holder word
   * right before a PLAN or WANT bar: whose plan or want the bar is, and no second bar (bars.md#bars).
   */
  | { kind: "bar"; bar: HUnit; holder?: HUnit };

/** A noun list's slot, by its role's job: the subject, object or extra-noun fence. */
export type NpLevel = Extract<Pos, "subject" | "object" | "extraNoun">;

/** A noun list in one slot, in parts that each end at a join word; a lone phrase is one part with no join. */
export type NpCoord = {
  /** The slot the list fills. */
  level: NpLevel;
  /** `items`, `join`, `shared`: each part's items, the join word that closes them, and the words after it that the list shares. */
  /** `joinModifiers`: `/w/` words right before the join word (respectively `wazem`). */
  /** `factor`: digit `/h/` number after an equative's shared scale (*twice as … as*). */
  /** `tag`: a tag **-l** right after the fence closed by this part's join names the whole group (tag-pronouns.md#naming-with-a-tag). */
  /** `landmark`: the `bl-` word right after a hooked join, which bounds its set (hooked-joins.md#hooked-joins). */
  parts: { items: NpItem[]; join?: LexWord; landmark?: LexWord; shared: CoordShared[]; joinModifiers?: LexWord[]; factor?: LexWord; tag?: LexWord }[];
};

/** One item of a verb list: a verb, or a scope island that holds one (`vowurol { vehohel val } vam`, scope-islands.md#scope-islands). */
export type VpItem = LexWord | { kind: "island"; island: IslandUnit };

/** A verb list, in parts that each end at a `/v/` join word; a lone verb is one part with no join. */
export type VpCoord = {
  parts: {
    /** The verbs of this part, and the islands that hold one. */
    items: VpItem[];
    /** The `/v/` join word that closes the part. */
    join?: LexWord;
    /** Words right after the join that the verbs share. */
    shared: CoordShared[];
    /** `/w/` words right before the join word. */
    joinModifiers?: LexWord[];
    /** Hosted `/b/` right after a label-reach `tho` verb (label-seams.md#reach-vowels). */
    hostedVerbs?: { verb: LexWord; hosted: Hosted }[];
    /**
     * Words between two verbs of a joined list belong to the later verb's item (verb-and-stance-joins.md#vp-clause-forms):
     * `/h/` units and `/d/` `/b/` phrases, in spoken order before `verb`, the item they belong to.
     */
    itemUnits?: { verb: VpItem; units: Unit[] }[];
    /**
     * Words right after the list's last join that every verb shares (verb-and-stance-joins.md#vp-clause-forms): `/d/`
     * and `/b/` phrases and `/h/` units, in spoken order after the join's own shared adverb.
     */
    sharedUnits?: Unit[];
  }[];
};

/**
 * Clause chain: `/x/` joins go **between** clauses (joins.md § clause joins).
 * `first` absent + one link without a clause = standalone (`xal.`, or a stand-in item).
 * A repeated join word keeps one flat list; a new join word closes everything before it as one group.
 */
export type ClauseCoord = {
  first?: Clause | undefined;
  links: { join: LexWord; clause?: Clause | undefined }[];
};

/** A scope island (`{…}`): the units inside it. */
export type IslandUnit = {
  units: Unit[];
};

/** The sentence that fills a stand-in (`orodo`), split off after the clause the stand-in sits in (nested-dependents.md#nested-dependents). */
export type OdoDependent = {
  orodo: LexWord;
  clause: Clause;
};

/** One unit of a clause: a noun list, verb list, predicate adjective, `/h/` or `/th/` word, linker, hook, written span, scope island, clause chain or adjective list. */
export type Unit =
  | { kind: "np"; coord: NpCoord }
  | { kind: "vp"; coord: VpCoord }
  | { kind: "predicate"; adj: AdjectivePackage }
  | { kind: Extract<Pos, "adverb">; unit: HUnit }
  | { kind: "linker"; word: LexWord }
  | {
      kind: "hook";
      word: LexWord;
      /** The `/w/` words that grade the hook. */
      modifiers: LexWord[];
      /** What the hook does here (hook-jobs.ts). */
      job?: HookJob;
      /** It opens a later clause, at this position (hook-jobs.ts, from the row `sentence.hookUnit.Hook`); enforce-structure.ts runs the rows there on it. */
      opening?: OpeningPosition;
      /** Its `/b/` pair describes the noun or landmark on its left, not the clause. */
      onLeft?: true;
      /**
       * What its `/b/` pair describes (hook-host.ts): one noun, or a whole list; absent when the pair is the clause's.
       * `at` is the word position of the noun's head or the list's join word, no word, so the tree stays a tree ({@link HUnit.closes}).
       */
      describes?: { kind: "noun" | "list"; at: number };
      /** `uom` + a `/th/` stance: the opposing zone the event goes contrary to (contrary-to.md#contrary-to-stance). */
      zone?: HUnit;
      /** WANT, PLAN or DECISION after a holder zone: the holder's wish, plan or choice the event goes against (want-and-decide.md#whose-intention). */
      heldIntention?: LexWord;
      /** `oel` + `/b/` right after an `ul` extra noun: the end of one *from … to* unit (digit-strings.md#time). */
      fromTo?: true;
    }
  | { kind: "writingSpan"; word: LexWord }
  | { kind: "island"; island: IslandUnit }
  | { kind: "clauseCoord"; coord: ClauseCoord }
  | { kind: "adjectiveCoord"; coord: AdjectiveCoord };

/** A clause: its units in spoken order, and the sentence that fills its stand-in. */
export type Clause = {
  units: Unit[];
  /** The sentence that fills this clause's stand-in, split off after it. */
  dependent?: OdoDependent | undefined;
  /**
   * A verbless clause whose first unit is a noun with one `/ɡ/` and whose other units are all `/h/` words (a hinge, a
   * stance): that `/ɡ/` says what the noun is, the clause's predicate, though the tree keeps it in the noun's package
   * (`zazozon guzemel thahum blarl …`, *Azozon is sleepy because …*; predication.md#classification-property,
   * nested-dependents.md#nested-dependents).
   */
  predicateAdj?: AdjectivePackage;
};

/** One sentence body: its clause, the linker or topic marker before it, and the mark that ends it. */
export type BodyClause = {
  /** The mention marker before a topic span (`glelel x[udozo]`, spans-as-words.md#mention). */
  topicMarker?: LexWord;
  /** The `/x/` linker word that opens the body. */
  linker?: LexWord | undefined;
  /**
   * The adjectives right after a topic word, which describe it as they describe any noun (`gadamul` in
   * `xodozel gadamul zalen vezuvel.`, topic.md#topic): one by one, or a joined list. The clause does not hold them.
   */
  topicAdjs?: Pick<NpPackage, "adjs" | "adjCoord">;
  /** The clause join right after a linker or a topic word (`xan` in `xahom xan zazozor vowurol.`), which opens the sentence as the linker does. */
  joinAfterLinker?: LexWord;
  clause: Clause;
  /**
   * A one-citation sentence (`azozon.`, `SELFn.`): its one unit is the citation phrase, which fills no slot, so its
   * `/z/` level is only the list shape (questions.md#fill-ask).
   */
  fragment?: true;
  /**
   * A sentence of `/w/` words alone (`wal.`, `welazem.`): a short reply that grades a word of the sentence before,
   * its host (very-and-slightly.md). The clause is empty.
   */
  wReply?: LexWord[];
  /** The mark that ends the body; absent when none is written. */
  punct?: PunctKind | undefined;
};

/** One utterance: its left edge (calls, reactions, act word, opening hooks) and the sentence bodies after it. */
export type Utterance = {
  left: LeftEdge;
  bodies: BodyClause[];
  /** The mark that ends a bodiless turn (`alazuxen.`); a turn with a body has it on its last body. Absent when none is written. */
  punct?: PunctKind;
};

/** Competing readings with no grammar rule that picks one (anaphors excluded). */
export type AmbiguityConflict = {
  surface: string;
  stage: "morph" | "classify";
  sources: string[];
  detail: string;
};

/** What a parse does beyond the sentence trees: ambiguity and construction reports, speakers, and an aside's or a cite's context. */
export type ParseOptions = {
  /** When set, collect first-match collisions that the grammar does not resolve. */
  checkAmbiguity?: boolean;
  /** When set, report the construction IDs the parse used ([the grammar registry](../grammar/registry.ts)). */
  constructions?: boolean;
  /**
   * Who says each sentence, in text order: one entry per body, or per bodiless utterance. Each speaker's carried frame
   * is their own (evidentiality.md#carry-forward). Unset: the text is one speaker.
   */
  speakers?: readonly string[];
  /**
   * The text is an aside's words: what passes in from where the aside sits, the outer parse's `ResolveInfo.asides` entry
   * for it (spans.md#asides-th). Its resolve starts from a copy, so nothing it binds reaches back out. Unset: nothing
   * passes in, as for a text or a cite.
   */
  aside?: AsideContext;
  /**
   * The text is a cite's words (quote-contents.md#topic-quotes): a topic pronoun with no `/x/` word before it is the
   * quoted speaker's own topic, which the cite doesn't show, so it stays unbound. Unset: an unbound one has no reading.
   */
  cite?: boolean;
  /**
   * The text is said into a conversation it does not hold, after a sentence of it (a reply the interpreter or the game
   * spells and checks alone): its first sentence has a sentence right before it, so a sentence linker, a discourse hook
   * or a polar word may open it (sentence-linkers.md#past-a-period). A short reply still needs the sentence itself, so
   * it is checked after the line it answers. Unset: the text's first sentence opens a conversation.
   */
  afterSentence?: boolean;
};

/** What `parse()` returns: the sentence trees and, when asked, the discourse layer and the ambiguity and construction reports. */
export type ParseResult = {
  utterances: Utterance[];
  /** Stage 4 discourse annotations. Present after `parse()` / `resolve()`. */
  resolve?: ResolveInfo;
  /** Present only when `checkAmbiguity` is on. */
  ambiguity?: AmbiguityConflict[];
  /** Construction IDs the parse used (sorted). Present only when `constructions` is on. */
  constructions?: string[];
};

// ── Stage 4 resolve ─────────────────────────────────────────────────────────

/**
 * The kind of word that points back, which sets how its antecedent is found. `asOf`: an as-of resume (`henar`), bound
 * to the snapshot of the latest as-of pair of its letter (as-of.md#as-of). `group`: a name's `-x` (`zazozonx`), its
 * associates bound to a group already named in the conversation that holds the name, the join word of an earlier
 * `a`-joined list (collectives.md#associate-set-resolution).
 */
export type AnaphorKind = "content" | "number" | "role" | "pointer" | "tag" | "topic" | "landmark" | "asOf" | "group";

/** A free point-back hook and the landmark it resumes, from the one store a hooked join's point-back reads too. */
export type PointBack = { hook: LexWord; landmark: LexWord };

/** A word that points back, and what it binds to or why it cannot. */
export type AnaphorBind = {
  /** The word that points back. */
  pronoun: LexWord;
  kind: AnaphorKind;
  /** Role compound or role pointer part (roles.md#role-compounds), or the part a tag's share names (tag-pronouns.md#naming-with-a-tag). */
  part?: RolePart | undefined;
  /** Role pointer: which event it reads (pronouns.md#role-pointers). */
  pointerVowel?: PointerVowel;
  /** A self pointer (`o`) that would name its own slot (`zwuzor` in `/z/`): never a sentence. */
  ownSlot?: true;
  /** A role pointer whose antecedent is a lone *something* (`zar`), which names no kind: a new one (`-l`) can't copy it (pronouns.md#a-new-one). */
  unnamed?: true;
  /** A tag assigned after a `zual` / `zuam` / `zul` fence: bound, naming each member in turn (universals-domains.md#bound-tags). */
  each?: true;
  /** A recall of a tag that expired with a bound reach and has no earlier holder: never a sentence (universals-domains.md#bound-tags). */
  boundExpired?: true;
  /** An assignment of a tag that is bound and still live: never a sentence (universals-domains.md#bound-tags). */
  boundRebind?: true;
  /** A pinned resume (`-rl` / `-rm`) with no earlier word of its sense, after a name with its stem: never a sentence (resume-sense.md#resume-sense). */
  pinnedName?: true;
  /** A resume with `-x` of a published linker (`xahorx` after `xahom`), which is only that linker again and names no group: never a sentence (collectives.md#associate-set-resolution). */
  linkerGroup?: true;
  /** Absent when no prior match. */
  antecedent?: LexWord | undefined;
  /**
   * A role pointer that names a part of what `antecedent` is, not the antecedent itself: a part no word fills (an unsaid
   * participant, pronouns.md#whoever-it-was; the event's own manner, reason or extent, a turn,
   * role-parts.md#content-of-the-event), where `antecedent` is the predicate, and a participant's state (`g`).
   */
  namesPart?: true;
  /** A tag pair (`zwaor`): each tag's antecedent, in written order; `antecedent` is the first. */
  antecedents?: LexWord[];
};

/** What kind of ask an utterance is: a yes-no ask, a fill-ask, a rhetorical ask, or none. */
export type AskKind = "yesNo" | "fillAsk" | "rhetorical" | "none";

/** The ask of one utterance, and its blanks. */
export type AskRecord = {
  /** Its index in `ParseResult.utterances`. */
  utteranceIndex: number;
  kind: AskKind;
  /** Join `-r` gaps in spoken order (fill-all). */
  gaps: LexWord[];
  /**
   * Blanks inside a `derl` dependent, under any act: the dependent's own question, not the outer ask
   * (fill-ask-roles.md#blank-in-dependent). A reply never fills them; under a statement the ask's kind stays `none`.
   */
  inner?: LexWord[];
};

/**
 * A reply that fills the fill-ask right before it (questions.md#fill-ask): a bare citation for one noun blank
 * (`citation`), or a verbless sentence whose nouns keep the blanks' letters (`sameRole`: `zazozon zahelan zal.`,
 * `dodozel.`, `zazozon dodozel.` for a fill-all).
 */
export type AnswerRecord = {
  utteranceIndex: number;
  /** The index of the ask it fills in `ResolveInfo.asks`. */
  askIndex: number;
  form: "citation" | "sameRole";
  /** The blanks it fills, in the question's order. */
  blanks: LexWord[];
};

/** How a word shared after a list's join applies to the list, from the join's series: to each item (`distribute`), to the items together (`collective`), as a scale, an equative, a kind, or none of these (`ordinary`). */
export type SharedRole =
  | "distribute"
  | "collective"
  | "scale"
  | "equative"
  | "kind"
  | "ordinary";

/** A word a list shares after its join, and how it applies to the list. */
export type SharedRecord = {
  join: LexWord;
  role: SharedRole;
  shared: AdjectivePackage | HUnit | ScaleShared;
};

/**
 * A *respectively* list and its partner (list-structure.md#respectively): `marker` is the `/w/` before the marked
 * list's join word `join`; `partners` are the join words of the other `a` lists in the same clause with as many items,
 * the check that admits it. One partner, as the page's examples have; more are kept, never picked between.
 */
export type PairingRecord = {
  marker: LexWord;
  join: LexWord;
  partners: LexWord[];
};

/**
 * What a tone mark colors (tone-marks.md#showing-your-tone): a word, a span, a scope island, or, for a free-standing mark, the
 * words after it up to the period or the next free-standing mark.
 */
export type ToneScope = "word" | "span" | "island" | "rest";

/**
 * One tone mark, kept when `enforceTones` takes the marks out of the token stream (tone-marks.md#showing-your-tone). A tone
 * is voice only: no `LexWord` carries it, so `words` are the words it colors, never its own.
 */
export type ToneRecord = {
  /** The stack as written (`?!`). */
  mark: string;
  /** Each mark's name, doubled ones with a `2` (`unsure`, `strong2`), in the stack's written order. */
  names: string[];
  /** What the mark colors. */
  scope: ToneScope;
  /** Where the mark sits: the `at` of the first word after it. */
  at: number;
  /**
   * The words it colors: the word or span; the island's words; for a free-standing mark, the words after it up to the
   * period or the next free-standing mark, less each word with a mark of its own (tone-marks.md#showing-your-tone).
   */
  words: LexWord[];
  /**
   * A free-standing mark before the first word of its sentence, or after only its `/y/` turn words (an act word, a
   * call), that colors the whole sentence (no later free-standing
   * mark cuts it short, and no word after it has a mark of its own), so the resolve stage emits it as a whole-clause
   * frame. Any other free-standing mark colors only its words.
   */
  initial?: true;
};

/** The discourse layer of a parse: what each word that points back binds, the asks and their answers, shared words, scope order, tone marks and carried frames. */
export type ResolveInfo = {
  /** Every word that points back, with what it binds. */
  anaphors: AnaphorBind[];
  /**
   * Each free point-back hook (`er`, `aor`) that found a landmark in play, with that landmark's word
   * (in-clause-hooks.md#hook-resume). One with none in play has no entry: it is the place you both know. Present when
   * the text has one.
   */
  pointBacks?: PointBack[];
  /** The ask of each utterance. */
  asks: AskRecord[];
  /** Present when a reply fills the fill-ask before it. */
  answers?: AnswerRecord[];
  /** Every word a list shares after its join, with how it applies. */
  shared: SharedRecord[];
  /** Each *respectively* list's partner list. Present when some clause has one. */
  pairings?: PairingRecord[];
  /**
   * Scope order of each clause's whole-clause frames (clause.md#which-covers-which), from the pair table in
   * `src/parse/scope.ts`. Present when some clause has a whole-clause frame.
   */
  scope?: ClauseScope[];
  /** Every tone mark, in text order. Present when the text has one. */
  tones?: ToneRecord[];
  /**
   * The frames each later bare statement inherits from an earlier sentence (evidentiality.md#carry-forward), one entry
   * per sentence body that inherits any. Present when some body does.
   */
  carried?: BodyCarry[];
  /**
   * The NOTIONAL frames still in force at the end of the text, one per speaker at most, in the order they were set: the
   * suppositions a later NOTIONAL question asks inside (notional.md#notional-as-if-framing). Present when there is one.
   */
  suppositions?: CarriedFrame[];
  /** Who says each sentence, in text order (`ParseOptions.speakers`). Present when the parse was given speakers. */
  speakers?: readonly string[];
  /**
   * Each sentence read as a goodbye (word-endings.md#greeting), in text order: a goodbye body, or a goodbye on an
   * utterance's turn cluster, given as its first sentence. What it ends is its row in the discourse slots
   * (interpreter.md#discourse-slots). Present when the text has one.
   */
  goodbyes?: { utteranceIndex: number; bodyIndex: number }[];
  /**
   * What passes into each aside word (`(…)`), noted where it sits (spans.md#asides-th): the reader parses the aside's words
   * with it as `ParseOptions.aside`. Present when the text has an aside.
   */
  asides?: ReadonlyMap<LexWord, AsideContext>;
  /**
   * A rejection the resolve stage found and holds until the structure checks have run (`enforceResult`): a short reply
   * whose hook is not its blank's (fill-ask-jobs.md#whose), so a fault of the reply's own hook word, such as a resume
   * hook before a noun, is named first. Never on a parse that passed.
   */
  heldRejection?: { rejection: "replyHookMismatch"; detail: string };
};

// ── Carried frames ──────────────────────────────────────────────────────────

/** The families a frame carries past a period in: a channel, a holder, NOTIONAL (evidentiality.md#carry-forward). */
export type CarryKind = "channel" | "holder" | "notional";

/** One frame carried from the sentence that set it. */
export type CarriedFrame = {
  kind: CarryKind;
  /** The frame's word in the sentence that set it: the channel, NOTIONAL, or holder-seam word. */
  word: LexWord;
  /** Where it was set: utterance and body index into the ParseResult. */
  utteranceIndex: number;
  bodyIndex: number;
  /** A dated channel's signed offset, the `/b/` after the channel and its amount (dated-channel.md#counting-from-now). */
  offset?: { bound: LexWord; amount?: LexWord };
};

/** A sentence body and the frames it inherits, in the order of the words that set them. */
export type BodyCarry = {
  utteranceIndex: number;
  bodyIndex: number;
  frames: CarriedFrame[];
  /**
   * By the carried frame's kind, the body's own speaker attitudes and feeling words on `/th/` (their words) that the
   * frame sits under, never over (evidentiality.md#carry-forward); a carried NOTIONAL covers a feeling word instead
   * (notional.md#follow-up-endings-notional). Absent when there are none.
   */
  coveredBy?: Partial<Record<CarryKind, LexWord[]>>;
};
