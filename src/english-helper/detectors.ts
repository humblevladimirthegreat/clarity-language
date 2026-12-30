/**
 * Structural detectors: English grammar the tagger sees (tense, modals, questions, negation,
 * plurals, names, possessives, participle shapes, hook shapes) → the section that owns the job. The one
 * hand-kept table in the English helper; it holds only cue → anchor pointers, and
 * detectors.test.ts fails when an anchor stops existing.
 */
import type { ClauseFeatures, TaggedTerm } from "./tag.js";
import type { RouteClass } from "./wordnet-index.js";
import type { Pos } from "../parse/types.js";
import { ENDING, type ListJobs, ROLE } from "../grammar/jobs.generated.js";
import { type MemberJob, memberText } from "../forms/set-jobs.js";
import { endingPattern, SENSE_FORM_ENDINGS } from "../forms/word-endings.js";

export type DetectorHit = {
  /** Detector id (`past`, `modal-can`, …). */
  id: string;
  /** What the detector saw, in English (`past tense`, `modal *could*`). */
  label: string;
  /** Sections that own the job, `page.md#id` relative to docs/grammar, best first. */
  links: string[];
};

/** A clause-level detector: fires on the clause's features. */
type ClauseDetector = { id: string; label: string; links: string[]; test: (f: ClauseFeatures) => boolean };

/** A word-level detector: fires on one tagged word (seen with the word after it), which becomes its slot. */
type WordDetector = { id: string; label: (t: TaggedTerm) => string; links: string[]; test: (t: TaggedTerm, next?: TaggedTerm) => boolean };

export const CLAUSE_DETECTORS: readonly ClauseDetector[] = [
  { id: "used-to", label: "*used to* (habit)", links: ["say-tense.md#used-to"], test: (f) => !!f.usedTo },
  { id: "past-perfect", label: "past perfect", links: ["say-tense.md#past-perfect"], test: (f) => !!f.perfect && f.tense === "past" },
  { id: "present-perfect", label: "present perfect", links: ["say-tense.md#present-perfect"], test: (f) => !!f.perfect && f.tense !== "past" },
  { id: "past", label: "past tense", links: ["say-tense.md#simple-past", "say-tense.md#tense-jobs"], test: (f) => f.tense === "past" && !f.perfect && !f.usedTo },
  { id: "progressive", label: "progressive", links: ["say-tense.md#progressive"], test: (f) => !!f.progressive },
  { id: "future", label: "future", links: ["say-tense.md#future"], test: (f) => f.tense === "future" },
  { id: "question", label: "question", links: ["questions.md#question", "questions.md#question-tone"], test: (f) => f.question },
];

const MODAL_LINKS: Record<string, string[]> = {
  can: ["say-tense.md#can-may", "say-tense.md#ability-words"],
  could: ["say-tense.md#can-may", "say-tense.md#ability-words"],
  may: ["say-tense.md#can-may"],
  might: ["say-tense.md#can-may"],
  must: ["say-tense.md#must-should"],
  should: ["say-tense.md#must-should"],
  ought: ["say-tense.md#must-should"],
  will: ["say-tense.md#will-want", "say-tense.md#future"],
  shall: ["say-tense.md#will-want", "say-tense.md#future"],
  would: ["say-tense.md#used-to", "say-reasons.md#remote-unreal"],
};

const WH_LINKS: Record<string, string[]> = {
  who: ["questions.md#fill-all"],
  what: ["questions.md#fill-all", "fill-ask-jobs.md#what-kind"],
  which: ["fill-ask-jobs.md#what-kind"],
  when: ["fill-ask-jobs.md#when"],
  where: ["fill-ask-jobs.md#where"],
  whose: ["fill-ask-jobs.md#whose"],
  how: ["fill-ask-jobs.md#how"],
  why: ["fill-ask-jobs.md#why"],
};

/** The section that teaches each role a content word lands on. */
export const ROLE_LINKS: Readonly<Partial<Record<Pos, string>>> = {
  subject: "clause.md#who-acts-and-the-action",
  verb: "clause.md#who-acts-and-the-action",
  object: "clause.md#direct-object-d",
  extraNoun: "clause.md#extra-nouns",
  adjective: "clause.md#adjectives-ɡ",
  adverb: "clause.md#adverbs-h",
};

/** A role letter as the pages name its sound (`/ɡ/` for the written `g`). */
export const shownRole = (role: Pos): string => memberText("form.roleLetter", role).replace("g", "ɡ");

/** The role letter a word is written with, of the letter `shownRole` gives (`g` for `ɡ`). */
export const writtenRole = (shown: string): string => shown.replace("ɡ", "g");

/** Classes the lexicon leaves out on purpose (wordnet-index.ts routes) → the sections that say them. */
export const ROUTE_LINKS: Readonly<Record<RouteClass, string[]>> = {
  kin: ["generations.md#kin-generations", "say-people-places.md#kin-words"],
  young: ["say-people-places.md#young-animals", "clause.md#adjectives-ɡ"],
  female: ["say-people-places.md#young-animals", "clause.md#adjectives-ɡ"],
  male: ["say-people-places.md#young-animals", "clause.md#adjectives-ɡ"],
};

/** The lexicon sense whose root is the `/ɡ/` word for each animal class (*young* is the child root). */
export const ROUTE_QUALIFIERS: Readonly<Record<Exclude<RouteClass, "kin">, string>> = { young: "child", female: "female", male: "male" };

/**
 * English that picks a sake word's **-l** or **-r** ending, by stance vowel; none is **-m**
 * ([met](sakes.md#time-horizon-endings-on-met), [unmet](sakes.md#sake-changeability),
 * [ought](ought-for-a-sake.md#sake-force), [motive](for-a-sake.md#sake-preference)).
 */
export const SAKE_ENDINGS: Readonly<Record<string, { concrete: string[]; resume: string[] }>> = {
  a: { concrete: ["lasting", "in the long run", "in the long term", "over time"], resume: ["immediate", "immediately", "right now", "right away", "quick"] },
  o: { concrete: ["lasting", "in the long run", "in the long term", "over time"], resume: ["immediate", "immediately", "right now", "right away", "quick"] },
  u: { concrete: ["irreversible", "for good", "permanently", "lasting"], resume: ["passing", "for now", "right now", "for the moment"] },
  e: { concrete: ["invited", "asked for"], resume: ["worth a try", "try", "to see whether"] },
};

/**
 * English that says how you know someone else's mind, by the channel or MAY gloss
 * (lexicon-overlays.csv) the holder word leads with ([holder](holder.md#naming-a-holder)). Checked in this
 * order, so *rumor has it* beats a plain report. With no cue, {@link DEFAULT_HOLDER_CHANNEL} leads:
 * *I gather* claims less than hearsay.
 */
export const HOLDER_CHANNELS: ReadonlyArray<readonly [gloss: string, cues: readonly string[]]> = [
  ["REPORTED.weak", ["rumor has it", "rumour has it"]],
  ["REPORTED", ["apparently", "they say", "i hear", "i heard", "reportedly"]],
  ["CLUES", ["seems", "seem", "seemed", "looks like", "i gather", "it sounds like", "must be"]],
  ["MAY", ["maybe", "perhaps", "might"]],
];
export const DEFAULT_HOLDER_CHANNEL = "CLUES";

/** A listed compound reached from its parts, and a live `x` compound built from them. */
export const COMPOUND_LINKS = { listed: "compounds.md#dictionary-compounds", live: "compound-families.md#ordinary-compound-order" } as const;

const THIRD_PERSON = new Set(["he", "she", "it", "they", "him", "hor", "thom", "his", "its", "their", "theirs", "hers"]);

/**
 * A word built from a relation and a noun (*anti-war*, *pro-choice*, *transoceanic*, *homeward*, *water-powered*):
 * a hook prefix ([english.md](english.md#relation-prefixes)). A prefix needs its hyphen, so *process* and *interest*
 * stay words; *-ward* needs none, but the everyday *-ward* words are not built from a noun.
 */
const RELATION_PREFIX = /^(anti|pro|contra|counter|intra|inter|mid|para|trans|cross|near|off)-[a-z]/;
const RELATION_SUFFIX = /[a-z]-(powered|based|driven|free|derived|sourced|bound|spanning|adjacent|facing|borne)$/;
const TRANS_WORD = /^trans(oceanic|atlantic|pacific|continental|national|border)$/;
const NOT_WARD = new Set(["toward", "towards", "forward", "forwards", "backward", "backwards", "afterward", "afterwards", "awkward", "reward", "steward", "coward", "untoward", "wayward"]);
function relationWord(word: string): boolean {
  if (RELATION_PREFIX.test(word) || RELATION_SUFFIX.test(word) || TRANS_WORD.test(word)) return true;
  return /^[a-z]{3,}wards?$/.test(word) && !NOT_WARD.has(word);
}

/**
 * A kind named by a number idea (*quasi-friend*, *proto-love*, *multi-faith*, *tri-dialogue*, *three-part*, *first-order*):
 * a numeric prefix ([english.md](english.md#number-prefixes)). A prefix needs its hyphen, so *union* and *decide* stay words;
 * the tagger keeps the hyphen only on prefixes it knows (*quasi-friend* reads `quasi friend`).
 */
const NUMBER_PREFIX = /^(quasi|proto|multi|poly|uni|mono|bi|tri|quad|de|null|mega)-[a-z]/;
const NUMBER_PART = /^(one|two|three|four|five|six|seven|eight|nine)-(part|fold|sided|way|piece)$|^(first|second|third|zeroth|nth)-(order|class|rate)$/;
function numberPrefixWord(normal: string): boolean {
  const word = normal.replace(/ /g, "-");
  return NUMBER_PREFIX.test(word) || NUMBER_PART.test(word);
}

/** Capital initials whose letters are all Ageben consonants (*the NL*; initials.md#initials). */
export const INITIALS = /^(?:[BDGHLMNRVWYZ]|TH){2,6}$/;

export const WORD_DETECTORS: readonly WordDetector[] = [
  { id: "modal", label: (t) => `modal *${t.normal}*`, links: [], test: (t) => t.cls === "modal" && t.normal in MODAL_LINKS },
  { id: "wh", label: (t) => `question word *${t.normal}*`, links: [], test: (t) => t.cls === "question" && t.normal in WH_LINKS },
  { id: "copula", label: (t) => `*${t.normal}* (is a / is the same as)`, links: ["predication.md#classification", "predication.md#identity"], test: (t, next) => t.tags.includes("Copula") && next?.cls !== "verb" },
  { id: "existence", label: () => "*there is* (`vuzuvem`: *There is a dog* → `zodozel vuzuvem.`)", links: ["predication.md#existence"], test: (t, next) => t.normal === "there" && !!next?.tags.includes("Copula") },
  { id: "number", label: (t) => `number *${t.normal}*`, links: ["numbers.md#counts"], test: (t) => t.cls === "number" && !t.percent && !t.points },
  { id: "percent", label: (t) => `percent *${t.normal}*`, links: ["measures-and-percent.md#percent-and-percentage-points", "numbers.md#counts"], test: (t) => t.cls === "number" && !!t.percent },
  { id: "points", label: (t) => `*${t.normal}*, as a number`, links: ["measures-and-percent.md#percent-and-percentage-points"], test: (t) => !!t.points },
  { id: "points-change", label: (t) => `changed by *${t.normal}*`, links: ["measures-and-percent.md#percent-and-percentage-points", "measures-and-percent.md#measure-phrases"], test: (t) => !!t.points },
  { id: "and-or", label: (t) => `*${t.normal}* (a list)`, links: ["joins.md#and-lists-a", "joins.md#unspecified-member-r-phrase"], test: (t) => t.cls === "conjunction" && (t.normal === "and" || t.normal === "er") },
  { id: "negation", label: (t) => `negation *${t.normal}*`, links: ["joins.md#negation-u"], test: (t) => t.cls === "negative" },
  { id: "we", label: () => "*we* (who is in the group?)", links: ["pronouns.md#special-pronouns", "plurality.md#person-role-x"], test: (t) => t.normal === "we" || t.normal === "us" || t.normal === "our" },
  { id: "third-person", label: (t) => `*${t.normal}* (point back)`, links: ["pronouns.md#resume-r"], test: (t) => THIRD_PERSON.has(t.normal) },
  { id: "possessive", label: () => "possessive *'s*", links: ["english.md#of"], test: (t) => !!t.possessive && t.cls !== "pronoun" },
  { id: "possessive-pronoun", label: (t) => `possessive *${t.normal}*`, links: ["english.md#of"], test: (t) => !!t.possessive && t.cls === "pronoun" },
  {
    id: "initials",
    label: (t) => `initials *${t.text}*: each title root's first consonant as a letter code with \`@\` (spelled here from the English letters)`,
    links: ["initials.md#initials", "number-markers.md#letter-codes"],
    test: (t) => INITIALS.test(t.text),
  },
  { id: "proper-name", label: () => "proper name", links: ["proper-names.md#proper-name--n"], test: (t) => !!t.proper },
  { id: "plural", label: () => "plural noun", links: ["plurality.md#associative"], test: (t) => t.cls === "noun" && !!t.plural && !t.proper },
  { id: "relation-prefix", label: (t) => `*${t.normal}*: a hook prefix (the hook's vowels, \`x\` or \`mx\`, then the noun's root)`, links: ["english.md#relation-prefixes", "hook-compounds.md#hook-prefixes"], test: (t) => relationWord(t.normal) },
  { id: "number-prefix", label: (t) => `*${t.normal}*: a numeric prefix (the number body, \`x\` or \`mx\`, then the noun's root)`, links: ["english.md#number-prefixes", "numeric-derivation.md#numeric-derivation"], test: (t) => numberPrefixWord(t.normal) },
  { id: "participle", label: (t) => (t.shape === "or" ? "doer noun (*-er*, *-or*)" : `*-${t.shape}* word used as ${t.cls === "noun" ? "a noun" : "an adjective"}`), links: ["english.md#participles"], test: (t) => !!t.shape },
  {
    id: "habit",
    label: (t) => `*${t.normal}* (cue then act)`,
    links: ["say-reasons.md#habit", "cause.md#mechanism"],
    test: (t) => t.normal === "habit" || t.normal === "habits" || t.normal === "trigger" || t.normal === "triggers" || t.normal === "triggered",
  },
];

/**
 * Same-role hooks ([including](hooks.md#including) … [except](hooks.md#except)): the word after
 * one keeps the role of the phrase before it (*the family, except Azawan* → `zazawan`).
 */
export const SAME_ROLE_HOOKS: Readonly<Record<string, string>> = {
  including: "hooks.md#including",
  except: "hooks.md#except",
  excluding: "hooks.md#except",
  "other than": "hooks.md#except",
  "instead of": "hooks.md#instead",
  "rather than": "hooks.md#instead",
  "or rather": "hooks.md#rather",
};

/** Sections for each shape a hook takes in English, keyed by what comes before or after it. */
export const HOOK_LINKS = {
  /** A preposition + noun with no table row: an extra-noun hook. */
  extraNoun: ["hooks.md#extra-noun", "extra-noun-hooks.md#extra-noun-intermediate", "locative-relations.md#locative-relations"],
  sameRole: ["english.md#same-slot"],
  /** A hook right after another landmark describes that landmark. */
  landmark: ["extra-noun-hooks.md#extra-noun-intermediate"],
  /** A hook right after a subject or object can describe that noun. */
  onNoun: ["locative-relations.md#locative-relations"],
  fromTo: ["digit-strings.md#time", "locative-relations.md#locative-relations"],
  resume: ["in-clause-hooks.md#hook-resume"],
  blank: ["fill-ask-jobs.md#where", "here-there.md#place-indefinites"],
  /** *everyone at the house*: the hook bounds the join's set. */
  hookedJoin: ["hooked-joins.md#hooked-joins"],
  /** *never since …*, *always until …*: the hook bounds a restrictor's times. */
  hookedJoinTime: ["hooked-joins.md#hooked-joins-time"],
} as const;

/** English join words a hook can bound (*everyone at …*, *something for …*): a hooked join. */
export const BOUNDABLE_JOINS = new Set([
  "everyone", "everybody", "everything", "someone", "somebody", "something", "anyone", "anybody", "anything",
  "nobody", "nothing", "all",
]);
/** A join word less its role letter: its series vowel and its ending. */
const joinTail = (series: MemberJob<"parser.JOIN_SERIES">, ending: MemberJob<"parser.WORD_ENDING_CONSTRUCTIONS">): string =>
  `${memberText("parser.JOIN_SERIES", series)}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending)}`;
const [ALL, NONE] = [joinTail("everythingBut", ENDING.concrete), joinTail("and", ENDING.concrete)];
const [SOME, ANY] = [joinTail("and", ENDING.resume), joinTail("orExactlyOne", ENDING.resume)];
/** The join each bounded English word spells ([joins](joins.md#standalone-phrase)). */
const BOUNDED_JOIN: Readonly<Record<string, string>> = {
  everyone: ALL, everybody: ALL, everything: ALL, all: ALL,
  someone: SOME, somebody: SOME, something: SOME,
  anyone: ANY, anybody: ANY, anything: ANY,
  nobody: NONE, nothing: NONE,
};
/** An extra-noun hook's code, by its member. */
const extraNounHookCode = (member: MemberJob<"parser.HOOK_EXTRA_NOUN">): string => memberText("parser.HOOK_EXTRA_NOUN", member);
/** A hook as written before the seam: a concrete hook drops its ending, a zone keeps its `m` (extra-noun-hooks.md#extra-noun-intermediate). */
function seamForm(code: string): string {
  const concrete = memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete);
  return code.endsWith(concrete) ? code.slice(0, -concrete.length) : code;
}
/** The extra-noun hook a preposition names, as written before the seam. */
const SEAM_HOOK_MEMBER: Readonly<Record<string, MemberJob<"parser.HOOK_EXTRA_NOUN">>> = {
  in: "in", inside: "in", amid: "amid", among: "amid", on: "on", over: "over", at: "at", near: "near", by: "by",
  toward: "toward", towards: "toward", from: "from", "away from": "awayFrom", "out of": "outOf", through: "through",
  for: "for", with: "using", using: "using", against: "against",
};
const SEAM_HOOK: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(SEAM_HOOK_MEMBER).map(([preposition, member]) => [preposition, seamForm(extraNounHookCode(member))]),
);

/** The bare restrictor each English time word spells (restrictors.md). */
const BOUNDED_RESTRICTOR: Readonly<Record<string, string>> = { never: NONE, always: ALL, sometimes: SOME };
/** The time hook a preposition names on an `/h/` hooked join, as written before the seam (hooked-joins.md#hooked-joins-time). */
const TIME_SEAM_HOOK_MEMBER: Readonly<Record<string, ListJobs["parser.TIME_HOOKS"]["parser.HOOK_EXTRA_NOUN"]>> = {
  since: "from", until: "toward", till: "toward", during: "in", throughout: "through", around: "near", at: "at",
};
const TIME_SEAM_HOOK: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(TIME_SEAM_HOOK_MEMBER).map(([preposition, member]) => [preposition, seamForm(memberText("parser.HOOK_EXTRA_NOUN", member))]),
);

/** A closed join with its open twin (`zexual` / `zexuam`), or the one form. */
function withOpen(form: string): string {
  const concrete = memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete);
  return form.endsWith(concrete)
    ? `\`${form}\` (no exceptions) or \`${form.slice(0, -concrete.length)}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.abstract)}\` (as far as I know)`
    : `\`${form}\``;
}

/** A hooked join spelled from its English: role letter, the hook before the seam, `x`, the join (`zexual`). */
export function hookedJoinSpelling(join: string, preposition: string, role: Pos): string | undefined {
  const hook = role === ROLE.adverb ? TIME_SEAM_HOOK[preposition] : SEAM_HOOK[preposition];
  const series = role === ROLE.adverb ? BOUNDED_RESTRICTOR[join] : BOUNDED_JOIN[join];
  return hook && series ? `${memberText("form.roleLetter", role)}${hook}x${series}` : undefined;
}
/** Restrictors whose times a hook can bound (*never since …*, *always until …*). */
export const BOUNDABLE_RESTRICTORS = new Set(["never", "always", "sometimes"]);
/** Prepositions with a time reading on an `/h/` hooked join. */
const TIME_HOOK_WORDS = new Set(["since", "until", "till", "during", "throughout", "around", "at"]);

/** Words a hook can point back to with **-r** (*on it*, *through there*). */
const RESUME_TARGETS = new Set(["it", "thom", "there"]);
/** Prepositions that close a *from … to* unit. */
const GOAL_WORDS = new Set(["to", "toward", "towards", "till", "until"]);

/** What the analyzer sees around a preposition or same-role cue run. */
export type HookContext = {
  /** The preposition or cue run, lowercase (`in`, `instead of`). */
  word: string;
  /** The word right after it. */
  next?: TaggedTerm | undefined;
  /** A noun right before it, with the role the analyzer gave it. */
  before?: { text: string; role?: Pos | undefined };
  /** For a same-role hook: the phrase whose role the next word keeps. */
  left?: { text: string; role?: Pos | undefined };
  /** A *from* earlier in the clause. */
  afterFrom: boolean;
  /** Last word of a question (*what does Azawan write with?*). */
  stranded: boolean;
  /** The slot already names a hook form, so the landmark notes apply. */
  hook: boolean;
  /** A join word right before (*everyone*, *something*), which the hook can bound, and its role. */
  bounds?: { word: string; role: Pos };
  /** A restrictor earlier in the clause (*never*, *always*), whose times the hook can bound. */
  restrictor?: string;
};

export function detectHook(c: HookContext): DetectorHit[] {
  const same = SAME_ROLE_HOOKS[c.word];
  if (same) {
    const keeps = c.left ? `the role of *${c.left.text}*${c.left.role ? ` (/${shownRole(c.left.role)}/)` : ""}` : "the first phrase's role";
    return [{ id: "same-role-hook", label: `*${c.word}* between two phrases in one role: what follows keeps ${keeps}`, links: [same, ...HOOK_LINKS.sameRole] }];
  }
  const out: DetectorHit[] = [];
  if (c.next?.cls === "question" || c.stranded) out.push({ id: "hook-blank", label: `*${c.word}* + a question word: the hook + blank \`blar\` (\`${extraNounHookCode("at")} blar\` *where?*, \`${extraNounHookCode("using")} blar\` *with what?*)`, links: [...HOOK_LINKS.blank] });
  else if (c.next && RESUME_TARGETS.has(c.next.normal)) out.push({ id: "hook-resume", label: `*${c.word} ${c.next.normal}*: the hook points back with -r (\`${memberText("closed.pointBackHook", "onIt")}\` *on it*)`, links: [...HOOK_LINKS.resume] });
  if (c.bounds) {
    const form = hookedJoinSpelling(c.bounds.word, c.word, c.bounds.role);
    const spelled = form ? `${withOpen(form)} + the landmark as a \`bl-\` word` : "the hook's vowels, `x`, the join, then the landmark as a `bl-` word";
    out.push({ id: "hooked-join", label: `*${c.bounds.word} ${c.word} …*: a hooked join bounds who counts: ${spelled}`, links: [...HOOK_LINKS.hookedJoin] });
  } else if (c.restrictor && TIME_HOOK_WORDS.has(c.word)) {
    const form = hookedJoinSpelling(c.restrictor, c.word, ROLE.adverb);
    const spelled = form ? withOpen(form) : "the hook's vowels, `x`, the restrictor";
    out.push({ id: "hooked-join-time", label: `*${c.restrictor} … ${c.word} …*: an \`/h/\` hooked join bounds the times: ${spelled}, then the time as a \`bl-\` word (a sentence after \`blarl\`)`, links: [...HOOK_LINKS.hookedJoinTime] });
  }
  if (c.afterFrom && GOAL_WORDS.has(c.word)) out.push({ id: "from-to", label: `*from … to*: one unit, \`${extraNounHookCode("from")}\` + the source first, then \`${extraNounHookCode("at")}\` (reached) or \`${extraNounHookCode("toward")}\` (toward) + the goal`, links: [...HOOK_LINKS.fromTo] });
  else if (c.hook && c.before?.role === ROLE.extraNoun) out.push({ id: "hook-on-landmark", label: `right after the landmark *${c.before.text}*: the hook describes *${c.before.text}*, not the clause`, links: [...HOOK_LINKS.landmark] });
  else if (c.hook && c.before && (c.before.role === ROLE.subject || c.before.role === ROLE.object)) {
    out.push({ id: "hook-on-noun", label: `after *${c.before.text}*: right after that noun the hook describes it (*the guard in a bank*); elsewhere it describes the event`, links: [...HOOK_LINKS.onNoun] });
  }
  return out;
}

/** Sections for *that* / *whether* opening a clause. */
export const OPENER_LINKS = {
  /** *tells someone that the dog runs*: a stand-in, then the clause as the next sentence. */
  content: ["dependents.md#dependent-clauses"],
  /** *glad that it rains*: the feeling word goes on the clause it is about. */
  feeling: ["how-you-feel.md#feeling-no-object"],
  /** *the dog that runs*: a one-word description is an adjective; a clause is two sentences, the second picking the noun up with `-r`. */
  relative: ["dependents.md#which-noun", "pronouns.md#resume-r"],
} as const;

/** Words that start a clause after *that*: a subject pronoun, a name or noun, or an article. */
const CLAUSE_START = new Set(["noun", "pronoun", "determiner", "number"]);

/**
 * *that* or *whether* opening a clause. After a verb, an adjective or a name, a clause start
 * (*that the dog runs*) is content: a stand-in. After a common noun, a verb (*the dog that runs*)
 * is a relative clause. *that* alone (*I know that*) is neither.
 */
export function detectClauseOpener(word: string, prev?: TaggedTerm, next?: TaggedTerm): DetectorHit[] {
  if (word === "whether") {
    return [{ id: "whether-clause", label: "*whether* + a clause: the stand-in `derl` last in the main sentence, then the clause as the next sentence", links: [...OPENER_LINKS.content] }];
  }
  if (word !== "that" || !prev || !next) return [];
  if (prev.cls === "noun" && !prev.proper && (next.cls === "verb" || next.cls === "auxiliary" || next.cls === "modal")) {
    return [{ id: "relative-that", label: `*${prev.text} that* + a verb: no relative word; a one-word description is a \`/ɡ/\` adjective, and a clause is its own sentence, then the noun picked up with \`-r\``, links: [...OPENER_LINKS.relative] }];
  }
  if (!CLAUSE_START.has(next.cls) || !(prev.cls === "verb" || prev.cls === "adjective" || prev.cls === "noun" || prev.cls === "pronoun")) return [];
  const content: DetectorHit = { id: "that-clause", label: "*that* + a clause: a stand-in last in the main sentence (`darl` for what is said or thought), then the clause as the next sentence", links: [...OPENER_LINKS.content] };
  if (prev.cls !== "adjective") return [content];
  return [{ id: "feeling-that", label: `*${prev.text} that* + a clause: no stand-in; say the clause as the sentence, with the feeling word on \`/th/\` in it`, links: [...OPENER_LINKS.feeling] }, content];
}

/** The fallback for a preposition + noun that no table row names. */
export function extraNounHook(word: string): DetectorHit {
  return { id: "extra-noun-hook", label: `*${word}* + a noun: an extra-noun hook, then the noun in \`/b/\``, links: [...HOOK_LINKS.extraNoun] };
}

/**
 * A row for someone else's stance (*Azozon wants to*, *Azozon's plan is to*) links one of these: the
 * stance then takes a holder. The analyzer drops it when the speaker owns the stance, and drops its
 * bare twin when someone else does.
 */
export const HOLDER_LINKS: readonly string[] = ["holder.md#naming-a-holder", "want-and-decide.md#whose-intention"];

/**
 * A slot whose suggestions link one of these names a feeling or a stake (*upset*, *glad*). When
 * someone else owns it, the analyzer adds {@link HOLDER_FEELING}: the feeling takes a holder.
 */
export const FEELING_LINKS: readonly string[] = [
  "how-you-feel.md#feeling-no-object",
  "feelings.md#emotion-compose",
  "say-reasons.md#sake-words",
  "sakes.md#sake-inventory",
];
export const HOLDER_FEELING: DetectorHit = {
  id: "holder-feeling",
  label: "someone else's feeling: a holder after the feeling word (`thuwathuruer theyomalazun`)",
  links: ["holder.md#naming-a-holder"],
};

/** A channel or MAY, its vowel-consonant-vowel and ending captured, then a noun without its role letter. */
const holderPattern = (): RegExp =>
  new RegExp(`^([aeiou](?:th|[bdghlmnrvwyz])[aeiou]${endingPattern(SENSE_FORM_ENDINGS)})[aeiou][a-z]{2,}(?:${endingPattern([ENDING.concrete, ENDING.named, ENDING.resume])}|x)$`);

/**
 * A holder word's host: a channel or MAY with a person noun joined on its seam (`theyom` + `azozon`),
 * else undefined. The person is at least four letters and ends as a noun does (holder.md#naming-a-holder).
 */
export function holderHost(word: string): string | undefined {
  const stance = memberText("form.roleLetter", ROLE.stance);
  if (!word.startsWith(stance)) return undefined;
  const host = holderPattern().exec(word.slice(stance.length))?.[1];
  return host && `${stance}${host}`;
}

/**
 * Rows for an attitude that is always the speaker's (*hopefully*, *I hope*): the analyzer drops
 * them when someone else owns the stance, whose hope is a holder + WANT row instead.
 */
export const SPEAKER_ONLY_LINKS: readonly string[] = ["feelings.md#speaker-attitude"];

/**
 * Whose stance a word before the stance names: the speaker, someone else, or *we* (your own
 * stance for the group, or a shared one with the interlocutors as holder: want-and-decide.md#whose-intention).
 */
const SPEAKER_WORDS = new Set(["i", "me", "my", "mine", "myself"]);
const GROUP_WORDS = new Set(["we", "us", "our", "ours", "ourselves"]);
const OTHER_PRONOUNS = new Set([
  "you", "your", "yours", "he", "him", "his", "she", "her", "hers", "hor", "it", "its", "they", "them", "their", "theirs", "thom",
  "someone", "somebody", "everyone", "everybody", "anyone", "anybody", "nobody", "who",
]);
export function stanceOwner(word: { normal: string; cls: string }): "speaker" | "other" | "we" | undefined {
  if (SPEAKER_WORDS.has(word.normal)) return "speaker";
  if (GROUP_WORDS.has(word.normal)) return "we";
  if (word.cls === "noun" || OTHER_PRONOUNS.has(word.normal)) return "other";
  return undefined;
}

/** English times a restrictor or the divider can count by: units, parts of a day, seasons, weekdays and months. */
const WEEKDAYS_AND_MONTHS = new Set([
  ...["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
  ...["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"],
]);
const TIME_NOUNS = new Set([
  ...["second", "minute", "hour", "day", "week", "weekend", "month", "year", "decade", "century"],
  ...["morning", "noon", "afternoon", "evening", "night", "midnight"],
  ...["spring", "summer", "autumn", "fall", "winter", "season"],
]);
/** Words that say how many times (*twice a month*); *times* does with a number before it. */
const TIMES_WORDS = new Set(["once", "twice", "thrice"]);
const EACH = new Set(["every", "each"]);
const PER = new Set(["a", "an", "per", "each"]);

/** A phrase that counts by a time: on each one (`units` undefined), or an average for each stretch of `units` of them. */
export type TimeCount = { hit: DetectorHit; units?: number };

/** The time noun at `k`, past adjectives (*every cold morning*). */
function timeNoun(terms: readonly TaggedTerm[], k: number): string | undefined {
  while (terms[k]?.cls === "adjective" && !TIME_NOUNS.has(terms[k]!.lemma)) k++;
  const word = [terms[k]?.lemma.toLowerCase(), terms[k]?.normal].find((w) => w !== undefined && (TIME_NOUNS.has(w) || WEEKDAYS_AND_MONTHS.has(w)));
  return word;
}

/**
 * *Every night* (restrictors.md#time-after-restrictor), *every other week* / *every three days* and *three times a month*
 * (number-roles.md#number-as-adverb-by-marker): the class of phrase behind the recipe rows, at its first word.
 */
export function detectTimeCount(terms: readonly TaggedTerm[], i: number): TimeCount | undefined {
  const [t, next, after] = [terms[i]!, terms[i + 1], terms[i + 2]];
  if (!next) return undefined;
  if (EACH.has(t.normal)) {
    const units = next.normal === "other" ? 2 : next.value;
    if (units !== undefined && units > 1 && timeNoun(terms, i + 2)) {
      return { units, hit: { id: "every-few-times", label: `*${t.normal} ${next.normal} …*: once for every ${units}, the divider with the unit after it`, links: ["number-roles.md#number-as-adverb-by-marker", "say-amounts.md#per-unit"] } };
    }
    const time = timeNoun(terms, i + 1);
    if (!time) return undefined;
    const ranked = WEEKDAYS_AND_MONTHS.has(time) ? ["digit-strings.md#time"] : [];
    return { hit: { id: "every-time", label: `*${t.normal}* + a time: *always*, with the time right after it`, links: ["restrictors.md#time-after-restrictor", "say-amounts.md#frequency-words", ...ranked] } };
  }
  const counts = TIMES_WORDS.has(t.normal) || (t.normal === "times" && terms[i - 1]?.cls === "number");
  if (!counts || !PER.has(next.normal) || !after || !timeNoun(terms, i + 2)) return undefined;
  return { units: 1, hit: { id: "times-per", label: `*${t.normal} ${next.normal} …*: the count, then the divider with the unit after it`, links: ["say-amounts.md#per-unit", "number-roles.md#number-as-adverb-by-marker"] } };
}

/** The restrictor of *every* + a time: *always* on `/h/`, before the time (`hual`). */
export const everyRestrictor = (): string => `${memberText("form.roleLetter", ROLE.adverb)}${ALL}`;

/** The sections {@link detectTimeCount} links. */
const TIME_COUNT_LINKS = ["restrictors.md#time-after-restrictor", "say-amounts.md#frequency-words", "digit-strings.md#time", "number-roles.md#number-as-adverb-by-marker", "say-amounts.md#per-unit"];

/** Every link the detector table names, for the anchor test. */
export function detectorLinks(): string[] {
  return [
    ...HOLDER_LINKS,
    ...SPEAKER_ONLY_LINKS,
    ...TIME_COUNT_LINKS,
    ...FEELING_LINKS,
    ...HOLDER_FEELING.links,
    ...Object.values(SAME_ROLE_HOOKS),
    ...Object.values(HOOK_LINKS).flat(),
    ...Object.values(OPENER_LINKS).flat(),
    ...Object.values(ROLE_LINKS),
    ...Object.values(ROUTE_LINKS).flat(),
    ...Object.values(COMPOUND_LINKS),
    ...CLAUSE_DETECTORS.flatMap((d) => d.links),
    ...WORD_DETECTORS.flatMap((d) => d.links),
    ...Object.values(MODAL_LINKS).flat(),
    ...Object.values(WH_LINKS).flat(),
  ];
}

export function detectClause(f: ClauseFeatures): DetectorHit[] {
  return CLAUSE_DETECTORS.filter((d) => d.test(f)).map(({ id, label, links }) => ({ id, label, links }));
}

export function detectWord(t: TaggedTerm, next?: TaggedTerm): DetectorHit[] {
  return WORD_DETECTORS.filter((d) => d.test(t, next)).map((d) => {
    const links = d.id === "modal" ? MODAL_LINKS[t.normal]! : d.id === "wh" ? WH_LINKS[t.normal]! : d.links;
    return { id: d.id === "modal" || d.id === "wh" ? `${d.id}-${t.normal}` : d.id, label: d.label(t), links };
  });
}
