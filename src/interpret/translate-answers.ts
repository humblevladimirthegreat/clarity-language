/**
 * What a sentence says after its speaker's own *no*, and who a short reply to a command is about.
 *
 * After `yuol` "the body is your own claim: restate the denial … or say what holds instead" (polar-inventory.md
 * #yes-no-and-not-that). A short reply there says the sentence it answers again with its own words put in
 * (fill-ask-jobs.md#short-replies), so its claim could say what its *no* denies:
 *
 * - With a word that says more of the event (`yuol hanurul.`, *no, at night*; `yuol wamezem.`, *no, slightly*) it says
 *   what holds instead ({@link correctionOf}). The *no* answers the sentence as it was asked and denies no such case of
 *   it: `corrected(T)`, which rules out T itself and nothing narrower (`asAsked`, solve-questions.ts).
 * - With only `/th/` words (`yuol tholezem.`, *no, luckily*; `yuol thahum blerulal.`, *no, because of the rain*) it is
 *   about the *no*, and the reader gives its claim denied (`underNo`, read-reply.ts).
 */
import { invariant } from "../assert.js";
import type { StepLexicon } from "./steps.js";
import { ROLE, SERIES } from "../grammar/jobs.generated.js";
import { speakerId, turnPersons } from "./log.js";
import { match, type TermSite } from "./match.js";
import { personTerms } from "./read-reply.js";
import { carriedOf } from "./reply-record.js";
import { isCompared } from "./translate-marks.js";
import { answerable, termDetails, claimTerms, isEmptyClaim, negativeBody, statementAct, str } from "./translate-helpers.js";
import { droppedParts } from "./translate-dropped.js";
import { askersSakes, prescriptionOf, prescriptionRow } from "./translate-sake.js";
import { readingParts } from "./translate-steps.js";
import { NoRow } from "./translate-speech-acts.js";
import { answerId, readingOf, type Talk } from "./translate-types.js";
import { openAttitude } from "./standing.js";
import type { Translator } from "./translate.js";
import type { Claim, Frame, Link, Reading, Term } from "./types.js";

/** Where a claim is said: the claim, and its reading's turn persons. */
export type Said = { claim: Claim; site: TermSite };

/** The degree words of a claim's terms: one on a label has no row, so its term is the plain label's (reported `dropped`). */
const degreesOf = (claim: Claim): string =>
  claimTerms(claim)
    .flatMap(termDetails)
    .concat(claim.details)
    .flatMap((d) => [d, ...(d.details ?? [])])
    .filter((d) => d.values["degree"] !== undefined)
    .map((d) => JSON.stringify(Object.entries(d.values).sort()))
    .sort()
    .join(" ");

/** Whether `a` says at least what `b` says. */
const says = (a: Said, b: Said, lexicon: StepLexicon | undefined): boolean => match(b.claim, a.claim, { querySite: b.site, targetSite: a.site, switches: {}, lexicon }) !== undefined;

/** Whether two claims say the same, degree words too: the sentence as it was asked. */
export const sameSaid = (a: Said, b: Said, lexicon: StepLexicon | undefined): boolean => says(a, b, lexicon) && says(b, a, lexicon) && degreesOf(a.claim) === degreesOf(b.claim);

const sameSpeaker = (tr: Translator, a: Reading, b: Reading): boolean => tr.turnOf.get(a.id)?.entry.speaker === tr.turnOf.get(b.id)?.entry.speaker;

/** Whether a reading is a short reply that says `to` again. */
const saysAgain = (reading: Reading, to: Reading): boolean => carriedOf(reading)?.from === to.id;

/** The top-level reading `step` places on from this one. */
const beside = (tr: Translator, reading: Reading, step: 1 | -1): Reading | undefined => {
  const at = tr.sentences.indexOf(reading);
  return at < 0 ? undefined : tr.sentences[at + step];
};

/** Whether every frame leaves the claim as it is: act words, calls, new nouns, attitudes and channels. */
const plainlyFramed = (reading: Reading): boolean =>
  reading.frames.every((f) => f.key === "edge:force" || f.key === "edge:vocative" || f.key === "slot:newMember" || f.key === "slot:stance" || f.key === "overlay:evidential:stance");

/**
 * The reading that says what holds instead of the claim `to` that `no` denies: `no` itself, or the short reply after a
 * bare *no*, when it claims that sentence with something more. None after a *no* to a negative body, which asserts, and
 * none from one that is negative itself (`yuol zazozor thugem vowurol vul.`, *no, he isn't walking now*): it restates the denial.
 */
export function correctionOf(tr: Translator, no: Reading, to: Reading): Reading | undefined {
  if (negativeBody(to.claim)) return undefined;
  const next = isEmptyClaim(no.claim) ? beside(tr, no, 1) : no;
  // A reply its own *no* turned over (`underNo`, read-reply.ts) denies the claim, and says nothing instead.
  if (!next || negativeBody(next.claim) || carriedOf(next)?.no || !plainlyFramed(next) || (next !== no && !(sameSpeaker(tr, no, next) && saysAgain(next, to)))) return undefined;
  const [said, asked] = [next, to].map((r): Said => ({ claim: r.claim, site: tr.site(r.id) })) as [Said, Said];
  const { lexicon } = tr.options;
  return says(said, asked, lexicon) && !sameSaid(said, asked, lexicon) ? next : undefined;
}

/**
 * The root of the attitude about something still open that a short reply puts on its own *yes* or *no* (`yuol theguyom.`,
 * *no, hopefully*). Such an attitude claims nothing (feelings.md#speaker-attitude), so neither does the answer it is about.
 * Undefined for a reply that says more of the event, whose *yes* or *no* answers by itself.
 */
export function openAnswer(tr: Translator, reading: Reading, to: Reading): string | undefined {
  const root = reading.frames.map(openAttitude).find((r) => r !== undefined);
  return root !== undefined && addsNothing(tr, reading, to) ? root : undefined;
}

/** Whether a short reply says the sentence `to` again and nothing more of the event: only how its speaker takes the answer. */
function addsNothing(tr: Translator, reading: Reading, to: Reading): boolean {
  const said = (r: Reading): Said => ({ claim: r.claim, site: tr.site(r.id) });
  // After a *no* the reply says the sentence turned over, so it adds nothing to it (`underNo`, read-reply.ts).
  return saysAgain(reading, to) && (!!carriedOf(reading)?.no || sameSaid(said(reading), said(to), tr.options.lexicon));
}

/** The words that say how likely a claim is: MAY, and a likelihood (`th+87`). */
const HEDGES: ReadonlySet<string> = new Set(["overlay:may:stance", "lexReading:number:stance"]);

/**
 * Whether a short reply hedges its own *yes* or *no* (`yaol thomam.`, *yes, maybe*; `yuol thomam.`, *no, maybe*). The
 * reply's claim, the sentence again with the hedge on it, is then the whole answer: "MAY says it could be so"
 * (knowing.md#may), so its *yes* or *no* claims nothing outright.
 */
export const hedgedAnswer = (tr: Translator, reading: Reading, to: Reading): boolean => reading.frames.some((f) => HEDGES.has(f.key)) && addsNothing(tr, reading, to);

/** The remarks in a question that stay its asker's: an attitude, MIRATIVE and *contrary to*; its sake words are {@link askersSakes}. */
const REMARKS: ReadonlySet<string> = new Set(["slot:stance", "overlay:mirative:stance", "hookJob:zone"]);

/**
 * What a *yes* or *no* to the question `to` answers. "In a question, your remarks stay outside what is asked, so the
 * listener answers only the claim" (word-reach.md#boxes), so the asker's attitude, surprise, plan and sake are no part of
 * it. Any other sentence is answered as it stands.
 */
export function askedOf(to: Reading): Reading {
  if (!to.frames.some((f) => f.key === "edge:force" && f.values["ask"] === "yesNo")) return to;
  return withoutRemarks(to, REMARKS, askersSakes(to));
}

/** `reading` without the remarks whose keys are `keys`, and without `more`. */
function withoutRemarks(reading: Reading, keys: ReadonlySet<string>, more: readonly Frame[] = []): Reading {
  const own = new Set<Frame>([...reading.frames.filter((f) => keys.has(f.key)), ...more]);
  return own.size ? { ...reading, frames: reading.frames.filter((f) => !own.has(f)) } : reading;
}

/** The remarks in a statement that leave its claim as it is: an attitude, MIRATIVE and a bare *not that* (`thul`). */
const ASIDES: ReadonlySet<string> = new Set(["slot:stance", "overlay:mirative:stance", "joinSeries:not:standalone"]);

/** What a statement claims of the event, without its speaker's remarks. One about something still open keeps them, since it claims nothing. */
export function claimedOf(said: Reading): Reading {
  return said.frames.some(openAttitude) ? said : withoutRemarks(said, ASIDES, askersSakes(said));
}

/** The words a *no* to a question leaves out of what it denies: MAY, since what can't be so is not so, and the listener's channel, which says what the answer rests on (evidentiality.md#forecast). */
const LEFT_BY_NO: ReadonlySet<string> = new Set(["overlay:may:stance", "overlay:evidential:stance"]);

/** Whether a *no* to `asked` ({@link askedOf}) denies its claim: with no word on it but one of {@link LEFT_BY_NO}. */
export const deniable = (asked: Reading): boolean =>
  answerable({ ...asked, frames: asked.frames.filter((f) => !LEFT_BY_NO.has(f.key) || !!f.holderHost || !!f.inner?.length || !!f.values["reach"]) });

/**
 * Whether a statement has MAY or a holder on its claim and no other word. A *yes* says that "the claim matches"
 * (polar-inventory.md#the-six-polar-words), so it says such a claim with that word. A channel is none: it is how the
 * statement's own speaker knows, and whoever replies "never inherits it" (evidentiality.md#carry-forward).
 */
const hedgedOrHeld = ({ frames }: Reading): boolean => {
  const words = frames.filter((f) => f.key !== "slot:newMember");
  return words.length > 0 && words.every((f) => f.key === "overlay:may:stance" || f.key === "xFamily:holder" || !!f.holderHost);
};

/**
 * The sentence a *yes* to a question says, with the word on it that the question asks about (`yel zazozon vowurol
 * thobathel. yaol.`, *should he walk? yes*): written as the answer's own reading. A *no* to a prescription denies the
 * *should*, since "whether the walking *ought* to happen" is what it asks (ought-for-a-sake.md
 * #prescription-the-ought-this-act-for-this-sake). A statement's *should* is its claim, so a *yes* or *no* to it does the
 * same, for the same sake, and the *no* clashes with it, as one to any statement does; a *yes* to one {@link hedgedOrHeld}
 * says it again too. Returns whether it wrote it: the answer is a polar word alone, and the sentence is no list, no
 * command and no fill question, and has its row.
 */
export function sayAgain(tr: Translator, reading: Reading, polar: Link, to: Reading): boolean {
  const force = to.frames.find((f) => f.key === "edge:force");
  const asked = force?.values["ask"] === "yesNo";
  if ((force && !asked && !statementAct(force)) || to.unread.length || to.claim.clauses || isEmptyClaim(to.claim)) return false;
  if (claimTerms(to.claim).some((t) => (t.kind === "list" && t !== negativeBody(to.claim)) || t.kind === "blank" || t.kind === "clause" || t.kind === "quote")) return false;
  if (!isEmptyClaim(reading.claim) || !reading.frames.every((f) => f.key === "edge:vocative" || statementAct(f))) return false;
  const again: Reading = {
    ...(asked ? askedOf(to) : claimedOf(to)),
    id: reading.id,
    links: to.links.filter((l) => l.kind !== "linker" && l.kind !== "discourse" && l.key !== "edge:polar"),
  };
  again.frames = again.frames.filter((f) => f !== force && f.key !== "edge:vocative");
  const ought = prescriptionOf(again);
  if (!ought && (polar.values?.["series"] === SERIES.rankLess || !(asked || hedgedOrHeld(again)))) return false;
  // An *I* or a *you* in it is its own speaker's.
  for (const term of personTerms([to.frames, to.claim])) if (!tr.people.has(term)) tr.people.set(term, to.id);
  const [left, visited] = [tr.left.length, tr.visited];
  tr.visited = [again];
  try {
    if (ought) prescriptionRow(tr, again, ought, to, polar.values?.["series"] === SERIES.rankLess ? -1 : 1);
    else tr.rowed(again);
  } catch (e) {
    if (!(e instanceof NoRow)) throw e;
  }
  if (tr.readings.at(-1) !== reading.id) {
    tr.left.length = left;
    tr.visited = visited;
    return false;
  }
  const accounting = tr.accounting.get(reading.id);
  invariant(accounting, `a reading that is written has its accounting (${reading.id})`);
  tr.use(polar, ...reading.frames);
  accounting.parts.push(...readingParts(reading));
  tr.left.push(...droppedParts(tr, again));
  tr.notes.push({ reading: reading.id, frame: { ...polar, construction: polar.key } });
  return true;
}

/**
 * A *yes* or *no* before a body (`yel zazozon vowurol thobathel. yaol zazozor vowurol.`, *should he walk? yes, he
 * walks*). The word answers the question, and "the body is your own claim" (polar-inventory.md#yes-no-and-not-that), so
 * the reading claims both, as the two sentences `yaol. zazozor vowurol.` do. The answer is written under an id of its own
 * ({@link answerId}), so the channel, the holder, the time and the new nouns it says are not the body's. Returns whether it
 * took the reading, which it leaves to the body's row when the word answers nothing by itself, and for a *no* whose body
 * says what holds instead ({@link correctionOf}).
 */
export function answerBeside(tr: Translator, reading: Reading, talk: Talk): boolean {
  const { id, links } = reading;
  const polar = links.filter((l) => l.key === "edge:polar");
  if (!polar.length) return false;
  const rest = links.filter((l) => l.key !== "edge:polar");
  const ought = !!prescriptionOf({ ...reading, links: rest });
  // What an asked reading asks is read off its one id, with one set of marks, so its answer shares both.
  const shared = tr.isAsked(id);
  if (!ought && ((shared && tr.used.has(polar[0]!)) || onlyRemarks(tr, reading) || (talk.answer && talk.answer.sign < 0 && correctionOf(tr, reading, talk.answer.to)))) return false;
  const own = shared ? id : answerId(id);
  const [lines, left, notes, used, visited] = [tr.lines.length, tr.left.length, tr.notes.length, tr.used, tr.visited];
  const alone: Reading = { ...reading, id: own, claim: { roles: {}, predicate: [], details: [] }, frames: [], links: polar, order: [], unordered: [], unread: [] };
  delete alone.stanceLists;
  if (!shared) {
    const turn = tr.turnOf.get(id);
    if (turn) tr.turnOf.set(own, turn);
    tr.byId.set(own, alone);
  }
  tr.used = new Set(tr.options.blanks ?? []);
  tr.visited = [alone];
  tr.rowed(alone);
  const accounting = tr.accounting.get(own);
  tr.accounting.delete(own);
  const [, , ...rules] = tr.lines.splice(lines);
  const written = tr.readings.at(-1) === own;
  if (written) tr.readings.pop();
  const marks = shared ? [...(tr.marks.get(id) ?? [])] : [];
  // The body's own come after: a later sentence is about the body, and a wrap of the answer would be the body's too.
  const [wrapped] = shared ? [tr.wraps, tr.marks, tr.plainTerms, tr.sakeActs].map((of) => of.delete(id)) : [false];
  [tr.used, tr.visited] = [used, visited];
  // A mark of an order names the word it is of, so it may be the body's too.
  if (!written || !accounting || !rules.length || wrapped || !marks.every(isCompared)) {
    tr.left.length = left;
    tr.notes.length = notes;
    return false;
  }
  // What is reported of the answer is reported of the sentence, once the body is in the program too.
  const [itsLeft, itsNotes] = [tr.left.splice(left), tr.notes.splice(notes)];
  for (const said of [...itsLeft, ...itsNotes]) said.reading = readingOf(said.reading);
  reading.links = rest;
  try {
    tr.rowed(reading);
  } finally {
    reading.links = links;
  }
  const body = tr.accounting.get(id);
  if (tr.readings.at(-1) !== id || !body) return true;
  tr.left.splice(left, 0, ...itsLeft);
  tr.notes.splice(notes, 0, ...itsNotes);
  tr.lines.push(...(shared ? [] : [`on(${str(own)}) :- on(${str(id)}).`]), ...rules);
  if (marks.length) tr.marks.set(id, new Set([...marks, ...(tr.marks.get(id) ?? [])]));
  tr.accounting.set(id, { parts: [...accounting.parts, ...body.parts], used: new Set([...accounting.used, ...body.used]) });
  return true;
}

/** Whether a short reply adds only how its speaker takes the answer (`yaol tholezem.`, *yes, luckily*): it then says nothing of the event, and what a remark on a *should* is about, no page says. */
function onlyRemarks(tr: Translator, reading: Reading): boolean {
  const from = carriedOf(reading)?.from;
  const to = from === undefined ? undefined : tr.byId.get(from);
  return !!to && addsNothing(tr, reading, to);
}

/**
 * Who answers each turn that calls no one while its speaker is the only one to have spoken: the other speaker, whose
 * short reply, *yes* or *no* is to a sentence of it. With "only two people … talking" the turn's *you* is "the other
 * one" (speech-moves.md#vocative). As pairs of the turn's own `listener(N)` and the speaker.
 */
export function answeredTurns(tr: Translator, readings: readonly Reading[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const reading of readings) {
    const at = tr.turnOf.get(reading.id);
    if (!at) continue;
    const to = [carriedOf(reading)?.from, ...reading.links.filter((l) => l.key === "edge:polar" || l.kind === "answer").map((l) => l.to)];
    for (const id of to) {
      const asked = id === undefined ? undefined : tr.turnOf.get(id);
      if (!asked || asked.entry.speaker === at.entry.speaker || asked.entry.addressees?.to.length) continue;
      if (new Set(tr.entries.slice(0, at.turn + 1).map((e) => e.speaker)).size !== 2) continue;
      const { listener } = turnPersons({ speaker: asked.entry.speaker }, asked.turn);
      if (!out.has(listener)) out.set(listener, speakerId(at.entry.speaker));
    }
  }
  return out;
}

/**
 * The claim of a short reply to a command that names no doer. "A command or a prohibition with no `/z/` word is for the
 * person you're talking to" (speech-moves.md#speech-act), and the reply says that sentence again, so another speaker's
 * `thelom.` (*not yet*) after `yom vowurol.` is about the one the command was for: its turn's *you*.
 */
export function withDoer(tr: Translator, reading: Reading): Claim {
  const { claim } = reading;
  let from = carriedOf(reading)?.from;
  let command: Reading | undefined;
  while (from !== undefined && (command = tr.byId.get(from))) from = carriedOf(command)?.from;
  const force = command?.frames.find((f) => f.key === "edge:force");
  const word = force?.words[0];
  if (!command || !word || (force.values["series"] !== SERIES.rankMore && force.values["series"] !== SERIES.not)) return claim;
  if (!claim.verb || claim.roles[ROLE.subject] || command.claim.roles[ROLE.subject] || !tr.turnOf.has(command.id) || sameSpeaker(tr, reading, command)) return claim;
  const doer: Term = { kind: "listener", word };
  tr.people.set(doer, command.id);
  return { ...claim, roles: { ...claim.roles, [ROLE.subject]: doer } };
}
