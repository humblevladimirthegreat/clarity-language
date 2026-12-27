/**
 * What a sentence says after its speaker's own *no*, and who a short reply to a command is about.
 *
 * After `yuol` "the body is your own claim: restate the denial … or say what holds instead" (polar-inventory.md
 * #yes-no-and-not-that). A short reply there says the sentence it answers again with its own words put in
 * (fill-ask-jobs.md#short-replies), so its claim would say what its *no* denies:
 *
 * - With a word that says more of the event (`yuol hanurul.`, *no, at night*; `yuol wamezem.`, *no, slightly*) it says
 *   what holds instead ({@link correctionOf}). The *no* answers the sentence as it was asked and denies no such case of
 *   it: `corrected(T)`, which rules out T itself and nothing narrower (`asAsked`, solve-questions.ts).
 * - With only `/th/` words (`yuol tholezem.`, *no, luckily*; `yuol thahum blerulal.`, *no, because of the rain*), which
 *   "say how the speaker stands to the claim", it adds nothing to the event, so they are about the *no*:
 *   {@link underNo} gives the claim as denied.
 */
import type { StepLexicon } from "./steps.js";
import { ROLE, SERIES } from "../grammar/jobs.generated.js";
import { speakerId, turnPersons } from "./log.js";
import { match, type TermSite } from "./match.js";
import { carriedOf } from "./reply-record.js";
import { termDetails, claimTerms, isEmptyClaim, negativeBody, replaceTerm } from "./translate-helpers.js";
import { openAttitude } from "./translate-holder.js";
import { talkOf } from "./translate-links.js";
import type { Frames, Talk } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Reading, Term } from "./types.js";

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

/**
 * The reading a *no* of the speaker's own answers right before what `reading` says: its own polar word's, or, for a
 * short reply, that of the bare *no* just before it (`yuol. hanurul.`), which a reply skips.
 */
function answeredNo(tr: Translator, reading: Reading, talk: Talk): Reading | undefined {
  if (talk.answer) return talk.answer.sign < 0 ? talk.answer.to : undefined;
  const before = beside(tr, reading, -1);
  if (!before || !isEmptyClaim(before.claim) || !sameSpeaker(tr, before, reading)) return undefined;
  const answer = talkOf(tr, before).answer;
  return answer && answer.sign < 0 && saysAgain(reading, answer.to) ? answer.to : undefined;
}

/** Whether every frame leaves the claim as it is: act words, calls, new nouns, attitudes and channels. */
const plainlyFramed = (reading: Reading): boolean =>
  reading.frames.every((f) => f.key === "edge:force" || f.key === "edge:vocative" || f.key === "slot:newMember" || f.key === "slot:stance" || f.key === "overlay:evidential:stance");

/**
 * The reading that says what holds instead of the claim `to` that `no` denies: `no` itself, or the short reply after a
 * bare *no*, when it claims that sentence with something more. None after a *no* to a negative body, which asserts.
 */
export function correctionOf(tr: Translator, no: Reading, to: Reading): Reading | undefined {
  if (negativeBody(to.claim)) return undefined;
  const next = isEmptyClaim(no.claim) ? beside(tr, no, 1) : no;
  if (!next || !plainlyFramed(next) || (next !== no && !(sameSpeaker(tr, no, next) && saysAgain(next, to)))) return undefined;
  const [said, asked] = [next, to].map((r): Said => ({ claim: r.claim, site: tr.site(r.id) })) as [Said, Said];
  const { lexicon } = tr.options;
  return says(said, asked, lexicon) && !sameSaid(said, asked, lexicon) ? next : undefined;
}

/**
 * The claim of a short reply that puts only `/th/` words after its speaker's *no*, and whether it is denied: T denied,
 * or, after a *no* to a negative body (`yel zazozon vowurol vul. yuol tholezem.`), T itself. Undefined for any other
 * reading, and beside a frame that already takes the claim back or weakens it (MAY, a restrictor, *not yet*).
 */
export function underNo(tr: Translator, reading: Reading, talk: Talk, frames: Frames): { claim: Claim; deny: boolean } | undefined {
  const to = answeredNo(tr, reading, talk);
  if (!to || !saysAgain(reading, to)) return undefined;
  const kept = new Set([frames.attitude, frames.channel, frames.because, ...frames.standalone]);
  if (Object.values(frames).flat().some((f) => f && !kept.has(f)) || !reading.frames.some((f) => f.family !== "force" && f.family !== "call" && f.family !== "binder")) return undefined;
  const said = (r: Reading): Said => ({ claim: r.claim, site: tr.site(r.id) });
  if (!sameSaid(said(reading), said(to), tr.options.lexicon)) return undefined;
  const negative = negativeBody(reading.claim);
  if (!negative) return { claim: reading.claim, deny: true };
  // The *no* takes the denial back, so its list is read, though no line writes it.
  tr.write(negative);
  tr.use(...(negative.frames ?? []));
  return { claim: replaceTerm(reading.claim, negative, negative.members[0]!), deny: false };
}

/**
 * The root of the attitude about something still open that a short reply puts on its own *yes* or *no* (`yuol theguyom.`,
 * *no, hopefully*). Such an attitude claims nothing (feelings.md#speaker-attitude), so neither does the answer it is about.
 * Undefined for a reply that says more of the event, whose *yes* or *no* answers by itself.
 */
export function openAnswer(tr: Translator, reading: Reading, to: Reading): string | undefined {
  const root = reading.frames.map(openAttitude).find((r) => r !== undefined);
  const said = (r: Reading): Said => ({ claim: r.claim, site: tr.site(r.id) });
  return root !== undefined && saysAgain(reading, to) && sameSaid(said(reading), said(to), tr.options.lexicon) ? root : undefined;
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
