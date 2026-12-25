/**
 * Replies (the interpreter plan's replies section): every line the interpreter says starts as a morph-gloss `Draft`, is
 * spelled by gloss-inverse, and is parsed; a draft that does not parse to one tree is dropped, so the interpreter never
 * shows an unparsed line. Code never spells a root: a shape writes series glosses, or leaves glossed from a parsed word.
 *
 * Shared shapes: yes, no, cannot say, a fill answer as a fragment and as a full clause, *which one?* (a blank in the
 * ambiguous term's role, or *what is it like?* about it), a list as one role, *why* (the readings that decided, by
 * id; it carries no line), the solver's *these cannot all hold* and *giving up* (readings by id, no line), and the
 * two stops of a standing-order cascade, *I stop the loop* and *I stop at the limit* (the orders by key).
 * `checkLine` is the one-tree check every shown line passes, a host's own lines too.
 */
import { invariant } from "../assert.js";
import { namedEnglish, withLexiconClosedRoots } from "../closed-roots.js";
import { collectAmbiguity } from "../parse/ambiguity.js";
import type { ClassifyTables } from "../parse/classify.js";
import { heldCorpusParse } from "../parse/corpus-parse.js";
import { GlossSpellError } from "../forms/gloss-assemble.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { morphGlossFor, morphGlossLine } from "../parse/morph-gloss.js";
import { parseWithTables } from "../parse/parse-core.js";
import { specialPronoun } from "../parse/morph-gloss-tables.js";
import { pronounRoot } from "../parse/pronoun-parts.js";
import { isParseRejection, tryParseWord, unlessRejected } from "../parse/try-parse.js";
import { callParty, speakerId, turnPersons, youOf, type Log } from "./log.js";
import { throughAntecedent } from "./match.js";
import { allReadings } from "./read.js";
import { thing } from "./read-context.js";
import { personTerms } from "./read-reply.js";
import { isPerson, type PersonTerm } from "./steps.js";
import { name } from "./translate-helpers.js";
import type { ParseResult } from "../parse/types.js";
import type { AskedAfter } from "./evaluate.js";
import type { BlankSite, Question } from "./host.js";
import type { Reading, Term } from "./types.js";
import { claimRoleOfCodeIn, isClaimRole, type ClaimRole } from "./claim-roles.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import { frontLeaf, HOSTED, leafLabel, refront, splitLeaf } from "../forms/leaf-front.js";

/** A line before it is spelled: morph gloss and its English. */
export type Draft = { gloss: string; english: string };

export type ReplyShape = "yes" | "no" | "cannotSay" | "fillFragment" | "fillClause" | "whichOne" | "why" | "clash" | "giveUp" | "handler" | "stepRefused" | "standingLoop" | "firingCap" | "ask";

/** A line the interpreter shows: spelled and parsed. A *why* reply carries `because` and no line. */
export type Reply = {
  shape: ReplyShape;
  english: string;
  ageben?: string;
  gloss?: string;
  because?: string[];
  /** The line it was checked after: a short reply (*which one?*) does not parse without it. */
  before?: string;
};


/** A spelled line, parsed: `ok` when it reads as one tree; otherwise why not, with the parse when it read several ways. */
export type LineCheck = { ok: true; result: ParseResult } | { ok: false; why: string; result?: ParseResult };

/**
 * Parse a spelled line (with its constructions) and check that it reads as one tree. A line the interpreter or the game
 * shows is said into a conversation, after the turn it answers, so *yes* or a sentence linker may open it
 * (`ParseOptions.afterSentence`).
 */
export function checkLine(ageben: string, tables: ClassifyTables): LineCheck {
  let result: ParseResult;
  try {
    result = lineParse(ageben, tables);
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return { ok: false, why: `does not parse (${(error as Error).message.split("\n")[0]})` };
  }
  return result.ambiguity?.length ? { ok: false, why: "reads more than one way", result } : { ok: true, result };
}

/**
 * `parseWithTables(ageben, tables, { constructions: true, checkAmbiguity: true, afterSentence: true })`. A doc text
 * `corpusParse` holds is not parsed again: its held parse has its constructions, `afterSentence` changes nothing in a
 * text the parse with no options accepts, and `checkAmbiguity` only adds `ambiguity`, its own pass.
 */
function lineParse(ageben: string, tables: ClassifyTables): ParseResult {
  const held = heldCorpusParse(ageben, tables);
  if (!held) return parseWithTables(ageben, tables, { constructions: true, checkAmbiguity: true, afterSentence: true });
  return { ...held, ambiguity: withLexiconClosedRoots(tables.published, () => collectAmbiguity(ageben, tables)) };
}

/** End a spelled line with a period unless it has its own end mark. */
export const closed = (ageben: string): string => (/[.?!]$/.test(ageben) ? ageben : `${ageben}.`);

/**
 * How a draft is spelled and checked. `phrase`: no end mark (with one, a verbless phrase would be a short reply,
 * fill-ask-jobs.md#short-replies). `before`: the line the reply answers; the reply is checked after it, since a
 * verbless reply line reaches back to the sentence before and is not well formed alone.
 */
export type SpellOptions = { phrase?: boolean; before?: string };

const spelled = new WeakMap<ClassifyTables, Map<string, string | undefined>>();

/**
 * Spell a draft and parse it; undefined unless it reads as one tree. The line ends with a period (`closed`), unless
 * `phrase` is set. With `before`, the line is checked after that line (closed), and only the reply's own text is
 * returned. Made once a process for each gloss, `phrase`, `before` and tables, the inputs the result depends on: the
 * memo holds strings, so it may keep every line. A throw (a bug) is not kept.
 */
export function spell(draft: Draft, tables: ClassifyTables, options: SpellOptions = {}): string | undefined {
  let known = spelled.get(tables);
  if (!known) spelled.set(tables, (known = new Map()));
  const key = `${options.phrase ? "phrase" : "line"}\u0000${options.before?.trim() ?? ""}\u0000${draft.gloss}`;
  if (known.has(key)) return known.get(key);
  const out = spellOnce(draft.gloss, tables, options);
  known.set(key, out);
  return out;
}

/** {@link spell}, made fresh. */
function spellOnce(gloss: string, tables: ClassifyTables, options: SpellOptions): string | undefined {
  let ageben: string;
  try {
    const line = glossToAgeben(gloss, tables, bareGlossIndex(tables));
    ageben = options.phrase ? line : closed(line);
  } catch (error) {
    // A draft may name a sense no form spells; any other throw is a bug.
    if (error instanceof GlossSpellError) return undefined;
    throw error;
  }
  const checked = options.before?.trim() ? `${closed(options.before.trim())} ${ageben}` : ageben;
  return checkLine(checked, tables).ok ? ageben : undefined;
}

/** The first draft that spells and parses, as a reply of the given shape. */
export function firstReply(shape: ReplyShape, drafts: readonly Draft[], tables: ClassifyTables, options: SpellOptions = {}): Reply | undefined {
  for (const draft of drafts) {
    const ageben = spell(draft, tables, options);
    if (ageben) return { shape, english: draft.english, ageben, gloss: draft.gloss, ...(options.before?.trim() ? { before: closed(options.before.trim()) } : {}) };
  }
  return undefined;
}

// ── Shapes ──────────────────────────────────────────────────────────────────

export const yesDraft = (): Draft => ({ gloss: frontLeaf(ROLE.act, "yes"), english: "Yes." });
export const noDraft = (): Draft => ({ gloss: frontLeaf(ROLE.act, "no"), english: "No." });

/** *I don't know* (evidentiality.md#source): the speaker pronoun, knowledge, denied. */
export function cannotSayDraft(): Draft {
  return { gloss: `${speakerLeaf()} | [${frontLeaf(ROLE.verb, "knowledge")} | ${deniedVerb()}]`, english: "I can't say." };
}

/**
 * A refused step (interpreter-hosts.md#the-host): *I didn't* the step, named by its verb and the
 * referred roles whose terms give a leaf (`answerLeaf`), the speaker pronoun with the verb denied, as *I can't say*
 * is. `roles` lists the roles the step referred, and with `to` a person word of the command is said as the host says it
 * to the one who gave it (`yol varal buwen.`: *I didn't pay you*). Undefined when the verb is not a root.
 */
export function stepRefusedDraft(step: Reading, roles: readonly ClaimRole[], tables: ClassifyTables, to?: AnswerTo): Draft | undefined {
  const verb = step.claim.verb;
  if (verb?.kind !== "thing") return undefined;
  const verbLeaf = refront(morphGlossFor(verb.head, tables), ROLE.verb);
  const leaves = roles.flatMap((role) => {
    if (role === ROLE.subject) return [];
    const term = step.claim.roles[role];
    const leaf = term ? answerLeaf(term, memberText("form.roleLetter", role), tables, undefined, to) : undefined;
    if (!leaf) return [];
    // A common noun takes *the* (*I didn't open the box*); a pronoun or a named thing stays bare.
    const end = throughAntecedent(term!);
    return [end.kind === "thing" && !end.named ? { ...leaf, english: `the ${leaf.english}` } : leaf];
  });
  const english = [leafLabel(verbLeaf), ...leaves.map((l) => l.english)].join(" ");
  return {
    gloss: [speakerLeaf(), `[${verbLeaf} | ${deniedVerb()}]`, ...leaves.map((l) => l.leaf)].join(" | "),
    english: `I didn't ${english}.`,
  };
}

/**
 * The two stops of a standing-order cascade (interpreter-hosts.md#the-host), the speaker pronoun
 * with *stop*. *I stop the loop*: an order was about to fire again on the same referents in one turn; the reply names
 * the orders in the cycle by key, in `because`.
 */
export function standingLoopDraft(): Draft {
  return { gloss: `${speakerLeaf()} | ${frontLeaf(ROLE.object, "recurrence")} | ${frontLeaf(ROLE.verb, "stop")}`, english: "I stop the loop." };
}

/** *I stop at the limit*: the turn's standing orders fired as often as one turn allows (`MAX_FIRINGS`), a cutoff, not a loop. */
export function firingCapDraft(): Draft {
  return { gloss: `${speakerLeaf()} | ${frontLeaf(ROLE.extraNoun, "boundary")} | ${frontLeaf(ROLE.verb, "stop")}`, english: "I stop at the limit." };
}

/** A cascade's stop as a reply, naming `orders` by key; when its draft does not spell, the English alone, with no line. */
export function cascadeStopReply(shape: "standingLoop" | "firingCap", orders: readonly string[], tables: ClassifyTables): Reply {
  const draft = shape === "standingLoop" ? standingLoopDraft() : firingCapDraft();
  return { ...(firstReply(shape, [draft], tables) ?? { shape, english: draft.english }), because: [...orders] };
}

/**
 * A question to the person, as drafts to try in turn. When more of the person's turn follows the sentence that asked, the
 * question first names the act it is about (`yel velobal dar.`, *carry which one?*), as a short one would read as about
 * the last sentence; `step` gives the verb. A question that has a verb stays as it is.
 */
export function askedDrafts({ gloss, english }: { gloss?: string; english: string }, tables: ClassifyTables, after: AskedAfter | undefined, step: Reading): Draft[] {
  if (gloss === undefined) return [];
  const verb = step.claim.verb;
  const leaves = gloss.split(" | ");
  const says = leaves.some((l) => splitLeaf(l.replace(/^\[/, "")).front === ROLE.verb);
  if (!after?.follows || says || verb?.kind !== "thing" || !isAskLeaf(leaves[0]!)) return [{ gloss, english }];
  const named = [leaves[0], refront(morphGlossFor(verb.head, tables), ROLE.verb), ...leaves.slice(1)].join(" | ");
  return [{ gloss: named, english }, { gloss, english }];
}

/** A host's own question to the person about a step, checked after the person's words: its Ageben line, or the English alone when the gloss does not spell. */
export function askReply(question: { gloss?: string; english: string }, tables: ClassifyTables, after: AskedAfter | undefined, step: Reading): Reply {
  return firstReply("ask", askedDrafts(question, tables, after, step), tables, after ? { before: after.before } : {}) ?? { shape: "ask", english: question.english };
}

/** *Which one?*: a fill-ask blank in the role the ambiguous term fills (fill-ask-roles.md#who-which-and-any). */
export function whichOneDraft(role: ClaimRole): Draft {
  return { gloss: `${frontLeaf(ROLE.act, "question")} | ${frontLeaf(role, "wh")}`, english: "Which one?" };
}

/**
 * The question *which one?* for a role that refers to several, the one way the loop and a host ask it. `name` says what
 * was asked in `about`; `place` marks the first place detail's landmark, asked with the letter of `role`.
 */
export function whichQuestion<E>(role: ClaimRole, candidates: E[], { name, place }: { name?: string; place?: boolean } = {}): Extract<Question<E>, { kind: "which" }> {
  const asked = name ?? (place ? "place" : memberText("form.roleLetter", role));
  return { kind: "which", about: `${asked}: several referents`, candidates, role, ...(place ? { place } : {}), ...whichOneDraft(role) };
}

/**
 * *Which one?* about a noun: *what is it like?* with the noun as the subject (fill-ask-jobs.md#what-kind). `noun` is
 * the noun's leaf, in any role.
 */
export function whatIsItLikeDraft(noun: { leaf: string; english: string }): Draft {
  return { gloss: `${frontLeaf(ROLE.act, "question")} | ${frontLeaf(ROLE.adjective, "wh")} | ${refront(noun.leaf, ROLE.subject)}`, english: `Which ${noun.english}?` };
}

/** Several leaves in one role as a list: the one leaf, or `[a | b | <role>-and]` (joins.md#and-lists-a). */
export function listGroup(leaves: readonly string[]): string {
  if (leaves.length === 1) return leaves[0]!;
  const role = leaves[0]!.slice(0, leaves[0]!.indexOf("-"));
  return `[${leaves.join(" | ")} | ${role}-and]`;
}

/** A *why* reply: the readings (and held state) that decided, by id. */
export function whyReply(because: readonly string[]): Reply {
  return { shape: "why", english: `Because of ${because.join(", ") || "nothing said"}.`, because: [...because] };
}

/** *These cannot all hold*: the readings of one clash, by id; like *why*, it carries no line. */
export function clashReply(readings: readonly string[]): Reply {
  return { shape: "clash", english: `These cannot all hold: ${readings.join(", ")}.`, because: [...readings] };
}

/** *Giving up X resolves every clash*: a smallest set of readings to give up, by id; it carries no line. */
export function giveUpReply(readings: readonly string[]): Reply {
  const english = readings.length ? `Giving up ${readings.join(", ")} resolves every clash.` : "Nothing clashes; nothing needs giving up.";
  return { shape: "giveUp", english, because: [...readings] };
}

/** The speaker pronoun as the subject (`zuwen`), glossed, for a reply's own *I*. */
const speakerLeaf = (): string => frontLeaf(ROLE.subject, specialPronoun()[pronounRoot("speaker")]!);

/** The verb denial of a reply (`v-not`). */
const deniedVerb = (): string => frontLeaf(ROLE.verb, "not");

/** The morph gloss of one surface word. */
function leafOf(surface: string, tables: ClassifyTables): string {
  return morphGlossLine(surface, tables).replace(/\.$/, "").trim();
}

/** A where blank in the question's line: its hook's leaf, and which `[<hook> | bl-wh]` group of the line it is. */
export type PlaceBlank = { hook: string; nth: number };

/** The labels of the blanks a plain answer fills: *what?*, and *anything?*. */
const BLANK_LABELS = ["wh", "any"] as const;

/** Each `[<hook> | bl-wh]` group of a gloss line (`bl-any` for *anywhere?*); group 1 is the hook. */
const placeGroups = (gloss: string): RegExpExecArray[] => [...gloss.matchAll(new RegExp(`\\[([^[\\]|]+) \\| (?:${BLANK_LABELS.map((l) => frontLeaf(HOSTED, l)).join("|")})\\]`, "g"))];

/**
 * Find a where blank (a blank hosted in a detail, from `blankSites`) in the question's line: the claim's `nth` hosted
 * detail blank is the line's `nth` `[<hook> | bl-wh]` group. Undefined for a role blank, or when the counts differ.
 */
export function placeBlank(questionText: string, site: BlankSite, sites: readonly BlankSite[], tables: ClassifyTables): PlaceBlank | undefined {
  if (!site.detail || !site.at.endsWith("/hosted")) return undefined;
  const gloss = unlessRejected(() => morphGlossLine(questionText, tables));
  if (gloss === undefined) return undefined;
  const groups = placeGroups(gloss);
  const places = sites.filter((s) => s.detail && s.at.endsWith("/hosted"));
  const nth = places.indexOf(site);
  if (groups.length !== places.length || nth < 0) return undefined;
  return { hook: groups[nth]![1]!.trim(), nth };
}

/**
 * A where answer: the question's own hook and the landmark, `[<hook> | bl-<landmark>]` (the game's place fragment). A
 * leaf that is already a bracket stays as it is.
 */
function placeLeaf(landmark: { leaf: string; english: string }, place: PlaceBlank): { leaf: string; english: string } {
  if (landmark.leaf.startsWith("[")) return landmark;
  return { leaf: `[${place.hook} | ${refront(landmark.leaf, HOSTED)}]`, english: `${place.hook} ${landmark.english}` };
}

/** A noun leaf moved to the place `at`, a claim role's code or a blank's `at`; a leaf of any other front stays as it is. */
function atRole(leaf: string, at: string): string {
  const { front, label } = splitLeaf(leaf);
  return isClaimRole(front) ? `${at}-${label}` : leaf;
}

/** Who an answer is said to: the log its terms were said in, and the one who asks, as the log names speakers. */
export type AnswerTo = { log: Log; asker: string };

/** A person a turn names, as the host says it to the asker: *I*, *you* or *we*, or the words for someone else. */
type Said = { kind: PersonTerm["kind"] } | { leaf: string; english: string };

/** The reading a person word was said in, and its turn: a short reply's carried word is its own turn's (`Reading.people`). */
function saidIn(term: PersonTerm, log: Log): { reading: Reading; turn: number } | undefined {
  const all = log.entries.flatMap((entry, turn) => allReadings(entry.readings).reverse().map((reading) => ({ reading, turn })));
  for (const at of all) {
    const own = [...personTerms([at.reading.frames, at.reading.claim])].find((t) => isPerson(t) && t.word === term.word);
    if (!own) continue;
    const from = at.reading.people?.get(own);
    if (from === undefined || from === at.reading.id) return at;
    const home = all.find((x) => x.reading.id === from);
    invariant(home, `the reading a carried person word was said in is in the log (${from})`);
    return home;
  }
  return undefined;
}

/** The name of someone a turn names, by the id the log gives them: a speaker whose label spells a name, or one called. */
function nameOfPerson(id: string, log: Log, tables: ClassifyTables): { leaf: string; english: string } | undefined {
  for (const { speaker, addressees } of log.entries) {
    if (speakerId(speaker) === id) {
      const surface = `${memberText("form.roleLetter", ROLE.subject)}${speaker}`;
      const word = tryParseWord(surface);
      // A label that spells no name (`Bea`, `user`) only keeps speakers apart: there is no word for them.
      if (word?.family.kind === "content" && word.family.roots.length === 1 && name(word.family.roots[0]!) === id) return { leaf: leafOf(surface, tables), english: namedEnglish(word.family.roots[0]!) };
    }
    for (const a of addressees?.to ?? []) {
      const party = a.kind === "call" && callParty(a.party) === id ? throughAntecedent(a.party) : undefined;
      if (party?.kind !== "thing") continue;
      const leaf = refront(morphGlossFor(party.head, tables), ROLE.subject);
      return { leaf, english: party.named ? namedEnglish(party.root) : leafLabel(leaf) };
    }
  }
  return undefined;
}

/**
 * A person word of the log as the host says it to the asker (here-there.md#deixis: *I* is whoever speaks). The asker is
 * *you*, whoever's turn named them. The host is *I*: the one the asker's *you* means in a turn that is for no one the
 * log names. Anyone else is their name, and undefined when the log has no name for them.
 *
 * *I and others* and *you all* go the way *I* and *you* do, as {@link swapPersons} takes them, but never become a name,
 * which would drop the others. *We* stays when it is the asker's to the host; any other *we* is another set of people,
 * so undefined. So is *you* or *we* in a quote, whose hearer the log does not give; a quote's *I* is its teller.
 *
 * A word no turn of the log holds is the host's own, already in its voice, and stays.
 */
function saidByHost(term: PersonTerm, to: AnswerTo, tables: ClassifyTables): Said | undefined {
  const { log, asker } = to;
  const at = saidIn(term, log);
  if (!at) return { kind: term.kind };
  const { reading, turn } = at;
  const entry = log.entries[turn]!;
  const plural = !!term.word.plural;
  if (reading.id.includes("/q")) {
    const telling = reading.links.find((l) => l.kind === "speaker" && l.words.includes(term.word))?.to;
    const teller = telling === undefined ? undefined : allReadings(entry.readings).find((r) => r.id === telling)?.claim.roles.subject;
    if (!teller) return undefined;
    const end = throughAntecedent(teller);
    if (isPerson(end)) return saidByHost(end, to, tables);
    return plural ? undefined : answerLeaf(end, memberText("form.roleLetter", ROLE.subject), tables);
  }
  const toHost = entry.speaker === asker && !entry.addressees;
  if (term.kind === "we") return toHost ? { kind: "we" } : undefined;
  const persons = turnPersons(entry, turn);
  const id = youOf(reading, turn)(term) ?? persons[term.kind];
  if (id === speakerId(asker)) return { kind: "listener" };
  if (toHost && id === persons.listener) return { kind: "speaker" };
  return plural ? undefined : nameOfPerson(id, log, tables);
}

const PERSON_ENGLISH: Readonly<Record<PersonTerm["kind"], string>> = { speaker: "me", listener: "you", we: "us" };

/**
 * An answer term as a leaf in role `at`, with its English; a pronoun answers with its antecedent. A where blank
 * (`place`) answers with the question's hook and the term as its landmark. With `to`, a person word a turn of the log
 * said is written as the host says it to the asker ({@link saidByHost}); without it, as its own word.
 */
export function answerLeaf(term: Term, at: string, tables: ClassifyTables, place?: PlaceBlank, to?: AnswerTo): { leaf: string; english: string } | undefined {
  const end = throughAntecedent(term);
  // The generic pronoun answers as the name its word is (pronouns.md#generic-pronoun).
  const t = end.kind === "pronoun" && end.sort === "generic" ? thing(end.word) : end;
  if (t.kind !== "thing" && t.kind !== "speaker" && t.kind !== "listener" && t.kind !== "we") return undefined;
  const role = place ? memberText("form.roleLetter", ROLE.extraNoun) : at;
  let leaf = atRole(morphGlossFor(t.kind === "thing" ? t.head : t.word, tables), role);
  let english = t.kind !== "thing" ? PERSON_ENGLISH[t.kind] : t.named ? namedEnglish(t.root) : leafLabel(leaf).replace(/^←/, "");
  if (to && t.kind !== "thing") {
    const said = saidByHost(t, to, tables);
    if (!said) return undefined;
    if ("leaf" in said) leaf = atRole(said.leaf, role);
    else if (said.kind !== t.kind) leaf = swapPersons(leaf);
    english = "leaf" in said ? said.english : PERSON_ENGLISH[said.kind];
  }
  return place ? placeLeaf({ leaf, english }, place) : { leaf, english };
}

/** A held answer for a blank: a where blank's leaf may name the landmark alone (`b-house`); it takes the question's hook. */
export function heldLeaf(answer: { leaf: string; english: string }, place?: PlaceBlank): { leaf: string; english: string } {
  return place ? placeLeaf(answer, place) : answer;
}

/** A fill answer as a fragment: the answer word alone, a phrase (spelled with `{ phrase: true }`, no end mark). */
export function fillFragmentDrafts(answers: readonly { leaf: string; english: string }[]): Draft[] {
  if (answers.length === 0) return [];
  return [{ gloss: listGroup(answers.map((a) => a.leaf)), english: `${answers.map((a) => a.english).join(" and ")}.` }];
}

/**
 * The reply to the solver's fill job: yes, no, or cannot say for `yes`, `no`, `unknown`; for `filled`,
 * the fillers as one fragment when each fills one role blank (`z`, `d`, `b`) or a predicate blank, a word each. A
 * fill-all tuple, a *why* clause, `nobody`, `beyond` and `refused` have no line; the CLI prints their English. With `to`,
 * a filler that is a person word is said as the host says it to the asker ({@link answerLeaf}), and one the log has no
 * name for gives no line.
 */
export function fillAnswerReply(answer: { verdict: string; fillers: readonly { at: readonly string[]; term: readonly string[]; person?: Term }[] }, tables: ClassifyTables, to?: AnswerTo): Reply | undefined {
  if (answer.verdict === "yes") return firstReply("yes", [yesDraft()], tables);
  if (answer.verdict === "no") return firstReply("no", [noDraft()], tables);
  if (answer.verdict === "unknown") return firstReply("cannotSay", [cannotSayDraft()], tables);
  if (answer.verdict !== "filled") return undefined;
  const leaves: { leaf: string; english: string }[] = [];
  for (const f of answer.fillers) {
    const at = f.at[0];
    const word = f.term[0];
    if (f.at.length !== 1 || !at || !word || /\s/.test(word) || !(claimRoleOfCodeIn(at) || /^predicate\.\d+$/.test(at))) return undefined;
    if (f.person && to) {
      const said = answerLeaf(f.person, at, tables, undefined, to);
      if (!said) return undefined;
      if (!leaves.some((l) => l.leaf === said.leaf)) leaves.push(said);
      continue;
    }
    let leaf = unlessRejected(() => leafOf(word, tables));
    if (leaf === undefined) return undefined;
    if (claimRoleOfCodeIn(at)) leaf = atRole(leaf, at);
    if (!leaves.some((l) => l.leaf === leaf)) leaves.push({ leaf, english: leafLabel(leaf) });
  }
  return firstReply("fillFragment", fillFragmentDrafts(leaves), tables, { phrase: true });
}

/** The labels of the act words that ask. */
const ASK_LABELS: ReadonlySet<string> = new Set(["question", "soft-question", "working-question"]);

/** Whether a leaf is an act word that asks (`y-question`). */
function isAskLeaf(leaf: string): boolean {
  const { front, label } = splitLeaf(leaf);
  return front === ROLE.act && ASK_LABELS.has(label);
}

/**
 * A question's gloss as the one who answers says it: *I* and *you* swapped in every role, *I and others* and *you all*
 * with them. *We* stays, and so does what a quote holds, which are someone's own words.
 */
function swapPersons(gloss: string): string {
  const [speaker, listener] = [specialPronoun()[pronounRoot("speaker")]!, specialPronoun()[pronounRoot("listener")]!];
  const person = new RegExp(`^(\\[?[a-z]+-)(${speaker}|${listener})(?=(?:-x)?\\]*$)`);
  let quoted = 0;
  return gloss
    .split(" | ")
    .map((leaf) => {
      const inside = quoted > 0;
      // A quote's brackets, and any inside it, are counted until its own one closes.
      const from = inside ? 0 : leaf.indexOf("CITE[");
      if (from >= 0) quoted = Math.max(0, quoted + leaf.slice(from).split("[").length - leaf.slice(from).split("]").length);
      return inside || from >= 0 ? leaf : leaf.replace(person, (_all, front: string, who: string) => front + (who === speaker ? listener : speaker));
    })
    .join(" | ");
}

/**
 * A fill answer as a full clause: the question's own gloss, said by the one who answers ({@link swapPersons}), with its
 * act word dropped and its blank leaf replaced by the answer. A where blank (`place`) is its `[<hook> | bl-wh]` group, replaced by the answer's group. Undefined when the
 * question's gloss has no such blank.
 */
export function fillClauseDraft(
  questionText: string,
  blankAt: string,
  answer: { leaf: string; english: string },
  tables: ClassifyTables,
  place?: PlaceBlank,
): Draft | undefined {
  const asked = unlessRejected(() => morphGlossLine(questionText, tables).replace(/[.?!]\s*$/, ""));
  if (asked === undefined) return undefined;
  const gloss = swapPersons(asked);
  if (place) {
    const group = placeGroups(gloss)[place.nth];
    if (!group || !answer.leaf.startsWith("[")) return undefined;
    const replaced = gloss.slice(0, group.index) + answer.leaf + gloss.slice(group.index + group[0].length);
    const body = replaced.split(" | ").filter((l) => !isAskLeaf(l));
    return { gloss: body.join(" | "), english: `${answer.english}.` };
  }
  const leaves = gloss.split(" | ");
  const blanks = BLANK_LABELS.map((l) => `${blankAt}-${l}`);
  const at = leaves.findIndex((l) => blanks.includes(l.replace(/^\[/, "").replace(/\]$/, "")));
  if (at < 0) return undefined;
  leaves[at] = leaves[at]!.replace(new RegExp(blanks.join("|")), () => answer.leaf);
  const body = leaves.filter((l) => !isAskLeaf(l));
  return { gloss: body.join(" | "), english: `${answer.english}.` };
}
