/** Translator say words and holders (docs/meta/solver.md): the wrap a say word, a holder or a zone puts on a claim, as functions taking the translator. */
import { namedEnglish } from "../closed-roots.js";
import { isZoneHope } from "../parse/classify.js";
import { throughAntecedent } from "./steps.js";
import type { Frame, Reading } from "./types.js";
import { only } from "./translate-holder.js";
import { openAttitude } from "./standing.js";
import { wrapText, type Ctx, type Frames, type SayWrap, type Why, type Wrap } from "./translate-types.js";
import { readingFrames } from "./translate-frames.js";
import { CONDITIONAL, ZONE_INTENTIONS, accountReading, holderId, isNotionalHolder, notionalHolder, claimTerms, isEmptyClaim, isOrList, name, over, str, termFrames, seamVowelOf } from "./translate-helpers.js";
import { evenIf } from "./translate-although.js";
import { markRows } from "./translate-marks.js";
import { condition, namedObstacle, nounCondition, pool, secondClause } from "./translate-conditions.js";
import { detailNumber } from "./value.js";
import { noteKind, thingKind } from "./translate-numeric.js";
import { pairException, pairFrame } from "./translate-pairs.js";
import { bareCtx } from "./translate-members.js";
import { type Translator } from "./translate.js";
import { readingParts } from "./translate-steps.js";
import { filledRules, fillRule } from "./translate-rows.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { hasVowel } from "../forms/vowel-parts.js";
import { isMemberJob, memberText } from "../forms/set-jobs.js";
import { isClaimRole } from "./claim-roles.js";
import { frontText, HOSTED } from "../forms/leaf-front.js";

// ── Say words and wraps ─────────────────────────────────────────────────────

/**
 * R4a-12 (D1): a say word over a hinge, *because*, *although*, MAY or a contrary zone:
 * `holds(say(W, P, R, A, E, D)) :- on(Id).` with `D` the wrapped content as one term, `if(C, O)`, `onlyif(C, O)`,
 * `iff(C, O)`, `because(C, O)`, `although(C, O)` (a `bl-` name as itself), `evenif(C, O)` for *even if*, `may(T)` or
 * `against(T, Z)`. Nothing else: no part holds, no MAY choice, no hinge rule.
 */
export function sayData(tr: Translator, reading: Reading, frames: Frames, inner: Frame): void {
  const combination = { construction: "frameCombination", reason: "noRow" };
  if (frames.holder || frames.mayHost || frames.likely || frames.restrictor || frames.universal || reading.stanceLists?.length) return tr.leave(reading, combination);
  if (reading.links.some((l) => l.kind === "carriedFrame" && l.key === "carry:holder")) return tr.leave(reading, combination);
  if (claimTerms(reading.claim).some((t) => t.kind === "list" || termFrames(t).length)) return tr.leave(reading, combination);
  const out: string[] = [];
  const ctx: Ctx = { reading, id: str(reading.id), subst: new Map(), asserted: false, out };
  // The say word itself is asserted; only what it wraps is data. Its filler may be a first mention, as in reading().
  for (const f of reading.frames) if (f.key === "slot:newMember" && f.hosted?.kind === "thing") tr.newMembers.add(f.hosted);
  const say = sayWrap(tr, reading, frames.say!, ctx, !frames.notional);
  if ("reason" in say) return tr.leave(reading, say);
  const bad = { construction: inner.construction, key: inner.key, reason: "noRow" };
  const t = tr.claim(reading.claim, ctx);
  let d: string;
  if (inner === frames.hinge || inner === frames.because || inner === frames.although) {
    const gloss = inner.values["gloss"] ?? "";
    const even = inner === frames.although && evenIf(reading, frames);
    const fn = inner === frames.hinge ? CONDITIONAL[gloss] : even ? "evenif" : gloss === "because" || gloss === "although" ? gloss : undefined;
    const noun = nounCondition(tr, inner);
    const named = inner === frames.although && !noun ? namedObstacle(inner) : undefined;
    const cond = noun || named ? undefined : condition(tr, reading, inner);
    if (!fn || (!noun && !named && (!cond || cond.frames.some((f) => f.key !== "slot:newMember") || tr.unrowed(cond) || claimTerms(cond.claim).some((x) => termFrames(x).length || isOrList(x))))) return tr.leave(reading, bad);
    const condText = noun?.text ?? (named ? tr.term(named, frontText(HOSTED), ctx) : tr.claim(cond!.claim, { ...ctx, reading: cond! }));
    d = `${fn}(${condText},${t})`;
    tr.use(inner);
    if (even) {
      // The *if* hinge shares the condition, so its links to it are read too.
      if (cond) condition(tr, reading, frames.hinge!);
      tr.use(frames.hinge);
    }
  } else if (inner === frames.may) {
    d = `may(${t})`;
    tr.use(inner);
  } else {
    const zone = zoneOf(tr, reading, inner, ctx);
    if ("reason" in zone) return tr.leave(reading, zone);
    d = `against(${t},${zone.term})`;
  }
  tr.rule(ctx, wrapText(say, d), []);
  for (const v of tr.visited) tr.use(...v.frames.filter((f) => f.key === "slot:newMember"));
  const parts = tr.visited.flatMap((v) => readingParts(v, v === reading));
  if (!accountReading(tr, reading, parts)) return;
  tr.wraps.set(reading.id, say);
  if (inner === frames.may) tr.notes.push({ reading: reading.id, frame: inner });
  tr.readings.push(reading.id);
  tr.lines.push(`% ${reading.id}`, `on(${ctx.id}).`, ...out);
}

/**
 * Row 6 (solver.md#holders-and-say-words): a phase word over a say word, by the phase rows' pair exceptions. *No longer*
 * (`huvum`, `huvul`) writes the say term as data, `holds(nolonger(say(W, P, R, A, E, T))) :- on(Id).`, which withdraws
 * an earlier say (`stops` in `SAY_RANK`). Any other phase word over a say word, a say word over the phase word, and a
 * phase word beside any other frame have no row.
 */
export function sayNoLonger(tr: Translator, reading: Reading, phase: Frame): void {
  const bad = { construction: phase.construction, key: phase.key, reason: "noRow" };
  const frames = readingFrames(reading, new Set([phase]));
  const others = Object.entries(frames).filter(([k, v]) => k !== "say" && (Array.isArray(v) ? v.length : v));
  if (!frames.say || others.length || reading.stanceLists?.length || reading.links.some((l) => l.kind === "carriedFrame")) return tr.leave(reading, bad);
  if (!over(reading, phase, frames.say)) return tr.leave(reading, bad);
  const rules = pairException(pairFrame(frames, phase), pairFrame(frames, frames.say))?.rules;
  if (!Array.isArray(rules)) return tr.leave(reading, bad);
  if (claimTerms(reading.claim).some((t) => t.kind === "list" || termFrames(t).length)) return tr.leave(reading, bad);
  const out: string[] = [];
  const ctx: Ctx = { reading, id: str(reading.id), subst: new Map(), asserted: false, out };
  for (const f of reading.frames) if (f.key === "slot:newMember" && f.hosted?.kind === "thing") tr.newMembers.add(f.hosted);
  const say = sayWrap(tr, reading, frames.say, ctx, true);
  if ("reason" in say) return tr.leave(reading, say);
  const term = wrapText(say, tr.claim(reading.claim, ctx));
  for (const rule of rules) {
    const r = fillRule(rule, { values: { S: term } });
    tr.rule(ctx, r.head, r.body, r.kind);
  }
  markRows(tr, reading, { ...frames, phase }, ctx);
  tr.use(phase);
  for (const v of tr.visited) tr.use(...v.frames.filter((f) => f.key === "slot:newMember"));
  const parts = tr.visited.flatMap((v) => readingParts(v, v === reading));
  if (!accountReading(tr, reading, parts)) return;
  tr.readings.push(reading.id);
  tr.lines.push(`% ${reading.id}`, `on(${ctx.id}).`, ...out);
}

/**
 * R4c decision 6 (evidentiality.md#evidence-clause): a reasoned channel's grounds after `blarl`, a plain clause with
 * no list, claimed as row 1, with the data `grounds(E, C)` (kept apart from `cause`). Checked before the claim is
 * written; the caller writes it. A `bl-` source noun is no grounds: it stays in the notes. Why it has no row: another source, a frame or a list in the grounds, or a list in the
 * claim.
 */
export function groundsOf(tr: Translator, reading: Reading, channel: Frame, ctx: Ctx): { text: string; reading: Reading } | Why {
  const bad = { construction: channel.construction, key: channel.key, reason: "noRow" };
  const hosted = channel.hosted;
  const link = hosted?.kind === "clause" ? reading.links.find((l) => l.kind === "standIn" && l.to === hosted.reading.id) : undefined;
  if (hosted?.kind !== "clause") return bad;
  if (!link || link.values?.["series"] !== SERIES.and || link.values["ending"] !== ENDING.standInLocked || isEmptyClaim(reading.claim)) return bad;
  if (claimTerms(reading.claim).some((t) => t.kind === "list")) return bad;
  const cond = hosted.reading;
  if (cond.frames.some((f) => f.key !== "slot:newMember") || tr.unrowed(cond) || cond.stanceLists?.length || claimTerms(cond.claim).some((t) => t.kind === "list" || termFrames(t).length)) return bad;
  condition(tr, reading, channel);
  return { text: tr.claim(cond.claim, { ...ctx, reading: cond, asserted: false }), reading: cond };
}

/** The supposition a written reading's wrap holds: a scene with no holder, or the scene under a holder's view. */
function sceneOf(w: Wrap | undefined): string | undefined {
  return w?.kind !== "view" ? undefined : (w.scene ?? (isNotionalHolder(w.holder) ? w.holder : undefined));
}

/**
 * Decision 4 (notional.md#notional-as-if-framing): NOTIONAL is Holders row 1 with one holder per supposition,
 * `notional(Id)` with Id the stated reading's id, never `holds(T)`; a later bare sentence it carries to takes the
 * same holder, so row 4 runs inside each supposition and two suppositions never clash with each other. A question
 * under NOTIONAL asks inside the view its `supposition` link names (the
 * reader's, readQuestion); with no link, its own holder, which nothing holds.
 *
 * Row 70 (notional.md#follow-up-endings-notional, the pair holder over NOTIONAL): a holder beside NOTIONAL covers the
 * scene (`held`), `view(H, view(notional(Id), T))`, the supposition found the same way and the holder by `holderOver`,
 * as any holder is. A later bare sentence carries both from the one reading that set them. Undefined with no NOTIONAL,
 * stated or carried.
 */
function suppositionOf(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx): { supposition: string; held: boolean } | Why | undefined {
  const carried = frames.notional || frames.holder ? undefined : reading.links.find((l) => l.kind === "carriedFrame" && l.key === "carry:notional");
  if (!frames.notional && !carried) return undefined;
  let supposition = notionalHolder(ctx.id);
  let held = !!frames.holder;
  const link = frames.notional && reading.links.find((l) => l.kind === "supposition");
  const supposed = sceneOf(link?.to ? tr.wraps.get(link.to) : undefined);
  if (carried) {
    const from = carried.to ? tr.wraps.get(carried.to) : undefined;
    const carriedScene = sceneOf(from);
    const bad = { construction: carried.key, key: carried.key, reason: "noRow" };
    if (!carriedScene) return bad;
    supposition = carriedScene;
    held = from?.kind === "view" && !!from.scene;
    const sameHolder = reading.links.some((l) => l.kind === "carriedFrame" && l.key === "carry:holder" && l.to === carried.to);
    if (held && !(sameHolder && only(frames, []))) return bad;
  } else if (supposed) {
    supposition = supposed;
    tr.use(link);
  }
  tr.use(frames.notional, carried);
  tr.holders.set(supposition, "the imagined");
  return { supposition, held };
}

/** The holder over a reading's claim, stated or carried, and its channel, or why it has no row; undefined with neither. */
function holderOver(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx): { holder: string; channel: Frame | undefined } | Why | undefined {
  if (frames.holder) {
    const bad = { construction: frames.holder.construction, key: frames.holder.key, reason: "noRow" };
    if (!frames.channel && !frames.mayHost) return bad;
    const holder = holderOf(tr, frames.holder, ctx);
    if (!holder) return bad;
    tr.use(frames.holder);
    return { holder, channel: frames.channel };
  }
  // Row 2: a carried holder takes the holder of the reading it links to.
  const carried = reading.links.find((l) => l.kind === "carriedFrame" && l.key === "carry:holder");
  if (!carried) return undefined;
  const from = carried.to ? tr.wraps.get(carried.to) : undefined;
  if (from?.kind !== "view") return { construction: carried.key, key: carried.key, reason: "noRow" };
  tr.use(carried);
  const link = reading.links.find((l) => l.kind === "carriedFrame" && l.key === "carry:channel");
  if (link?.frame?.values["gloss"]) tr.use(link);
  return { holder: from.holder, channel: link?.frame };
}

/** The facts of a holder's channel, with a gloss: the channel itself, and what a stated one hosts; or why it has no row. */
function heldChannel(tr: Translator, frames: Frames, channel: Frame | undefined, ctx: Ctx): Why | undefined {
  const gloss = channel?.values["gloss"];
  if (!channel || !gloss) return undefined;
  // Row 57: the channel, `via(Id, Channel) :- on(Id).`
  for (const r of filledRules(57, { values: { Id: ctx.id, Channel: name(gloss.toLowerCase()) } })) tr.rule(ctx, r.head, r.body, r.kind);
  // Row 93: a stated channel's source, offset or date beside it; grounds after `blarl` are row 87's (claimReading).
  const facts = frames.holder && channel.hosted?.kind !== "clause" ? channelFacts(tr, channel, ctx) : undefined;
  if (facts && facts !== true) return facts;
  tr.use(channel);
  return undefined;
}

/**
 * R2-1 rows 1 to 4: the wrap a holder, a carried holder, or a say word puts on the reading's claim, with its facts
 * (the channel as `via(Id, Channel)`, a first-mention holder's kind) into `ctx.out`. Undefined when it has none.
 */
export function wrapOf(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx): Wrap | Why | undefined {
  // R4a-13: a holder over a say word, stated or carried, nests both wraps, `view(H, say(..))`.
  const held = frames.holder || frames.notional || reading.links.some((l) => l.kind === "carriedFrame" && (l.key === "carry:holder" || l.key === "carry:notional"));
  const inner = frames.say ? sayWrap(tr, reading, frames.say, ctx, ctx.asserted === true && !held && !frames.may) : undefined;
  if (inner && "reason" in inner) return inner;
  const say = inner ? { say: inner } : {};
  const imagined = suppositionOf(tr, reading, frames, ctx);
  if (imagined && "reason" in imagined) return imagined;
  if (imagined && !imagined.held) return { kind: "view", holder: imagined.supposition, ...say };
  // Row 54: an attitude about something still open (feelings.md#speaker-attitude: *hopefully*) claims nothing, so it wraps
  // the claim. A question keeps it outside what is asked, and over a holder the channel on the seam makes the claim.
  const open = frames.holder || tr.options.question === reading.id || tr.isAsked(reading.id) ? undefined : openAttitude(frames.attitude);
  if (open) return { kind: "attitude", root: name(open) };
  // Rows 56 and 57: an intention wraps the claim, `W(T)` yours or `W(H, T)` the holder's (intention.md#plan,
  // holder.md#holder-plans-and-motives); none over a list claim, nor yours in a question, which asks the listener's.
  const intention = frames.intention;
  const wish = intention ? ZONE_INTENTIONS[intention.key] : undefined;
  const intentionLeft = intention && { construction: intention.construction, key: intention.key, reason: "noRow" };
  if (intention && claimTerms(reading.claim, false).some((t) => t.kind === "list")) return intentionLeft!;
  if (wish && !frames.holder) {
    if (tr.options.question === reading.id || inner) return intentionLeft!;
    const facts = planFacts(tr, intention!, ctx);
    return facts && facts !== true ? facts : { kind: "intention", name: wish };
  }
  const by = holderOver(tr, reading, frames, ctx);
  if (!by) return inner;
  if ("reason" in by) return by;
  const left = heldChannel(tr, frames, by.channel, ctx);
  if (left) return left;
  if (wish) {
    if (inner) return intentionLeft!;
    const facts = planFacts(tr, intention!, ctx);
    return facts && facts !== true ? facts : { kind: "intention", name: wish, holder: by.holder };
  }
  return { kind: "view", holder: by.holder, ...say, ...(imagined ? { scene: imagined.supposition } : {}) };
}

/**
 * Row 93 on PLAN (dated-channel.md#counting-from-now: "A date goes after any channel word, even after PLAN `thagom`"):
 * the date or offset PLAN hosts dates the planned act, `at(Id, When)` as a channel's (`zuwen thagom bl_#22,7 vudurul.`),
 * yours or a holder's. Undefined for any other intention, or a PLAN that hosts no date.
 */
function planFacts(tr: Translator, intention: Frame, ctx: Ctx): true | Why | undefined {
  const hosted = intention.hosted;
  const dated = hosted?.kind === "number" || (hosted?.kind === "thing" && hosted.details.some((d) => d.kind === "amount"));
  return intention.key === "overlay:plan:stance" && dated ? channelFacts(tr, intention, ctx) : undefined;
}

/**
 * Row 4 (permission-consent.md#say-words, #permission, #consent, #say-reach): a say word's wrap, or why it has none.
 * `asserted`: the say word itself is your claim (no hinge, universal, holder or MAY over it; only its act is not), so a
 * `z` / `d` / `b` filler is written as in an asserted role: a new noun is a first mention, `nm(Id, Part)` with its
 * facts, which the act's role then shares, so two readings of *a dog* are two dogs.
 */
export function sayWrap(tr: Translator, reading: Reading, say: Frame, ctx: Ctx, asserted = false): SayWrap | Why {
  const { part: job = "", ending = "" } = say.values;
  const reach = seamVowelOf(say, "reach");
  const answer = seamVowelOf(say, "answer");
  // The vowels and the ending go into the solver's `say(..)` term as their jobs, which `entryOf` reads back; the part as its code.
  const v = { reach, part: isMemberJob("form.roleLetter", job) ? memberText("form.roleLetter", job) : "", answer, ending: isMemberJob("parser.WORD_ENDING_CONSTRUCTIONS", ending) ? ending : "" };
  const bad = { construction: say.construction, key: say.key, reason: "noRow" };
  if (!v.reach || !v.part || !v.answer || !v.ending) return bad;
  const hosted = say.hosted ? tr.term(say.hosted, frontText(HOSTED), { ...ctx, asserted: false }) : undefined;
  let who: string | undefined;
  let to: string | undefined;
  // On `v` the reader gives who says it: the party (a hosted `bl-` word, or the speaker), else `source`.
  if (job === ROLE.verb) who = say.party ? tr.term(say.party, frontText(HOSTED), { ...ctx, asserted: false }) : say.values["source"];
  else if (isClaimRole(job)) {
    const filler = reading.claim.roles[job];
    // The set's variable, or a second set's (`universalBody`).
    const fences = reading.frames.filter((f) => f.key === "joinSeries:everythingBut" || f.key === "joinSeries:not:kind").map((f) => f.hosted);
    who = filler && filler === fences[0] ? "X" : filler && filler === fences[1] ? "Y" : filler ? tr.term(filler, v.part, { ...ctx, asserted }) : undefined;
    if (hosted) to = hasVowel(v.reach, VOWEL.front) ? `to(${hosted})` : undefined;
    if (hosted && !to) return bad;
  }
  if (!who) return bad;
  tr.use(say);
  return { kind: "say", who, part: v.part, reach: v.reach, answer: v.answer, ending: v.ending, to };
}

/**
 * Rules 6 and 7 (permission-consent.md#say-reach): the say words of a clause after the first, each a say on the one act
 * and written as a lone say word is, its own `say` term over the same claim (say row 5), so two say words in one clause
 * clash, and rank, as they do across two turns. Only a plain say wrap on a statement takes them: beside a holder, MAY, a
 * hinge, a universal, a restrictor or another wrap, and in a question, they have no row.
 */
export function alsoSays(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx, wrapped: Wrap | undefined): SayWrap[] | Why | undefined {
  if (!frames.says) return undefined;
  const first = frames.says[0]!;
  const none = { construction: first.construction, key: first.key, reason: "noRow" };
  const shaped = frames.may || frames.mayHost || frames.likely || frames.hinge || frames.because || frames.although || frames.zone || frames.universal || frames.restrictor || frames.notional || frames.intention || frames.ability || frames.motive || frames.standalone.length;
  if (wrapped?.kind !== "say" || shaped || tr.options.question === reading.id) return none;
  const out: SayWrap[] = [];
  for (const f of frames.says) {
    const say = sayWrap(tr, reading, f, ctx, ctx.asserted === true);
    if ("reason" in say) return say;
    out.push(say);
  }
  return out;
}

/**
 * Row 93 (evidentiality.md#source, dated-channel.md#counting-from-now): the `bl-` word a channel or PLAN hosts, as data
 * on the reading beside its claim: `source(Id, S)` for whom or what the claim came from, `at(Id, When)` for a date
 * or a digitless label (`bl_#22,7`, `blral`: its value) or an offset (`blazurom grubal`, `rel(Unit, N)`), which dates
 * the event. No rule reads either. Undefined when the frame hosts nothing; why when the hosted word is none of these (a
 * list, a clause, an offset noun with more than its count). Grounds after `blarl` are `groundsOf`'s.
 */
export function channelFacts(tr: Translator, channel: Frame, ctx: Ctx): true | Why | undefined {
  const hosted = channel.hosted;
  if (!hosted) return undefined;
  const bad = { construction: channel.construction, key: channel.key, reason: "noRow" };
  const offset = hosted.kind === "thing" ? hosted.details.find((d) => d.kind === "amount") : undefined;
  const amount = offset ? detailNumber(offset) : undefined;
  let fact: { when: "source"; S: string } | { when: "at"; When: string };
  // A label in the offset's place, a date (`bl_#22,7`) or a digitless offset (`blral`, some time after now), is its value.
  if (hosted.kind === "number") fact = { when: "at", When: tr.value(hosted.word) };
  else if (offset) {
    if (!amount || hosted.kind !== "thing" || hosted.details.length !== 1) return bad;
    fact = { when: "at", When: `rel(${name(hosted.root)},${tr.value(amount)})` };
    tr.write(offset);
  } else if (hosted.kind === "thing" || hosted.kind === "pronoun" || hosted.kind === "listener" || hosted.kind === "speaker" || hosted.kind === "we") {
    fact = { when: "source", S: tr.term(hosted, frontText(HOSTED), { ...ctx, asserted: false }) };
  } else return bad;
  const { when, ...values } = fact;
  for (const r of filledRules(93, { when, values: { Id: ctx.id, ...values } })) tr.rule(ctx, r.head, r.body, r.kind);
  return true;
}

/**
 * Decision 1 of the zone's hosted words (contrary-to.md#channel-zone): a zone channel's grounds after `blarl` are the
 * fact the expectation rested on, claimed as row 1, with the data `grounds(G, Z)` on the zone's term `Z`; under
 * `groundsOf`'s checks (a plain clause, no list).
 */
function zoneGrounds(tr: Translator, reading: Reading, channel: Frame, zone: string, ctx: Ctx): true | Why {
  const grounds = groundsOf(tr, reading, channel, ctx);
  if ("reason" in grounds) return grounds;
  tr.rule(ctx, grounds.text, []);
  tr.rule(ctx, `grounds(${grounds.text},${zone})`, []);
  pool(tr, grounds.reading, grounds.text, grounds.reading.claim, 1);
  secondClause(tr, grounds.reading, grounds.text, bareCtx(ctx));
  return true;
}

/**
 * R2-1 row 9, R2-11 (contrary-to.md#contrary-to-stance): the zone after `uom`, `plan(H)` or `say(Who, Part, Reach,
 * Answer, Ending[, to(X)])` with the say word's wrap, its `Who` the say word's `bl-` party. A plan with no holder is the
 * turn speaker's. R4b decision 3: a want or a decision is `want(H)` / `decision(H)`, as a plan. R4a-6, R4b-10, R4b-11
 * (contrary-to.md#contrary-to-holder, #channel-zone): a holder after `uom` names `H` (Holders row 3), on its channel
 * or MAY alone `channel(Gloss, H)`; a channel with no holder is the turn speaker's. The holder's own channel before an
 * intention is used with no term. The stance's hosted word: a zone channel's grounds after `blarl` (`zoneGrounds`), and a
 * channel's or PLAN's source, offset or date (row 93, `channelFacts`), written as without `uom`.
 */
export function zoneOf(tr: Translator, reading: Reading, frame: Frame, ctx: Ctx): { term: string; say?: Extract<Wrap, { kind: "say" }> } | Why {
  const bad = { construction: frame.construction, key: frame.key, reason: "noRow" };
  const inner = frame.inner ?? [];
  const holder = inner[0]?.key === "xFamily:holder" ? inner[0] : undefined;
  const rest = holder ? inner.slice(1) : inner;
  if (rest.length > 1 || (!holder && !rest.length)) return bad;
  const f = rest[0];
  const seam = holder?.inner?.length === 1 ? holder.inner[0]! : undefined;
  const host = seam && (seam.key === "overlay:evidential:stance" || seam.key === "overlay:may:stance") ? seam : undefined;
  // Hope after `uom` (`theguyom`, the parser's only speaker attitude there) is written as an intention is: `hope(Who)`.
  const intention = f ? (ZONE_INTENTIONS[f.key] ?? (f.key === "slot:stance" && f.words.length === 1 && isZoneHope(f.words[0]!) ? "hope" : undefined)) : undefined;
  const channel = f ? (f.key === "overlay:evidential:stance" && !f.holderHost ? f : undefined) : host;
  const gloss = intention ? undefined : channel?.values["gloss"];
  if (holder && (!host || !(intention || (!f && gloss)))) return bad;
  if (intention || gloss) {
    const who = holder ? holderOf(tr, holder, { ...ctx, choice: false }) : tr.speaker(reading);
    if (!who) return bad;
    const term = intention ? `${intention}(${who})` : `channel(${name(gloss!.toLowerCase())},${who})`;
    // The stance word's hosted word, which the reader gives the seam's host on a holder, else the stance itself.
    const stance = holder ? host! : f!;
    const hosted = stance.hosted?.kind === "clause" ? (channel ? zoneGrounds(tr, reading, channel, term, ctx) : bad) : channelFacts(tr, stance, ctx);
    if (hosted && hosted !== true) return hosted;
    tr.use(frame, f, holder, host);
    return { term };
  }
  if (!f || f.key !== "wordFamily:say") return bad;
  const say = sayWrap(tr, reading, f, ctx);
  if ("reason" in say || say.kind !== "say") return bad;
  tr.use(frame);
  return { term: `say(${say.who},${say.part},${say.reach},${say.answer},${say.ending}${say.to ? `,${say.to}` : ""})`, say };
}

/**
 * Row 3, who the holder is (holder.md#naming-a-holder): a name is its root id, `-r` its antecedent's; a kind of person
 * is a first-mention noun, `nm(Id, h)` with its kind; R2-4: `-x` is `grp(H)`; R4a-7: the interlocutors are the turn's `we(..)` term; the generic
 * pronoun is its own holder. R4a-4: the topic pronoun and a `-r` holder resume their antecedent through the
 * anaphor link, which the holder uses, as {@link resume} does in a role (a first mention keeps its constant; a `-r`
 * holder with no antecedent is the name it spells). R4a-5: the listener is the listener term, as `zawan` is in a role.
 * Undefined for a holder with no row: a topic pronoun with no topic, and the speaker.
 */
export function holderOf(tr: Translator, frame: Frame, ctx: Ctx): string | undefined {
  const party = frame.party;
  if (!party) return undefined;
  tr.resume(party, ctx);
  // A `-r` holder with no antecedent is the name it spells; it still uses the anaphor link the resolver gave its word.
  if (party.kind !== "pronoun") for (const l of ctx.reading.links) if (l.kind === "anaphor" && frame.words.some((w) => l.words.includes(w))) tr.use(l);
  const through = throughAntecedent(party);
  if (through.kind === "listener") {
    const text = tr.term(through, memberText("form.roleLetter", ROLE.adverb), ctx);
    tr.holders.set(text, "your");
    return text;
  }
  let text: string;
  let english: string;
  let plural: boolean | undefined;
  if (through.kind === "we") [text, english, plural] = [tr.term(through, memberText("form.roleLetter", ROLE.adverb), ctx), "our", through.word.plural];
  else if (through.kind === "pronoun" && through.sort === "generic") [text, english, plural] = ["generic", "the generic", through.word.plural];
  else if (through.kind !== "thing") return undefined;
  else {
    const known = tr.consts.get(through);
    if (known) {
      tr.holders.set(known, "someone's");
      return known;
    }
    if (!through.named) {
      text = `nm(${holderId(ctx)},h)`;
      noteKind(tr, through);
      tr.witness(ctx, `isa(${text},${thingKind(tr, through)})`);
      tr.holders.set(text, through.head.plural ? "some people's" : "someone's");
      return text;
    }
    [text, english, plural] = [name(through.root), `${namedEnglish(through.root)}'s`, through.head.plural];
  }
  if (plural) [text, english] = [`grp(${text})`, english.replace(/'s$/, " and co.'s")];
  tr.holders.set(text, english);
  return text;
}

/**
 * A reported question (fill-ask-roles.md#blank-in-dependent): under `derl` (*whether*, series `e`) a blank belongs to
 * the inner clause, so `zazozon vanam derl zar vowurol.` (*Azozon knows who walks*) claims the content with its blank
 * open, the constant `blank` (`cl(owuro(z(blank)))`). Marks that clause's blanks used when the stand-in naming it is `derl`.
 */
export function reportedQuestion(tr: Translator, clause: Reading, ctx: Ctx): void {
  if (!ctx.reading.links.some((l) => l.kind === "standIn" && l.to === clause.id && l.values?.["series"] === SERIES.orExactlyOne)) return;
  tr.use(...readingParts(clause, false).filter((p) => p.kind === "blank").map((p) => p.of));
}
