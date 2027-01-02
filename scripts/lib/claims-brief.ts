// The files of `npm run grammar-rows -- --claims --brief DIR` (docs/meta/grammar-tables.md#claims-stamps, *Who compares*):
// what a reader who sees nothing else needs to compare claims with their sentences, and word groups with the phrases
// the pages call them by. sentences.md holds the claims in plain English, groups.md each group's words, the words of the
// same set it leaves out and what its phrases mean, and key.md the notation and the answers.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { stripFormTags } from "../../src/forms/form-tag.js";
import { defaultFormInventory, formOfJob, membersByJob } from "../../src/forms/inventory.js";
import type { Compared } from "../../src/grammar/claim-stamps.js";
import { anyRoots, matchesSlot, placeSlot, SPELLED_GROUPS, wordsFor, type PoolOptions, type PoolWord, type SpelledGroup } from "../../src/grammar/claim-words.js";
import { picksOf, type FiledClaim } from "../../src/grammar/claims.js";
import { roleSpellings, slotString } from "../../src/grammar/render.js";
import type { NumberBody, SetName, Slot } from "../../src/grammar/types.js";
import type { GroupPick, Place, WordSlot } from "../../src/grammar/claim-types.js";
import { invariant } from "../../src/assert.js";
import { senseFormRoot } from "../../src/lexicon-search.js";
import { headingSummaries } from "../../src/lint/agent-summaries.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import { readsSet } from "../../src/parse/slot-match.js";
import type { LexWord } from "../../src/parse/types.js";
import { tokensOf } from "./cluster-size.ts";
import { sentenceLines } from "./grammar-rows-claims.ts";

const GROUP = "group:";
const GROUPS: Readonly<Record<string, SpelledGroup>> = SPELLED_GROUPS;

/** A page as the brief looks for a phrase's section in it. */
export type BriefPage = { page: string; markdown: string };
/** A file of the brief: its name, its text, and what the line printed for it says it holds. */
export type BriefFile = { name: string; text: string; holds: string };

// ---- a group's words ----

/** The words a group has in one of its places. */
const wordsIn = (id: string, as: Place, options: PoolOptions): PoolWord[] => wordsFor({ group: id, as } as GroupPick, options);

/** The roots a word is built from; none for a hook, a join, a say word or a number. */
const rootsOf = ({ family }: LexWord): readonly string[] => (family.kind === "content" ? family.roots : family.kind === "x" ? [...family.leftRoots, ...(family.rightRoots ?? [])] : []);

/** A set's members, split by whether a group has a word of each. */
type SetSplit = { set: string; held: string[]; left: string[] };

/** A set's members, each as its job and its spelling, split by whether a group holds it. */
function splitSet(set: string, tables: ClassifyTables, holds: (job: string, form: string) => boolean): SetSplit {
  const split: SetSplit = { set, held: [], left: [] };
  for (const [job, form] of Object.entries(membersByJob(tables.inventory, set))) split[holds(job, form) ? "held" : "left"].push(`${job} \`${form}\``);
  return split;
}

/** Which members of a set some of `words` are, as the parser reads each word. */
function splitByWords(set: string, words: readonly PoolWord[], tables: ClassifyTables): SetSplit {
  const own = words.filter(({ word }) => matchesSlot({ set } as WordSlot, word, tables));
  return splitSet(set, tables, (job) => own.some(({ word }) => matchesSlot({ set, root: job } as WordSlot, word, tables)));
}

/** The root of a set's member, without its ending and its plural mark (`aya` in `ayanx`). */
function memberRoot(form: string, { inventory }: ClassifyTables): string {
  const plural = formOfJob(inventory, "form.pluralMark", "plural");
  return senseFormRoot(form.endsWith(plural) ? form.slice(0, -plural.length) : form);
}

/** The closed sets a slot can name whose members are roots of the dictionary on an ending, and not vowels, joins or hooks. */
const rootSets = (tables: ClassifyTables): string[] =>
  Object.keys(tables.inventory.sets).filter((set) => !set.startsWith("form.") && readsSet(set as SetName) && Object.values(membersByJob(tables.inventory, set)).some((form) => tables.published.has(memberRoot(form, tables))));

/** What a closed group holds, and what it leaves out of the same set, a line each. */
export type GroupWords = { held: string[]; left: string[] };

const NOTHING = "nothing";
const code = (texts: readonly string[]): string => texts.map((text) => `\`${text}\``).join(" ");
const setLines = (splits: readonly SetSplit[], side: "held" | "left"): string[] => splits.filter((split) => split[side].length).map((split) => `${split.set}: ${split[side].join(", ")}`);

/**
 * Every word or root of a closed group, and what it leaves out of the same set; undefined for an open group, one that
 * takes any root, any name or numbers. *The same set* is the slot's own; for a slot that lists roots or overlay kinds,
 * every closed set of roots; for other words with roots, the sets those are in; and for words with none (hooks, say
 * words), the words of the same kind in the same places.
 */
export function groupWords(id: string, options: PoolOptions): GroupWords | undefined {
  const { tables } = options;
  const { pick, places } = GROUPS[id]!;
  const words = places.flatMap((place) => wordsIn(id, place, options));
  const open = anyRoots(tables);
  // A group of prefixed words has none until a claim names a root.
  if (!words.length || words.some(({ word }) => word.family.kind === "number" || rootsOf(word).some((root) => open.has(root)))) return undefined;
  if (pick.set !== undefined) {
    const split = [splitByWords(pick.set, words, tables)];
    return { held: setLines(split, "held"), left: setLines(split, "left") };
  }
  if (words.every(({ word }) => rootsOf(word).length === 0)) {
    const own = new Set(words.map(({ text }) => text));
    const families = [...new Set(words.map(({ word }) => word.family.kind))];
    const kin = pick.kind === undefined ? { family: families } : { kind: pick.kind };
    const left = new Set(places.flatMap((place) => wordsFor({ ...kin, ...placeSlot(place) } as WordSlot, options)).map(({ text }) => text)).difference(own);
    return { held: [code([...own])], left: left.size ? [code([...left])] : [] };
  }
  // A slot that lists roots takes each on every ending, so a set's member is in the group when its root is.
  const roots = new Set(words.flatMap(({ word }) => rootsOf(word)));
  const splits = rootSets(tables).map((set) => (pick.roots === undefined ? splitByWords(set, words, tables) : splitSet(set, tables, (_, form) => roots.has(memberRoot(form, tables)))));
  const inSets = splits.filter(({ held }) => held.length);
  if (pick.roots !== undefined) {
    const known = new Set(inSets.flatMap(({ set }) => Object.values(membersByJob(tables.inventory, set)).map((form) => memberRoot(form, tables))));
    if (!roots.isSubsetOf(known)) {
      const said = (root: string): string => {
        const row = tables.published.get(root);
        invariant(row, `the group ${id} has a root that is no published one: ${root}`);
        return `\`${root}\` ${row.concrete}${row.abstract ? ` / ${row.abstract}` : ""}`;
      };
      return { held: [[...roots].map(said).join(", ")], left: ["not known: the slot lists its roots itself, and no closed set holds them all"] };
    }
  }
  const listed = (pick.roots ?? pick.overlayKind) !== undefined && pick.kind === undefined;
  return { held: setLines(inSets, "held"), left: setLines(listed ? splits : inSets, "left") };
}

// ---- the sections that define a phrase ----

/** A section that defines a phrase: its anchor, its heading and its agent summary. */
type Section = { anchor: string; title: string; summary: string };

/** A group's phrases, a plural beside its singular counted as one. */
const phrasesOf = ({ phrases }: SpelledGroup): string[] => phrases.filter((phrase) => !phrases.some((other) => phrase === `${other}s` || phrase === `${other}es`));

/** The sections with an agent summary whose heading holds the phrase as whole words, in the singular or the plural. */
function sectionsOf(phrase: string, sections: readonly Section[]): Section[] {
  const words = new RegExp(`(?<![\\w-])${RegExp.escape(phrase.replaceAll("`", ""))}(?:e?s)?(?![\\w-])`, "i");
  return sections.filter(({ title }) => words.test(title));
}

// ---- the files ----

/** A place as the groups file names it, with the letter a word has there. */
function placeText(place: Place): string {
  if (place === "bare") return "with no role letter";
  if (place === "hosted") return "`bl-`";
  if (place === "beforeNoun") return "`gl-`";
  return `\`/${roleSpellings([place])[0]}/\``;
}

/** How many words of each place a group shows. */
const EXAMPLES = 3;

function groupText(id: string, at: number, options: PoolOptions, sections: readonly Section[]): string {
  const group = GROUPS[id]!;
  const { phrases, places, pick, except = [] } = group;
  const words = groupWords(id, options);
  const shared = Object.entries(GROUPS).filter(([other, { phrases: theirs }]) => other !== id && theirs.some((phrase) => phrases.includes(phrase)));
  const examples = (place: Place): string => {
    const some = wordsIn(id, place, options).slice(0, EXAMPLES).map(({ text }) => text);
    return `${placeText(place)}${some.length ? `, such as ${code(some)}` : ""}`;
  };
  const block = (title: string, lines: readonly string[]): string[] => [`- ${title}`, ...(lines.length ? lines : [NOTHING]).map((line) => `  - ${line}`)];
  const own = phrasesOf(group).map((phrase) => ({ phrase, found: sectionsOf(phrase, sections) }));
  return [
    `## ${at}. ${GROUP}${id}`,
    "",
    `- Phrases: ${phrases.map((phrase) => `*${phrase}*`).join(", ")}`,
    ...block("Places:", places.map(examples)),
    `- Slot: (${slotString(pick as Slot)})`,
    ...(except.length ? block("Except:", except.map((slot) => `(${slotString(slot as Slot)})`)) : []),
    ...shared.map(([other, { phrases: theirs, pick: slot }]) => `- ${theirs.filter((phrase) => phrases.includes(phrase)).map((phrase) => `*${phrase}*`).join(", ")} may mean ${GROUP}${other} too: (${slotString(slot as Slot)})`),
    ...(words ? [...block("Every word or root in it:", words.held), ...block("Left out of the same set:", words.left)] : ["- An open group: it takes every word its slot fits."]),
    ...block("Sections that define its phrases, their summaries below:", own.filter(({ found }) => found.length).map(({ phrase, found }) => `*${phrase}*: ${found.map(({ anchor }) => anchor).join(", ")}`)),
  ].join("\n");
}

function groupsFile(ids: readonly string[], options: PoolOptions, pages: readonly BriefPage[]): BriefFile {
  const sections = pages.flatMap(({ page, markdown }) => headingSummaries(markdown).flatMap(({ heading, text }): Section[] => (text === undefined ? [] : [{ anchor: `${page}#${heading.id}`, title: heading.title, summary: text }])));
  const phrases = [...new Set(ids.flatMap((id) => phrasesOf(GROUPS[id]!)))];
  const used = new Set(phrases.flatMap((phrase) => sectionsOf(phrase, sections)));
  const missing = phrases.filter((phrase) => sectionsOf(phrase, sections).length === 0);
  const text = [
    "# Word groups",
    ...ids.map((id, i) => groupText(id, i + 1, options, sections)),
    "# Summaries of the sections",
    ...sections.filter((section) => used.has(section)).map(({ anchor, title, summary }) => `## ${anchor}\n\n${title}: ${summary}`),
    "# Phrases with no section",
    missing.length ? missing.map((phrase) => `- *${phrase}*, of ${ids.filter((id) => GROUPS[id]!.phrases.includes(phrase)).map((id) => `${GROUP}${id}`).join(", ")}`).join("\n") : "None.",
  ].join("\n\n");
  return { name: "groups.md", text: `${text}\n`, holds: `${ids.length} group(s), ${missing.length} phrase(s) with no section` };
}

function sentencesFile(sentences: readonly Compared[], read: (claim: FiledClaim) => string): BriefFile {
  const lines = sentences.map(({ of, claims }, i) => `${i + 1}. ${sentenceLines({ anchor: of, text: stripFormTags(claims[0]!.claim.cite.quote), claims, rows: [] }, read)}`);
  return { name: "sentences.md", text: `${["# Sentences and their claims", ...lines].join("\n\n")}\n`, holds: `${sentences.length} sentence(s)` };
}

/** What each field of a slot says, as `slotString` and `bodyString` write it. Every field is here, since a claim's limit may use any. */
export const SLOT_KEY = {
  roles: "`z`, `d`, `b` …: the word has that role letter",
  kind: "`hook`, `standIn`, `linker`: a word of that kind",
  notKind: "`not KIND`: a word of any other kind",
  root: "`root X`: the word's root is X, or in a set, the member with that job",
  roots: "`root X|Y`: the word's root is one of these, or in a set, a member with one of these jobs",
  bracket: "`span X`: a written span that opens with that bracket",
  vowels: "`vowels X|Y`: the hook has one of these vowels, by name",
  set: "`{SET}`: a member of that closed set",
  notSet: "`!{SET}`: no member of that closed set",
  family: "`family X|Y`: what the word is built from: `content` one root, `x` two parts with a seam between them (a compound, a role compound, a sake word), `number` a number word, `joinMarker` a join, `say` a say word, `tag` a tag pronoun (`zwal`)",
  reading: "`reading X`: how the dictionary reads it: `ordinary` a plain root, `sake` a sake, `ability` an ability word, `join` a join, `restrictor` a restrictor, `number` a number word, `greeting` a name as you say it for hello or goodbye, alone or with the stance vowel that says how long you can talk (`azozoxan`)",
  overlayKind: "`overlay X|Y`: a root with a fixed job of one of these kinds",
  holderKind: "`holder on X`: a word of that kind with a person joined on, whose it is",
  answer: "`answer X|Y`: a say word with one of these answers",
  reach: "`reach X|Y`: a say word with one of these vowels right after its `w`",
  endings: "`-l|m|n`: one of these endings",
  notEndings: "`!-ln`: none of these endings",
  plural: "`plural`: with the plural `-x`; `!plural`: without it",
  pinned: "`pinned`: a resume pinned to one sense, on `-rl` or `-rm`; `!pinned`: no such word, so that `-r` is plain `-r`",
  seam: "`+x`: a person joined on, whose it is; `+th`: a side, and whose facing it is measured from; `+lx`, `+mx`, `+rx`: a hook joined on before a join",
  landmark: "`landmark`: a side of a landmark, by the landmark's own front",
  leftRoots: "`left X|Y`: one of these roots before the seam",
  rightRoots: "`right X|Y`: one of these roots after the seam",
  stanceVowel: "`stance X|Y`: one of these vowels after the seam; `stance 0 letters`: none",
  horizon: "`horizon`: a sake word with a feeling's urge on it; `!horizon`: one without",
  pointerVowel: "`pointer X|Y`: a role pointer with one of these vowels",
  part: "`part X|Y`: a role letter inside the word, as in a role compound",
  tagVowels: "`1 tag`, `2 tags`: a tag pronoun with so many tags",
  body: "`body(…)`: with a number whose parts are in the parentheses",
  bl: "`bl`: a word with `bl-`",
  notBl: "`!bl`: one without it",
  gl: "`gl`: a word with `gl-`",
  notGl: "`!gl`: one without it",
} as const satisfies Record<Exclude<keyof Slot, "unit" | "hosts" | "job">, string>;

/** What each part of a number's `body(…)` says. */
export const BODY_KEY = {
  markers: "`markers X|Y`: it starts with one of these markers",
  digits: "`digits 1..`: how many digits it has, at least and at most",
  tails: "`tails X|Y`: it ends in one of these with no digits after; `tails none`: in none",
  notTails: "`!tails X|Y`: it ends in none of these",
  value: "`value 5..`: its value, at least and at most",
  plain: "`plain`: digits alone, with no exponent, point or percent",
  special: "`special`: no digits and one of the tails",
  decimal: "`decimal`: with a decimal point",
  percent: "`percent`: with a percent",
  percentPoints: "`percentPoints`: with percentage points",
  percentGroups: "`percentGroups 1..`: how many of its groups have a percent",
  percentNotLast: "`percentNotLast`: a group before the last has a percent",
  groups: "`groups`: two or more groups of digits",
  groupCount: "`groups ..0`: how many groups of digits, at least and at most",
  sign: "`sign +|-`: with one of these signs",
  exponent: "`exponent`: with an exponent that has digits of its own",
  digit: "`digit ..0`: the value of its whole digits, at least and at most",
} as const satisfies Record<keyof NumberBody, string>;

/** What the key leaves unexplained of the slots of every word group and of `claims`, each once: a field of a slot or of its `body`, and a value of `family` or `reading`, each after the key it is missing from. */
export function keyGaps(claims: readonly FiledClaim[]): string[] {
  const slots = [
    ...Object.values(GROUPS).flatMap(({ pick, except = [] }) => [pick, ...except]),
    ...claims.flatMap(({ claim }) => ("fill" in claim ? claim.fill.flatMap(picksOf) : [])).flatMap((pick) => ("group" in pick ? (pick.only ?? []) : [pick])),
  ] as (Slot & { said?: string })[];
  const gaps = slots.flatMap(({ said: _, body = {}, ...slot }) => [
    ...Object.keys(slot).filter((field) => !(field in SLOT_KEY)).map((field) => `SLOT_KEY: ${field}`),
    ...Object.keys(body).filter((field) => !(field in BODY_KEY)).map((field) => `BODY_KEY: ${field}`),
    ...(["family", "reading"] as const).flatMap((field) => [slot[field] ?? []].flat().filter((value) => !SLOT_KEY[field]?.includes(`\`${value}\``)).map((value) => `SLOT_KEY.${field}: ${value}`)),
  ]);
  return [...new Set(gaps)];
}

/** The members of a form set, each as its spelling and its name. */
const members = (set: string): string => Object.entries(membersByJob(defaultFormInventory(), set)).map(([job, form]) => `\`${form}\` ${job}`).join(", "); // default inventory: the reader compares the tree's own spellings

const list = (items: readonly string[]): string => items.map((item) => `- ${item}`).join("\n");

function keyFile(): BriefFile {
  const text = [
    "# Key",
    "Each sentence of a page has claims, which say what a tool tries of it. Each word group says which words a claim tries when a page writes one of its phrases (*any noun*). You did not write them. Say whether each says what the page says, from these files alone.",
    "## Your answers",
    "Give one for each number of sentences.md and groups.md. For a sentence, weigh all its claims together. For a group, read *the claim* as *the group*, and weigh its words and what it leaves out against what the page means by its phrases.",
    list(["*the same*", "*the claim says less*: the sentence speaks of words or cases that no claim tries", "*the claim says more*: a claim tries words or cases that the sentence does not speak of", "*they say different things*"]),
    "For every answer but *the same*, give the words that differ.",
    "## A sentence",
    list([
      "Its section comes first, then the sentence, then each claim, after the file it is in.",
      "`…` is a gap, and the words named are tried in it one at a time. A gap that stands twice takes the same word, and `…-r` takes that word with the ending after the hyphen in place of its own.",
      "*every NOUN under `/z/`*: every word of the group with that phrase, after that role letter. *as a `bl-` word* and *as a `gl-` word* say the same of those two.",
      "*limited to \"WORDS\" (SLOT)*: only the words the slot fits, because the sentence says WORDS.",
      "*the one word SLOT*: a single word, which the slot picks out.",
      "*refuses … by `ID`* and *Left out: words that `ID` refuses*: the rule of that name refuses them.",
      "*refuses … since `WORD` is no word*: no word has such a shape, so the parser refuses it wherever it stands. *since the dictionary lacks `WORD`*: the shape is a word's, and the dictionary has no such word. Every other word there is a word, and a `…` in WORD is the gap.",
      "*N tried, such as …*: how many words were tried, with examples. Words that differ only in an ordinary root count once.",
      "*Not tried: …*: a part of the sentence that no tool can check, and why. That part counts as said.",
      "*False today, and waits for the user: …*: the claim is right about the sentence, and the tool does not agree yet.",
    ]),
    "## A slot",
    "A slot says which words fit, and a word fits when every part holds. `|` is *or*, and `*` alone is every word. *Except* gives slots whose words are taken out.",
    list(Object.values(SLOT_KEY)),
    "Inside `body(…)`:",
    list(Object.values(BODY_KEY)),
    "## Letters",
    list([
      `Role letters: ${members("form.roleLetter")}`,
      `Endings: ${members("parser.WORD_ENDING_CONSTRUCTIONS")}`,
      `Vowels, two together by both their names: ${members("form.vowelSeries")}`,
      `Number markers: ${members("form.numberMarker")}`,
      `Number tails and parts: ${members("form.numberWord")}`,
    ]),
  ].join("\n\n");
  return { name: "key.md", text: `${text}\n`, holds: "the notation and the answers" };
}

/** The file of a brief that `--confirm-claims --brief` reads: what each sentence and group was when the brief was written. The reader does not need it. */
export const COMPARED_FILE = "compared.json";
/** A sentence or group a brief lists, by the hash its stamp would have. */
export type Briefed = Pick<Compared, "of" | "hash" | "says">;

/** What the brief in `dir` lists; throws when it holds no list. */
export function readBriefed(dir: string): Briefed[] {
  const read: unknown = JSON.parse(readFileSync(join(dir, COMPARED_FILE), "utf8"));
  invariant(Array.isArray(read) && read.every((item) => [item?.of, item?.hash, item?.says].every((field) => typeof field === "string")), `${join(dir, COMPARED_FILE)} is no list of a brief`);
  return read as Briefed[];
}

/** The files for what is to be compared; `pages` are searched for the sections that define the groups' phrases. */
export function briefFiles(compared: readonly Compared[], read: (claim: FiledClaim) => string, options: PoolOptions, pages: readonly BriefPage[]): BriefFile[] {
  const isGroup = ({ of }: Compared): boolean => of.startsWith(GROUP);
  const listed: BriefFile = { name: COMPARED_FILE, text: `${JSON.stringify(compared.map(({ of, hash, says }): Briefed => ({ of, hash, says })), null, 1)}\n`, holds: "for --confirm-claims --brief, not for the reader" };
  return [sentencesFile(compared.filter((c) => !isGroup(c)), read), groupsFile(compared.filter(isGroup).map(({ of }) => of.slice(GROUP.length)), options, pages), keyFile(), listed];
}

/** Writes the files into `dir`, made when it is missing; a line for each. */
export function writeBrief(dir: string, files: readonly BriefFile[]): string[] {
  mkdirSync(dir, { recursive: true });
  return files.map(({ name, text, holds }) => {
    const path = join(dir, name);
    writeFileSync(path, text);
    return `${path}: ${holds}, ~${tokensOf(text)}t`;
  });
}
