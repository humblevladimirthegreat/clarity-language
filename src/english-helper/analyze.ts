/**
 * English → Ageben helper analyzer: English text → per-clause slots of root and grammar
 * suggestions. Suggestion-only: it never assembles an Ageben sentence. A word with several
 * Ageben jobs lists all of them, in table order, with their teaching links.
 *
 * Data comes in as a `HelperData` (load.ts builds it from the docs and the lexicon CSVs), so
 * the analyzer itself reads no files.
 */
import { invariant } from "../assert.js";
import type { EnglishEntry } from "../find/english.js";
import { searchEnglish } from "../find/english.js";
import type { Band } from "../lint/learning-order.js";
import { BANDS } from "../lint/learning-order.js";
import { frontText, HOSTED } from "../forms/leaf-front.js";
import type { Pos } from "../parse/types.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { markerToSpeech, digitsToSyllables } from "../tts/numbers.js";
import { COUNT_SLOT, grammarPath, matchCues, PERCENT_SLOT, RANK_SLOT, resolveLink, type CueIndex, type CueMatch, type GrammarJob } from "./cues.js";
import type { CompoundRow } from "../lexicon-compounds.js";
import { BOUNDABLE_JOINS, BOUNDABLE_RESTRICTORS, COMPOUND_LINKS, DEFAULT_HOLDER_CHANNEL, FEELING_LINKS, HOLDER_CHANNELS, HOLDER_FEELING, HOLDER_LINKS, holderHost, stanceOwner, detectClause, detectClauseOpener, detectHook, detectTimeCount, detectWord, everyRestrictor, extraNounHook, ROLE_LINKS, ROUTE_LINKS, ROUTE_QUALIFIERS, SAKE_ENDINGS, SPEAKER_ONLY_LINKS, SAME_ROLE_HOOKS, shownRole, type DetectorHit } from "./detectors.js";
import { lookupLexicon, rootsByForm, sideEnding, type LexiconIndex, type LexiconSuggestion } from "./lexicon.js";
import type { ParadigmBlock } from "./paradigms.js";
import { doerVerb, tagEnglish, type ClauseFeatures, type TaggedTerm, type WordClass } from "./tag.js";
import { lookupRoute, lookupWordnet, senseSuggestions, type RouteClass, type WordnetIndex, type WordnetPos } from "./wordnet-index.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { memberSpelling, memberText } from "../forms/set-jobs.js";
import { endingPattern, onEnding, PLAIN_ENDINGS } from "../forms/word-endings.js";

/** Every tier, best first. */
export const TIERS = ["root", "alias", "compound", "overlay", "grammar", "synonym", "broader", "route", "live", "gap"] as const;
export type Tier = (typeof TIERS)[number];

export type SectionInfo = { title: string; band?: Band };
/** A section's agent summary, and the `form` and `family` lines of its row blocks (src/lint/section-rules.ts). */
export type SectionSummary = { summary: string; forms: readonly string[] };

/** Everything the analyzer reads: the lexicon, the grammar cues and doc data that load.ts gathers, so the analyzer reads no files. */
export type HelperData = {
  /** English lemma → lexicon suggestions (the `root`, `alias`, `compound` and `overlay` tiers). */
  lexicon: LexiconIndex;
  /** English cue → the grammar jobs the doc tables give it. */
  cues: CueIndex;
  /** Grammar-page English entries, for one-word gloss and table matches (`grammar` tier). */
  entries: readonly EnglishEntry[];
  /** `page.md#id` → title and band, for links and the stage filter. */
  sections: ReadonlyMap<string, SectionInfo>;
  /** Spelled words are shown only when this accepts them (the word parser). */
  wordParses?: (word: string) => boolean;
  /** The WordNet reverse index (`synonym`, `broader`, and class routes); absent, those tiers stay empty. */
  wordnet?: WordnetIndex;
  /** Listed compounds by `left+head` root, for two English words whose roots make one (*bed room*). */
  compoundParts?: ReadonlyMap<string, CompoundRow>;
  /** The cheat sheet tables the prompt's closed-forms section shows (llm-prompt.ts). */
  paradigms?: readonly ParadigmBlock[];
  /** `page.md#id` → `page.md#slug`, for each id that is not its section's slug; the blocks' links are slugs. */
  canonical?: ReadonlyMap<string, string>;
  /** Page → its sections as `[slug, first line, end line]` (1-based, end exclusive): which sections enclose a doc example. */
  sectionLines?: ReadonlyMap<string, readonly (readonly [string, number, number])[]>;
  /** `page.md#id` → its section's summary and form lines, for each id of a heading with a summary: the prompt's section rules. */
  summaries?: ReadonlyMap<string, SectionSummary>;
};

/** A lexicon suggestion for one English word, with the role letter and word the tagged word class implies. */
export type RootSuggestion = LexiconSuggestion & {
  kind: "lexicon";
  /** Role letter the tagged word class implies (`v` for a verb, `z` / `d` / `b` for a noun by position). */
  role?: string;
  /** The section that teaches that role letter. */
  roleLink?: string;
  /** A house-cast name built on this root with **-n**. */
  name?: boolean;
  /** Role letter + form + ending, when the word parser accepts it. */
  word?: string;
  /** A listed compound whose left root and head are the two words' own roots (*bed room*). */
  fromParts?: { left: string; head: string };
  /** Aliases: the word on each side of the row (`gebevol` *pray*, `gebevom` *gratitude*), since a search word fits either. */
  sideWords?: { side: "concrete" | "abstract"; sense: string; word: string }[];
  /** Found through the verb under an *-ing* noun or adjective (*lying* → *lie*). */
  ingOf?: string;
};
/** A doc example from the section a suggestion links, so the prompt shows the job in a sentence. */
export type SectionExample = { form: string; english: string; link: string };
/** A hook job or entry followed by a noun spells the whole phrase: the hook, then the noun's `bl-` word (`al blahazal`). */
type HookPhrase = { phrase?: string };
/** Shown when the suggestion spells no word of its own (a pattern, a detector). */
type Exampled = { example?: SectionExample };
export type JobSuggestion = GrammarJob & HookPhrase & Exampled & { kind: "job"; tier: "grammar" };
/** `form`: the word the detector spells for this English word (a number: `gragel` *three*). */
export type DetectorSuggestion = DetectorHit & Exampled & { kind: "detector"; tier: "grammar"; form?: string };
export type EntrySuggestion = HookPhrase & Exampled & { kind: "entry"; tier: "grammar"; form: string; english: string; link: string; band?: Band };
/**
 * A role compound for a doer noun (*teacher*, *dog walker*): the `route` tier, since the lexicon
 * leaves doers out on purpose. `practiced` adds **`tho`** (*a teacher*, the practiced role); without it
 * the word is *someone who teaches*.
 */
export type RoleSuggestion = {
  kind: "role";
  tier: "route";
  /** The spelled role compound. */
  form: string;
  /** True for the practiced role (`wo` after the role letter); false for the one-time role (`wu`). */
  practiced: boolean;
  /** The doer noun, singular (*teacher*). */
  noun: string;
  /** The English verb under the doer noun, and the event root it maps to. */
  verb: string;
  root: string;
  /** The event root's emoji and lexicon sense. */
  emoji: string;
  sense: string;
  /** The noun before the doer that specifies the event (*dog* in *dog walker*), and its root. */
  modifier?: { english: string; root: string };
  /** The roles.md section that teaches this kind of role (practiced or one-time). */
  link: string;
};
/**
 * A word in a class the lexicon leaves out on purpose (wordnet-index.ts routes): a kin term, or a
 * young or sexed animal, said as the animal's root plus a `/ɡ/` word (*puppy* → *dog* + *young*).
 */
export type ClassSuggestion = {
  kind: "class";
  tier: "route";
  class: RouteClass;
  /** The sections that teach this class (`ROUTE_LINKS` in detectors.ts). */
  links: string[];
  /** Young and sexed animals: the animal's root, and the root for *young* / *female* / *male*. */
  animal?: RootSuggestion;
  qualifier?: LexiconSuggestion;
  /** The animal's word and the `/ɡ/` word, as said (`zodogal gahadol` *puppy*). */
  phrase?: string;
};
/**
 * A live `x` compound built from a modifier noun and a head noun that have roots
 * ([adding another piece](compound-families.md#ordinary-compound-order)): open, no lexicon row.
 */
export type LiveSuggestion = {
  kind: "live";
  tier: "live";
  /** Role letter + stem + ending, accepted by the word parser. */
  form: string;
  /** Modifier root + `x` + head root. */
  stem: string;
  /** The role letter the head noun's position implies. */
  role: string;
  /** The modifier, then the head: each English word with its root's form, emoji and sense. */
  parts: { english: string; form: string; emoji: string; sense: string }[];
  /** The section that teaches live compounds. */
  link: string;
};
export type Suggestion = RootSuggestion | JobSuggestion | DetectorSuggestion | EntrySuggestion | RoleSuggestion | ClassSuggestion | LiveSuggestion;

/** One English word or cue run of a clause, with its root and grammar suggestions. */
export type Slot = {
  /** Someone else owns a stance or feeling here (*Azozon wants to*, *Alazun is upset*): it needs a holder. */
  otherStance?: true;
  /** The English word or cue run, as written. */
  text: string;
  lemma: string;
  /** The word class the tagger gave the word in context. */
  cls: WordClass;
  /** How the tagger read the word, when it matters: `saw read as verb *see*`. */
  reading?: string;
  suggestions: Suggestion[];
  /** Function words the clause carries without a word of their own (*the*, auxiliary *is*). */
  skipped?: boolean;
};

export type Gap = { word: string; lemma: string; cls: WordClass; tried: string[] };

export type AnalyzedClause = { text: string; features: ClauseFeatures; detectors: DetectorSuggestion[]; slots: Slot[] };
/** `stage` is the band the analysis was limited to, so the prompt built on it keeps to it too. */
export type Analysis = { clauses: AnalyzedClause[]; gaps: Gap[]; stage?: Band };

export type AnalyzeOptions = { stage?: Band | undefined };

const CONTENT: ReadonlySet<WordClass> = new Set(["noun", "verb", "adjective", "adverb"]);
const ARTICLES = new Set(["a", "an", "the"]);
/** Auxiliaries that carry tense, aspect or question order and nothing else. */
const BARE_AUX = new Set(["be", "is", "are", "am", "was", "were", "been", "being", "have", "has", "had", "having", "do", "does", "did"]);

/** The same-role hook ending at `j` (*except*, *instead of*), and where it starts. */
function sameRoleAt(terms: readonly TaggedTerm[], j: number): number | undefined {
  if (SAME_ROLE_HOOKS[terms[j]!.normal]) return j;
  if (j > 0 && SAME_ROLE_HOOKS[`${terms[j - 1]!.normal} ${terms[j]!.normal}`]) return j - 1;
  return undefined;
}

/** The nearest noun before `j`: the phrase a same-role hook at `j` copies its role from. */
function leftNoun(terms: readonly TaggedTerm[], j: number): number | undefined {
  for (let k = j - 1; k >= 0; k--) if (terms[k]!.cls === "noun") return k;
  return undefined;
}

/**
 * The role a word class implies; a noun's by position (after a preposition the extra noun, after the
 * verb the object). After a same-role hook (*the family, except Azawan*) a noun keeps the role of the noun
 * before it, in `outer` (the sentence's earlier clauses) when the hook opens its clause.
 */
function classRole(terms: readonly TaggedTerm[], i: number, outer: readonly TaggedTerm[] = []): Pos | undefined {
  const t = terms[i]!;
  if (t.cls === "verb") return ROLE.verb;
  if (t.cls === "adjective") return ROLE.adjective;
  if (t.cls === "adverb") return ROLE.adverb;
  if (t.cls !== "noun") return undefined;
  for (let j = i - 1; j >= 0; j--) {
    const p = terms[j]!;
    const same = sameRoleAt(terms, j);
    if (same !== undefined) {
      const left = leftNoun(terms, same);
      if (left !== undefined) return classRole(terms, left, outer);
      const outerLeft = leftNoun(outer, outer.length);
      if (outerLeft !== undefined) return classRole(outer, outerLeft);
      j = same;
      continue;
    }
    if (p.cls === "preposition") return ROLE.extraNoun;
    // What *there is* names is the subject of the existence verb (`zodozel vuzuvem.`).
    if (existenceCopula(terms, j)) return ROLE.subject;
    if (p.cls === "verb" || p.cls === "auxiliary" || p.cls === "modal") return ROLE.object;
  }
  return ROLE.subject;
}

/** The sense of the root behind *there is*: existence ([predication.md](predication.md#existence)). */
const EXIST_SENSE = "exist";

/** The sense of the unit root of a change in percentage points ([percentage points](measures-and-percent.md#percent-and-percentage-points)). */
const POINT_SENSE = "percentage-point";

/** A copula right after *there* (*there is*, *there are*, *there was*): existence, not *is a*. */
function existenceCopula(terms: readonly TaggedTerm[], i: number): boolean {
  return terms[i]!.tags.includes("Copula") && terms[i - 1]?.normal === "there";
}

/** Words between a stance's owner and the stance (*I really want*, *Azozon does not plan*). */
const OWNER_SKIP = new Set<WordClass>(["adverb", "auxiliary", "modal", "negative"]);
/** Copulas: an adjective's owner is the subject before them (*Alazun is anxious*, *Alazun seems upset*). */
const COPULAS = new Set(["be", "seem", "look", "feel", "appear", "sound", "become", "get", "grow"]);

/** The word a stance at `i` belongs to: the subject or possessor right before it, past {@link OWNER_SKIP} words and copulas; -1 for none. */
function ownerIndex(terms: readonly TaggedTerm[], i: number): number {
  let j = i - 1;
  while (j >= 0 && (OWNER_SKIP.has(terms[j]!.cls) || (terms[j]!.cls === "verb" && COPULAS.has(terms[j]!.lemma)))) j--;
  return j;
}

const LISTENER_WORDS = new Set(["you", "your", "yours"]);

/**
 * Whose stance a word at `i` reports: the speaker, someone else, *we*, or unknown. In a question
 * the listener's own stance counts as the speaker's does: a bare stance asks for it, with no holder
 * (want-and-decide.md#whose-intention).
 */
function ownerAt(terms: readonly TaggedTerm[], i: number, question = false): "speaker" | "other" | "we" | undefined {
  const j = ownerIndex(terms, i);
  if (j < 0) return undefined;
  if (question && LISTENER_WORDS.has(terms[j]!.normal)) return "speaker";
  return stanceOwner(terms[j]!);
}
const RESUMED_WORDS = new Set(["he", "him", "his", "she", "her", "hers", "they", "them", "their", "theirs", "hor", "thom"]);

/**
 * The person a holder word names, as the noun after its seam ([holder](holder.md#naming-a-holder)): a name
 * on **-n**, *you* as the listener, *he* / *she* / *they* as **-r** on the last name before it, a
 * common noun's root on **-l**. Undefined when none applies, so the row keeps its pattern.
 */
function holderNoun(data: HelperData, owner: TaggedTerm, earlier: readonly TaggedTerm[]): string | undefined {
  // default inventory: the tree's spelling, as the suggestion shows it
  if (LISTENER_WORDS.has(owner.normal)) return memberSpelling("closed.pronoun", "listener", defaultFormInventory());
  // default inventory: the tree's spelling, as the suggestion shows it
  if (stanceOwner(owner) === "we") return memberSpelling("closed.pronoun", "youAndMe", defaultFormInventory());
  if (RESUMED_WORDS.has(owner.normal)) {
    const name = [...earlier].reverse().map((t) => (t.proper ? nameRoot(data, t) : undefined)).find(Boolean);
    return name && onEnding(name.form, ENDING.resume);
  }
  if (owner.cls !== "noun") return undefined;
  if (owner.proper) {
    const name = nameRoot(data, owner);
    return name && onEnding(name.form, ENDING.named);
  }
  const root = lookupLexicon(data.lexicon, [owner.lemma, owner.normal]).find((s) => s.tier === "root" && s.side !== "abstract");
  return root && onEnding(root.form, ENDING.concrete);
}

/** The `/th/` word a channel or MAY gloss names (`CLUES` → its overlay row on `/th/`). */
function channelHost(data: HelperData, gloss: string): string | undefined {
  const row = lookupLexicon(data.lexicon, [gloss]).find((s) => s.tier === "overlay" && s.pos === memberText("form.roleLetter", ROLE.stance));
  return row && `${memberText("form.roleLetter", ROLE.stance)}${row.form}`;
}

/** The channel the sentence's English names for someone else's mind ({@link HOLDER_CHANNELS}), else the default. */
function holderChannel(text: string): { gloss: string; named: boolean } {
  const lower = ` ${text.toLowerCase().replace(/[^a-z' ]+/g, " ")} `;
  for (const [gloss, cues] of HOLDER_CHANNELS) if (cues.some((c) => lower.includes(` ${c} `))) return { gloss, named: true };
  return { gloss: DEFAULT_HOLDER_CHANNEL, named: false };
}

/**
 * Spell a holder row with the sentence's own owner and way of knowing: each holder word takes the
 * owner's noun after its seam, and the alternative on the channel the English names leads (one
 * is built on that channel when the row has none). With no owner noun, the pattern stays.
 */
function spellHolder(data: HelperData, job: JobSuggestion, owner: TaggedTerm | undefined, earlier: readonly TaggedTerm[], text: string): void {
  const noun = owner ? holderNoun(data, owner, earlier) : undefined;
  const { gloss, named } = holderChannel(text);
  const lead = channelHost(data, gloss);
  const respell = (piece: string, host?: string) =>
    piece
      .split(/\s+/)
      .map((w) => {
        const h = holderHost(w);
        return h ? `${host ?? h}${noun ?? w.slice(h.length)}` : w;
      })
      .join(" ");
  let pieces = job.form.split(" / ").map((p) => respell(p));
  const hosted = (p: string) => p.split(/\s+/).some((w) => holderHost(w) === lead);
  if (lead && named && !pieces.some(hosted)) {
    const template = job.form.split(" / ").find((p) => p.split(/\s+/).some((w) => holderHost(w)));
    if (template) pieces = [respell(template, lead), ...pieces];
  }
  pieces = [...pieces.filter(hosted), ...pieces.filter((p) => !hosted(p))];
  const phrase = pieces.join(" / ");
  if (phrase === job.form) return;
  const words = phrase.split(/ \/ |\s+/);
  if (data.wordParses && !words.every((w) => data.wordParses!(w))) return;
  job.phrase = phrase;
}

/**
 * Whose stance a cue run at `i` reports: the subject or possessor right before it, past adverbs,
 * auxiliaries and *not* (*I really want to*, *Azozon's plan is to*, *do you want to*). With the
 * speaker, a holder row goes; with someone else, the bare stance row the holder row repeats goes
 * (holder rows: {@link HOLDER_LINKS}). With no owner found, or *we*, both stay.
 */
function byStanceOwner(jobs: JobSuggestion[], terms: readonly TaggedTerm[], i: number, question = false): JobSuggestion[] {
  const holder = (j: JobSuggestion) => HOLDER_LINKS.includes(j.link);
  const owner = ownerAt(terms, i, question);
  // An attitude that is always yours (*hopefully*) never says someone else's hope.
  if (owner === "other") jobs = jobs.filter((x) => !SPEAKER_ONLY_LINKS.includes(x.link));
  if (!jobs.some(holder)) return jobs;
  if (owner === "speaker") return jobs.filter((x) => !holder(x));
  // *we*: your own stance for the group first; the interlocutors as holder when you claim it is shared.
  if (owner === "we") return [...jobs.filter((x) => !holder(x)), ...jobs.filter(holder).map((x) => ({ ...x, itch: `${x.itch}; if you claim the listener shares it` }))];
  if (owner !== "other") return jobs;
  if (question) jobs = jobs.map((x) => (holder(x) ? { ...x, itch: `${x.itch}; in a question, asks how the listener can tell` } : x));
  // The stance a holder row repeats: each word after the holder, or the host of a holder alone (`thomamazozon` → `thomam`).
  const words = (form: string) => formPieces(form).flatMap((p) => p.replace(/[.?!]$/, "").split(/\s+/));
  const stances = new Set(words(jobs.filter(holder).map((x) => x.form).join(" / ")).map((w) => holderHost(w) ?? w));
  const twin = (x: JobSuggestion) => !holder(x) && words(x.form).some((w) => !holderHost(w) && stances.has(w));
  return [...jobs.filter(holder), ...jobs.filter((x) => !holder(x) && !twin(x))];
}

/** A join word's role by what comes before it: after a preposition `/b/`, after a verb `/d/`, else `/z/`. */
function joinRole(terms: readonly TaggedTerm[], i: number): Pos {
  for (let j = i - 1; j >= 0; j--) {
    const p = terms[j]!;
    if (p.cls === "preposition") return ROLE.extraNoun;
    if (p.cls === "verb" || p.cls === "auxiliary" || p.cls === "modal") return ROLE.object;
  }
  return ROLE.subject;
}

/** The joins page, whose vowel table writes a join as its vowel alone (`u` for *not*). */
const JOINS_PAGE = "joins.md#";
/** Join vowels whose default ending is open: *and* (**-m**, joins.md: when unsure, prefer -m); the others are closed (**-l**). */
const M_JOIN_VOWELS: ReadonlySet<string> = new Set(["a"]);
/** The roles a noun phrase takes. */
const NOUN_ROLES: ReadonlySet<Pos> = new Set([ROLE.subject, ROLE.object, ROLE.extraNoun]);
/** The roles {@link spellJoinVowel} spells a join on. */
const JOIN_ROLES: ReadonlySet<Pos> = new Set([...NOUN_ROLES, ROLE.verb, ROLE.adjective]);
/** Words to skip when looking for a join's item after it (*not the cat*, *does not walk*). */
const BEFORE_ITEM = new Set<WordClass>(["determiner", "auxiliary", "modal", "adverb", "number", "negative"]);

/**
 * A joins.md row written as vowels only (*not* → `u`) as the join word it stands for: the role letter of the item
 * after the English word (Ageben writes the join after its items), the vowel, and an ending
 * (`vul` for *does not walk*, `zam` for *Azozon and Alazun*). The form becomes the pattern, so
 * the bare vowel is never offered as a word.
 */
function spellJoinVowel(data: HelperData, job: JobSuggestion, terms: readonly TaggedTerm[], end: number, roleOf: (k: number) => Pos | undefined): void {
  if (!job.link.startsWith(JOINS_PAGE) || !/^[aeiou]{1,2}$/.test(job.form)) return;
  const vowel = job.form;
  const ending = M_JOIN_VOWELS.has(vowel) ? ENDING.abstract : ENDING.concrete;
  // default inventory: the tree's spelling, as the suggestion shows it
  job.form = `role letter + ${vowel} + -${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, defaultFormInventory())}`;
  let k = end;
  while (k < terms.length && (ARTICLES.has(terms[k]!.normal) || BEFORE_ITEM.has(terms[k]!.cls))) k++;
  if (k >= terms.length) return;
  const role = roleOf(k);
  if (!role || !JOIN_ROLES.has(role)) return;
  const word = `${memberText("form.roleLetter", role)}${vowel}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending)}`;
  if (!data.wordParses || data.wordParses(word)) job.phrase = word;
}

const nameRoots = new WeakMap<LexiconIndex, Map<string, LexiconSuggestion>>();

/** A house-cast name is a root with **-n** (*Azawan* → `azawa`): the row it is built on. */
function nameRoot(data: HelperData, t: TaggedTerm): LexiconSuggestion | undefined {
  let byForm = nameRoots.get(data.lexicon);
  if (!byForm) nameRoots.set(data.lexicon, (byForm = rootsByForm(data.lexicon)));
  const named = memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named);
  return t.normal.endsWith(named) ? byForm.get(t.normal.slice(0, -named.length)) : undefined;
}

/** Tiers whose form is a root or compound stem, so role letter + form + ending spells a word. */
const SPELLED_TIERS = new Set<LexiconSuggestion["tier"]>(["root", "compound", "synonym", "broader"]);

function asRootSuggestion(data: HelperData, s: LexiconSuggestion, role: Pos | undefined, name = false): RootSuggestion {
  const out: RootSuggestion = { ...s, kind: "lexicon", ...(role ? { role: shownRole(role) } : {}), ...(role && ROLE_LINKS[role] ? { roleLink: ROLE_LINKS[role] } : {}), ...(name ? { name: true } : {}) };
  const ending = name ? ENDING.named : sideEnding(s.side);
  if (role && ending && SPELLED_TIERS.has(s.tier)) {
    const word = `${memberText("form.roleLetter", role)}${s.form}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending)}`;
    if (!data.wordParses || data.wordParses(word)) out.word = word;
  }
  if (role && s.tier === "alias" && s.senses) {
    const sides = (["concrete", "abstract"] as const).flatMap((side) => {
      const sense = s.senses![side];
      const word = `${memberText("form.roleLetter", role)}${s.form}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", sideEnding(side)!)}`;
      return sense && (!data.wordParses || data.wordParses(word)) ? [{ side, sense, word }] : [];
    });
    if (sides.length) out.sideWords = sides;
  }
  return out;
}

function rootSuggestions(data: HelperData, t: TaggedTerm, role: Pos | undefined): RootSuggestion[] {
  const name = t.proper ? nameRoot(data, t) : undefined;
  const hits = name ? [name] : lookupLexicon(data.lexicon, [...new Set([t.lemma, t.normal])]);
  if (!hits.length && t.verb) return lookupLexicon(data.lexicon, [t.verb]).map((s) => ({ ...asRootSuggestion(data, s, role), ingOf: t.verb! }));
  return hits.map((s) => asRootSuggestion(data, s, role, !!name));
}

const CLASS_POS: Partial<Record<WordClass, WordnetPos>> = { noun: "n", verb: "v", adjective: "a", adverb: "r" };

/** WordNet leads for a content word with no lexicon sense: `synonym`, then `broader`. */
function leadSuggestions(data: HelperData, t: TaggedTerm, role: Pos | undefined): RootSuggestion[] {
  if (!data.wordnet) return [];
  return lookupWordnet(data.wordnet, data.lexicon, [...new Set([t.lemma, t.normal])], CLASS_POS[t.cls]).map((s) => asRootSuggestion(data, s, role));
}

/** A kin term or a young or sexed animal: the class's sections, and for an animal its root and qualifier. */
function classSuggestion(data: HelperData, t: TaggedTerm, role: Pos | undefined): ClassSuggestion | undefined {
  const route = data.wordnet && lookupRoute(data.wordnet, [...new Set([t.lemma, t.normal])]);
  if (!route) return undefined;
  const out: ClassSuggestion = { kind: "class", tier: "route", class: route.class, links: ROUTE_LINKS[route.class] };
  if (route.class === "kin") return out;
  const animal = route.sense ? senseSuggestions(data.lexicon, route.sense)[0] : undefined;
  if (animal) out.animal = asRootSuggestion(data, animal, role);
  const qualifier = senseSuggestions(data.lexicon, ROUTE_QUALIFIERS[route.class]).find((s) => s.tier === "root");
  if (qualifier) out.qualifier = qualifier;
  const adjective = qualifier && asRootSuggestion(data, qualifier, ROLE.adjective).word;
  if (out.animal?.word && adjective) out.phrase = `${out.animal.word} ${adjective}`;
  return out;
}

/** The slot's own top root, when it is a root-tier sense: what a compound is built from. */
function topRoot(slot: Slot | undefined): RootSuggestion | undefined {
  const first = slot?.suggestions[0];
  return first?.kind === "lexicon" && first.tier === "root" && !first.name ? first : undefined;
}

/**
 * Two nouns in a row (*bed room*, *tea shop*): the listed compound when their roots are a row's
 * left root and head, else a live `x` compound when the word parser accepts it. An adjective
 * before a noun (*a blue dog*) is a thing and a property, never a compound. No meaning-level
 * guessing (*sleeping room* → the bedroom compound): paraphrase is the LLM prompt's job
 * (llm-prompt.ts), and WordNet multiword synonyms count only because they are listed.
 */
function compoundSuggestions(data: HelperData, modifier: { term: TaggedTerm; slot: Slot } | undefined, head: RootSuggestion | undefined, role: Pos | undefined): (RootSuggestion | LiveSuggestion)[] {
  const left = topRoot(modifier?.slot);
  if (!modifier || !left || !head || head.tier !== "root" || !role) return [];
  const row = data.compoundParts?.get(`${left.form}+${head.form}`);
  if (row) {
    const listed: LexiconSuggestion = { tier: "compound", form: row.stem, emoji: "", sense: row.concrete, side: "concrete" };
    return [{ ...asRootSuggestion(data, listed, role), fromParts: { left: modifier.term.normal, head: head.sense } }];
  }
  const ending = sideEnding(head.side);
  if (!ending) return [];
  const stem = `${left.form}x${head.form}`;
  const form = `${memberText("form.roleLetter", role)}${stem}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending)}`;
  if (data.wordParses && !data.wordParses(form)) return [];
  const part = (english: string, s: RootSuggestion) => ({ english, form: s.form, emoji: s.emoji, sense: s.sense });
  return [{ kind: "live", tier: "live", form, stem, role: shownRole(role), parts: [part(modifier.term.normal, left), part(head.sense, head)], link: COMPOUND_LINKS.live }];
}

/**
 * A run of two or three content words ending in a noun whose joined form is a lexicon or WordNet
 * sense (*living room*, *living-room*): the run is one slot. Longest first. A WordNet lead joins
 * the run only when its last noun has no lexicon sense, so *big hand* stays *big* + *hand*.
 */
function ngramMatch(data: HelperData, terms: readonly TaggedTerm[], i: number): { end: number; hits: LexiconSuggestion[] } | undefined {
  for (let len = Math.min(3, terms.length - i); len >= 2; len--) {
    const run = terms.slice(i, i + len);
    if (!run.every((t) => CONTENT.has(t.cls) && !t.proper) || run[len - 1]!.cls !== "noun") continue;
    const words = [...run.slice(0, -1).map((t) => t.normal), run[len - 1]!.lemma];
    const keys = [words.join(" "), words.join("-"), words.join("")];
    const hits = lookupLexicon(data.lexicon, keys).filter((s) => s.tier !== "alias");
    const headListed = lookupLexicon(data.lexicon, [run[len - 1]!.lemma, run[len - 1]!.normal]).some((s) => s.tier !== "alias");
    const leads = !hits.length && !headListed && data.wordnet ? lookupWordnet(data.wordnet, data.lexicon, keys, "n").filter((s) => s.tier === "synonym") : [];
    if (hits.length || leads.length) return { end: i + len, hits: [...hits, ...leads] };
  }
  return undefined;
}

/** The event roots an English verb maps to: root-tier senses, `english_by_pos` verbs first. */
function eventRoots(data: HelperData, verb: string): LexiconSuggestion[] {
  const roots = lookupLexicon(data.lexicon, [verb]).filter((s) => s.tier === "root");
  return [...roots.filter((s) => s.roles?.includes(ROLE.verb)), ...roots.filter((s) => !s.roles?.includes(ROLE.verb))].slice(0, 2);
}

/**
 * Role compounds for a doer noun ([role compounds](roles.md#role-compounds)): the practiced role
 * (`zwozuduyel` *a teacher*) and the plain doer (`zwuzuduyel` *someone who teaches*), and, when a
 * noun before it specifies the event, the stacked stem (`zwezudozoxowurel` *a dog walker*).
 */
function roleSuggestions(data: HelperData, t: TaggedTerm, role: Pos | undefined, modifier: TaggedTerm | undefined): RoleSuggestion[] {
  const verb = doerVerb(t.lemma);
  if (!verb || !role || !NOUN_ROLES.has(role)) return [];
  const modRoot = modifier ? lookupLexicon(data.lexicon, [modifier.lemma, modifier.normal]).find((s) => s.tier === "root" && s.side === "concrete") : undefined;
  const out: RoleSuggestion[] = [];
  for (const root of eventRoots(data, verb)) {
    const ending = sideEnding(root.side);
    if (!ending) continue;
    const stems = [...(modRoot ? [{ stem: `${modRoot.form}x${root.form}`, modifier: { english: modifier!.normal, root: modRoot.form } }] : []), { stem: root.form }];
    for (const { stem, modifier: mod } of stems) {
      for (const practiced of [true, false]) {
        const form = `${memberText("form.roleLetter", role)}w${practiced ? "o" : "u"}${memberText("form.roleLetter", ROLE.subject)}${stem}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending)}`;
        if (data.wordParses && !data.wordParses(form)) continue;
        out.push({
          kind: "role",
          tier: "route",
          form,
          practiced,
          noun: t.lemma,
          verb,
          root: root.form,
          emoji: root.emoji,
          sense: root.sense,
          ...(mod ? { modifier: mod } : {}),
          link: practiced ? "roles.md#one-time-or-a-practice" : "roles.md#role-compounds",
        });
      }
    }
  }
  return out;
}

/** One-word gloss or table rows on grammar pages that are exactly this word. */
function entrySuggestions(data: HelperData, words: readonly string[]): EntrySuggestion[] {
  const out: EntrySuggestion[] = [];
  for (const word of words) {
    for (const section of searchEnglish(data.entries, word).slice(0, 4)) {
      const hit = section.hits.find((h) => (h.entry.kind === "gloss" || h.entry.kind === "table") && h.score >= 4 && !h.via);
      if (!hit) continue;
      const link = `${grammarPath(section.page)}#${section.slug}`;
      if (out.some((o) => o.link === link && o.form === hit.entry.form)) continue;
      out.push({ kind: "entry", tier: "grammar", form: hit.entry.form, english: hit.entry.english, link, ...(section.band ? { band: section.band } : {}) });
    }
    if (out.length) break;
  }
  return out.slice(0, 3);
}

/** By `page.md#slug`, and by `page.md|title` for a link to an `<a id>` alias of the heading. */
type ExampleIndex = { examples: Map<string, EnglishEntry[]>; rows: Map<string, EnglishEntry[]> };

function titleKey(page: string, title: string): string {
  return `${page}|${title.replace(/[`*]/g, "")}`;
}
const exampleIndexes = new WeakMap<readonly EnglishEntry[], ExampleIndex>();

/** Doc examples by section, and table rows with a `Teach` link by section. */
function exampleIndex(data: HelperData): ExampleIndex {
  let index = exampleIndexes.get(data.entries);
  if (index) return index;
  index = { examples: new Map(), rows: new Map() };
  for (const entry of data.entries) {
    const map = entry.kind === "example" ? index.examples : entry.kind === "table" && entry.teach ? index.rows : undefined;
    for (const key of [`${grammarPath(entry.page)}#${entry.slug}`, titleKey(grammarPath(entry.page), entry.title)]) map?.set(key, [...(map.get(key) ?? []), entry]);
  }
  exampleIndexes.set(data.entries, index);
  return index;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * A doc example for a suggestion's sections: one in a linked section whose English says one of
 * `words`; else one in the section a linked table row teaches, when the row says the word
 * (*my house* in english.md → *My dog sleeps.* in hooks.md); else the first in a linked section.
 */
export function sectionExample(data: HelperData, links: readonly string[], words: readonly string[]): SectionExample | undefined {
  const index = exampleIndex(data);
  const at = (map: Map<string, EnglishEntry[]>, link: string) => {
    const title = data.sections.get(link)?.title;
    return map.get(link) ?? (title ? map.get(titleKey(link.split("#")[0]!, title)) : undefined);
  };
  const examples = { get: (link: string) => at(index.examples, link) };
  const rows = { get: (link: string) => at(index.rows, link) };
  const said = words.length ? new RegExp(`\\b(${words.map(escapeRegExp).join("|")})\\b`, "i") : undefined;
  const pick = (link: string, entry: EnglishEntry | undefined) => entry && { form: entry.form, english: entry.english, link };
  if (said) {
    for (const link of links) {
      const hit = pick(link, examples.get(link)?.find((e) => said.test(e.english)));
      if (hit) return hit;
    }
    for (const link of links) {
      for (const row of rows.get(link) ?? []) {
        if (!said.test(row.english)) continue;
        const taught = resolveLink(row.page, row.teach!);
        const list = examples.get(taught) ?? [];
        const hit = pick(taught, list.find((e) => said.test(e.english)) ?? list[0]);
        if (hit) return hit;
      }
    }
  }
  for (const link of links) {
    const hit = pick(link, examples.get(link)?.[0]);
    if (hit) return hit;
  }
  return undefined;
}

/** A form's pieces: its ` / ` alternatives and the parts each joins with ` + ` (`om + /b/` → `om`, `/b/`). */
export function formPieces(form: string): string[] {
  return form.split(/ [/+] /).map((p) => p.trim());
}

/** A form with no piece the word parser reads as words (`/ɡ/ / -r`, `one of six linkers + -m`): a pattern, not a spelling. */
export function patternForm(data: HelperData, form: string): boolean {
  if (!data.wordParses) return false;
  return !formPieces(form).some((piece) => {
    const words = piece.trim().replace(/[.?!]$/, "").split(/\s+/);
    return words.length > 0 && words.every((w) => /^[a-z]/.test(w) && data.wordParses!(w));
  });
}

/** Detectors, and grammar rows whose form is only a pattern, get an example of the job in a sentence. */
function addExamples(data: HelperData, suggestions: Suggestion[], words: readonly string[]): void {
  for (const s of suggestions) {
    if (s.kind === "detector") {
      if (s.form) continue;
      const example = sectionExample(data, s.links, words);
      if (example) s.example = example;
    } else if ((s.kind === "job" || s.kind === "entry") && !s.phrase && patternForm(data, s.form)) {
      const example = sectionExample(data, [s.link], words);
      if (example) s.example = example;
    }
  }
}

/** The signs a number is written with, each the sign of its spoken syllable; percentage points first, since its sign starts with the other. */
const PERCENT_JOBS = ["percentagePoints", "percent"] as const;

/** A number's digits as a row writes them, a percent or percentage points with its sign (`30`, `2.5%`, `5%*`); undefined for one below zero or too long to write in digits. */
function writtenDigits(t: TaggedTerm): string | undefined {
  const digits = t.value === undefined ? "" : String(t.value);
  return /^\d+(?:\.\d+)?$/.test(digits) ? `${digits}${t.points ? memberText("form.writtenPercent", "percentagePoints") : t.percent ? memberText("form.writtenPercent", "percent") : ""}` : undefined;
}

/** Written digits as syllables, the sign as its own ([percent](measures-and-percent.md#percent-and-percentage-points)). */
function spokenDigits(written: string): string {
  const job = PERCENT_JOBS.find((j) => written.endsWith(memberText("form.writtenPercent", j)));
  return `${digitsToSyllables(written)}${job ? memberText("form.numberWord", job) : ""}`;
}

/**
 * A count, rank, percent or number of percentage points spelled as a `/ɡ/` number word ([counts](numbers.md#counts)): *three* → `gragel`,
 * *third* → `grogel`, *3%* → `grageyol`, *2 percentage points* → `gradoyul`.
 */
function numberWord(data: HelperData, t: TaggedTerm): string | undefined {
  const digits = writtenDigits(t);
  if (digits === undefined || (!t.percent && !t.points && !Number.isInteger(t.value))) return undefined;
  const word = onEnding(`${memberText("form.roleLetter", ROLE.adjective)}${markerToSpeech(t.ordinal ? "#" : "+")}${spokenDigits(digits)}`, ENDING.concrete);
  return !data.wordParses || data.wordParses(word) ? word : undefined;
}

/** The unit noun of a change in percentage points, on the extra noun a measure phrase takes. */
function pointUnit(data: HelperData): RootSuggestion {
  const unit = lookupLexicon(data.lexicon, [POINT_SENSE]).find((s) => s.tier === "root");
  invariant(unit, `no root has the sense ${POINT_SENSE}`);
  return asRootSuggestion(data, unit, ROLE.extraNoun);
}

/**
 * How many points something changed by, a measure phrase in `/b/`
 * ([percentage points](measures-and-percent.md#percent-and-percentage-points)): *two percentage points* → `bodurum gradol`.
 */
function pointsPhrase(data: HelperData, t: TaggedTerm): string | undefined {
  const { word } = pointUnit(data);
  const amount = numberWord(data, { ...t, points: false });
  return word && amount ? `${word} ${amount}` : undefined;
}

/** The divider on `/h/` for a stretch of `units` (`hrubal` one, `hrudol` two). */
function dividerWord(data: HelperData, units: number): string | undefined {
  if (!Number.isInteger(units)) return undefined;
  const word = onEnding(`${memberText("form.roleLetter", ROLE.adverb)}${markerToSpeech("-")}${digitsToSyllables(String(units))}`, ENDING.concrete);
  return !data.wordParses || data.wordParses(word) ? word : undefined;
}

/** The speller of a detector hit whose form is the number itself (a count, a rank, a percent, percentage points) or its measure phrase. */
const NUMBER_SPELLERS: Readonly<Record<string, typeof numberWord>> = { number: numberWord, percent: numberWord, points: numberWord, "points-change": pointsPhrase };
const isNumberHit = (d: DetectorHit): boolean => d.id in NUMBER_SPELLERS;

const spelled = (form: string | undefined) => (form ? { form } : {});

/** The role letters a row writes a number on, the adjective's as written and as the pages name its sound. */
const numberRoles = (): string => [...[...NOUN_ROLES, ROLE.adjective].map((role) => memberText("form.roleLetter", role)), shownRole(ROLE.adjective)].join("|");
/** A number word as a row writes it: role, marker syllable, digit syllables, ending (`zrazal`, `zrawal`, `zrodol`). */
const numberWordPattern = (): RegExp => new RegExp(`^(${numberRoles()})(r(?:ua|uo|ue|[aeiou]))([a-z]+)(${endingPattern(PLAIN_ENDINGS)})$`);
/** A number word in shorthand: role, marker glyphs, digits (`g+25%`, `g#2,3`, `h_#12`). */
const WRITTEN_NUMBER_WORD = /^([a-z]+)([^a-z\d]+)(\d[\d.,]*%?)()$/;

/**
 * A row matched through a written number (*5 or more* for *five or more cars*), respelled with the
 * input's numbers, in syllables and in shorthand (`g+25%` → `g+30%`), and on `g` when a noun follows
 * (`grazal oel grawal`). Undefined when nothing changes or a respelled word does not parse.
 */
function numberCuePhrase(data: HelperData, job: GrammarJob, run: readonly TaggedTerm[], beforeNoun: boolean): string | undefined {
  const written = job.cue.match(/\d+(?:\.\d+)?%?/g) ?? [];
  const values = run.filter((t) => t.cls === "number").map(writtenDigits);
  if (!written.length || written.length !== values.length) return undefined;
  // Each number's digits, as shorthand writes them and as syllables (`za` → `ge`).
  const swap = new Map<string, string>();
  for (const [k, digits] of written.entries()) {
    const value = values[k];
    if (value === undefined) return undefined;
    for (const [from, to] of [[digits, value], [spokenDigits(digits), spokenDigits(value)]] as const) {
      if (swap.has(from) && swap.get(from) !== to) return undefined;
      swap.set(from, to);
    }
  }
  let changed = false;
  const numberWordForm = numberWordPattern();
  const nounRoles = new Set<string>([...NOUN_ROLES].map((r) => memberText("form.roleLetter", r)));
  const words = job.form.split(" ").map((w) => {
    const parts = numberWordForm.exec(w) ?? WRITTEN_NUMBER_WORD.exec(w);
    if (!parts) return w;
    const [, role, marker, body, ending] = parts;
    // A body is one number, commas and all (`2,300%`), or a list of them (`2,3`).
    const digits = swap.get(body!) ?? body!.split(",").map((group) => swap.get(group) ?? group).join(",");
    const out = `${beforeNoun && nounRoles.has(role!) ? memberText("form.roleLetter", ROLE.adjective) : role}${marker}${digits}${ending}`;
    if (out !== w) changed = true;
    return out;
  });
  if (!changed || (data.wordParses && words.some((w, k) => w !== job.form.split(" ")[k] && !data.wordParses!(w)))) return undefined;
  return words.join(" ");
}

/** Capital initials as a letter code with `@` on the slot's role (*the DH* → `z@_dh`; initials.md#initials). */
function initialsWord(data: HelperData, t: TaggedTerm, role: Pos): string | undefined {
  if (!NOUN_ROLES.has(role)) return undefined;
  const word = `${memberText("form.roleLetter", role)}@_${t.text.toLowerCase()}`;
  return !data.wordParses || data.wordParses(word) ? word : undefined;
}

function bandOf(data: HelperData, link: string, own?: Band): Band | undefined {
  return data.sections.get(link)?.band ?? own;
}

/** Hide grammar suggestions whose owning section is above the chosen level. */
function withinStage(data: HelperData, s: Suggestion, stage: Band | undefined): boolean {
  if (!stage) return true;
  const max = BANDS.indexOf(stage);
  const ok = (link: string, own?: Band) => {
    const band = bandOf(data, link, own);
    return !band || BANDS.indexOf(band) <= max;
  };
  if (s.kind === "job" || s.kind === "role" || s.kind === "live") return ok(s.link);
  if (s.kind === "class") return s.links.some((l) => ok(l));
  if (s.kind === "entry") return ok(s.link, s.band);
  if (s.kind === "lexicon") return (!s.anchor || ok(s.anchor)) && (!s.roleLink || ok(s.roleLink));
  return true;
}

function filterDetector(data: HelperData, d: DetectorHit, stage: Band | undefined): DetectorSuggestion | undefined {
  const links = d.links.filter((l) => withinStage(data, { kind: "entry", tier: "grammar", form: "", english: "", link: l }, stage));
  return links.length ? { ...d, links, kind: "detector", tier: "grammar" } : undefined;
}

/** Classes that may sit between a hook and its landmark noun (*in the big house*). */
const BEFORE_LANDMARK: ReadonlySet<WordClass> = new Set(["adjective", "number", "determiner"]);

/** A noun or pronoun after `end`, past articles, adjectives and numbers: the hook's landmark. */
function nounFollows(terms: readonly TaggedTerm[], end: number): boolean {
  for (const t of terms.slice(end)) {
    if (ARTICLES.has(t.normal) || BEFORE_LANDMARK.has(t.cls)) continue;
    return t.cls === "noun" || t.cls === "pronoun";
  }
  return false;
}

const hookForm = (): RegExp => new RegExp(`^[aeiou]{1,2}${endingPattern(PLAIN_ENDINGS)}$`);
/** A hosted relation as a row writes it: an adverb or an adjective word, the adjective's letter also as its sound. */
const isHostedForm = (form: string): boolean => [memberText("form.roleLetter", ROLE.adverb), memberText("form.roleLetter", ROLE.adjective), shownRole(ROLE.adjective)].some((role) => form.startsWith(role) && /^[a-z]+$/.test(form.slice(role.length)));

/** Sections whose lone-hook rows are extra-noun hooks (a lone `al` elsewhere is *including*). */
const EXTRA_NOUN_SECTION = /^(?:hooks|ending-grids|extra-noun-hooks)\.md#extra-noun/;

/**
 * The word a job's form puts before its `/b/` landmark: a hook with `/b/` (`om / /b/`) or alone
 * in an extra-noun section (`al`), or a hosted relation with `/b/` (`hadahel / gadahel / /b/`).
 */
function hookHead(form: string, link: string): string | undefined {
  const parts = formPieces(form);
  const head = parts[0]!;
  if (hookForm().test(head) && (parts.includes(`/${memberText("form.roleLetter", ROLE.extraNoun)}/`) || (parts.length === 1 && EXTRA_NOUN_SECTION.test(link)))) return head;
  if (isHostedForm(head) && parts.includes(`/${memberText("form.roleLetter", ROLE.extraNoun)}/`)) return head;
  return undefined;
}

/** A noun suggestion's word as a hosted `bl-` word (`zolazun` → `blolazun`). */
const asHosted = (s: RootSuggestion): string => `${frontText(HOSTED)}${s.word!.slice(s.role!.length)}`;

/** The `/b/` word of the noun slot after slot `n`, past skipped words and modifiers. */
function landmarkWord(slots: readonly Slot[], n: number): RootSuggestion | undefined {
  for (const next of slots.slice(n + 1)) {
    if (next.skipped || BEFORE_LANDMARK.has(next.cls)) continue;
    if (next.cls !== "noun") return undefined;
    return next.suggestions.find((s): s is RootSuggestion => s.kind === "lexicon" && !!s.word?.startsWith(memberText("form.roleLetter", ROLE.extraNoun)));
  }
  return undefined;
}

/** Spell each hook job or hosted relation with the landmark that follows it, as a `bl-` word (`al blahazal`, `hewom blahazal`). */
function spellHookPhrases(slots: readonly Slot[]): void {
  slots.forEach((slot, n) => {
    const hooks = slot.suggestions.filter((s): s is JobSuggestion | EntrySuggestion => (s.kind === "job" || s.kind === "entry") && !!hookHead(s.form, s.link));
    const landmark = hooks.length ? landmarkWord(slots, n) : undefined;
    if (!landmark) return;
    for (const s of hooks) {
      const head = hookHead(s.form, s.link)!;
      s.phrase = `${head} ${asHosted(landmark)}`;
    }
  });
}

/** A label-reach seam as a row's form names it (`tha`, `thao`; label-seams.md#reach-vowels). */
const SCOPE_SEAM = /^th(ao|ae|oe|ua|uo|ue|a|e|o|u)$/;
const REACH_SECTION = /^(?:predication|label-reach|label-seams)\.md#reach-/;

/** The seam a label-reach job or entry names, if it is one. */
export function reachSeam(s: Suggestion): string | undefined {
  if ((s.kind !== "job" && s.kind !== "entry") || !REACH_SECTION.test(s.link)) return undefined;
  return formPieces(s.form).find((p) => SCOPE_SEAM.test(p));
}

/**
 * The slot's word with `seam` before its ending: a root's word (`gunemul` → `gunemuthul`), or the
 * act on `/v/` for an *-ing* noun (*a lying type*) and a doer noun (*becoming a liar*), when the
 * word parser accepts it.
 */
function reachWord(data: HelperData, slot: Slot, seam: string): string | undefined {
  for (const s of slot.suggestions) {
    const word =
      s.kind === "lexicon" && !s.name && s.word
        ? s.ingOf
          ? `${memberText("form.roleLetter", ROLE.verb)}${s.form}${s.word.slice(-1)}`
          : s.word
        : s.kind === "role"
          ? `${memberText("form.roleLetter", ROLE.verb)}${s.root}${s.form.slice(-1)}`
          : undefined;
    if (!word) continue;
    const seamed = `${word.slice(0, -1)}${seam}${word.slice(-1)}`;
    if (!data.wordParses || data.wordParses(seamed)) return seamed;
  }
  return undefined;
}

/** Seams whose party follows in a `bl-` word (label-seams.md#reach-relative): **`the`**, **`thue`**. */
const PAIR_SEAMS = new Set(["the", "thue"]);

/** The first noun after slot `n`, as a `bl-` word (`zolazun` → `blolazun`): a pair reach's party. */
function partyWord(slots: readonly Slot[], n: number): string | undefined {
  const next = slots.slice(n + 1).find((o) => !o.skipped && o.cls === "noun");
  const party = next?.suggestions.find((s): s is RootSuggestion => s.kind === "lexicon" && !!s.word);
  return party && asHosted(party);
}

/**
 * Spell each label-reach job on the content word it labels: the nearest one before the cue in
 * the sentence (*lied this once*, *angry, but it's the situation*), else the nearest after
 * (*becoming a liar*). `slots` are the whole sentence's, so a cue in a later clause reaches back.
 * A pair reach adds its party, the noun after the cue (*except with Alazun*).
 */
function spellReaches(data: HelperData, slots: readonly Slot[]): void {
  slots.forEach((slot, n) => {
    for (const s of slot.suggestions) {
      const seam = reachSeam(s);
      if (!seam || (s.kind !== "job" && s.kind !== "entry")) continue;
      const order = [...slots.slice(0, n).reverse(), ...slots.slice(n + 1)].filter((o) => !o.skipped && CONTENT.has(o.cls));
      for (const other of order) {
        const word = reachWord(data, other, seam);
        if (word) {
          const party = PAIR_SEAMS.has(seam) ? partyWord(slots, n) : undefined;
          s.phrase = party ? `${word} ${party}` : word;
          break;
        }
      }
    }
  });
}

/** A sake root as the [inventory](sakes.md#sake-inventory) row spells it (`uwa`). */
const SAKE_ROOT = /^[aeou][a-z][aeou]$/;
/** A stance row's form piece: the bare seam (`tha`) or the stance's default ending (`…tham`). */
const SAKE_STANCE = new RegExp(`^(?:…)?th([aeou])${endingPattern([ENDING.abstract])}?$`);

function sakeRoot(s: Suggestion): string | undefined {
  return (s.kind === "job" || s.kind === "entry") && s.link === "sakes.md#sake-inventory" && SAKE_ROOT.test(s.form) ? s.form : undefined;
}

/** The stance vowel a sakes.md or for-a-sake.md row names, when it names one (*serves* → `a`, *for* → `o`). */
function sakeStance(s: Suggestion): string | undefined {
  if ((s.kind !== "job" && s.kind !== "entry") || !/^(?:sakes|for-a-sake)\.md#/.test(s.link)) return undefined;
  const vowels = new Set(formPieces(s.form).flatMap((p) => SAKE_STANCE.exec(p)?.[1] ?? []));
  return vowels.size === 1 ? [...vowels][0] : undefined;
}

/**
 * Spell a sake word when the sentence names both a sake and a stance (*my book serves competence
 * right now*): the ending from {@link SAKE_ENDINGS}, else **-m**. Met and unmet go on `/ɡ/` after
 * *my* ([personal possession](sakes.md#personal-possession)), else on `/w/` before `goyem`; ought
 * and motive go on `/th/`. The word is the sake row's phrase.
 */
function spellSakes(data: HelperData, slots: readonly Slot[], text: string): void {
  const all = slots.flatMap((slot) => slot.suggestions);
  const vowel = all.map(sakeStance).find(Boolean);
  const roots = all.filter((s): s is JobSuggestion | EntrySuggestion => !!sakeRoot(s));
  if (!vowel || !roots.length) return;
  const words = ` ${text.toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, " ").replace(/\s+/g, " ")} `;
  const said = (cues: readonly string[]) => cues.some((c) => words.includes(` ${c} `));
  const ending = said(SAKE_ENDINGS[vowel]!.concrete) ? ENDING.concrete : said(SAKE_ENDINGS[vowel]!.resume) ? ENDING.resume : ENDING.abstract;
  const owned = slots.some((slot) => slot.text.toLowerCase() === "my");
  const role = vowel === "a" || vowel === "u" ? (owned ? ROLE.adjective : ROLE.nextDescriber) : ROLE.stance;
  for (const s of roots) {
    const word = `${memberText("form.roleLetter", role)}${s.form}th${vowel}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending)}`;
    if (data.wordParses && !data.wordParses(word)) continue;
    s.phrase = role === ROLE.nextDescriber ? `${word} goyem` : word;
  }
}

function readingOf(t: TaggedTerm): string | undefined {
  if (t.forced) return `forced: ${t.cls} *${t.lemma}*`;
  if (CONTENT.has(t.cls) && t.lemma !== t.normal) return `read as ${t.cls} *${t.lemma}*`;
  return undefined;
}

/**
 * The cue a capitalized name matches: a kin name (*Mom*), by the row that writes it with its capital. No other name is a
 * cue, since a table row that mentions *Azawan* is an example, not its job.
 */
function kinNameCue(match: CueMatch | undefined, name: TaggedTerm): CueMatch | undefined {
  if (!match || match.end - match.start !== 1) return undefined;
  const written = name.text.replace(/['’]s$/, "");
  const jobs = match.jobs.filter((j) => j.cue === written && ROUTE_LINKS.kin.includes(j.link));
  return jobs.length ? { ...match, jobs } : undefined;
}

export function analyzeEnglish(data: HelperData, text: string, options: AnalyzeOptions = {}): Analysis {
  const { stage } = options;
  const clauses: AnalyzedClause[] = [];
  const gaps: Gap[] = [];
  for (const sentence of tagEnglish(text)) {
    const outer: TaggedTerm[] = [];
    const sentenceStart = clauses.length;
    const sentenceText = sentence.clauses.map((c) => c.text).join(" ");
    for (const clause of sentence.clauses) {
      const terms = clause.terms;
      const roleOf = (k: number) => classRole(terms, k, outer);
      const cueMatches = matchCues(
        data.cues,
        terms.map((t) => t.normal),
        terms.map((t) => t.lemma),
        terms.map((t) => (t.cls !== "number" ? undefined : t.ordinal ? RANK_SLOT : t.percent ? PERCENT_SLOT : COUNT_SLOT)),
      );
      const slots: Slot[] = [];
      for (let i = 0; i < terms.length; ) {
        // An auxiliary before its verb only carries tense or aspect, which the clause detectors cover.
        const auxBeforeVerb = (t0: TaggedTerm, k: number) => t0.cls === "auxiliary" && terms.slice(k + 1).some((n) => n.cls === "verb");
        // A capitalized first word the lexicon does not know is a name too (*Azawan's dog …*).
        const first = terms[i]!;
        if (first.initial && !first.proper && first.cls === "noun" && /^\p{Lu}/u.test(first.text) && !lookupLexicon(data.lexicon, [first.lemma, first.normal]).length) {
          first.proper = true;
        }
        const started = auxBeforeVerb(first, i) ? undefined : cueMatches.find((m) => m.start === i);
        const cue = first.proper ? kinNameCue(started, first) : started;
        // A multi-word lexicon sense (*living room*) is one slot, unless a longer cue starts here.
        const ngram = ngramMatch(data, terms, i);
        const useNgram = ngram && (!cue || cue.end <= ngram.end);
        const match = useNgram ? undefined : cue;
        const end = useNgram ? ngram.end : match && match.end - match.start > 1 ? match.end : i + 1;
        const run = terms.slice(i, end);
        const t = run[run.length - 1]!;
        const one = run.length === 1;
        const jobs: JobSuggestion[] = byStanceOwner((match?.jobs ?? []).map((j) => ({ ...j, kind: "job" as const, tier: "grammar" as const })), terms, i, clause.features.question).map((j) => {
          const phrase = run.some((r) => r.cls === "number") ? numberCuePhrase(data, j, run, nounFollows(terms, end)) : undefined;
          const job: JobSuggestion = { ...j, kind: "job", tier: "grammar", ...(phrase ? { phrase } : {}) };
          spellJoinVowel(data, job, terms, end, roleOf);
          if (HOLDER_LINKS.includes(job.link)) {
            const j = ownerIndex(terms, i);
            spellHolder(data, job, j >= 0 ? terms[j] : undefined, [...outer, ...terms.slice(0, Math.max(j, 0))], sentenceText);
          }
          return job;
        });
        // A cue run through a number (*five or more*) still names the number's own section.
        const runNumbers = one
          ? []
          : run.flatMap((r) => (r.cls === "number" ? detectWord(r).flatMap((d) => (isNumberHit(d) ? (filterDetector(data, d, stage) ?? []) : [])).map((d) => ({ ...d, ...spelled(NUMBER_SPELLERS[d.id]!(data, r)) })) : []));
        const detectors = one ? detectWord(t, terms[end]).flatMap((d) => filterDetector(data, d, stage) ?? []) : runNumbers;
        // *Every night*, *every other week*, *three times a month*: the word before the time, with the time in `/b/`.
        const times = one ? detectTimeCount(terms, i) : undefined;
        const timed = times && filterDetector(data, times.hit, stage);
        if (timed) {
          const word = times.units === undefined ? everyRestrictor() : dividerWord(data, times.units);
          detectors.unshift({ ...timed, ...spelled(word && `${word} + /b/`) });
        }
        // The tagger joins an amount's words, so a number still next to another is a piece the word alone does not spell (*one and a half*).
        const whole = one && t.cls === "number" && terms[i - 1]?.cls !== "number" && terms[end]?.cls !== "number";
        if (whole) for (const d of detectors) if (isNumberHit(d)) Object.assign(d, spelled(NUMBER_SPELLERS[d.id]!(data, t)));
        const role = roleOf(i);
        for (const d of detectors) {
          const initials = d.id === "initials" && role ? initialsWord(data, t, role) : undefined;
          if (initials) d.form = initials;
        }
        // *there is* / *there are*: the copula is the existence verb (`vuzuvem`), not *is a*.
        const existence = one && existenceCopula(terms, i);
        const roots = useNgram
          ? ngram.hits.map((s) => asRootSuggestion(data, s, role))
          : existence
            ? lookupLexicon(data.lexicon, [EXIST_SENSE]).map((s) => asRootSuggestion(data, s, ROLE.verb))
            : one && CONTENT.has(t.cls)
              ? rootSuggestions(data, t, role)
              : one && t.points
                ? [pointUnit(data)]
                : [];
        // A doer noun with a root of its own (*flower*) is not an *-er* participle or a role compound.
        const prev = terms[i - 1];
        const prevSlot = slots[slots.length - 1];
        const modifier = prev?.cls === "noun" && !prev.proper ? prev : undefined;
        const roles = one && t.cls === "noun" && !roots.length ? roleSuggestions(data, t, role, modifier) : [];
        const compounds = one && t.cls === "noun" && modifier && prevSlot?.text === prev!.text ? compoundSuggestions(data, { term: modifier, slot: prevSlot }, roots[0], role) : [];
        const listed = compounds.filter((c) => c.kind === "lexicon");
        const live = compounds.filter((c) => c.kind === "live");
        const leads = one && CONTENT.has(t.cls) && !roots.length && !roles.length && !t.proper ? leadSuggestions(data, t, role) : [];
        // A kin cue row (*aunt*) already names the kin section; the class route is for the words the tables leave out.
        const klass = one && t.cls === "noun" && !roots.length && !t.proper ? classSuggestion(data, t, role) : undefined;
        const routes = klass && !jobs.some((j) => klass.links.includes(j.link)) ? [klass] : [];
        const shownDetectors = roots.length ? detectors.filter((d) => d.id !== "participle" && !(existence && d.id === "copula")) : detectors;
        // A table row that spells the same role compound repeats it; the built one says how it is made.
        const shownJobs = existence ? [] : jobs.filter((j) => !roles.some((r) => j.form === r.form));
        // An alias is a search word, not a sense: a grammar row for the word (*lucky*) comes first.
        const senses = roots.filter((s) => s.tier !== "alias");
        const aliases = roots.filter((s) => s.tier === "alias");
        let suggestions: Suggestion[] = [...listed, ...senses, ...roles, ...shownJobs, ...shownDetectors, ...aliases].filter((s) => withinStage(data, s, stage));
        const skipped =
          one && !suggestions.length && (ARTICLES.has(t.normal) || (BARE_AUX.has(t.normal) && auxBeforeVerb(t, i)) || (t.normal === "to" && terms[end]?.cls === "verb"));
        if (!suggestions.length && !skipped && !t.proper) {
          suggestions = entrySuggestions(data, [...new Set([t.lemma, t.normal])]).filter((s) => withinStage(data, s, stage));
        }
        // A preposition or same-role cue run: the shape its hook takes, and a hook when no row names one.
        const hookWord = run.map((r) => r.normal).join(" ");
        if (!skipped && (SAME_ROLE_HOOKS[hookWord] || (t.cls === "preposition" && !t.proper))) {
          const inClause = leftNoun(terms, i);
          const outerLeft = inClause === undefined ? leftNoun(outer, outer.length) : undefined;
          const left =
            inClause !== undefined ? { text: terms[inClause]!.text, role: roleOf(inClause) } : outerLeft !== undefined ? { text: outer[outerLeft]!.text, role: classRole(outer, outerLeft) } : undefined;
          const before = terms[i - 1]?.cls === "noun" ? i - 1 : undefined;
          const bounds = terms[i - 1] && BOUNDABLE_JOINS.has(terms[i - 1]!.normal) ? { word: terms[i - 1]!.normal, role: joinRole(terms, i - 1) } : undefined;
          const restrictor = terms.slice(0, i).find((p) => BOUNDABLE_RESTRICTORS.has(p.normal))?.normal;
          const hits = detectHook({
            word: hookWord,
            next: terms[end],
            ...(before !== undefined ? { before: { text: terms[before]!.text, role: roleOf(before) } } : {}),
            ...(left ? { left } : {}),
            afterFrom: terms.slice(0, i).some((p) => p.normal === "from" && p.cls === "preposition"),
            stranded: clause.features.question && end === terms.length,
            hook: suggestions.some((s) => (s.kind === "job" || s.kind === "entry") && !!hookHead(s.form, s.link)),
            ...(bounds ? { bounds } : {}),
            ...(restrictor ? { restrictor } : {}),
          });
          if (!suggestions.length && nounFollows(terms, end)) hits.push(extraNounHook(hookWord));
          suggestions.push(...hits.flatMap((d) => filterDetector(data, d, stage) ?? []));
        }
        // *that* / *whether* opening a clause: the opener's job replaces *that* as a pronoun or determiner.
        const opener = one ? detectClauseOpener(t.normal, terms[i - 1] ?? outer[outer.length - 1], terms[end]).flatMap((d) => filterDetector(data, d, stage) ?? []) : [];
        if (opener.length) suggestions = [...opener, ...suggestions.filter((s) => s.kind !== "job" && s.kind !== "entry")];
        // Someone else's feeling or stake (*Alazun seems upset*) takes a holder.
        if (suggestions.some((s) => suggestionLinks(s).some((l) => FEELING_LINKS.includes(l))) && ownerAt(terms, i, clause.features.question) === "other") {
          const hit = filterDetector(data, HOLDER_FEELING, stage);
          if (hit) suggestions.push(hit);
        }
        // WordNet leads and live compounds rank below every listed match and grammar row.
        suggestions.push(...[...leads, ...routes, ...live].filter((s) => withinStage(data, s, stage)));
        addExamples(data, suggestions, [...new Set(run.flatMap((r) => [r.normal, r.lemma]))]);
        const slot: Slot = { text: run.map((r) => r.text).join(" "), lemma: one ? t.lemma : run.map((r) => r.normal).join(" "), cls: one ? t.cls : useNgram ? "noun" : "other", suggestions };
        if (ownerAt(terms, i, clause.features.question) === "other" && suggestions.some((s) => (s.kind === "job" && HOLDER_LINKS.includes(s.link)) || (s.kind === "detector" && s.id === HOLDER_FEELING.id))) {
          slot.otherStance = true;
        }
        const reading = one ? readingOf(t) : undefined;
        if (reading) slot.reading = reading;
        if (skipped) slot.skipped = true;
        slots.push(slot);
        if (!suggestions.length && !skipped && t.cls !== "number") {
          gaps.push({ word: slot.text, lemma: slot.lemma, cls: slot.cls, tried: [...new Set([t.lemma, t.normal, slot.lemma])] });
        }
        i = end;
      }
      spellHookPhrases(slots);
      const detectors = detectClause(clause.features).flatMap((d) => filterDetector(data, d, stage) ?? []);
      addExamples(data, detectors, []);
      clauses.push({ text: clause.text, features: clause.features, detectors, slots });
      outer.push(...terms);
    }
    const sentenceSlots = clauses.slice(sentenceStart).flatMap((c) => c.slots);
    spellReaches(data, sentenceSlots);
    spellSakes(data, sentenceSlots, clauses.slice(sentenceStart).map((c) => c.text).join(" "));
  }
  return { clauses, gaps, ...(stage ? { stage } : {}) };
}

/** The sections a suggestion links: its own, a detector's or route's list, or a root's overlay anchor and role letter. */
export function suggestionLinks(s: Suggestion): string[] {
  if (s.kind === "job" || s.kind === "entry" || s.kind === "role" || s.kind === "live") return [s.link];
  if (s.kind === "detector" || s.kind === "class") return s.links;
  return [s.anchor, s.roleLink].filter((l): l is string => !!l);
}

/** The best suggestion's tier for a slot: `gap` when there is none. */
export function slotTier(slot: Slot): Tier | "skip" {
  if (slot.skipped) return "skip";
  const tiers = new Set<Tier>(slot.suggestions.map((s) => s.tier));
  return TIERS.find((t) => tiers.has(t)) ?? "gap";
}
