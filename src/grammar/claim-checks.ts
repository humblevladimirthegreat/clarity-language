// What keeps the claims of a sentence as wide as the sentence (grammar-tables.md#claims), checked on the words their
// fills find and never on a page: every form the sentence names is tried or in a frame, a sentence that says *any*,
// *every*, *all*, *each*, *no* or *other* of a group has a fill of that group (word-groups.ts), and what narrows a group
// is in the sentence: its words quoted, or its forms named in backticks. `sentenceProblems` gives all of it.
import { claimOptions, fillTries, framesOf, isTried, picksOf, spelledFrame, wordsIn, wordsOnEndings, type TriedClaim } from "./claims.js";
import { frameWord, isGroupPick, wordsFor, type KindOptions, type PoolOptions } from "./claim-words.js";
import { normalizeQuote } from "./cites.js";
import { memberJobs } from "../forms/set-jobs.js";
import { endingPattern } from "../forms/word-endings.js";
import { formatNumberGroup } from "../parse/morph-gloss-tables.js";
import type { LexWord } from "../parse/types.js";
import type { Claim, GroupId, GroupPick, WordGroup, WordPick } from "./types.js";
import { NO_GROUP, NO_GROUP_NOUNS, WORD_GROUPS } from "./word-groups.js";

/** The forms a sentence names in backticks, by word, a sound between slashes (`/z/`) by its letter; a span of marks alone names none, nor does the capital that stands for any item of a pattern (`A xel B`), since Ageben has no capitals. */
function formsNamed(sentence: string): string[] {
  const spans = [...sentence.replace(/\{data-form=[^}]*\}/g, "").matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
  const forms = spans.flatMap(wordsIn).map((form) => form.replace(/^\/(.+)\/$/, (_, sound: string) => sound.replace("ɡ", "g")));
  return [...new Set(forms)].filter((form) => /[\p{Ll}\d]/u.test(form));
}

/** Part of a word written alone: a vowel run (`ua`), or a letter, `bl` or `gl` with or without one (`x`, `mo`, `the`). */
const PART = /^(?:th|bl|gl|[^aeiou])?[aeiou]*$/;

/** A word less its role letter, which stands before a vowel or before the `r` of a number body (`rawaxazulam` of `zrawaxazulam`). */
const bareOf = (word: string): string => word.replace(/^(?:bl|gl|th|[^aeiou])(?=r?[aeiou])/, "");

/** What a word has after its root: an ending or none, then a plural or none. */
let afterRoot: RegExp | undefined;
const endingAfterRoot = (): RegExp => (afterRoot ??= new RegExp(`^${endingPattern(memberJobs("parser.WORD_ENDING_CONSTRUCTIONS"))}?x?$`));

/** Whether a word is one a form names: the word itself, or the form is its citation or its root, with or without its ending. */
const isNamed = (word: string, form: string): boolean => word === form || bareOf(word) === form || (!PART.test(form) && bareOf(word).startsWith(form) && endingAfterRoot().test(bareOf(word).slice(form.length)));

/** Whether a word tried or in a frame holds a form the sentence names: it is the word ({@link isNamed}), its part before a hyphen, its end after a hyphen or a `…` (`-thom`, `…thom`), a {@link PART} anywhere in it, or what a seam joins to more. */
function holds(word: string, form: string): boolean {
  if (form.startsWith("-") || form.startsWith("…")) return word.endsWith(form.slice(1));
  if (form.endsWith("-")) return word.startsWith(form.slice(0, -1));
  if (PART.test(form)) return word.includes(form);
  return isNamed(word, form) || (bareOf(word).startsWith(form) && /^(?:x|th)[aeiou].*$/.test(bareOf(word).slice(form.length)));
}

/** How a group's percent and percentage points are written. */
const WRITTEN_PERCENT = { yo: "%", yu: "%*" } as const;

/** A word's number as written (`+25%` in `zradozayoxunugem`), a free number's or a numeric prefix's; a free one's with its role letter too (`#2` and `w#2` in `wrodol`), a prefix's with `xROOT` for its root too (`+exROOT` in `zrawaxolamal`), unless the seam is `mx`, which writes another number. */
function writtenNumbers(word: LexWord | undefined): string[] {
  const family = word?.family;
  const stem = family?.kind === "number" ? family.stem : family?.kind === "x" ? family.numberStem : undefined;
  if (!stem) return [];
  const number = `${stem.marker}${stem.groups.length ? stem.groups.map(({ percent, ...group }) => formatNumberGroup(group) + (percent ? WRITTEN_PERCENT[percent] : "")).join(",") : (stem.digitlessExp ?? "")}`;
  if (family?.kind === "x") return family.approx ? [number] : [number, `${number}xROOT`];
  const [role] = family?.kind === "number" ? (/^(?:bl|gl|th|[^aeiou\W\d_])/.exec(word!.raw) ?? []) : [];
  return role ? [number, role + number] : [number];
}

/** Whether a number as written is one a form names: the same, the start a `-` leaves open (`-0e-`), or a pattern whose `±` is either sign and whose capital is any number (`±0eK`, `w#N`). */
function writesForm(number: string, form: string): boolean {
  if (number === form || (form.endsWith("-") && number.startsWith(form))) return true;
  const pattern = form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace("±", "[+-]").replace(/[A-Z]/g, "-?\\d+");
  return /[±A-Z]/.test(form) && new RegExp(`^${pattern}$`).test(number);
}

/** The forms no word tried and no frame of the claims holds. */
function unheldForms(tried: readonly TriedClaim[], options: PoolOptions): string[] {
  const written = [...new Set(tried.flatMap(framesOf).map(spelledFrame).flatMap(wordsIn))];
  const numbers = (words: readonly (LexWord | undefined)[]) => new Set(words.flatMap(writtenNumbers));
  const lacks = (words: readonly string[], read: ReadonlySet<string>) => (form: string) => !words.some((word) => holds(word, form)) && ![...read].some((number) => writesForm(number, form));
  let missing = formsNamed(tried[0]!.cite.quote).filter(lacks(written, new Set()));
  if (missing.length) missing = missing.filter(lacks([], numbers(written.map((text) => frameWord(text, options.tables)))));
  if (missing.length) {
    const fills = tried.flatMap((claim) => claim.fill.flatMap((fill) => fillTries(fill, claimOptions(claim, options))).map((t) => ({ ...t, onEndings: wordsOnEndings(claim, t.text) })));
    missing = missing.filter(lacks([...new Set(fills.flatMap((t) => [...t.text.split(" "), ...t.onEndings]))], numbers(fills.flatMap((t) => t.words))));
  }
  return missing;
}

/** The words that say a sentence speaks of a whole group; the *no* of *yes/no* and *yes-or-no* is a word it mentions. */
const SAYS_GROUP = /(?<![/-])\b(?:any|every|all|each|no|other)\b/gi;
/** What may stand between one of {@link SAYS_GROUP} and the name of the group: another of them, a count, or *of the*. */
const BETWEEN = /^(?:\s+(?:any|every|all|each|no|other|one|single|two|three|four|five|six|seven|eight|nine|ten|such|of|the|these|those))*\s+/i;

/** Stands before a *no* that a sentence quotes. */
const QUOTED = "\u0001";
/** A text in italics, and in it the English word *no* as an answer: alone, or with a comma or a full stop after it (*No, at night*). */
const ITALICS = /(?<!\*)\*(?!\*)[^*]+\*(?!\*)/g;
const ANSWER_NO = /\bno(?=[*,.!?])/gi;

/** A sentence as its phrases are read: link targets, form tags and the marks of bold and italics out, a quoted *no* marked. */
const readable = (sentence: string): string => sentence.replace(ITALICS, (text) => text.replace(ANSWER_NO, `${QUOTED}$&`)).replace(/\{data-form=[^}]*\}/g, "").replace(/\]\([^)]*\)/g, "").replace(/<!--.*?-->|\[|\*+/g, "").replace(/\u0261/g, "g").replace(/\s+/g, " ");

/** Whether a text begins with a phrase, whole. */
const begins = (text: string, phrase: string): boolean => text.toLowerCase().startsWith(phrase.toLowerCase().replace(/\u0261/g, "g")) && !/^[\p{L}\d-]/u.test(text.slice(phrase.length));

/** A line of {@link NO_GROUP} that is the mark of a group alone, which stands where nothing follows it. */
const WORD_ALONE = /^(?:(?:any|every|all|each|no|other) ?)+$/;

/** One place where a sentence speaks of a group: its words, and the groups they name, none when no group, no line of NO_GROUP and no noun of NO_GROUP_NOUNS has them. */
export type GroupPhrase = { text: string; groups: GroupId[] };

const longest = (phrases: readonly string[]): number => Math.max(0, ...phrases.map((phrase) => phrase.length));

/** Each phrase of a sentence that speaks of a group of words, after *any*, *every*, *all*, *each*, *no* and *other*. Left out are one {@link NO_GROUP} lists, one whose noun is of {@link NO_GROUP_NOUNS}, unless a group's phrase is longer (*relation root* beside *relation*), and a quoted *no* with no group after it. */
export function groupPhrases(sentence: string): GroupPhrase[] {
  const text = readable(sentence);
  const out: GroupPhrase[] = [];
  let from = 0;
  for (const { index } of text.matchAll(SAYS_GROUP)) {
    if (index < from) continue;
    const rest = text.slice(index);
    const word = /^\w+/.exec(rest)![0];
    const between = BETWEEN.exec(rest.slice(word.length));
    const named = rest.slice(word.length + (between?.[0].length ?? 0));
    const alone = /^(?:\w+ )*?\w+(?=[^\w\s]|$)/.exec(rest)?.[0].toLowerCase();
    const before = rest.length - named.length;
    const noun = longest(NO_GROUP_NOUNS.flatMap((noun) => [noun, `${noun}s`]).filter((noun) => begins(named, noun)));
    const none = Math.max(longest(NO_GROUP.filter((phrase) => (WORD_ALONE.test(phrase) ? alone === phrase : begins(rest, phrase)))), noun && before + noun);
    const found = (Object.entries(WORD_GROUPS) as [GroupId, WordGroup][]).map(([id, { phrases }]) => ({ id, length: longest(phrases.filter((phrase) => begins(named, phrase))) })).filter(({ length }) => length > 0);
    const length = longest(found.map(({ length }) => ".".repeat(length)));
    if (length === 0 && text[index - 1] === QUOTED) continue;
    const end = before + length;
    if (none >= end || (none > 0 && length === 0)) {
      from = index + none;
      continue;
    }
    from = index + end;
    out.push({ text: length > 0 ? rest.slice(0, end) : rest.split(" ").slice(0, 5).join(" "), groups: found.filter((g) => g.length === length).map(({ id }) => id) });
  }
  return out;
}

/** What backs no limit of a pick: a quote that is not in the sentence, a limit with no quote that leaves a word the sentence doesn't name, and one that leaves no word out. */
function limitProblems(pick: GroupPick, quote: string, options: KindOptions): string[] {
  const { only = [], ...whole } = pick;
  const problems: string[] = [];
  const forms = formsNamed(quote);
  const named = ({ text, word }: { text: string; word: LexWord }) => forms.some((form) => isNamed(text, form) || writtenNumbers(word).some((number) => writesForm(number, form)));
  for (const limit of only) {
    const says = (what: string) => problems.push(`limits the group ${pick.group} to ${JSON.stringify(limit)}, ${what}`);
    if (limit.said !== undefined && !normalizeQuote(quote).includes(normalizeQuote(limit.said))) says(`and the sentence does not say "${limit.said}"`);
    const without = { ...whole, only: only.filter((other) => other !== limit) } as GroupPick;
    if (wordsFor(without, options).length === wordsFor(pick, options).length) says("which leaves no word out");
    else if (limit.said === undefined) {
      const unnamed = wordsFor(pick, options).filter((entry) => !named(entry));
      if (unnamed.length) says(`and neither quotes the words that say so nor leaves only forms the sentence names (${unnamed.slice(0, 3).map((w) => w.text).join(", ")})`);
    }
  }
  return problems;
}

/** What is wrong with one pick: a limit nothing backs, or a slot that is no word of the frame but a group of its own. */
function pickProblems(pick: WordPick, quote: string, options: KindOptions): string[] {
  if (isGroupPick(pick)) return limitProblems(pick, quote, options);
  const words = wordsFor(pick, options);
  return words.length > 1 ? [`fills a gap with ${JSON.stringify(pick)}, ${words.length} words: a slot stands for one word, so name a group`] : [];
}

/** Whether a sentence says that one thing takes *the same … as* another, which speaks of a group without one of {@link SAYS_GROUP}. */
const SAME_AS = /\bthe same\b.*\bas\b/i;

/** What is wrong with the claims of one sentence, taken together (file header). A sentence no tool can check is left out. */
export function sentenceProblems(claims: readonly Claim[], options: PoolOptions): string[] {
  const tried = claims.filter(isTried);
  if (tried.length === 0) return [];
  const quote = tried[0]!.cite.quote;
  const missing = unheldForms(tried, options);
  const problems = missing.length ? [`names ${missing.map((form) => `\`${form}\``).join(", ")}, which no frame holds and no word tried is`] : [];
  const picks = tried.flatMap((claim) => claim.fill.flatMap(picksOf));
  const filled = new Set(picks.filter(isGroupPick).map(({ group }) => group));
  for (const { text, groups } of groupPhrases(quote)) {
    if (groups.length === 0) problems.push(`says "${text}", which names no group: add it to a group's phrases, its noun to NO_GROUP_NOUNS or, when only this phrase names none, the phrase to NO_GROUP (src/grammar/word-groups.ts)`);
    else if (!groups.some((id) => filled.has(id))) problems.push(`says "${text}", and no fill of its claims is of the group ${groups.join(" or ")}`);
  }
  if (SAME_AS.test(readable(quote)) && filled.size === 0) problems.push("speaks of a whole group, and no fill of its claims is of a group");
  for (const claim of tried) for (const pick of claim.fill.flatMap(picksOf)) problems.push(...pickProblems(pick, quote, claimOptions(claim, options)));
  return [...new Set(problems)];
}
