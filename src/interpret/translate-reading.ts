/**
 * The steps by which `Translator.rowed` (translate.ts) writes one reading: a reading of talk alone, or a claim with its
 * wrap, its accounting and its likelihood.
 */
import { ENDING } from "../grammar/jobs.generated.js";
import { abilityOf, noteAbility } from "./translate-ability.js";
import { climateOf } from "./translate-climate.js";
import { pool as poolClaim, secondClause } from "./translate-conditions.js";
import { claimedBefore, frontNouns, contraryToSay } from "./translate-cover.js";
import { readingFrames } from "./translate-frames.js";
import { accountReading, str, ownChannel, bareFrames, mayDenied, claimTerms, existenceClaim, valueTerm } from "./translate-helpers.js";
import { only, noteFrames, zoneParts } from "./translate-holder.js";
import { talkRules, duringOf, duringRules } from "./translate-links.js";
import { exceptAnchor, markRows } from "./translate-marks.js";
import { bareCtx, toldApart } from "./translate-members.js";
import { readingPair } from "./translate-pairs.js";
import { phaseOf, lapsed, impliedStage } from "./translate-phase.js";
import { hookedClaims, type HookMark } from "./translate-phrase-hooks.js";
import { askersSakes, everyTimeOf, motiveOf, sakeAbout, usualOf, withoutUsual, motiveRow, askersSakeParts } from "./translate-sake.js";
import { sayNoLonger, sayData, wrapOf, alsoSays, groundsOf, channelFacts } from "./translate-say.js";
import { ownActOf, ownActRow, standaloneJoin } from "./translate-speech-acts.js";
import { readingParts, carriedChannelOf, sayDataOver, frameCombinationWhy, mayCombinationClash, mayOverOf } from "./translate-steps.js";
import type { Talk, Ctx, Frames, Wrap, Why } from "./translate-types.js";
import { whileBeside } from "./translate-while.js";
import type { Translator, Checked } from "./translate.js";
import type { Reading, Frame } from "./types.js";
import { wordStem, wordValue } from "./value.js";

/** A reading of talk alone (a topic word, a bare polar word, a call): its talk rules and notes, and no claim. */
export function talkReading(tr: Translator, reading: Reading, acts: Frame[], talk: Talk): void {
  const parts = readingParts(reading);
  if (!accountReading(tr, reading, parts)) return;
  const out: string[] = [];
  talkRules(tr, reading, talk, out);
  acts.forEach((frame) => tr.notes.push({ reading: reading.id, frame }));
  talk.used.forEach((l) => tr.notes.push({ reading: reading.id, frame: { ...l, construction: l.key } }));
  tr.readings.push(reading.id);
  tr.lines.push(`% ${reading.id}`, `on(${str(reading.id)}).`, ...out);
}

/** A reading with a claim: its frames checked against the rows that combine them and its wrap set, then its claim written. */
export function framedReading(tr: Translator, reading: Reading, acts: Frame[], talk: Talk): void {
  // R4c-8 (D8): a channel on your own claim, with any stance number, is row 1; the frames go to the notes.
  const own = ownChannel(reading);
  // Row 63 in a question (contrary-to.md#contrary-to-stance): `uom` and what follows it stay the asker's, in the notes.
  // So does a sake word on the clause (for-a-sake.md#whose-stake).
  const askers = tr.options.asked === reading.id ? [...reading.frames.filter((f) => f.key === "hookJob:zone"), ...askersSakes(reading)] : [];
  const frames = readingFrames(reading, new Set([...(own?.frames ?? []), ...askers]), true);
  // Row 6: *no longer* over a say word (the phase rows' pair exception); any other unrowed frame has no row.
  if (frames.other) return frames.other.family === "phase" && frames.say ? sayNoLonger(tr, reading, frames.other) : tr.leave(reading, { construction: frames.other.construction, key: frames.other.key, reason: "noRow" });
  const carriedChannel = carriedChannelOf(reading);
  const dataOver = sayDataOver(reading, frames);
  // A further say word takes only the plain say wrap (alsoSays), never a say word's data rows.
  if (dataOver && frames.says) return tr.leave(reading, { construction: frames.says[0]!.construction, key: frames.says[0]!.key, reason: "noRow" });
  if (dataOver) return sayData(tr, reading, frames, dataOver);
  const clash = frameCombinationWhy(reading, frames);
  if (clash) return tr.leave(reading, clash);
  useNewMembers(tr, reading);
  const out: string[] = [];
  const ctx: Ctx = { reading, id: str(reading.id), subst: new Map(), asserted: (!frames.hinge || !!frames.because || !!frames.although) && !frames.universal, front: frontNouns(reading, frames), out };
  const combination = { construction: "frameCombination", reason: "noRow" };
  const carriedNotional = frames.notional ? undefined : reading.links.find((l) => l.kind === "carriedFrame" && l.key === "carry:notional");
  if (mayCombinationClash(reading, frames, !!(frames.notional || carriedNotional), !!own)) return tr.leave(reading, combination);
  const mayOver = mayOverOf(reading, frames);
  if (mayOver === false) return tr.leave(reading, combination);
  const wrapped = heldWrap(tr, reading, frames, ctx);
  if (wrapped && "reason" in wrapped) return tr.leave(reading, wrapped);
  if (frames.mayHost || (frames.may && !frames.holder && ctx.wrap?.kind !== "view" && !mayOver)) ctx.choice = true;
  if (frames.likely) {
    const likely = translatorLikely(tr, frames.likely, ctx);
    if (likely !== true) return tr.leave(reading, likely);
  }
  // Row 99: with a hook between two phrases the reading makes the first of its claims, and the others beside it.
  const said = reading.claim;
  reading.claim = exceptAnchor(tr, reading, ctx) ?? said;
  const [first, ...hooked] = hookedClaims(tr, reading, frames, ctx) ?? [];
  if (first) reading.claim = first.claim;
  ctx.marks = first?.marks;
  const against = contraryToSay(tr, reading, reading.claim, frames, ctx);
  if (against) [reading.claim, ctx.contrary] = [against.claim, against.marks];
  try {
    claimReading(tr, { reading, frames, ctx, out, mayOver, wrapped, own, acts, talk, carriedChannel, carriedNotional, askers, hooked, said });
  } finally {
    reading.claim = said;
  }
}

/** A reading's new-member frames are used, and what each brings in (a list's members too) joins `newMembers`. */
function useNewMembers(tr: Translator, reading: Reading): void {
  for (const f of reading.frames) {
    if (f.key !== "slot:newMember") continue;
    tr.use(f);
    if (f.hosted) tr.newMembers.add(f.hosted);
    if (f.hosted?.kind === "list") f.hosted.members.forEach((m) => tr.newMembers.add(m));
  }
}

/**
 * The reading's wrap (an ability, a holder's view, a say word), set on `ctx`; or why it has no row beside the
 * reading's other frames.
 */
function heldWrap(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx): Wrap | Why | undefined {
  const wrapped = climateOf(tr, reading, frames) ?? phaseOf(tr, reading, frames) ?? abilityOf(tr, reading, frames) ?? wrapOf(tr, reading, frames, ctx);
  if (wrapped && "reason" in wrapped) return wrapped;
  const also = alsoSays(tr, reading, frames, ctx, wrapped);
  if (also && "reason" in also) return also;
  if (!wrapped) return wrapped;
  // Row 67: RESIDUE claims the event as row 1 does, with `residue(T)` beside it (`headRules`), so the claim keeps no wrap.
  if (wrapped.kind === "climate" && wrapped.name === "residue") return wrapped;
  // Row 72: *already* and *still* claim the event the same way, with the stage beside it; *not yet* and *no longer*
  // deny it (row 2's `neg(T)`), with `notyet(T)` or `nolonger(T)` beside the denial.
  if (wrapped.kind === "phase") {
    // So a new noun in it is a mere kind, as in any denial: *hasn't yet seen a dog* brings in no dog.
    if (lapsed(wrapped.name)) [ctx.deny, ctx.asserted] = [true, false];
    return wrapped;
  }
  const combination = { construction: "frameCombination", reason: "noRow" };
  // R4b-2: *because* runs inside a holder's own view, never under a say word. Row 63: the `uom` pair stands beside
  // your own intention or attitude, and under no other wrap.
  if ((frames.zone && !(wrapped.kind === "attitude" || (wrapped.kind === "intention" && !wrapped.holder))) || (frames.because && (wrapped.kind !== "view" || wrapped.say))) return combination;
  // R3-6: the holder covers its own MAY. R4b-27 (D6): so does a carried holder (holder.md#naming-a-holder), on a
  // plain claim only, as the holder's own MAY is.
  const carriedMay = !!frames.may && !frames.holder && wrapped.kind === "view" && !wrapped.say;
  if (carriedMay && (frames.hinge || frames.because || frames.universal || frames.restrictor || frames.say)) return combination;
  if (frames.may && !frames.holder && !carriedMay && !(frames.say && wrapped.kind === "say")) return combination;
  if (frames.may && wrapped.kind === "view") wrapped.may = true;
  ctx.wrap = wrapped;
  if (also) ctx.says = also;
  // Everything in a held clause is the holder's (holder.md#what-the-holder-covers): a new noun is its kind, and an
  // adjective on a named thing goes into the view. Under a say word alone neither is asserted. A new noun before an
  // attitude about something still open is yours, and what follows the attitude claims nothing.
  if (wrapped.kind === "attitude" && ctx.asserted === true) ctx.claimed = claimedBefore(reading, frames.attitude!);
  ctx.asserted = ctx.asserted === true && wrapped.kind === "view" ? "held" : false;
  // R4a-1: a restrictor runs inside a holder's view; a say word keeps no restrictor. Row 68: bare `hual` runs inside FORMER.
  // R4a-9: a hinge over a say word; R4a-10, R4a-11: a universal with a plain say word, either order; with both, the hinge runs per member.
  const hingeOverSay = !!frames.hinge && wrapped.kind === "say" && !!frames.say && readingPair(reading, frames, frames.hinge, frames.say).rule === "rules";
  const sayUniversal = !!frames.universal && wrapped.kind === "say" && (!frames.hinge || hingeOverSay);
  if ((frames.restrictor && wrapped.kind !== "view" && wrapped.kind !== "climate") || frames.likely || (frames.say && (frames.restrictor || (frames.hinge && !hingeOverSay) || (frames.universal && !sayUniversal)))) return combination;
  return wrapped;
}

/** A checked reading's claim: its grounds, motive and `while` content around its body, then its accounting and notes. */
function claimReading(tr: Translator, r: Checked): void {
  const { reading, frames, ctx, own } = r;
  // R4c decision 6 (evidentiality.md#evidence-clause): the grounds after `blarl` are your claim too. Row 87
  // (holder.md#what-the-holder-covers): so are those on a holder's seam word, beside the holder's view alone.
  const seam = !own && frames.holder && frames.channel?.hosted?.kind === "clause" && only(frames, ["holder", "channel"]) ? frames.channel : undefined;
  const groundsHost = own?.channel ?? seam;
  const grounds = groundsHost?.hosted?.kind === "clause" ? groundsOf(tr, reading, groundsHost, ctx) : undefined;
  if (grounds && "reason" in grounds) return tr.leave(reading, grounds);
  const motive = motiveOf(reading, frames, ctx, !!own);
  if (motive && "reason" in motive) return tr.leave(reading, motive);
  // Row 86: `hual` after the motive word marks the motive, not the act.
  const usual = motive ? usualOf(reading, frames, motive, ctx) : undefined;
  // Before the sake word it covers both.
  const everyTime = motive && !usual ? everyTimeOf(reading, frames, motive, ctx) : undefined;
  // The `while` row (dependents.md#time-hinges): the claim without the hinge, the content's, and `while(E1, E2)`.
  const during = duringOf(tr, reading, !grounds && !own && !r.wrapped && bareFrames(frames, ctx) && !ctx.choice);
  if (during && "reason" in during) return tr.leave(reading, during);
  // Row 74 (stand-in-roles.md#speech-act-verbs): your own statement, confirmation or denial also claims its sentence.
  const ownAct = ownActOf(tr, reading, !grounds && !motive && !own && !r.wrapped && !during && bareFrames(frames, ctx) && !ctx.choice);
  const details = reading.claim.details;
  if (during) reading.claim.details = details.filter((d) => d !== during.detail);
  let done: true | Why;
  try {
    done = tr.body(reading, withoutUsual(frames, usual), ctx, r.mayOver);
    // Rules 6 and 7: each further say word wraps the same claim with its own say term, as a lone say word does.
    for (const say of ctx.says ?? []) if (done === true) done = tr.body(reading, frames, { ...ctx, wrap: say }, r.mayOver);
    const mark = (marks: readonly HookMark[] = []): void => {
      const written = marks.map(({ name, first, denied }) => {
        // A denied claim brings in no new noun, so A's is its kind, as in the denial beside it.
        const a = first && tr.claim(first, denied ? { ...ctx, subst: new Map(), asserted: false } : ctx);
        if (a) poolClaim(tr, reading, a, first, 1);
        return `${name}(${a ? `${a},` : ""}${tr.claim(reading.claim, ctx)})`;
      });
      for (const m of new Set(written)) tr.rule(ctx, tr.w(ctx, m), []);
    };
    if (done === true) mark(ctx.marks);
    if (r.hooked.length) {
      const first = reading.claim;
      for (const { claim, denied, marks } of r.hooked) if (done === true) {
        reading.claim = claim;
        mark(marks);
        done = tr.body(reading, frames, { ...ctx, subst: new Map(), ...(denied ? { deny: true, asserted: false } : {}) }, r.mayOver);
      }
      reading.claim = first;
    }
    if (done === true && !during) whileBeside(tr, reading, frames, ctx);
    if (done === true && during) duringRules(tr, during, tr.claim(reading.claim, ctx), ctx);
  } finally {
    reading.claim.details = details;
  }
  if (done !== true) return tr.leave(reading, done);
  // Row 93: your own channel's source, offset or date, as data beside the claim.
  // So is the date MAY or NOTIONAL hosts, with no channel of your own: it dates the event too (dated-channel.md#counting-from-now).
  const dated = own ? own.channel : [frames.may, frames.notional].find((f) => f?.hosted?.kind === "number");
  const facts = dated && !grounds ? channelFacts(tr, dated, ctx) : undefined;
  if (facts && facts !== true) return tr.leave(reading, facts);
  if (motive) motiveRow(tr, reading, motive, ctx, usual ?? everyTime);
  if (ownAct) ownActRow(tr, ownAct, ctx);
  if (grounds) {
    tr.rule(ctx, grounds.text, []);
    // Row 87: on the seam word they are grounds for the holder's view, `grounds(E, view(H, T))`.
    const claim = tr.claim(reading.claim, ctx);
    tr.rule(ctx, `grounds(${grounds.text},${seam ? tr.w(ctx, claim) : claim})`, []);
    poolClaim(tr, grounds.reading, grounds.text, grounds.reading.claim, 1);
    secondClause(tr, grounds.reading, grounds.text, bareCtx(ctx));
  }
  closeReading(tr, r, !grounds && !during);
}

/**
 * A written reading's accounting, wrap and notes, then its lines; `bare` when it has no grounds and no `while`
 * content.
 */
function closeReading(tr: Translator, r: Checked, bare: boolean): void {
  const { reading, frames, ctx, own, wrapped, carriedNotional, talk } = r;
  if (own) tr.use(...own.frames);
  markRows(tr, reading, frames, ctx, own?.channel);
  tr.use(r.carriedChannel);
  const denied = mayDenied(reading);
  tr.use(frames.may, frames.mayHost, frames.likely, frames.cause, ...frames.standalone, ...noteFrames(frames));
  for (const f of r.askers) tr.use(...zoneParts(reading, f), ...askersSakeParts(tr, reading, f));
  if (denied) tr.useDenied(reading, denied);
  tr.useSharedLinks();
  // R1-3: a first mention in a nested reading is written as its kind, as one under a hinge is.
  for (const v of tr.visited) tr.use(...v.frames.filter((f) => f.key === "slot:newMember"));
  const parts = tr.visited.flatMap((v) => readingParts(v, v === reading));
  // *Instead* after a list's join is one of the list's shared words, and the list is no part of the claim written first, which
  // has B in its place (row 99). So the hook, which `hookedClaims` wrote, is counted from the claim as the reader gives it.
  const replaced = r.hooked.length ? readingParts({ ...reading, claim: r.said }).filter(({ of }) => tr.wrote.has(of) && !parts.some((p) => p.of === of)) : [];
  replaced.forEach((p) => tr.used.add(p.of));
  parts.push(...replaced);
  if (!accountReading(tr, reading, parts)) return;
  if (wrapped && !(wrapped.kind === "phase" && impliedStage(tr, reading, wrapped.name))) tr.wraps.set(reading.id, wrapped);
  if (wrapped?.kind === "ability") noteAbility(tr, reading.claim, wrapped, ctx);
  const may = frames.may ?? frames.mayHost;
  r.acts.forEach((frame) => tr.notes.push({ reading: reading.id, frame }));
  if (may) tr.notes.push({ reading: reading.id, frame: may });
  if (denied) tr.notes.push({ reading: reading.id, frame: reading.stanceLists![0]!.inner?.[0] ?? denied });
  frames.standalone.forEach((frame) => tr.notes.push({ reading: reading.id, frame }));
  // Row 64: a standalone stance join on a sentence that is a term is a note on that sentence.
  for (const v of tr.visited) if (v !== reading) v.frames.filter((f) => standaloneJoin(f) && tr.used.has(f)).forEach((frame) => tr.notes.push({ reading: v.id, frame }));
  noteFrames(frames).forEach((frame) => tr.notes.push({ reading: reading.id, frame }));
  r.askers.forEach((frame) => tr.notes.push({ reading: reading.id, frame }));
  if (own) own.frames.forEach((frame) => tr.notes.push({ reading: reading.id, frame }));
  if (frames.notional) tr.notes.push({ reading: reading.id, frame: frames.notional });
  else if (carriedNotional && tr.used.has(carriedNotional)) tr.notes.push({ reading: reading.id, frame: { ...carriedNotional, construction: carriedNotional.key } });
  talk.used.forEach((l) => tr.notes.push({ reading: reading.id, frame: { ...l, construction: l.key } }));
  // R4d decision O-1: a plain claim keeps its term for a later *therefore*.
  const alone = bareFrames(frames, ctx) && !ctx.choice && bare && !r.hooked.length;
  const plain = alone && !claimTerms(reading.claim).some((t) => t.kind === "list" || t.kind === "clause" || t.kind === "quote" || t.kind === "blank");
  if (plain) tr.plainTerms.set(reading.id, tr.claim(existenceClaim(reading) ?? reading.claim, ctx));
  // A lone sake word after it is about that term, or about what a denial says did not happen (row 58).
  const act = plain ? tr.plainTerms.get(reading.id) : alone && !toldApart(tr, reading.claim) ? sakeAbout(tr, reading.claim, ctx) : undefined;
  if (act) tr.sakeActs.set(reading.id, act);
  talkRules(tr, reading, talk, r.out);
  // What holds instead after a *no* is a case of T, which the *no* does not deny.
  const said = [...tr.corrected].filter(([, c]) => c.by === reading.id).map(([atom]) => atom.slice("corrected(".length, -1));
  for (const t of said) if (t !== tr.claim(reading.claim, ctx)) tr.bounded.add(`apart(${t},${tr.claim(reading.claim, ctx)}).`);
  tr.readings.push(reading.id);
  tr.lines.push(`% ${reading.id}`, `on(${ctx.id}).`, ...r.out);
}

/**
 * R3-7: a stance number (number-roles.md#number-as-stance-by-marker, special-values.md#special-number-as-stance). An
 * estimate (`th+N`, `th+`, `th-`, ending `-l` or `-m`) is R3-1 row 1's choice with the figure as data, `likely(Id, V)`;
 * certain (`th+e`) is a plain claim and no chance (`th+0e`) a denial. Other markers and endings have no row.
 */
function translatorLikely(tr: Translator, frame: Frame, ctx: Ctx): true | Why {
  const word = frame.words[0];
  const stem = word && wordStem(word);
  const bad = { construction: frame.construction, key: frame.key, reason: "noRow" };
  // With a figure any ending still gives a likelihood: a named level (`th@+95`), or the one before (`th=+70`).
  if (!word || !stem || (!stem.groups.length && word.ending !== ENDING.concrete && word.ending !== ENDING.abstract)) return bad;
  if (stem.marker === "+" && !stem.groups.length && word.ending === ENDING.concrete && (stem.digitlessExp === "e" || stem.digitlessExp === "0e")) {
    ctx.deny = stem.digitlessExp === "0e";
    return true;
  }
  if (stem.digitlessExp || !(stem.marker === "+" || (stem.marker === "-" && !stem.groups.length))) return bad;
  const value = stem.groups.length ? wordValue(word) : undefined;
  if (stem.groups.length && value?.kind !== "scalar") return bad;
  ctx.choice = true;
  tr.rule(ctx, `likely(${ctx.id},${value ? tr.value(word) : valueTerm(word)})`, [], "likely");
  return true;
}
