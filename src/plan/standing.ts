/**
 * The standing instructions of a log (docs/meta/plan-planner.md#standing): each sentence in force there that asks for an
 * act, or forbids one, whenever something comes true, taken apart for the planner. What one says is read off its reading
 * alone (interpreter.md#reader-rules). Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { CLOSED } from "../closed-roots.js";
import { sentenceWords } from "../generic-ui/described.js";
import type { Value } from "../generic-ui/values.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { places, together, type ActionTag, type RolePlace, type Tagged } from "../interpret/actions.js";
import { composes, composesDetail, isTimeHinge } from "../interpret/host.js";
import { inForce, type Riders } from "../interpret/in-force.js";
import type { Log, LogEntry } from "../interpret/log.js";
import { positive } from "../interpret/solve-questions.js";
import { throughAntecedent, unnamedMember } from "../interpret/steps.js";
import { CONDITIONAL, HINGE_KEYS } from "../interpret/translate-helpers.js";
import type { Detail, Frame, Reading, Term } from "../interpret/types.js";
import { isActFrameKey, wordsUnder } from "../parse/scope.js";
import type { LexWord } from "../parse/types.js";
import { kindOf, saidIn, verbKey } from "./sayings.js";
import { addsNothing, type Clause } from "./trial-copy.js";

/** A word that means one thing each time (*Ahelan*, *you*), and the sentence it is in. */
export type Word = { term: Term; reading: Reading };

/** What stands in one place of an instruction's act: a thing of its condition, by the tag it has there; one that only the act names; or any one, of `kind` where it says a kind. */
export type Filler<T> = { tag: ActionTag } | { one: T } | { kind: string | undefined };

/** An act that an instruction names: its verb as {@link verbKey} has it, or undefined for any act, and what stands in each place that it names. */
export type Deed<F> = { verb: string | undefined; places: readonly { place: RolePlace; by: F }[] };

/**
 * What has to come true. Each thing of it has a tag, two tags being two things: `named` has the ones that mean one thing
 * each time, and `kinds` the kind of each that a noun names. Each of `parts` is so as a fact, or as an act that is done;
 * without `said` no fact can hold it, and without `deed` it is no act. `tagOf`: the tag of each word of its sentence.
 */
export type Condition<T> = { named: Tagged<T>; kinds: Tagged<string>; parts: readonly { sentence: Reading; tagOf: ReadonlyMap<Term, ActionTag>; said: readonly Clause[]; deed?: Deed<{ tag: ActionTag }> }[] };

/** `requires`: the act has to be done, or must not be. An `if` that is about an act has come true once that act is done, as `after` has. */
export type Instruction<T = Word> = { text: string; entry: LogEntry; requires: boolean; when: "if" | "before" | "after"; deed: Deed<Filler<T>>; condition: Condition<T> };

/** An instruction to write down what is done, and nowhere in particular. `doer`: who is to do it, where it says so. */
export type LogIt = { text: string; entry: LogEntry; doer?: Word };

/** `unread`: each instruction that can't be taken apart, and why. */
export type Standing = { instructions: Instruction[]; logIts: LogIt[]; unread: { text: string; why: string }[] };

export const SOMEBODY_ELSE = "it asks somebody else for the act";

/** Why an instruction can't be read. */
class Unread extends Error {}

const SAY = "wordFamily:say";
const RESTRICTOR = "lexReading:restrictor";
const PHASE = "overlay:phasal:adverb";
const NO_LONGER = new Set(["no-longer", "no-longer.lasting"]);
const TAGS = [VOWEL.open, VOWEL.back, VOWEL.front, VOWEL.close] as const;

const isAlways = (f: Frame): boolean => f.key === RESTRICTOR && f.values["series"] === SERIES.everythingBut && f.values["ending"] === ENDING.concrete && !f.occasions?.length;
const isConditional = (f: Frame): boolean => HINGE_KEYS.has(f.key) && Object.hasOwn(CONDITIONAL, f.values["gloss"] ?? "");
const wordsOf = (words: readonly { raw: string }[]): string => `«${words.map((w) => w.raw).join(" ")}»`;
const wordOf = (term: Term): string => ("head" in term ? wordsOf([term.head]) : "word" in term ? wordsOf([term.word]) : term.kind === "list" && term.join ? wordsOf([term.join]) : "a word of it");

/** A sentence and the one its condition is, in their own words. */
function textOf(reading: Reading, condition: Reading | undefined): string {
  const joinsOf = (r: Reading): LexWord[] => (r.claim.clauses?.kind === "list" ? [...r.claim.clauses.parts.flatMap((p) => p.join ?? []), ...r.claim.clauses.members.flatMap((m) => (m.kind === "clause" ? joinsOf(m.reading) : []))] : []);
  const words = [reading, ...(condition ? [condition] : [])].flatMap((r) => [...membersOf(r).flatMap((m) => [...wordsUnder(m.source.clause.units)]), ...joinsOf(r)]);
  return [...new Set(words)].sort((a, b) => a.at! - b.at!).map((w) => w.raw).join(" ");
}

/** A sentence, or each that a join holds together, the conditions of them left out. */
const membersOf = (reading: Reading): Reading[] => (reading.claim.clauses?.kind === "list" ? reading.claim.clauses.members.flatMap((m) => (m.kind === "clause" ? membersOf(m.reading) : [])) : [reading]);

/** Whether a sentence says that its act has to be done, or must not be, whenever something is so; undefined for any other. */
function asksFor({ frames }: Reading): boolean | undefined {
  const force = frames.find((f) => isActFrameKey(f.key))?.values["series"];
  if (force === SERIES.rankMore || force === SERIES.not) return frames.some(isAlways) && !frames.some(isPhaseOut) ? force === SERIES.rankMore : undefined;
  if (force !== undefined && force !== SERIES.and) return undefined;
  const says = frames.filter((f) => f.key === SAY && (f.values["answer"] === VOWEL.back || f.values["answer"] === VOWEL.close));
  // *No longer* before the say word takes the say back, and asks for nothing.
  if (!says.length || frames.slice(0, frames.indexOf(says[0]!)).some(isPhaseOut)) return undefined;
  return says[0]!.values["answer"] === VOWEL.back;
}
const isPhaseOut = (f: Frame): boolean => f.key === PHASE && NO_LONGER.has(f.values["gloss"] ?? "");

const conditionsOf = ({ frames, claim }: Reading): { word: string; when: Instruction["when"] | undefined; hosted: Term | undefined }[] => [
  ...frames.filter(isConditional).map((f) => ({ word: wordsOf(f.words), when: f.values["gloss"] === "if" ? ("if" as const) : undefined, hosted: f.hosted })),
  ...claim.details.filter(isTimeHinge).map((d) => ({ word: wordsOf(d.words), when: ([["before", "before"], ["after", "after"]] as const).find(([gloss]) => d.values["gloss"] === gloss)?.[1], hosted: d.hosted })),
];

/** Whether what is asked for is only to write or record: which thing, and where, it leaves out, or the thing is what was done. */
function isLogIt(reading: Reading, condition: readonly Reading[]): boolean {
  const { verb, roles, details } = reading.claim;
  const written = verb?.kind === "thing" && [[CLOSED.write, ENDING.concrete], [CLOSED.record, ENDING.concrete], [CLOSED.camcorder, ENDING.abstract]].some(([root, ending]) => verb.root === root && verb.values?.["ending"] === ending);
  const { object } = roles;
  const isDone = object?.kind === "pronoun" && condition.some(({ claim }) => claim.verb?.kind === "thing" && claim.verb.root === object.values?.["root"]);
  return written && (!object || isDone) && !roles.extraNoun && !details.some((d) => !isTimeHinge(d));
}

/** Names for the things of an instruction: the same word, or one that points back to it, has the same name. */
function naming(all: readonly { term: Term; reading: Reading }[]) {
  type Name = { key: string; one?: Word; kind?: string };
  const isPlainNoun = (term: Term): term is Extract<Term, { kind: "thing" }> => term.kind === "thing" && !term.named && kindOf(term) !== undefined && Object.keys(term.values ?? {}).every((k) => k === "ending");
  const nouns = new Map(all.flatMap(({ term }) => (isPlainNoun(term) ? [[term.head.at, term] as const] : [])));
  const nameOf = (term: Term, reading: Reading): Name => {
    const one: Word = { term, reading };
    if (unnamedMember(term) && term.values["series"] === SERIES.and) return { key: `any ${term.join?.at}` };
    switch (term.kind) {
      case "speaker":
      case "listener":
        return { key: term.kind, one };
      case "literal":
      case "number":
        return { key: `${term.kind} ${term.word.raw}`, one };
      case "thing":
        if (term.named && !term.details.length) return { key: `name ${term.root} ${JSON.stringify(term.values)}`, one };
        if (isPlainNoun(term)) return { key: `noun ${term.head.at}`, kind: kindOf(term)! };
        break;
      case "pronoun": {
        const to = throughAntecedent(term);
        if (to.kind !== "pronoun") return to.kind === "thing" && !to.named && !nouns.has(to.head.at) ? { key: `noun ${to.head.at}`, one } : nameOf(to, reading);
        // *The magnifier* comes before the condition that first names one, so nothing before it is what it points to.
        const root = term.values?.["root"];
        const meant = [...nouns.values()].filter((noun) => noun.root === root);
        if (meant.length === 1) return nameOf(meant[0]!, reading);
        if (root !== undefined && !meant.length) return { key: `the ${root}`, one };
      }
    }
    throw new Unread(`${wordOf(term)} is neither one thing nor any one of a kind`);
  };
  return nameOf;
}

/** What else a sentence holds than its act and what it says of the act's time; undefined when there is nothing. */
function strangeIn(reading: Reading, isRead: (frame: Frame) => boolean = () => false): string | undefined {
  const { claim, frames, unread } = reading;
  const verbFrames = claim.verb && "frames" in claim.verb ? (claim.verb.frames ?? []) : [];
  const unknown = [...frames, ...verbFrames].find((f) => f.key === "lexReading:unknown");
  if (unknown) return `${wordsOf(unknown.words)} has no reading`;
  if (unread.length) return `it holds something with no reading (${unread.map((u) => u.construction).join(", ")})`;
  const more = frames.find((f) => !addsNothing(f) && f.family !== "call" && !isRead(f));
  return more && `it also says ${wordsOf(more.words)}`;
}

const isPlace = (d: Detail): boolean => d.kind === "place" && !!d.hosted && !d.details?.length && !d.frames?.length && !d.content?.length;

/** The verb of an act, with why it is none where it isn't. */
function actOf(reading: Reading): string | undefined {
  const { verb, details } = reading.claim;
  if (verb && unnamedMember(verb) && !verb.members.length) return undefined;
  const key = verb && verbKey(verb);
  const how = details.find((d) => !isPlace(d) && !isTimeHinge(d));
  if (how) throw new Unread(`it says ${wordsOf(how.words)} of the act, which no plan shows`);
  if (key === undefined) throw new Unread(verb ? `${wordOf(verb)} is no act to do` : "what it asks for is no act");
  return key;
}

function readOne(reading: Reading, entry: LogEntry, asked: boolean): Instruction | LogIt | undefined {
  const [first, ...more] = conditionsOf(reading);
  const clause = first?.hosted?.kind === "clause" ? first.hosted.reading : undefined;
  const sentences = together(clause);
  const text = textOf(reading, clause);
  const said = positive(reading.claim);
  const act: Reading = { ...reading, claim: { ...said.claim, details: said.claim.details.filter((d) => !isTimeHinge(d)) } };
  const requires = asked !== said.negated;
  if (requires && isLogIt(act, sentences ?? [])) {
    const { subject } = act.claim.roles;
    return { text, entry, ...(subject && !unnamedMember(subject) ? { doer: { term: subject, reading } } : {}) };
  }
  // What is always required or forbidden is the permissions check's, whatever the plan.
  if (!first) return undefined;
  if (more.length) throw new Unread(`it has several conditions, after ${[first, ...more].map((c) => c.word).join(" and ")}`);
  const { when } = first;
  if (!when) throw new Unread(`its condition comes after ${first.word}, and only *if*, *before* and *after* are taken up`);
  if (!clause) throw new Unread("its condition is a word, and no sentence");
  if (!sentences) throw new Unread("the sentences of its condition are joined by another word than *and*");
  const saysAct = reading.frames.filter((f) => f.key === SAY);
  if (saysAct.length > 1) throw new Unread(`two words say what is asked for, ${saysAct.map((f) => wordsOf(f.words)).join(" and ")}`);
  const isRead = (f: Frame): boolean => isActFrameKey(f.key) || f.key === SAY || isConditional(f) || isAlways(f);
  const strange = strangeIn(reading, isRead) ?? sentences.map((s) => strangeIn(s)).find((why) => why !== undefined);
  if (strange) throw new Unread(strange);

  const verb = actOf(act);
  if (verb === undefined && requires) throw new Unread("it doesn't say what is to be done");
  const parts = sentences.map((sentence) => ({ sentence, positive: positive(sentence.claim) }));
  const nameOf = naming([...places(act).map(({ term }) => ({ term, reading })), ...parts.flatMap(({ sentence, positive: { claim } }) => places({ ...sentence, claim }).map(({ term }) => ({ term, reading: sentence })))]);

  const tags = new Map<string, ActionTag>();
  const condition: { named: Tagged<Word>; kinds: Tagged<string>; parts: Condition<Word>["parts"][number][] } = { named: {}, kinds: {}, parts: [] };
  const tagFor = (term: Term, sentence: Reading): ActionTag => {
    const { key, one, kind } = nameOf(term, sentence);
    const had = tags.get(key);
    if (had) return had;
    const tag = TAGS[tags.size];
    if (!tag) throw new Unread(`its condition is about more than ${TAGS.length} things`);
    tags.set(key, tag);
    if (one) condition.named[tag] = one;
    if (kind !== undefined) condition.kinds[tag] = kind;
    return tag;
  };
  for (const { sentence, positive: { claim, negated } } of parts) {
    const facts = saidIn(sentence.claim, []);
    if (!facts && (negated || !claim.verb)) throw new Unread(`«${sentenceWords(sentence)}» is no plain statement that something is so, or that something is done`);
    const tagOf = new Map(places({ ...sentence, claim }).map(({ term }) => [term, tagFor(term, sentence)]));
    const deed = claim.verb && !negated && (verbKey(claim.verb) !== undefined || !facts) ? { verb: actOf({ ...sentence, claim }), places: places({ ...sentence, claim }).map(({ place, term }) => ({ place, by: { tag: tagOf.get(term)! } })) } : undefined;
    condition.parts.push({ sentence, tagOf, said: (facts ?? []).map(({ says, of, so }) => ({ says, so, of: of.map((term) => ({ tag: tagFor(term, sentence) })) })), ...(deed ? { deed } : {}) });
  }

  const deed = places(act).flatMap(({ place, term }): Deed<Filler<Word>>["places"][number][] => {
    const isDoer = "role" in place && place.role === ROLE.subject;
    const { key, one, kind } = nameOf(term, reading);
    const tag = tags.get(key);
    if (tag) return [{ place, by: { tag } }];
    if (one) return [{ place, by: { one } }];
    // *Somebody tells Ahelan* is done by whoever does it.
    if (isDoer && kind === undefined) return [];
    if (isDoer && requires) throw new Unread(SOMEBODY_ELSE);
    return [{ place, by: { kind } }];
  });
  return { text, entry, requires, when, deed: { verb, places: deed }, condition };
}

/** The standing instructions in force in a log, whose whole window it has. */
export function standingIn(log: Log): Standing {
  invariant(log.entries.every((e) => e.sentences), "a turn outside the log's window has no readings");
  const out: Standing = { instructions: [], logIts: [], unread: [] };
  const holderOf = new Map(log.readings.flatMap((r) => r.frames.map((f) => [f, r] as const)));
  const riders: Riders = { frame: (f, all) => composes(f, all, holderOf.get(f))?.standing !== undefined, detail: (d) => composesDetail(d)?.standing !== undefined };
  const entries = new Map(log.entries.flatMap((entry) => entry.readings.map((r) => [r, entry] as const)));
  for (const reading of inForce(log, (r) => membersOf(r).some((m) => asksFor(m) !== undefined), { riders })) {
    const entry = entries.get(reading)!;
    const asked = asksFor(reading);
    try {
      if (asked === undefined) {
        if (membersOf(reading).some((m) => conditionsOf(m).length)) throw new Unread("it joins several sentences, and what each of them asks for can't be told apart");
        continue;
      }
      const read = readOne(reading, entry, asked);
      if (read && "deed" in read) out.instructions.push(read);
      else if (read) out.logIts.push(read);
    } catch (error) {
      // fallback: an instruction is a person's own words, and the answer names each one that can't be read
      if (!(error instanceof Unread)) throw error;
      out.unread.push({ text: entry.text, why: error.message });
    }
  }
  return out;
}

/** The instruction with things in place of the words that mean one each; or those of its words that `thingOf` finds nothing for. */
export async function withThings(instruction: Instruction, thingOf: (word: Word, entry: LogEntry) => Promise<Value | undefined>): Promise<Instruction<Value> | { lost: Word[] }> {
  const { deed, condition, entry } = instruction;
  const lost: Word[] = [];
  const find = async (word: Word): Promise<Value | undefined> => {
    const thing = await thingOf(word, entry);
    if (!thing) lost.push(word);
    return thing;
  };
  const named: Tagged<Value> = {};
  for (const tag of TAGS) {
    const thing = condition.named[tag] && (await find(condition.named[tag]));
    if (thing) named[tag] = thing;
  }
  const filled: Deed<Filler<Value>>["places"][number][] = [];
  for (const { place, by } of deed.places) {
    const thing = "one" in by ? await find(by.one) : undefined;
    if (!("one" in by)) filled.push({ place, by });
    else if (thing) filled.push({ place, by: { one: thing } });
  }
  return lost.length ? { lost } : { ...instruction, deed: { ...deed, places: filled }, condition: { ...condition, named } };
}
