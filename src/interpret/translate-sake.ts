/**
 * The sake row (sakes.md#met, for-a-sake.md#whose-stake): a sake word on `/ɡ/` after a noun says how that belonging
 * stands toward a sake, and that it is yours (sakes.md: "The sake word on `/ɡ/` already says the house is yours"). The
 * verbless claim `zohahal guwatham.` is the term `sake(Thing, Who, Sake, Stance, Ending)`, with no `isa(Thing, ..)` for
 * the sake word:
 *
 * - `Thing` the noun's term (a first mention keeps its `isa` witness),
 * - `Who` whose stake it is: the `bl-` party after the sake word, else the turn's speaker (`sp("…")`; a question has
 *   no turn, so `speaker`),
 * - `Sake` the sake root (`uwa` competence), `Stance` the stance vowel (`a` met, `u` unmet), and `Ending` the ending
 *   by its job (`concrete`, `abstract`, `resume`: the time horizon on met, the changeability on unmet), kept as said.
 *
 * `holds(sake(nm("t:0.0",z),sp("A"),uwa,open,abstract)) :- on("t:0.0").` A sake word in a list (`zanal godethur guwathal gal.`),
 * beside a verb, a feeling word, or a sake word with any frame or detail of its own stays left.
 *
 * Row 105 (sakes.md#personal-possession): on a noun that is not yours the sake word goes on `/w/` right before `goyom`,
 * with the same term and a mark that names the sake ({@link stimulusSake}).
 */
import { pool } from "./translate-conditions.js";
import { invariant } from "../assert.js";
import { carriedOf } from "./reply-record.js";
import { accountReading, claimTerms, deniedClaim, isEmptyClaim, name, over, plainView, str, termFrames, seamVowelOf } from "./translate-helpers.js";
import { only } from "./translate-holder.js";
import { besidePair, readingPair } from "./translate-pairs.js";
import type { Ctx, Frames, Why } from "./translate-types.js";
import { type Translator } from "./translate.js";
import { readingParts } from "./translate-steps.js";
import { termWords } from "./translate-dropped.js";
import { readingFrames } from "./translate-frames.js";
import { besideFeeling, heldBy, imagined, isFeeling, loneWrap, stakeCtx, stakeOf, stakeWords, strengthOf } from "./translate-feeling.js";
import { markRows } from "./translate-marks.js";
import type { Claim, Detail, Frame, Link, Reading, Term } from "./types.js";
import { memberText } from "../forms/set-jobs.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import type { Ending } from "../parse/types.js";

/** A noun's sake word: the detail it is, or that it stands before, its sake frame, and the `bl-` party whose stake it is. */
export type NounSake = { detail: Detail; frame: Frame; party?: Term };
export type SakeClaim = NounSake & { thing: Term };

/** The values a plain sake word carries: no feeling tail (`horizon`, `locus`). */
const SAKE_VALUES: ReadonlySet<string> = new Set(["root", "pos", "stanceVowel", "ending"]);

/** The values of a plain sake word: its sake, its stance vowel and its ending, with no feeling tail. */
const plainSake = (f: Frame): boolean => Object.keys(f.values).every((k) => SAKE_VALUES.has(k)) && !!f.values["root"] && !!f.values["stanceVowel"] && !!f.values["ending"];

/** Whether a frame is a plain sake word on `/w/`, with no frame or detail of its own. */
const plainBefore = (f: Frame): boolean =>
  f.key === "lexReading:sake" && f.values["pos"] === ROLE.nextDescriber && plainSake(f) && !f.content?.length && !f.hosted && !f.inner?.length && !f.details?.length;

/** The `/w/` sake word right before an adjective (`wodetham gohamul`), the detail's one frame; undefined for any other detail. */
export function detailSake(d: Detail): Frame | undefined {
  const f = d.frames?.length === 1 ? d.frames[0]! : undefined;
  return f && d.key === "slot:adj" && plainBefore(f) ? f : undefined;
}

/** The `/w/` sake word right before `goyom` *as stimulus* (`wawethal goyom`), on a noun that is not yours, with the party after `goyom`; undefined with none, with two, or for any other detail. */
export function stimulusSake(d: Detail): NounSake | undefined {
  const own = d.frames?.find((f) => f.key === d.key);
  const [frame, ...more] = d.frames?.filter((f) => f !== own) ?? [];
  if (d.key !== "overlay:stimulus:adjective" || !own || !frame || more.length || !plainBefore(frame) || frame.party) return undefined;
  if (own.content?.length || own.hosted || own.inner?.length || own.details?.length) return undefined;
  return { detail: d, frame, ...(own.party && { party: own.party }) };
}

/** The sake word on `/ɡ/` that a noun's detail is (`gawethal`), the noun yours; undefined for any other detail. */
function ownSake(d: Detail): NounSake | undefined {
  const frame = d.frames?.length === 1 ? d.frames[0]! : undefined;
  if (d.key !== "lexReading:sake:adjective" || frame?.key !== d.key || frame.content?.length || frame.hosted || frame.inner?.length || !plainSake(frame)) return undefined;
  return { detail: d, frame, ...(frame.party && { party: frame.party }) };
}

/**
 * Whether a reading's `/w/` sake words have row 100's mark: "about that one property" (for-a-sake.md#attachment-sites),
 * so the claim is the one without them, and a mark beside it says how the property stands toward the sake. A denial or a
 * condition would take the sake word with the property (*isn't pleasantly hot* is not *isn't hot*), so only a plain
 * statement or question has it, one with no frame but its act word, a call and first mentions.
 */
export function propertySakes(reading: Reading): boolean {
  const plain = reading.frames.every((f) => f.key === "slot:newMember" || f.key === "edge:vocative" || f.key === "edge:force");
  return plain && !reading.stanceLists?.length && !claimTerms(reading.claim, false).some((t) => t.kind === "list");
}

/** The verbless claim the sake row takes: one thing in `/z/` and one sake word, on `/ɡ/` or right before `goyom`, or undefined. */
export function sakeOf(reading: Reading): SakeClaim | undefined {
  const { claim } = reading;
  const thing = claim.roles.subject;
  const pred = claim.predicate[0];
  if (reading.unread.length || claim.verb || claim.clauses || claim.roles.object || claim.roles.extraNoun || claim.details.length || claim.predicate.length !== 1) return undefined;
  if (thing?.kind !== "thing" || pred?.kind !== "thing" || termFrames(thing).length || termFrames(pred).length) return undefined;
  if (reading.stanceLists?.length || reading.frames.some((f) => f.key !== "slot:newMember")) return undefined;
  if (thing.details.some((d) => d.frames?.length || d.content?.length || d.hosted)) return undefined;
  const [detail, ...rest] = pred.details;
  if (!detail || rest.length || detail.content?.length || detail.details?.length || detail.hosted) return undefined;
  const sake = ownSake(detail) ?? stimulusSake(detail);
  return sake && { thing, ...sake };
}

/** The sake row's rules for a reading {@link sakeOf} took. */
export function sakeRow(tr: Translator, reading: Reading, s: SakeClaim): void {
  const id = str(reading.id);
  const out: string[] = [];
  const ctx: Ctx = { reading, id, subst: new Map(), asserted: true, out };
  for (const f of reading.frames) if (f.key === "slot:newMember" && f.hosted) tr.newMembers.add(f.hosted);
  const { root, ending } = s.frame.values;
  const thing = tr.term(s.thing, memberText("form.roleLetter", ROLE.subject), ctx);
  const who = s.party ? tr.term(s.party, memberText("form.roleLetter", ROLE.extraNoun), ctx) : tr.speaker(reading);
  const text = `sake(${thing},${who},${name(root!)},${seamVowelOf(s.frame, "stanceVowel")!},${name(ending as Ending)})`;
  tr.rule(ctx, text, []);
  pool(tr, reading, text, reading.claim, 1);
  // Before `goyom` the sake word is no part of the detail's own word, so a mark says which sake it is (row 105).
  markRows(tr, reading, readingFrames(reading), ctx);
  tr.use(s.detail, s.frame, ...(s.detail.frames ?? []), ...reading.frames);
  const parts = readingParts(reading);
  if (!accountReading(tr, reading, parts)) return;
  tr.readings.push(reading.id);
  tr.lines.push(`% ${reading.id}`, `on(${id}).`, ...out);
}

/**
 * The sentence a `/th/` word of `reading` was said in: a short reply carries a *should* from the question that asks about
 * it, through any reply between (fill-ask-jobs.md#short-replies), and the *your* of a sake with no `/b/` is whoever said it.
 */
function saidIn(tr: Translator, reading: Reading, f: Frame): Reading {
  const carried = carriedOf(reading);
  const own = reading.frames.find((other) => other.words[0] === f.words[0]);
  if (!carried || !own || !carried.parts.has(own)) return reading;
  const from = tr.byId.get(carried.from);
  invariant(from, `the sentence a reply carries from is read (${carried.from})`);
  return saidIn(tr, from, f);
}

/** The links a prescription's act may have: who its pronouns and its person pointers are. */
const ACT_LINKS: ReadonlySet<Link["kind"]> = new Set(["anaphor", "speaker", "listener", "addressees"]);

/**
 * Row 77 (ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake, for-a-sake.md#whose-stake): prescription
 * `the` on a clause alone, the act that ought to happen for a sake. The sake frame it takes, or undefined: a reading
 * with no frame but the one prescription word (and the first mentions it brings), on a claim with no clause or blank of
 * its own, and no list but the one that denies it.
 */
export function prescriptionOf(reading: Reading): Frame | undefined {
  const { claim } = reading;
  const sakes = reading.frames.filter((f) => f.key !== "slot:newMember");
  const f = sakes.length === 1 ? sakes[0] : undefined;
  if (!f || f.key !== "lexReading:sake" || seamVowelOf(f, "stanceVowel") !== VOWEL.front || !f.values["root"] || !f.values["ending"]) return undefined;
  if (!Object.keys(f.values).every((k) => SAKE_VALUES.has(k)) || f.content?.length || f.hosted || f.inner?.length) return undefined;
  if (reading.unread.length || reading.stanceLists?.length || reading.links.some((l) => !ACT_LINKS.has(l.kind))) return undefined;
  // `vur` is *something else*, which denies no act.
  const denied = deniedClaim(claim);
  if (!claim.verb || claim.clauses || isEmptyClaim(claim) || (denied ? denied.list.values["ending"] === ENDING.resume : claimTerms(claim).some((t) => t.kind === "list"))) return undefined;
  return f;
}

/**
 * Row 77's rules: `holds(sake(T, Who, Sake, front, Ending)) :- on(Id).` and no `holds(T)`, since with `e` the act ought to
 * happen and is not said to; row 58's term, `Who` the `bl-` party after the sake word, else the turn's speaker. The act
 * is not asserted, so a first mention in it is written as its kind, as under a say word. With the act denied (*ought not
 * to*), `T` is `neg(T)` ({@link sakeAbout}) in either order, since `vul` denies its list alone and the *should* covers
 * it (joins.md#negation-u, say-tense.md#must-should). For a *yes* or *no* to a
 * question that asks it (translate-answers.ts `sayAgain`), `asked` is the question, whose speaker's stake it is ("a sake
 * word with no `/b/` is about *your* sake"), and `sign` below 0 denies the *should*. One a short reply carries is the
 * asker's too ({@link saidIn}).
 */
export function prescriptionRow(tr: Translator, reading: Reading, f: Frame, asked: Reading = reading, sign: 1 | -1 = 1): void {
  const id = str(reading.id);
  const out: string[] = [];
  const ctx: Ctx = { reading, id, subst: new Map(), asserted: false, out };
  const { root, ending } = f.values;
  const who = f.party ? tr.term(f.party, memberText("form.roleLetter", ROLE.extraNoun), ctx) : tr.speaker(saidIn(tr, asked, f));
  const text = `sake(${sakeAbout(tr, reading.claim, ctx)!},${who},${name(root!)},${seamVowelOf(f, "stanceVowel")!},${name(ending as Ending)})`;
  // No pool: the claim the term holds is the act's, which this reading does not claim (row 58 pools none either).
  tr.rule(ctx, sign < 0 ? `neg(${text})` : text, []);
  tr.use(...reading.frames);
  tr.useSharedLinks();
  // Whom the act takes beside the one who is named (`zuwenx`, me and others) is a mark, as on any claim (row 100).
  markRows(tr, reading, readingFrames(reading, new Set([f]), true), ctx);
  if (!accountReading(tr, reading, readingParts(reading))) return;
  tr.readings.push(reading.id);
  tr.lines.push(`% ${reading.id}`, `on(${id}).`, ...out);
}

/**
 * What a sake word beside a claim is about: the claim's term, or for a denied claim what did not happen, `neg(T)`
 * (`zalazun vudurul vul thawethamam.`, *I'm glad Alazun didn't help*). Undefined for a claim with any other list.
 */
export function sakeAbout(tr: Translator, claim: Claim, ctx: Ctx): string | undefined {
  const denied = deniedClaim(claim);
  if (denied) return `neg(${tr.substituted(claim, denied.list, denied.item, { ...ctx, asserted: false }).text})`;
  return claimTerms(claim).some((t) => t.kind === "list") ? undefined : tr.claim(claim, ctx);
}

/** Row 58's stance vowels: met, unmet and preference (`front`, prescription, is row 77's). */
const MOTIVE_VOWELS: ReadonlySet<string> = new Set([VOWEL.back, VOWEL.open, VOWEL.close]);

/** A lone sake word row 58 takes: its sake frame, its link to the sentence before (a feeling word has none), the words beside it that row 107 reads, and a view carried here that leaves it yours. */
export type LoneSake = { frame: Frame; link?: Link | undefined; beside: Frame[]; carried: Link[] };

/**
 * Row 58's lone sake word (thanks-and-sorry.md#saying-thanks, #saying-sorry): a reading with no claim whose one frame
 * is a met or unmet sake word on `/th/` with no values, content or details beyond its own (calls beside it), whose
 * `sakeAct` link points to the sentence before; its other links only the `bl-` word's. A feeling word (row 106) has no
 * such link, since it is "about nothing you can point to" (how-you-feel.md#feeling-no-object), and a holder or a channel
 * carried here does not cover it. Undefined for any other.
 */
export function loneSakeOf(reading: Reading): LoneSake | undefined {
  if (reading.unread.length || reading.stanceLists?.length || !isEmptyClaim(reading.claim)) return undefined;
  const frames = reading.frames.filter((f) => f.key !== "edge:vocative");
  const beside = besideFeeling(reading, frames);
  const sakes = frames.filter((f) => !beside.includes(f));
  const frame = sakes.length === 1 ? sakes[0] : undefined;
  if (!frame || frame.key !== "lexReading:sake" || !stakeOf(frame) || ![VOWEL.open, VOWEL.close].some((v) => v === seamVowelOf(frame, "stanceVowel"))) return undefined;
  const feeling = isFeeling(frame);
  if (!feeling && frame.details?.length) return undefined;
  const link = reading.links.find((l) => l.kind === "sakeAct" && l.words[0] === frame.words[0]);
  const carried = feeling ? reading.links.filter((l) => l.kind === "carriedFrame" && (l.key === "carry:holder" || l.key === "carry:channel")) : [];
  const words = stakeWords(frame).flatMap((t) => ("word" in t ? [t.word] : []));
  if ((!link && !feeling) || reading.links.some((l) => l !== link && !carried.includes(l) && !words.some((w) => l.words.includes(w)))) return undefined;
  return { frame, link, beside, carried };
}

/**
 * Row 58's rules for a lone sake word, a feeling word's too (rows 106 and 107): `holds(met(Who, Sake, Stance, Ending)) :- on(Id).`, the speaker's own sake or the
 * `bl-` party's ("a lone sake word marked as met … says that your own sake is met", how-you-feel.md#feeling-word), and
 * after a sentence `holds(sake(T, Who, Sake, Stance, Ending))` too, `T` what that sentence says happened, or did not.
 * A second lone sake word is about the act the first one is about. No pool, as row 58 pools none. A sentence before with
 * no term leaves it.
 */
export function loneSakeRow(tr: Translator, reading: Reading, s: LoneSake): void {
  const id = str(reading.id);
  const out: string[] = [];
  const ctx: Ctx = { reading, id, subst: new Map(), asserted: true, out };
  const act = s.link?.to ? tr.sakeActs.get(s.link.to) : NO_ACT;
  if (act === undefined) return tr.leave(reading, { construction: s.frame.construction, key: s.frame.key, reason: "noRow" });
  const frames = readingFrames(reading, undefined, true);
  const wrong = loneWrap(tr, reading, frames, ctx);
  if (wrong) return tr.leave(reading, wrong);
  const { root, ending } = stakeOf(s.frame)!;
  const who = s.frame.party ? tr.term(s.frame.party, memberText("form.roleLetter", ROLE.extraNoun), ctx) : (heldBy(ctx) ?? tr.speaker(reading));
  const stake = `${who},${name(root)},${seamVowelOf(s.frame, "stanceVowel")!},${name(ending as Ending)}`;
  tr.rule(ctx, tr.w(ctx, `met(${stake})`), []);
  if (act !== NO_ACT) tr.rule(ctx, `sake(${act},${stake})`, []);
  tr.sakeActs.set(reading.id, act);
  // *You* with your people (`blawanx`) is a mark, as on a clause.
  markRows(tr, reading, frames, ctx);
  tr.use(s.link, ...s.carried, ...reading.frames);
  if (!accountReading(tr, reading, readingParts(reading))) return;
  if (ctx.wrap) tr.wraps.set(reading.id, ctx.wrap);
  if (frames.may) tr.notes.push({ reading: reading.id, frame: frames.may });
  tr.readings.push(reading.id);
  tr.lines.push(`% ${reading.id}`, `on(${id}).`, ...out);
}

/** What a lone sake word with no act before it is about. */
const NO_ACT = "";

/**
 * Row 58 (for-a-sake.md#sake-preference, #whose-stake, holder.md#holder-plans-and-motives): a motive word, a sake word
 * on `/th/` on a clause, alone or under a holder's plain view (stated with a seam channel, or carried). The frame it
 * takes, a `Why` for one with no row (with anything but a holder and its channel beside it, `e`, in a list, with
 * values, content or details of its own, or on a list claim or no claim at all), undefined with none.
 */
export function motiveOf(reading: Reading, frames: Frames, ctx: Ctx, ownChannel: boolean): Frame | Why | undefined {
  const f = frames.motive;
  if (!f) return undefined;
  const bad: Why = { construction: f.construction, key: f.key, reason: "noRow" };
  // Rows 54 and 71: your attitude or MIRATIVE beside your own motive word goes to the notes (translate-holder.ts).
  // Row 63: the `uom` pair beside it marks the claim, as it does alone. Row 86: `hual` after it, alone.
  const keep: (keyof Frames)[] = frames.holder ? ["motive", "holder", "channel"] : usualOf(reading, frames, f, ctx) || everyTimeOf(reading, frames, f, ctx) ? ["motive", "restrictor"] : ["motive", "attitude", "mirative", "zone"];
  if (ownChannel || !only(frames, keep) || (ctx.wrap && !plainView(ctx.wrap))) return bad;
  if (frames.zone && besidePair(frames, f, frames.zone) === "noRow") return bad;
  if (frames.holder) {
    const held = readingPair(reading, frames, frames.holder, f);
    if (!frames.channel || held.over !== frames.holder || held.rule !== "rules" || readingPair(reading, frames, frames.channel, f).rule !== "data") return bad;
  }
  if (!stakeOf(f) || !MOTIVE_VOWELS.has(seamVowelOf(f, "stanceVowel") ?? "") || imagined(f, ctx)) return bad;
  if (reading.stanceLists?.some((l) => l.members.includes(f))) return bad;
  if (isEmptyClaim(reading.claim) || (claimTerms(reading.claim).some((t) => t.kind === "list") && !deniedClaim(reading.claim))) return bad;
  return f;
}

/**
 * Row 86 (for-a-sake.md#sake-preference): `hual` after the motive word, the usual reason. The bare `hual` (no listed
 * occasion) that a motive word `tho` covers, on a reading with no other frame and no wrap; undefined for any other.
 */
export function usualOf(reading: Reading, frames: Frames, f: Frame, ctx: Ctx): Frame | undefined {
  const r = frames.restrictor;
  if (!r || ctx.wrap || seamVowelOf(f, "stanceVowel") !== VOWEL.back || !only(frames, ["motive", "restrictor"])) return undefined;
  return isBareAlways(r) && over(reading, f, r) ? r : undefined;
}

/**
 * Row 86 (for-a-sake.md#sake-preference): a bare `hual` before the sake word covers the act and what it serves, each time
 * it happens (`zuwen vezuyol hual thawethom.`). Undefined for any other restrictor, or beside another frame or a wrap.
 */
export function everyTimeOf(reading: Reading, frames: Frames, f: Frame, ctx: Ctx): Frame | undefined {
  const r = frames.restrictor;
  return r && !ctx.wrap && only(frames, ["motive", "restrictor"]) && isBareAlways(r) && over(reading, r, f) ? r : undefined;
}

/** `hual` with no listed occasion, *always*. */
export const isBareAlways = (r: Frame): boolean =>
  r.values["series"] === SERIES.everythingBut && r.values["ending"] === ENDING.concrete && !r.occasions?.length && !r.hosted && !r.inner?.length && !r.content?.length;

/**
 * The sake words of a question that stay the asker's (for-a-sake.md#whose-stake: "a question or a command asks only about
 * the act"), each with the bare `hual` it covers (row 86). One whose `bl-` word is a blank asks whose sake it is, or where a feeling
 * pulls, so it is part of what is asked; a prescription is row 77's, and a lone sake word has no act beside it to ask about.
 */
export function askersSakes(reading: Reading): Frame[] {
  if (isEmptyClaim(reading.claim)) return [];
  const sakes = reading.frames.filter((f) => f.key === "lexReading:sake" && f.values["pos"] === ROLE.stance && MOTIVE_VOWELS.has(seamVowelOf(f, "stanceVowel") ?? "") && !stakeWords(f).some(blankIn));
  const usual = reading.frames.filter((r) => r.key === "lexReading:restrictor" && isBareAlways(r) && sakes.some((f) => seamVowelOf(f, "stanceVowel") === VOWEL.back && over(reading, f, r)));
  return [...sakes, ...usual];
}

/** Whether a term is a blank: a blank asked, a join with no items, or a list with one. */
const blankIn = (t: Term): boolean => t.kind === "blank" || (t.kind === "list" && (!t.members.length || t.members.some(blankIn)));

/** What an asker's sake word reads: its `bl-` word, whose term is written nowhere, the links on that word, and how strong a feeling is. */
export function askersSakeParts(tr: Translator, reading: Reading, f: Frame): object[] {
  const terms = stakeWords(f);
  for (const t of terms) tr.term(t, memberText("form.roleLetter", ROLE.extraNoun), { reading, id: str(reading.id), subst: new Map(), asserted: false, out: [] });
  tr.write(...strengthOf(f));
  const words = terms.flatMap(termWords);
  return reading.links.filter((l) => l.words.some((w) => words.includes(w)));
}

/** The frames the claim's body reads beside a usual motive: all but its `hual`, which marks the motive (row 86). */
export function withoutUsual(frames: Frames, usual: Frame | undefined): Frames {
  if (!usual) return frames;
  const rest: Frames = { ...frames };
  delete rest.restrictor;
  return rest;
}

/**
 * Row 58's term beside the claim's: `sake(T, Who, Sake, Stance, Ending)`, inside the holder's view when there is one.
 * `Who` is the `bl-` party, else the holder, else the turn's speaker, and `T` what did not happen on a denied claim
 * ({@link sakeAbout}). Row 86: with `hual` on the sake word (`always`), row 15's marker on that term too.
 */
export function motiveRow(tr: Translator, reading: Reading, f: Frame, ctx: Ctx, always?: Frame): void {
  const { root, ending } = stakeOf(f)!;
  const at = stakeCtx(reading, f, ctx);
  const who = f.party ? tr.term(f.party, memberText("form.roleLetter", ROLE.extraNoun), ctx) : (heldBy(at) ?? tr.speaker(reading));
  const sake = tr.w(at, `sake(${sakeAbout(tr, reading.claim, ctx)!},${who},${name(root)},${seamVowelOf(f, "stanceVowel")!},${name(ending as Ending)})`);
  tr.rule(at, sake, []);
  tr.use(f);
  if (!always) return;
  tr.fromRow(ctx, 86, { units: { "sake(T, Who, S, back, E)": sake } });
  tr.use(always);
}
