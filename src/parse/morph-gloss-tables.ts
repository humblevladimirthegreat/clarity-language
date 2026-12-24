/** Morph-gloss job tables, shared types, and number words ([glosses.md](../../docs/meta/glosses.md)). */

import { type HookJob } from "./hook-jobs.js";
import { jobOfCodeIn } from "../forms/inventory.js";
import type { ParserHookInClauseJob } from "../grammar/sets.generated.js";
import { CLOSED, closedDerived, namedEnglish } from "../closed-roots.js";
import { pronounRoot } from "./pronoun-parts.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import type { Ending, LexWord, NumberGroup, Pos, ReachVowel, RolePart, SayPart, Series } from "./types.js";
import { frontLeaf } from "../forms/leaf-front.js";
import type { SingleVowelJob, VowelJob } from "../forms/vowel-parts.js";
import { isMemberJob, memberCode, type MemberJob } from "../forms/set-jobs.js";

/** A closed gloss table has no row for a key; the gloss index, which tries every spelling in every context, skips these. */
export class GlossLabelError extends Error {
  override name = "GlossLabelError";
}

/**
 * A closed gloss table's label for `key`; a missing key or row throws, naming the table, never a placeholder
 * (code-layout.md#fail-loudly).
 */
export function labelOf(table: Readonly<Record<string, string>>, key: string | undefined, what: string): string {
  const label = key !== undefined && Object.hasOwn(table, key) ? table[key] : undefined;
  if (label === undefined) throw new GlossLabelError(`no ${what} gloss label for ${JSON.stringify(key)}`);
  return label;
}

/** A label table read backward: each label's job (`episode` → `close`), as a gloss's word is built from its labels. */
export function jobsByLabel<J extends string>(table: Readonly<Record<J, string>>): ReadonlyMap<string, J> {
  return new Map((Object.keys(table) as J[]).map((job) => [table[job], job]));
}

/** House-cast root → the given name it glosses as (glosses.md § House-cast given names). */
export const houseCast = closedDerived(
  (): Record<string, string> =>
    Object.fromEntries([CLOSED.swan, CLOSED.lion, CLOSED.hibiscus].map((root) => [root, namedEnglish(root)])),
);

/** Number writing mark → form suffix (glosses.md § Round trip). */
export const NUMBER_MARK_SUFFIX: Record<string, string> = { "~": ".about", "@": ".named", "=": ".again" };
const SPELLED_ENDING_MARK: Partial<Record<Ending, string>> = { [ENDING.abstract]: "~", [ENDING.named]: "@", [ENDING.resume]: "=" };

/** Digitless number **-r** by marker: fill-ask blank under question, else *some number* ([digitless-exponents § Digitless](../../docs/grammar/digitless-exponents.md#a-number-with-no-digits)). */
export const NUMBER_BLANK: Record<string, { ask: string; some: string }> = {
  "+": { ask: "how-many", some: "some-amount" },
  "-": { ask: "how-far-below-zero", some: "some-negative-amount" },
  "#": { ask: "which-place", some: "some-place" },
  "#-": { ask: "which-place-from-end", some: "some-place-from-end" },
  _: { ask: "what-code", some: "some-code" },
};

/**
 * The form suffix a number word's ending adds to its gloss (glosses.md § Round trip): none on **-l**, `.about` on
 * **-m**, `.named` on **-n**, `.again` on **-r**; an ending a number word cannot take throws. The realizer writes a
 * number's suffix with it, the glosser by {@link numberMarkSuffix}, which a written word's mark decides.
 */
export function numberEndingSuffix(ending: string): string {
  if (ending === ENDING.concrete) return "";
  return labelOf(NUMBER_MARK_SUFFIX, isMemberJob("parser.WORD_ENDING_CONSTRUCTIONS", ending) ? SPELLED_ENDING_MARK[ending] : undefined, "number ending");
}

/**
 * A digitless number on **-r** by its marker symbol (digitless-exponents.md#a-number-with-no-digits): the fill-ask blank
 * under a question, else *some number*; undefined for a marker with no blank (`+-`, `_-`), which glosses as a number.
 */
export function numberBlankLabel(marker: string, fillAsk: boolean | undefined): string | undefined {
  const blank = Object.hasOwn(NUMBER_BLANK, marker) ? NUMBER_BLANK[marker] : undefined;
  return blank && (fillAsk ? blank.ask : blank.some);
}

/** The form suffix (`.about`, `.named`, `.again`) a number word's writing mark or spelled ending adds to its gloss; empty for a word that is not a number. */
export function numberMarkSuffix(word: LexWord, ctx: MorphGlossContext): string {
  if (word.family.kind !== "number") return "";
  // Spelled words carry the ending letter instead of a second-slot mark (`gram` = `g~+`).
  const mark = word.family.writingEndingMark ?? (word.ending ? SPELLED_ENDING_MARK[word.ending] : undefined);
  return mark ? labelOf(NUMBER_MARK_SUFFIX, mark, "number mark") : "";
}

/** Special pronoun root → its gloss (`speaker`, `listener`, `interlocutors`; [pronouns.md § Special pronouns](../../docs/grammar/beginner/pronouns.md#special-pronouns)). */
export const specialPronoun = closedDerived(
  (): Record<string, string> => ({
    [pronounRoot("speaker")]: "speaker",
    [pronounRoot("listener")]: "listener",
    [pronounRoot("youAndMe")]: "interlocutors",
  }),
);

/** The topic and generic pronouns gloss in capitals on `/z/` `/d/` `/b/` only (glosses.md § Senses are separate roots, *Special pronouns*). */
export const markedPronoun = closedDerived(
  (): Record<string, string> => ({
    [pronounRoot("topic")]: "TOPIC",
    [pronounRoot("generic")]: "ONE",
  }),
);

/** Standalone readings by job ([joins.md § Vowels and endings](../../docs/grammar/joins.md#join-type-vowel-series)). */
export const JOIN_JOB_STANDALONE_GLOSS: Readonly<Record<string, string>> = {
  none: "none",
  noOptions: "no-options",
  no: "no",
  everything: "everything",
  anythingGoes: "anything-goes",
};

/** A series' standalone reading, or undefined for a series with none. */
export function standaloneJoinGloss(series: Series): string | undefined {
  const job = isMemberJob("parser.JOIN_SERIES", series) ? jobOfCodeIn("parser.JOIN_JOB_STANDALONE", memberCode("parser.JOIN_SERIES", series)) : undefined;
  return job === undefined ? undefined : JOIN_JOB_STANDALONE_GLOSS[job];
}

/**
 * A stance join on **-r** asked under a question ([verb-and-stance-joins.md § Standalone stance joins](../../docs/grammar/intermediate/verb-and-stance-joins.md#standalone-stance-joins)):
 * the grounds it asks for, by series, each its own question (`thar` *why*, `thuor` *what's your objection*).
 */
export const STANCE_FILL_ASK: Readonly<Partial<Record<Series, string>>> = {
  [SERIES.and]: "why",
  [SERIES.not]: "why-else",
  [SERIES.inOrder]: "what-settles-it",
  [SERIES.everythingBut]: "what-overall-take",
  [SERIES.rankLess]: "what-objection",
  [SERIES.andOr]: "how-to-take-it",
  [SERIES.equalRank]: "torn-between-what",
  [SERIES.anythingBut]: "ruled-out-what",
};

/** List verb gloss by join series job ([list-verbs.md](../../docs/grammar/intermediate/list-verbs.md#list-verbs)). */
export const LIST_VERB: Readonly<Partial<Record<Series, string>>> = {
  [SERIES.and]: "includes",
  [SERIES.orExactlyOne]: "choose",
  [SERIES.andOr]: "picks",
  [SERIES.not]: "denies",
  [SERIES.everythingBut]: "excludes",
  [SERIES.anythingBut]: "bars",
  [SERIES.rankMore]: "prioritizes",
  [SERIES.inOrder]: "starts-with",
  [SERIES.equalRank]: "equates",
  [SERIES.rankLess]: "deprioritizes",
};

/** Join-relation gloss by join series job ([join-relations.md](../../docs/grammar/intermediate/join-relations.md#join-relations)). */
export const JOIN_RELATION: Readonly<Partial<Record<Series, string>>> = {
  [SERIES.and]: "including",
  [SERIES.orExactlyOne]: "exclusive-for",
  [SERIES.andOr]: "open-to",
  [SERIES.not]: "against",
  [SERIES.everythingBut]: "without",
  [SERIES.anythingBut]: "anything-but",
  [SERIES.rankMore]: "prioritizing",
  [SERIES.inOrder]: "starting-with",
  [SERIES.equalRank]: "on-a-par",
  [SERIES.rankLess]: "deprioritizing",
};

/**
 * Hook gloss by its `closed.discourseHook` job when it glues the sentence to prior talk
 * ([hooks.md § Glue this sentence to prior talk](../../docs/grammar/beginner/hooks.md#discourse-hooks)).
 */
export const DISCOURSE_HOOK_GLOSS: Readonly<Record<MemberJob<"closed.discourseHook">, string>> = {
  add: "additionally",
  addOpen: "additionally.open",
  reword: "in.other.words",
  rewordOpen: "in.other.words.open",
  goFurther: "in.fact",
  goFurtherOpen: "in.fact.open",
  instance: "for.example",
  instanceOpen: "for.example.open",
  replace: "instead",
  replaceOpen: "instead.open",
  except: "except",
  exceptOpen: "except.open",
  addToEarlier: "going.back.to.that",
  restate: "as.I.said",
  backToMain: "anyway",
  dropLast: "never.mind.that",
};

/** The *add* hook on **-n** glued to prior talk: `closed.discourseHook` has no row for it, so its extra-noun member names it. */
export const DISCOURSE_ADD_NAMED: { hook: MemberJob<"parser.HOOK_EXTRA_NOUN">; label: string } = { hook: "inNamed", label: "additionally.named" };

/** Hook gloss by its `parser.HOOK_IN_CLAUSE` job when it sits between phrases in the clause, tried before `DISCOURSE_HOOK_GLOSS` ([in-clause-hooks.md](../../docs/grammar/intermediate/in-clause-hooks.md#in-clause)). */
export const HOOK_IN_CLAUSE_GLOSS: Readonly<Record<ParserHookInClauseJob, string>> = {
  including: "including",
  includingOpen: "including.open",
  includingNamed: "including.named",
  rather: "rather",
  ratherOpen: "rather.open",
  instead: "instead",
  insteadOpen: "instead.open",
  except: "except",
  exceptOpen: "except.open",
  ratherNamed: "rather.named",
  insteadNamed: "instead.named",
  exceptNamed: "except.named",
};

/** Each extra-noun hook's label by its job in `parser.HOOK_EXTRA_NOUN`; the realizer reads it too (`src/realize/details.ts`). */
export const EXTRA_NOUN_LABEL: Readonly<Partial<Record<MemberJob<"parser.HOOK_EXTRA_NOUN">, string>>> = {
  in: "in",
  amid: "amid",
  inNamed: "in.named",
  at: "at",
  near: "near",
  atNamed: "at.named",
  from: "from",
  awayFrom: "away-from",
  fromNamed: "from.named",
  for: "for",
  usedBy: "used-by",
  forNamed: "for.named",
  on: "on",
  over: "over",
  onNamed: "on.named",
  toward: "toward",
  inTheDirectionOf: "in-the-direction-of",
  towardNamed: "toward.named",
  outOf: "out-of",
  outFromAmong: "out-from-among",
  outOfNamed: "out-of.named",
  through: "through",
  byWayOf: "by-way-of",
  throughNamed: "through.named",
  using: "using",
  by: "by",
  usingNamed: "using.named",
  against: "against",
  contraryTo: "contrary-to",
  againstNamed: "against.named",
};

/** Hook gloss by its `parser.HOOK_EXTRA_NOUN` job for the extra-noun grid: extra-noun, point-back, genitive and zone hooks, and hook prefixes ([hooks.md § Extra noun](../../docs/grammar/beginner/hooks.md#extra-noun)). */
export const HOOK_EXTRA_NOUN_GLOSS: Readonly<Record<string, string>> = {
  inThere: "in.there",
  there: "there",
  fromThere: "from.there",
  forThat: "for.that",
  onIt: "on.it",
  withIt: "with.it",
  throughThere: "through.there",
  towardThere: "toward.there",
  outOfThere: "out-of.there",
  againstThere: "against.it",
  ...EXTRA_NOUN_LABEL,
};

/** Degree word gloss by its `parser.DEGREE_WORDS` job ([very-and-slightly.md](../../docs/grammar/beginner/very-and-slightly.md#grading-a-quality)). */
const DEGREE_JOB_GLOSS: Record<string, string> = {
  slightly: "slightly",
  quite: "quite",
  very: "very",
  extremely: "extremely",
  completely: "completely",
  sortOf: "sort-of",
};

/** A degree word's label by its `parser.DEGREE_WORDS` job (`sortOf` → `sort-of`), as the glosser and the realizer write it. */
export function degreeLabel(job: string): string {
  return labelOf(DEGREE_JOB_GLOSS, job, "degree word");
}

/** Turn word gloss by its `closed.turn` job: the firm act ([firm-soft.md](../../docs/grammar/beginner/firm-soft.md#firm-or-soft-act)). */
export const TURN_JOB_GLOSS: Record<string, string> = {
  statement: "statement",
  command: "command",
  question: "question",
  prohibition: "prohibition",
};

/**
 * Act word gloss by its `closed.stance` job: the soft act ([firm-soft.md](../../docs/grammar/beginner/firm-soft.md#firm-or-soft-act))
 * and the act held for now (speech-moves.md § For now).
 */
export const STANCE_JOB_GLOSS: Record<string, string> = {
  forWhatItsWorth: "soft-statement",
  please: "request",
  pleaseDont: "soft-prohibition",
  asThingsStand: "provisional-statement",
  untilToldOtherwise: "command-for-now",
  justChecking: "working-question",
  holdOff: "hold-off",
};

/**
 * Polar word gloss by its `closed.polar` job: the answer, soft or for now
 * ([polar-inventory.md](../../docs/grammar/intermediate/polar-inventory.md#the-six-polar-words)), and *I wonder*, the soft
 * question ([firm-soft.md](../../docs/grammar/beginner/firm-soft.md#firm-or-soft-act)).
 */
export const POLAR_JOB_GLOSS: Record<string, string> = {
  accept: "sure",
  acceptReluctantly: "sure-soft",
  acceptForNow: "sure-for-now",
  yes: "yes",
  thinkSo: "yes-soft",
  yesForNow: "yes-for-now",
  refuse: "decline-to-answer",
  ratherNotSay: "decline-to-answer-soft",
  passForNow: "decline-to-answer-for-now",
  notApplicable: "reject-frame",
  complicated: "reject-frame-soft",
  notApplicableForNow: "reject-frame-for-now",
  rejectOption: "refuse-option",
  rejectOptionSoftly: "refuse-option-soft",
  rejectForNow: "refuse-option-for-now",
  no: "no",
  thinkNot: "no-soft",
  noForNow: "no-for-now",
  wonder: "soft-question",
};

/** The mark on the hostless ability word's **-m** (`w-ABIL-able.abstract`, can-and-cant.md#ability-fallback). */
export const ABIL_ABSTRACT = ".abstract";

/** Ability stance vowel → gloss: able, or unable for now, changeably, or for good ([can-and-cant.md](../../docs/grammar/beginner/can-and-cant.md#ability)). */
export const ABILITY_STANCE: Readonly<Record<SingleVowelJob, string>> = {
  [VOWEL.open]: "able",
  [VOWEL.back]: "unable-temporary",
  [VOWEL.front]: "unable-modifiable",
  [VOWEL.close]: "unable-irreversible",
};

/** Label reach seam vowels (label-seams.md#reach-vowels). */
export const REACH_VOWEL: Readonly<Record<VowelJob, string>> = {
  [VOWEL.open]: "type",
  [VOWEL.front]: "pair",
  [VOWEL.back]: "role",
  [VOWEL.close]: "episode",
  [VOWEL.openFront]: "situation",
  [VOWEL.openBack]: "using",
  [VOWEL.backFront]: "toward-role",
  [VOWEL.closeOpen]: "except-episode",
  [VOWEL.closeFront]: "except-pair",
  [VOWEL.closeBack]: "outside-role",
};

/** A tag's name: its vowel's letter name (tag-pronouns.md#naming-with-a-tag). */
export const TAG_NAME: Readonly<Record<SingleVowelJob, string>> = { [VOWEL.open]: "A", [VOWEL.front]: "E", [VOWEL.back]: "O", [VOWEL.close]: "U" };

/** Say word parts, answers, and endings (permission-consent.md#say-words). */
export const SAY_PART: Readonly<Record<SayPart, string>> = { subject: "agent", object: "patient", extraNoun: "recipient", verb: "event" };
/** Say word answer vowel → gloss (permission-consent.md#say-words). */
export const SAY_ANSWER: Readonly<Record<SingleVowelJob, string>> = { [VOWEL.open]: "ALLOW", [VOWEL.close]: "FORBID", [VOWEL.back]: "REQUIRE", [VOWEL.front]: "CHOICE" };
/** Say word ending → gloss: a rule, something said, or tacit (permission-consent.md#say-words). */
export const SAY_ENDING: Partial<Record<Ending, string>> = { [ENDING.concrete]: "rule", [ENDING.abstract]: "said", [ENDING.resume]: "tacit" };

/** Sake word stance vowel → gloss ([sakes.md](../../docs/grammar/beginner/sakes.md#sakes)). */
export const SAKE_STANCE: Readonly<Record<SingleVowelJob, string>> = {
  [VOWEL.open]: "met",
  [VOWEL.front]: "ought",
  [VOWEL.back]: "motive",
  [VOWEL.close]: "unmet",
};

/** Ending grain on values (time horizon / prescription warrant / time horizon / changeability). */
export const SAKE_GRAIN: Readonly<Record<SingleVowelJob, Partial<Record<Ending, string>>>> = {
  [VOWEL.open]: { [ENDING.concrete]: "lasting", [ENDING.abstract]: "for-a-while", [ENDING.resume]: "immediate" },
  [VOWEL.front]: { [ENDING.concrete]: "invited", [ENDING.abstract]: "unasked", [ENDING.resume]: "tryout" },
  [VOWEL.back]: { [ENDING.concrete]: "lasting", [ENDING.abstract]: "for-a-while", [ENDING.resume]: "immediate" },
  [VOWEL.close]: { [ENDING.concrete]: "irreversible", [ENDING.abstract]: "modifiable", [ENDING.resume]: "passing" },
};

/** Emotion tail (how-you-feel.md#feeling-word): urge hook vowel(s), then duration ending. */
export const EMOTION_URGE: Readonly<Record<VowelJob, string>> = {
  [VOWEL.open]: "STAYING",
  [VOWEL.openFront]: "HELD",
  [VOWEL.closeFront]: "UNPLACED",
  [VOWEL.front]: "AIMED",
  [VOWEL.backFront]: "TOWARD",
  [VOWEL.closeBack]: "RESISTING",
  [VOWEL.back]: "GIVING",
  [VOWEL.close]: "AWAY",
  [VOWEL.closeOpen]: "RELEASING",
  [VOWEL.openBack]: "PLACATING",
};
/** Feeling word duration ending → gloss (how-you-feel.md#feeling-word). */
export const EMOTION_DURATION: Partial<Record<Ending, string>> = { [ENDING.resume]: "FLEETING", [ENDING.abstract]: "LINGERING", [ENDING.concrete]: "SETTLED" };

/** Greeting word stance vowel → gloss ([word-endings.md § Greeting](../../docs/grammar/beginner/word-endings.md#greeting)). */
export const GREETING_STANCE: Readonly<Record<SingleVowelJob, string>> = {
  [VOWEL.open]: "presence",
  [VOWEL.back]: "minutes",
  [VOWEL.front]: "ask",
  [VOWEL.close]: "passing",
};

/** Role word part consonants (roles.md#role-compounds, role-parts.md#content-of-the-event), by the role whose letter each is. */
export const ROLE_PART: Readonly<Record<RolePart, string>> = {
  subject: "agent",
  object: "patient",
  extraNoun: "recipient",
  adverb: "manner",
  adjective: "state",
  stance: "stance",
  nextDescriber: "extent",
  act: "move",
  joiner: "outcome",
  verb: "event",
};

/** A role word's front: its label reach, then its part (`episode-agent`; glosses.md § Round trip). */
export function roleFront(reach: ReachVowel | undefined, part: RolePart | undefined): string {
  return `${labelOf(REACH_VOWEL, reach, "label reach")}-${labelOf(ROLE_PART, part, "role part")}`;
}

/** A role pointer's front: its label reach, then its part, spelled as `roleFront` spells a role word's (pronouns.md#role-pointers). */
export function pointerFront(reach: ReachVowel | undefined, part: RolePart | undefined): string {
  return roleFront(reach, part);
}

/** Role pointer ending suffix: **-l** a new one, **-m** a share; **-r** is the participant itself. */
export const POINTER_ENDING: Partial<Record<Ending, string>> = { [ENDING.concrete]: ".new", [ENDING.abstract]: ".part" };

/** Role pointer vowel: which event the pointer reads (pronouns.md#role-pointers). */
export const POINTER_VOWEL: Readonly<Record<SingleVowelJob, string>> = { [VOWEL.front]: "same", [VOWEL.open]: "other", [VOWEL.back]: "self", [VOWEL.close]: "unsaid" };

const CARDINALS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];

/** A content word the lexicon cannot gloss (missing root, or **-m** with no abstract sense). */
export class UnknownWordError extends Error {
  constructor(readonly raw: string) {
    super(`unknown word: ${raw}`);
    this.name = "UnknownWordError";
  }
}

/** What the line around a word tells its gloss: bound antecedent, question, hook job, and position flags. */
export type MorphGlossContext = {
  /** The word an anaphor binds to; a content word with an antecedent glosses even when its own root is unknown. */
  antecedent?: LexWord | undefined;
  /** The word is a fill-ask blank under a question, so it glosses as what is asked (`how-many`, `why`). */
  fillAsk?: boolean;
  /** The job the parser gave this hook (hooks.md); absent when the line does not parse. */
  hookJob?: HookJob | undefined;
  /** A restrictor right after an `/h/`, `/th/` or `/w/` word, so it reads as one of a listed set. */
  restrictorListed?: boolean;
  /** `/v/` join-shaped form used as the head of a following dependent sentence. */
  dependentVerb?: boolean;
  /** Join closing no items (shared `/ɡ/` allowed): `zal` *none*, `zual` *everything*. */
  standaloneJoin?: boolean;
  /** Standalone `zuan` + the kind on shared `/ɡ/`: the kind itself. */
  kindReference?: boolean;
  /** Digitless `g+` / `h+` right after a rank join: the amount / frequency scale. */
  scale?: boolean;
  /** `/ɡ/` `g-N` right after a plain noun: *1/N of* that noun. */
  fraction?: boolean;
  /** Number word beside another number that needs shorthand: the whole run prefers shorthand. */
  shorthandRun?: boolean;
};

/** The result of checking a documented morph line against the one the parser makes. */
export type CompareMorphGlossResult = {
  ok: boolean;
  expected: string;
  actual: string;
  /** The parser's message when the Ageben did not parse; `actual` is then empty. */
  parseError?: string;
};

/** An example blockquote's Ageben line and its documented morph line. */
export type ExampleBlockPair = {
  ageben: string;
  morph: string;
  agebenIndex: number;
};

/** A teach blockquote: backticked Ageben, then its morph line and loose English when present. */
export type TeachBlock = {
  ageben: string;
  morph: string | null;
  loose: string | null;
  agebenIndex: number;
};

/** One digit group of a number word as gloss text: digits or code, exponent (`e`, `e-`), then a percent mark. */
export function formatNumberGroup(g: NumberGroup): string {
  let s = g.code ?? g.mantissa ?? "";
  if (g.exponentDigits) {
    s += `${g.exponentSign === "wu" ? "e-" : "e"}${g.exponentDigits}`;
  } else if (!g.mantissa && g.exponentSign) {
    s += g.exponentSign === "wu" ? "e-" : "e";
  }
  if (g.percent === "yo") s += "yo";
  if (g.percent === "yu") s += "yu";
  return s;
}

/** The English word for zero to twelve (`three`); any other number as its digits. */
export function cardinalEnglish(n: number): string {
  if (Number.isInteger(n) && n >= 0 && n < CARDINALS.length) return CARDINALS[n]!;
  return String(n);
}

/** Digit ordinals (`1st`, `2nd`, `11th`) — never an English sense of a lexicon root. */
export function ordinalEnglish(n: number): string {
  const mod100 = Math.abs(n) % 100;
  const mod10 = Math.abs(n) % 10;
  const suffix = mod100 >= 11 && mod100 <= 13 ? "th" : mod10 === 1 ? "st" : mod10 === 2 ? "nd" : mod10 === 3 ? "rd" : "th";
  return `${n}${suffix}`;
}

/** What each PoS's scale number ranks: how many, how often, how late. */
export const SCALE_GLOSS: Readonly<Partial<Record<Pos, string>>> = { adjective: "amount", adverb: "how-often", extraNoun: "later" };

/** The parts a fraction names one of, by their English (measures-and-percent.md#fractions); others are `one-Nth`. */
export const FRACTION_NAMES: Record<number, string> = { 2: "half", 3: "third", 4: "quarter" };

/**
 * A scale word's gloss (comparative-arity.md#amount-scale, #frequency-scale, #time-scale): its role letter and the scale
 * that letter ranks on, `.about` when it is approximate (`g-amount`, `h-how-often.about`); undefined for a letter that
 * ranks no scale. The glosser and the realizer both write it.
 */
export function scaleLabel(pos: Pos, about: boolean): string | undefined {
  const scale = SCALE_GLOSS[pos];
  return scale === undefined ? undefined : frontLeaf(pos, `${scale}${about ? ".about" : ""}`);
}

/**
 * A fraction's gloss, one part in `n` (n ≥ 2; measures-and-percent.md#fractions: `g-half-of`, `g-one-5th-of`). The
 * glosser and the realizer both write it.
 */
export function fractionLabel(n: number): string {
  return frontLeaf(ROLE.adjective, `${FRACTION_NAMES[n] ?? `one-${ordinalEnglish(n)}`}-of`);
}
