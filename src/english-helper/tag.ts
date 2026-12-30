/**
 * English tagging for the English helper: sentences and clauses, each word's lemma and word
 * class in context, and the clause features the detectors read. The only module that touches
 * the NLP library (compromise); everything else sees these types, so swapping the library
 * changes this file and the tests that pin its output.
 *
 * A reading can be forced with a suffix: `saw/n`, `saw/v`, `light/adj`, `fast/adv`.
 */
import nlp from "compromise";

type Doc = ReturnType<typeof nlp>;

/** A one-word document read as `tag` (compromise's `tag()` returns the untyped base view). */
function taggedAs(word: string, tag: string): Doc {
  const doc = nlp(word);
  doc.tag(tag);
  return doc;
}

export const WORD_CLASSES = [
  "noun",
  "verb",
  "adjective",
  "adverb",
  "pronoun",
  "determiner",
  "preposition",
  "conjunction",
  "modal",
  "auxiliary",
  "number",
  "question",
  "negative",
  "other",
] as const;
export type WordClass = (typeof WORD_CLASSES)[number];

/** One tagged English word: its lemma and word class in context, and the marks the detectors read. */
export type TaggedTerm = {
  /** The word as written (after contractions are expanded). */
  text: string;
  /** Lowercase, punctuation stripped. */
  normal: string;
  /** Dictionary form in context (`went` → `go`, `children` → `child`). */
  lemma: string;
  /** The word class in context, after the helper's own corrections to the tagger. */
  cls: WordClass;
  /** The library's own tags, for display and tests. */
  tags: string[];
  plural?: boolean;
  possessive?: boolean;
  /** A capitalized name: tagged proper, or capitalized mid-sentence. */
  proper?: boolean;
  /** The sentence's first word, so its capital says nothing. */
  initial?: boolean;
  /** The reading came from a `word/n` suffix, not the tagger. */
  forced?: boolean;
  /** Verbs: `past` or `present`, read off this word alone (the clause's future is in `ClauseFeatures`). */
  tense?: "past" | "present";
  /** Verbs and adjectives used as nouns: `-ing`, `-ed` participle, or `-er` doer shape. */
  shape?: "ing" | "ed" | "or";
  /** An *-ing* noun or adjective: the verb under it (*lying* → *lie*), when that is a known verb. */
  verb?: string;
  /** Numbers: the whole amount (*three*, *3* → 3; *twenty five* → 25; *third* → 3 with `ordinal`). */
  value?: number;
  ordinal?: boolean;
  /** A number written as a percent (*30%*, *thirty percent*): `value` is the figure before the sign, 30. */
  percent?: boolean;
  /** A number of percentage points (*five percentage points*): `value` is the number of points. */
  points?: boolean;
};

/** What the clause's verbs say as a whole: tense, aspect, modals, negation, and question. */
export type ClauseFeatures = {
  /** The first verb's tense; `future` when a modal is *will* or *shall*. */
  tense?: "past" | "present" | "future";
  perfect?: boolean;
  progressive?: boolean;
  /** The clause has *used to* + verb. */
  usedTo?: boolean;
  /** Modal verbs in the clause (`can`, `could`, `must`, …), lowercase. */
  modals: string[];
  negated: boolean;
  question: boolean;
};

export type TaggedClause = { text: string; terms: TaggedTerm[]; features: ClauseFeatures };
export type TaggedSentence = { text: string; clauses: TaggedClause[] };

const FORCE_SUFFIX = /([\p{L}'’-]+)\/(n|v|adj|adv)\b/gu;
const FORCE_TAG = { n: "Noun", v: "Verb", adj: "Adjective", adv: "Adverb" } as const;
const FORCE_CLASS = { n: "noun", v: "verb", adj: "adjective", adv: "adverb" } as const;
const NEGATIVES = new Set(["not", "never", "no", "nobody", "nothing", "nowhere", "none", "neither", "nor"]);
const MODALS = new Set(["can", "could", "may", "might", "must", "shall", "should", "will", "would", "ought"]);
/** Prepositions the library tags as adjectives (*aboard the train*, *underneath the table*). */
const PREPOSITIONS = new Set(["aboard", "underneath", "beneath"]);
const POSSESSIVE_PRONOUNS = new Set(["my", "your", "his", "her", "its", "our", "their", "mine", "yours", "hers", "ours", "theirs"]);

const model = (nlp.world() as { model: unknown }).model as { one: { lexicon: Record<string, string> }; two: { switches: Record<string, string> } };

/** A known English verb: the library's lexicon lists it as one, or as a noun / verb switch (*walk*). */
function isVerb(word: string): boolean {
  return model.one.lexicon[word] === "Infinitive" || (model.two.switches[word] ?? "").includes("Verb");
}

/** Doer nouns with no *-er* / *-or* under them. */
const IRREGULAR_DOERS: Readonly<Record<string, string>> = { liar: "misstate", beggar: "beg" };

/** *lying* → *lie*, *walking* → *walk*; undefined when no known verb is under the *-ing*. */
function ingVerb(word: string): string | undefined {
  if (!/..ing$/.test(word)) return undefined;
  const verb = taggedAs(word, "Verb").verbs().toInfinitive().text().toLowerCase();
  return verb && verb !== word && isVerb(verb) ? verb : undefined;
}

/**
 * *teacher* → *teach*, *writer* → *write*, *runner* → *run*, *actor* → *act*; undefined when
 * no verb is under the *-er* / *-or*.
 */
export function doerVerb(noun: string): string | undefined {
  if (IRREGULAR_DOERS[noun]) return IRREGULAR_DOERS[noun];
  if (!/[^aeiou](er|or)$/.test(noun) || noun.length < 5) return undefined;
  const base = noun.slice(0, -2);
  const candidates = [base, `${base}e`, ...(/(.)\1$/.test(base) ? [base.slice(0, -1)] : [])];
  return candidates.find(isVerb);
}

type JsonTerm = { id: string; text: string; normal: string; root?: string; tags: string[]; pre?: string; post?: string };

function classOf(t: JsonTerm): WordClass {
  const has = (tag: string) => t.tags.includes(tag);
  if (NEGATIVES.has(t.normal) || (has("Negative") && !t.normal)) return "negative";
  if (has("QuestionWord")) return "question";
  if (has("Modal") || (MODALS.has(t.normal) && has("Verb"))) return "modal";
  if (has("Auxiliary") || has("Copula")) return "auxiliary";
  if (has("Pronoun") || POSSESSIVE_PRONOUNS.has(t.normal)) return "pronoun";
  if (has("Value") || has("Cardinal") || has("Ordinal")) return "number";
  if (has("Determiner")) return "determiner";
  if (has("Preposition") || PREPOSITIONS.has(t.normal)) return "preposition";
  if (has("Conjunction")) return "conjunction";
  if (has("Verb")) return "verb";
  if (has("Adjective")) return "adjective";
  if (has("Adverb")) return "adverb";
  if (has("Noun") || has("Date")) return "noun";
  return "other";
}

/** Lemma for a forced reading: the tagger's own lemma may belong to the other part of speech. */
function forcedLemma(word: string, kind: keyof typeof FORCE_TAG): string {
  if (kind === "n") return taggedAs(word, "Noun").nouns().toSingular().text().toLowerCase() || word.toLowerCase();
  if (kind === "v") return taggedAs(word, "Verb").verbs().toInfinitive().text().toLowerCase() || word.toLowerCase();
  return word.toLowerCase();
}

function shapeOf(term: JsonTerm, cls: WordClass): TaggedTerm["shape"] {
  const n = term.normal;
  if (cls === "noun" && doerVerb((term.root ?? n).toLowerCase())) return "or";
  if ((cls === "noun" || cls === "adjective") && n.endsWith("ing") && term.tags.includes("Gerund")) return "ing";
  if (cls === "adjective" && /ed$/.test(n) && term.root && term.root !== n) return "ed";
  return undefined;
}

function toTerm(t: JsonTerm, input: string, initial: boolean): TaggedTerm {
  const cls = classOf(t);
  const normal = t.normal.replace(/['’]s$/, "");
  let lemma = (t.root ?? normal).toLowerCase().replace(/['’]s$/, "");
  // compromise leaves some participles without a root (*seen*); conjugate them back.
  if (cls === "verb" && lemma === normal && !t.tags.includes("Infinitive")) lemma = taggedAs(normal, "Verb").verbs().toInfinitive().text().toLowerCase() || lemma;
  // Nor some plural nouns (a sentence-first *Cats*); singularize them.
  if (cls === "noun" && lemma === normal && t.tags.includes("Plural")) lemma = taggedAs(normal, "Noun").nouns().toSingular().text().toLowerCase() || lemma;
  const term: TaggedTerm = { text: t.text, normal, lemma, cls, tags: t.tags };
  if (initial) term.initial = true;
  if (t.tags.includes("Plural")) term.plural = true;
  if (t.tags.includes("Possessive")) term.possessive = true;
  // A name is written capitalized: compromise reads some lowercase nouns as surnames (*walker*).
  // Mid-sentence, a capital is enough; sentence-first, the analyzer decides (it knows the lexicon).
  if (/^\p{Lu}/u.test(t.text) && input.includes(t.text) && (t.tags.includes("ProperNoun") || (!initial && cls === "noun"))) term.proper = true;
  if (t.tags.includes("PastTense")) term.tense = "past";
  else if (t.tags.includes("PresentTense")) term.tense = "present";
  const shape = shapeOf(t, cls);
  if (shape) term.shape = shape;
  const verb = cls === "noun" || cls === "adjective" ? ingVerb(normal) : undefined;
  if (verb) term.verb = verb;
  if (cls === "number") {
    const value = (nlp(t.text).numbers().get() as unknown[])[0];
    if (typeof value === "number") term.value = value;
    if (t.tags.includes("Ordinal")) term.ordinal = true;
    if (t.tags.includes("Percent")) term.percent = true;
  }
  return term;
}

function features(clause: Doc, terms: TaggedTerm[], sentenceIsQuestion: boolean): ClauseFeatures {
  const f: ClauseFeatures = { modals: [], negated: terms.some((t) => t.cls === "negative"), question: sentenceIsQuestion };
  for (const t of terms) if (t.cls === "modal" && !f.modals.includes(t.normal)) f.modals.push(t.normal);
  if (clause.has("used to #Verb")) f.usedTo = true;
  for (const v of clause.verbs().json() as { verb: { grammar: { tense?: string; form?: string; progressive?: boolean }; negative?: boolean } }[]) {
    const g = v.verb.grammar;
    if (v.verb.negative) f.negated = true;
    if (!f.tense && g.tense) f.tense = g.tense === "PastTense" ? "past" : g.tense === "FutureTense" ? "future" : "present";
    if (g.form?.includes("perfect")) f.perfect = true;
    if (g.progressive || g.form?.includes("progressive")) f.progressive = true;
  }
  if (f.modals.includes("will") || f.modals.includes("shall")) f.tense = "future";
  return f;
}

/** Words that can open the clause's subject noun phrase (*the old cat*, *my two friends*). */
const NP_LEAD = new Set<WordClass>(["determiner", "adjective", "number", "pronoun"]);
const SUBJECT_PRONOUNS = new Set(["i", "you", "he", "she", "it", "we", "they", "who", "someone", "everyone", "nobody", "somebody", "everybody"]);

/**
 * A noun / verb word between its subject and *to* + verb is the verb (*Ahelan wishes to sing*):
 * the library reads some of them as plural nouns. The subject is a noun the clause opens with
 * (after determiners, adjectives, numbers or a possessive: *the cat*, *my friend*), or a subject
 * pronoun, with adverbs skipped (*Ahelan often wishes to sing*). A determiner or possessive right
 * before the word keeps the noun (*the wishes to sing*, *my plans to leave*).
 */
function verbBeforeTo(terms: TaggedTerm[]): void {
  terms.forEach((term, i) => {
    if (term.cls !== "noun" || term.forced || term.proper || terms[i + 1]?.normal !== "to" || terms[i + 2]?.cls !== "verb") return;
    let j = i - 1;
    while (j >= 0 && terms[j]!.cls === "adverb") j--;
    const subject = terms[j];
    if (!subject || subject.possessive) return;
    const nounPhrase = subject.cls === "noun" && terms.slice(0, j).every((t) => NP_LEAD.has(t.cls) && !(t.cls === "pronoun" && !POSSESSIVE_PRONOUNS.has(t.normal)));
    const isSubject = nounPhrase || (subject.cls === "pronoun" && SUBJECT_PRONOUNS.has(subject.normal));
    if (!isSubject) return;
    const lemma = forcedLemma(term.text, "v");
    if (!isVerb(lemma)) return;
    Object.assign(term, { cls: "verb", lemma, tense: "present" });
    delete term.plural;
    delete term.shape;
  });
}

/** Words that count the noun after them (*five or more cats*, *fewer dogs*). */
const AMOUNT_WORDS = new Set(["more", "less", "fewer", "many", "several"]);

/**
 * A verb word after a count or an amount word, with a verb after it, is a plural noun
 * (*seven or more birds sing*): the library reads some of them as verbs.
 */
function nounAfterAmount(terms: TaggedTerm[]): void {
  terms.forEach((term, i) => {
    const prev = terms[i - 1];
    const next = terms[i + 1];
    if (term.cls !== "verb" || term.forced || !prev || !next || !/s$/.test(term.normal)) return;
    if (prev.cls !== "number" && !AMOUNT_WORDS.has(prev.normal)) return;
    if (next.cls !== "verb" && next.cls !== "modal" && next.cls !== "auxiliary") return;
    const lemma = taggedAs(term.normal, "Noun").nouns().toSingular().text().toLowerCase() || term.normal;
    Object.assign(term, { cls: "noun", lemma, plural: true });
    delete term.tense;
  });
}

/**
 * An amount of several number words is one word with the value of the whole (*twenty five*, *a hundred and five*).
 * The library says which words make one amount, so *two, three* stays two. A fraction (*two thirds*, *one and a half*)
 * stays apart: its rows are matched word by word. `json` runs parallel to `terms`.
 */
function joinAmounts(clause: Doc, terms: TaggedTerm[], json: readonly JsonTerm[]): void {
  const options = { terms: { id: true } } as Parameters<Doc["json"]>[0];
  const amounts = clause.numbers().json(options) as { terms: { id: string }[]; number: { num: number | null } }[];
  // Last amount first, so a splice leaves the places before it as they are.
  for (const { terms: words, number } of amounts.reverse()) {
    const start = json.findIndex((t) => t.id === words[0]?.id);
    const run = terms.slice(start, start + words.length);
    if (start < 0 || run.length < 2 || typeof number.num !== "number") continue;
    if (run.some((t) => t.cls !== "number" || t.forced || t.tags.includes("Fraction"))) continue;
    const [first, last] = [run[0]!, run[run.length - 1]!];
    const text = run.map((t, k) => (k ? (json[start + k - 1]!.post === "-" ? "-" : " ") : "") + t.text).join("");
    const normal = run.map((t) => t.normal).join(" ");
    const amount: TaggedTerm = { text, normal, lemma: normal, cls: "number", tags: last.tags, value: number.num };
    if (first.initial) amount.initial = true;
    if (last.ordinal) amount.ordinal = true;
    terms.splice(start, run.length, amount);
  }
}

/** How many words after a number say its unit, a percent (*percent*, *per cent*) or percentage points. */
function percentUnit(next: readonly TaggedTerm[]): { unit: "percent" | "points"; words: number } | undefined {
  const [a, b] = next.map((t) => t.normal);
  if ((a === "percentage" || a === "percent") && (b === "point" || b === "points")) return { unit: "points", words: 2 };
  if (a === "percent") return { unit: "percent", words: 1 };
  return a === "per" && b === "cent" ? { unit: "percent", words: 2 } : undefined;
}

/** An amount and the *percent*, *per cent* or *percentage points* after it are one word, as *30%* is. */
function joinPercents(terms: TaggedTerm[]): void {
  for (let i = 0; i < terms.length; i++) {
    const term = terms[i]!;
    if (term.cls !== "number" || term.value === undefined || term.ordinal || terms[i - 1]?.cls === "number") continue;
    const found = percentUnit(terms.slice(i + 1, i + 3));
    if (!found) continue;
    const text = [term, ...terms.splice(i + 1, found.words)].map((t) => t.text).join(" ");
    const points = found.unit === "points";
    const normal = points ? `${term.value} percentage points` : `${term.value}%`;
    Object.assign(term, { text, normal, lemma: normal, ...(points ? { points } : { percent: true }) });
    if (points) delete term.percent;
  }
}

/** Sentences → clauses → tagged words, with forced readings applied. */
export function tagEnglish(input: string): TaggedSentence[] {
  const forced: { word: string; kind: keyof typeof FORCE_TAG }[] = [];
  const text = input.replace(FORCE_SUFFIX, (_, word: string, kind: keyof typeof FORCE_TAG) => {
    forced.push({ word: word.toLowerCase(), kind });
    return word;
  });
  const doc = nlp(text);
  doc.contractions().expand();
  if (forced.length) {
    let next = 0;
    doc.terms().forEach((term) => {
      const f = forced[next];
      if (f && term.text("normal") === f.word) {
        term.tag(FORCE_TAG[f.kind]);
        next++;
      }
    });
  }
  doc.compute("root");

  const forcedQueue = [...forced];
  return doc.sentences().map((view: unknown) => {
    const sentence = view as Doc;
    const question = /\?\s*$/.test(sentence.text()) || sentence.questions().length > 0;
    let c = 0;
    const clauses = sentence.clauses().map((view: unknown) => {
      const clause = view as Doc;
      // `root` is a term option compute("root") adds; the typings predate it.
      const options = { terms: { normal: true, root: true, id: true } } as Parameters<Doc["json"]>[0];
      const json = (clause.json(options) as { terms: JsonTerm[] }[])[0]?.terms ?? [];
      const initialClause = c++ === 0;
      const words = json.filter((t) => t.normal || t.tags.includes("Negative"));
      const terms = words.map((t, i) => toTerm(t, input, initialClause && i === 0));
      for (const term of terms) {
        const f = forcedQueue[0];
        if (f && term.normal === f.word) {
          forcedQueue.shift();
          Object.assign(term, { cls: FORCE_CLASS[f.kind], lemma: forcedLemma(term.text, f.kind), forced: true });
        }
        // An expanded contraction leaves an empty term tagged Negative: *couldn't* → *could* + *not*.
        if (!term.normal && term.tags.includes("Negative")) Object.assign(term, { text: "not", normal: "not", lemma: "not", cls: "negative" });
      }
      joinAmounts(clause, terms, words);
      joinPercents(terms);
      verbBeforeTo(terms);
      nounAfterAmount(terms);
      return { text: clause.text().trim(), terms, features: features(clause, terms, question) };
    }) as TaggedClause[];
    return { text: sentence.text().trim(), clauses };
  }) as TaggedSentence[];
}

/** A cue phrase as the words the tagger would see: lowercase, contractions expanded (`can't` → `can`, `not`), a percent with its sign (`25%`). */
export function cueWords(text: string): string[] {
  const doc = nlp(text);
  doc.contractions().expand();
  return ((doc.json({ terms: { normal: true } }) as { terms: { normal: string }[] }[]).flatMap((s) => s.terms.map((t) => t.normal)))
    .map((w) => w.replace(/(?!(?<=\d)%)[^\p{L}\p{N}'’-]/gu, ""))
    .filter(Boolean);
}
