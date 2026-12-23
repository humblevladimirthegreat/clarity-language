/**
 * Stance words for the realizer (knowing.md#may, evidentiality.md#evidentiality): MAY and the channels as `/th/` words,
 * a dated or sourced channel with its `bl-` word right after it, each placed by which framed nouns cover it.
 */

import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { isMemberJob } from "../forms/set-jobs.js";
import { isPlainEnding, hostedUnit } from "./words.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningDetail, MeaningFrame, MeaningReading, MeaningStanceList } from "./meaning.js";
import { joinLeaf } from "./lists.js";
import { leafOf, roleTerm, stemLabel, unit } from "./terms.js";
import { builtLeaf } from "./built.js";
import { attempt, PLACEHOLDER, Unrealized } from "./gaps.js";
import { coversLater } from "./frames-order.js";
import { hostedNewMember } from "./frames-binder.js";
import { actOrder } from "./acts.js";
import { hostedLandmark, type FrameSlots, type HostedWriters } from "./frames.js";
import { hingeGloss, hingeWord, isHinge, type ClauseTerm } from "./frames-hinge.js";
import { isSakeWord, sakeWordGloss } from "./frames-sake.js";
import { hostlessAbilityGloss } from "./frames-ability.js";
import { frameEntry } from "./entries.js";
import { unpickedPieces, withoutUnpicked } from "./unpicked.js";
import { isStanceNumber, numberStanceGloss } from "./frames-number.js";
import { offsetGroundsOf } from "./grounds-offset.js";
import { preferOf } from "./rows.js";
import { degreeSpan } from "./details-g-span.js";
import { frontLeaf, HOSTED, splitLeaf } from "../forms/leaf-front.js";

/**
 * The grammar rows whose `preferSlot` places the stance words: the holder seam word
 * (`word.xFamily.holder`), a stance word that covers no framed noun (one row read for all, the PLAN word's
 * `overlay.planAtlas.stance`), and a channel with grounds (`stance.channel.grounds`).
 */
const HOLDER_ROW = "word.xFamily.holder";
const STANCE_ROW = "overlay.planAtlas.stance";
const GROUNDS_ROW = "stance.channel.grounds";

/** The stance-word place the row `id` prefers; throws, naming the row, when it names a position a stance word cannot take. */
function stancePlaceOf(id: string): StancePlace {
  const position = preferOf(id).preferSlot;
  if (position === "early" || position === "late") return position;
  throw new Error(`realizer rows: ${id} places a stance word in ${position}, not early or late`);
}

/**
 * The frame slots' words for the body position the row `id` prefers (each slot named after its position); throws,
 * naming the row, when it names a position with no such slot.
 */
function positionWords(slots: FrameSlots, id: string): string[] {
  const position = preferOf(id).preferSlot;
  if (position === "stanceList" || position === "grounds" || position === "zones" || position === "restrictors") return slots[position];
  throw new Error(`realizer rows: ${id} places a word in ${position}, which no frame slot holds`);
}

/**
 * The stance frames this file writes, by family and key, with the letter each is written on: MAY (knowing.md#may),
 * the channels (evidentiality.md#evidentiality, knowing.md#live-vs-memory), the phase words
 * (already-still-yet.md#already-still-yet), residue and former (residue-and-former.md), the notional frame
 * (notional.md), the mirative (mirative.md), a sake word on the event (sakes.md#word-shape, written by frames-sake.ts),
 * a stance word built on an ordinary root (tone-marks.md#speech-manner: "Like any stance word, it may sit
 * anywhere in the sentence"), the intention words PLAN, WANT, DECISION and ATTEMPT (intention.md#plan-predict,
 * want-and-decide.md, try.md) and the hostless ability word on the clause (can-and-cant.md#intention-adverbs: "You may
 * put an intention adverb anywhere in the sentence").
 */
const STANCE_WORDS: Readonly<Record<string, readonly [family: string, front: typeof ROLE.stance | typeof ROLE.adverb]>> = {
  "overlay:may:stance": ["stance", ROLE.stance],
  "overlay:evidential:stance": ["stance", ROLE.stance],
  "overlay:phasal:adverb": ["phase", ROLE.adverb],
  "overlay:phasal:stance": ["phase", ROLE.stance],
  "overlay:residue:adverb": ["residue", ROLE.adverb],
  "overlay:former_climate:adverb": ["residue", ROLE.adverb],
  "overlay:notional:stance": ["notional", ROLE.stance],
  "overlay:mirative:stance": ["mirative", ROLE.stance],
  "lexReading:sake": ["sake", ROLE.stance],
  "slot:stance": ["attitude", ROLE.stance],
  "overlay:plan:stance": ["intention", ROLE.stance],
  "overlay:want:stance": ["intention", ROLE.stance],
  "overlay:decision:stance": ["intention", ROLE.stance],
  "overlay:attempt:adverb": ["intention", ROLE.adverb],
  "lexReading:ability": ["ability", ROLE.adverb],
  "overlay:ability:adverb": ["ability", ROLE.adverb],
  "lexReading:number:stance": ["stance", ROLE.stance],
};

/**
 * True when the frame is a MAY or channel word with nothing on it but its gloss, ending and a hosted `bl-` word, or a
 * holder on its seam (holder.md#naming-a-holder), whose `-x` the reader copies onto the word as `plural`; the unpicked
 * marker before it (knowing.md#when-unsure) is written with it (unpicked.ts).
 */
export function isStanceWord(marked: MeaningFrame): boolean {
  const frame = withoutUnpicked(marked);
  if (STANCE_WORDS[frame.key]?.[0] !== frame.family) return false;
  // A sake word on the event (sakes.md#word-shape) is a `/th/` word placed as a stance word (clause.md#stance-th).
  if (frame.family === "sake") return frame.values["pos"] === ROLE.stance && isSakeWord(frame);
  if (frame.party || frame.content || frame.inner?.length || frame.details?.some((d) => !isWordAside(d)) || frame.occasions) return false;
  // A stance word on an ordinary root is that root on its ending (tone-marks.md#speech-manner).
  // One built with a numeric prefix (numeric-derivation.md) also keeps how it was built: its number and `mx` seam.
  if (frame.key === "slot:stance") return !frame.hosted && !frame.holderHost && Object.keys(frame.values).every((key) => key === "root" || key === "ending" || (frame.values["built"] === "numeric" && (key === "built" || key === "number" || key === "approx")));
  // The hostless ability word on the clause (can-and-cant.md#ability-fallback) is its letter, ability vowel and ending.
  // A number on `/th/` (number-roles.md, special-values.md) is its number, marker and ending.
  if (isStanceNumber(frame)) return !frame.hosted && !frame.holderHost && Object.keys(frame.values).every((key) => key === "number" || key === "marker" || key === "ending");
  if (frame.family === "ability") return !frame.hosted && !frame.holderHost && frame.values["pos"] === ROLE.adverb && Object.keys(frame.values).every((key) => key === "pos" || key === "stanceVowel" || key === "ending");
  // MAY right before `thezem` or `thahum` is marked as taking only the link (`placeStanceWords` writes it there).
  return Object.keys(frame.values).every((key) => key === "gloss" || key === "ending" || (key === "plural" && frame.holderHost) || (key === "reach" && onLink(frame)));
}

/**
 * Each holder frame by the stance frame it sits on (holder.md#naming-a-holder): the `wordShape` pair puts the holder
 * over the channel or MAY word whose seam it joins.
 */
export function holderHosts(view: MeaningReading): Map<number, number> {
  const hosts = new Map<number, number>();
  for (const pair of view.order) {
    if (pair.kind === "wordShape" && view.frames[pair.over]?.family === "holder" && view.frames[pair.under]?.holderHost) hosts.set(pair.under, pair.over);
  }
  return hosts;
}

/**
 * A holder's label on its seam (holder.md#naming-a-holder): the noun for that person as a subject would be written,
 * without its role letter (`Azozon`, `←Azozon`, `person-x`, `ONE`).
 */
export function holderLabel(holder: MeaningFrame, tables: ClassifyTables): string {
  if (!holder.party) throw new Unrealized("missingValue", "a holder frame with no party");
  const word = roleTerm(holder.party, ROLE.subject, undefined, tables);
  const { front, label } = splitLeaf(word);
  if (front !== ROLE.subject || /[\s|[\]]/.test(word)) throw new Unrealized("noRule", "a holder that is more than one word");
  return label;
}

/**
 * A MAY or channel word: `th-` and the reader's gloss of its sense, which holds its ending's meaning (`PATTERN.weak`,
 * `MAY-who-knows`, evidentiality.md#evidence-strength, knowing.md#follow-up-endings-may); a hosted source or offset is
 * its `bl-` word right after it (evidentiality.md#source, dated-channel.md#counting-from-now). The unpicked marker
 * (knowing.md#when-unsure) goes right before it, in its unit (unpicked.ts). `asked` marks a fill-ask question, where a
 * digitless stance number on **-r** is the blank (frames-number.ts).
 */
export function stanceWordGloss(frame: MeaningFrame, tables: ClassifyTables, writers: HostedWriters, holder?: MeaningFrame, grounds?: ClauseTerm, asked = false): string {
  const asides = (frame.details ?? []).filter(isWordAside).map((d) => degreeSpan(d, tables)!);
  return unit([...asides, ...unpickedPieces(frame, (own) => bareStanceWordGloss(asideless(own), tables, writers, holder, grounds, asked))]);
}

/**
 * A `w(…)` aside before the stance word (spans.md#asides-th: on "the next `/ɡ/`, `/h/`, or `/th/` word"), which the
 * reader keeps as an aside detail of its frame and {@link stanceWordGloss} writes right before the word, as an `/h/`
 * word's is written (terms.ts, `degreeSpan`).
 */
function isWordAside(detail: MeaningDetail): boolean {
  return detail.key === "unit:writingSpan" && detail.values["pos"] === ROLE.nextDescriber && detail.values["side"] === undefined && detail.kind === "aside";
}

/** The frame without its `w(…)` asides, which {@link stanceWordGloss} writes before the word. */
function asideless(frame: MeaningFrame): MeaningFrame {
  if (!frame.details?.some(isWordAside)) return frame;
  const { details, ...rest } = frame;
  const own = details.filter((d) => !isWordAside(d));
  return own.length ? { ...rest, details: own } : rest;
}

/** A MAY or channel word with no unpicked marker before it, as {@link stanceWordGloss} writes it. */
function bareStanceWordGloss(frame: MeaningFrame, tables: ClassifyTables, writers: HostedWriters, holder?: MeaningFrame, grounds?: ClauseTerm, asked = false): string {
  if (frame.family === "sake") {
    if (holder) throw new Unrealized("noRule", "a holder on a sake word");
    return sakeWordGloss(frame, tables);
  }
  if (frame.key === "slot:stance") {
    const { root, ending } = frame.values;
    if (!root || !ending) throw new Unrealized("missingValue", "a stance word with no root or ending in the view");
    // A resume of a stance word on -r (resume-sense.md#resume-sense) is `←` and its root's concrete sense, as a thing's
    // resume is (`th-←door`, terms.ts `thingLeaf`); reading it after the word it resumes finds that word again.
    if (ending === ENDING.resume && !frame.values["built"]) {
      const sense = tables.published.get(root)?.concrete;
      if (!sense) throw new Unrealized("noSpell", `no sense for the resumed stance root ${root}`);
      return frontLeaf(ROLE.stance, `←${sense}`);
    }
    if (!isPlainEnding(ending)) throw new Unrealized("noRule", `a stance word on -${ending}`);
    // A numeric prefix on `/th/` (numeric-derivation.md: `thragexezuyol`) is its number body, then its stem.
    if (frame.values["built"]) return builtLeaf(frame.values, ROLE.stance, stemLabel(root.split("x"), frame.values["built"], ROLE.stance, ending, tables));
    return leafOf(ROLE.stance, root, ending, tables);
  }
  if (isStanceNumber(frame)) {
    if (holder) throw new Unrealized("noRule", "a holder on a stance number");
    return numberStanceGloss(frame, asked);
  }
  if (frame.family === "ability") {
    return hostlessAbilityGloss(frame, tables);
  }
  const gloss = frame.values["gloss"];
  if (!gloss) throw new Unrealized("missingValue", `a ${frame.key} frame with no gloss`);
  // Only the seven channels and MAY take a holder (holder.md#what-the-holder-covers); a holder on any other `/th/`
  // overlay, NOTIONAL among them, is a rejected form, so it has no spelling to write.
  if ((holder || frame.holderHost) && frame.family !== "stance") throw new Unrealized("noRule", `a holder on a ${frame.family} seam`);
  if (frame.holderHost && !holder) throw new Unrealized("missingValue", "a holder seam with no holder frame");
  const front = STANCE_WORDS[frame.key]?.[1] ?? ROLE.stance;
  const word = holder ? frontLeaf(front, `${gloss}-${holderLabel(holder, tables)}`) : frontLeaf(front, gloss);
  if (!frame.hosted) return word;
  const source = sourceOf(frame.hosted, tables, writers);
  // A forecast's grounds follow its offset (evidentiality.md#evidence-clause: "keep the offset `blral` and put `blarl` after it").
  if (!grounds) return unit([word, source]);
  return unit([word, unit([source, groundsWord(grounds, writers)])]);
}

/** A stance word's grounds as its stand-in word on `bl-` (evidentiality.md#evidence-clause: `blarl`), its clause after the body. */
function groundsWord(grounds: ClauseTerm, writers: HostedWriters): string {
  const word = writers.clause(grounds, HOSTED);
  if (word === undefined) throw new Unrealized("noRule", "an evidence clause where no stand-in word can host it");
  return word;
}

/** Whether a stance word hosts a clause: a reasoned channel's grounds (evidentiality.md#evidence-clause). */
export function hostsClause(frame: MeaningFrame): boolean {
  return frame.hosted?.kind === "clause";
}

/**
 * A stance word's `bl-` word (evidentiality.md#source): a source left unnamed with a join on **-r** after its member
 * (`thebam bleyel blar`, *according to some person*) has the join word on `bl-` too, which `b-` would read as a
 * recipient.
 */
export function sourceOf(hosted: NonNullable<MeaningFrame["hosted"]>, tables: ClassifyTables, writers: HostedWriters): string {
  // Grounds (evidentiality.md#evidence-clause: "Each one takes `blarl` as its `/b/`") are the clause's stand-in word.
  if (hosted.kind === "clause") return groundsWord(hosted, writers);
  const source = hostedLandmark(hosted, writers, tables);
  return hosted.kind === "list" && hosted.values?.["ending"] === ENDING.resume ? source.replace(/\| ([^|[\]]*)\]$/, (_, join: string) => `| ${hostedUnit(join)}]`) : source;
}

/** Where a stance word goes: `early`, first in the body, or `late`, after the roles and right before the verb. */
export type StancePlace = "early" | "late";

/**
 * A stance word's place (clause.md#stance-th: "place it anywhere"; clause.md#which-covers-which: the earlier word
 * covers the later): `early` when it covers a framed noun (`framed`, frame indices), else `late`, after the roles as
 * the pages write it; also `early` when it covers a frame that goes first in the body (frames-order.ts), so it stands
 * before that frame. In verb-first order (`verbFirst`, speech-moves.md#act-word-order) a restrictor comes right after
 * the verb, before `late`, so a stance word that covers one is `early` too (`yol huvum vowurol hual`). A stance word
 * covered by one framed noun and covering another fits neither slot, so it is a gap.
 */
export function stancePlace(view: MeaningReading, index: number, framed: ReadonlySet<number>, verbFirst = false): StancePlace {
  // A holder seam word covers every word the holder owns, whether that word comes before it or after it
  // (holder.md#what-the-holder-covers), so it stays after the roles, as the pages write it.
  if (view.frames[index]?.holderHost) return stancePlaceOf(HOLDER_ROW);
  const pairs = coverPairs(view);
  const coveredBy = pairs.some(([over, under]) => under === index && framed.has(over));
  // A binder whose new member is a hook's landmark (frames-binder.ts `hostedNewMember`) is written in that landmark's
  // place, after the stance words, so a frame whose covers reach only such binders does not stand before them.
  const hostedBinder = (i: number): boolean => view.frames[i]?.family === "binder" && hostedNewMember(view.frames[i]!, view.claim.details) !== undefined;
  const reachesOnlyHosted = (i: number): boolean => view.order.filter((pair) => pair.over === i && pair.kind !== "wordShape").every((pair) => hostedBinder(pair.under));
  const restrictor = (i: number): boolean => verbFirst && view.frames[i]?.key === "lexReading:restrictor";
  const covers = pairs.some(([over, under]) => over === index && (framed.has(under) || restrictor(under) || (coversLater(view, under) && !reachesOnlyHosted(under))));
  if (coveredBy && covers) throw new Unrealized("noRule", "a stance word between two framed nouns");
  return covers ? "early" : stancePlaceOf(STANCE_ROW);
}

/**
 * `early` for a word that covers a whole hinged claim and would take only its link right before the hinge: MAY beside
 * *because* or *although* (fault.md#fault, contrary-to.md#contrary-to-holder), a holder's seam word beside *although*
 * (holder.md#what-the-holder-covers). `late` puts it right before the hinge when the verb is not between them: in
 * verb-first order, or with no verb. Undefined where the verb is between, and for any other word. MAY under a new member
 * must stay after that noun, so there it is a gap.
 */
function wholeClaimPlace(view: MeaningReading, index: number, holder: number | undefined, verbFirst: boolean): StancePlace | undefined {
  if (!verbFirst && view.claim.verb) return undefined;
  const frame = view.frames[index]!;
  const may = frame.key === "overlay:may:stance" && !frame.holderHost;
  if ((!may && !frame.holderHost) || onLink(frame) || onLink(view.frames[holder ?? -1])) return undefined;
  const pairs = coverPairs(view);
  const roots = may ? ["because", "although"] : ["although"];
  const hinged = pairs.some(([over, under]) => over === index && isHinge(view.frames[under]!) && roots.includes((view.frames[under]!.values["gloss"] ?? "").split(".")[0]!));
  if (!hinged) return undefined;
  if (!pairs.some(([over, under]) => under === index && view.frames[over]!.key === "slot:newMember")) return "early";
  throw new Unrealized("noRule", "MAY over a whole hinged claim, under a new member with no verb after it");
}

/** The stance words' indices in the order they cover each other; an unordered pair keeps its text order. */
export function stanceOrder(view: MeaningReading, indices: readonly number[]): number[] {
  const set = new Set(indices);
  const rank = new Map(indices.map((i) => [i, 0]));
  for (const [a, b] of coverPairs(view)) if (set.has(a) && set.has(b)) rank.set(b, rank.get(b)! + 1);
  return [...indices].sort((a, b) => rank.get(a)! - rank.get(b)! || a - b);
}

/**
 * The reading's ordered and unordered frame pairs, with a holder counted as the stance word it is written in
 * (holder.md#naming-a-holder) and the pair that joins them left out.
 */
function coverPairs(view: MeaningReading): (readonly [number, number])[] {
  const inWord = new Map([...holderHosts(view)].map(([host, holder]) => [holder, host]));
  const word = (index: number): number => inWord.get(index) ?? index;
  return [...view.order.map((p) => [p.over, p.under] as const), ...view.unordered]
    .map(([over, under]) => [word(over), word(under)] as const)
    .filter(([over, under]) => over !== under);
}

/**
 * A stance list (verb-and-stance-joins.md#stance-joins): its stance words or hinges (each with its condition), then its `/th/` join right after them, with
 * nothing between (verb-and-stance-joins.md#stance-join-reach). The join's polarity frame, or a ranking join's own scope
 * frame (`binder`, on the list's key: `thuol`), is the join word itself; any other frame on the join has no rule.
 * Each member's index in `frames` goes into `members`, so the claim does not write it again. Given `clauses`, a hinge
 * whose condition is a clause is written bare, and its clause goes into `clauses` for the caller to write its stand-in
 * word after the join (verb-and-stance-joins.md#stance-join-before-barl: `thahum thul blarl`).
 */
export function stanceListGloss(view: MeaningReading, list: MeaningStanceList, tables: ClassifyTables, members: Set<number>, writers: HostedWriters, clauses?: ClauseTerm[]): string {
  const held: ClauseTerm[] = [];
  if (list.details?.length) throw new Unrealized("noRule", "a stance list with a /w/ word before its join");
  if (list.inner?.some((frame) => frame.key !== list.key || (frame.family !== "polarity" && frame.family !== "binder"))) throw new Unrealized("noRule", "a stance list with a frame on its join");
  const words = list.members.map((member) => {
    const index = "family" in member ? view.frames.indexOf(member) : -1;
    if (index >= 0 && isHinge(member as MeaningFrame)) {
      members.add(index);
      const hosted = (member as MeaningFrame).hosted;
      if (hosted?.kind !== "clause" || !clauses) return hingeGloss(member as MeaningFrame, tables, writers);
      held.push(hosted);
      return hingeWord(member as MeaningFrame);
    }
    if (index < 0 || !isStanceWord(member as MeaningFrame)) throw new Unrealized("noRule", "a stance list member that is not a MAY or channel word");
    members.add(index);
    return stanceWordGloss(member as MeaningFrame, tables, writers);
  });
  const own = new Set(members);
  if (coverPairs(view).some(([a, b]) => own.has(a) !== own.has(b))) throw new Unrealized("noRule", "a stance list ordered against another frame");
  clauses?.push(...held);
  return unit([...words, joinLeaf(list.values, ROLE.stance, false, tables)]);
}

/**
 * True when the frame is a standalone stance join (verb-and-stance-joins.md#standalone-stance-joins): `thul`, *no
 * judgment* (`polarity`), or a join of another series alone on `/th/` (`thal`, `thuel`, `stance`).
 */
export function isStandaloneJoin(frame: MeaningFrame): boolean {
  if (frame.family === "polarity") return frame.key === "joinSeries:not:standalone";
  return frame.family === "stance" && isMemberJob("parser.JOIN_SERIES_CONSTRUCTIONS", /^joinSeries:(\w+):standalone$/.exec(frame.key)?.[1]);
}

/**
 * A standalone stance join, written last in the body as the page writes it (`zazozon vowurol thul`), after the verb,
 * so no stance word stands right before it (verb-and-stance-joins.md#stance-join-reach); first in the body when it
 * covers another frame (`thul zual godozel vowurol`, frames-order.ts). Under a fill-ask question a standalone join on
 * **-r** is the member asked for (`yel thur zazozon vowurol.`, `th-why-else`), as the force frame says.
 */
export function standaloneJoinGloss(view: MeaningReading, index: number, tables: ClassifyTables): string {
  return joinLeaf(view.frames[index]!.values, ROLE.stance, false, tables, isFillAskView(view));
}

/** True when the reading's force frame asks a fill-ask question (questions.md#fill-ask). */
function isFillAskView(view: MeaningReading): boolean {
  return view.frames.some((frame) => frame.key === "edge:force" && frame.values["ask"] === "fillAsk");
}

// ── Frame realizers (frames.ts) ──

/**
 * The `stance` family: a MAY or channel word, kept by index until the framed nouns that place it are known, or a
 * standalone stance join, written last in the body as `thul` is.
 */
export function stanceFrame(frame: MeaningFrame, index: number, slots: FrameSlots): boolean {
  if (isStandaloneJoin(frame)) return standaloneJoinFrame(frame, index, slots);
  if (!isStanceWord(frame)) return false;
  slots.stances.push(index);
  return true;
}

/**
 * The `polarity` family: a standalone stance join, written last in the body in the stance list's place, or first when
 * it covers another frame.
 */
export function standaloneJoinFrame(frame: MeaningFrame, index: number, slots: FrameSlots): boolean {
  if (!isStandaloneJoin(frame)) return false;
  if (slots.stanceList.length) throw new Unrealized("noRule", "a standalone stance join and a stance list");
  const join = standaloneJoinGloss(slots.view, index, slots.tables);
  if (coversLater(slots.view, index)) slots.early.push({ index, pieces: [join] });
  // The row is the frame's own: its key with dots for colons (`joinSeries:not:standalone`, `joinSeries.not.standalone`).
  else positionWords(slots, frame.key.replaceAll(":", ".")).push(join);
  return true;
}

/** Whether a frame takes only the link of the hinge right after it (`values.reach`, read-context.ts). */
function onLink(frame: MeaningFrame | undefined): boolean {
  const reach = frame?.values["reach"];
  return reach === "expectation" || reach === "link";
}

/**
 * The stance words, each first in the body (`early`, into the slots' early frames) or after the framed nouns that cover
 * it (`late`, clause.md#which-covers-which, returned), in the order they cover each other; a failed one leaves a
 * placeholder late. A channel with grounds goes last in the body (`grounds`), its `blarl` written by the slots' writers, since
 * "the main sentence stops after `blarl`, and the next sentence is the grounds" (evidentiality.md#evidence-clause).
 */
export function placeStanceWords(slots: FrameSlots): string[] {
  const { view, tables, holders } = slots;
  const late: string[] = [];
  const framedNouns = new Set(slots.framed.keys());
  const verbFirst = actOrder(slots.acts, tables) !== "statement";
  // In a fill-ask question every digitless -r number is a blank (digitless-exponents.md#how-many), as the force frame says.
  const asked = isFillAskView(view);
  for (const index of stanceOrder(view, slots.stances)) {
    const write = (): void => {
      const grounds = offsetGroundsOf(view, view.frames[index]!);
      const word = stanceWordGloss(view.frames[index]!, tables, slots.writers, view.frames[holders.get(index) ?? -1], grounds, asked);
      const place = wholeClaimPlace(view, index, holders.get(index), verbFirst) ?? stancePlace(view, index, framedNouns, verbFirst);
      // A holder that takes only the *although* hinge's expectation sits right before `thezem`
      // (holder.md#what-the-holder-covers), so its seam word, with nothing after it, goes there; so does MAY as its own
      // word that hedges only that expectation (contrary-to.md#contrary-to-holder) or a *because* hinge's link
      // (fault.md#fault), marked the same way.
      const linkOnly = (i: number | undefined): boolean => onLink(view.frames[i ?? -1]);
      if (linkOnly(holders.get(index)) || linkOnly(index)) {
        if (view.frames[index]!.hosted || grounds) throw new Unrealized("noRule", "a stance word on a hinge's link with a source");
        slots.beforeHinge.push(word);
      } else if (hostsClause(view.frames[index]!) || grounds) {
        if (place === "early") throw new Unrealized("noRule", "an evidence clause on a stance word that covers a framed noun");
        positionWords(slots, GROUNDS_ROW).push(word);
      } else if (place === "early") slots.early.push({ index, pieces: [word] });
      else late.push(word);
    };
    if (!attempt(view.frames[index]!.key, () => (write(), true), false)) late.push(PLACEHOLDER);
  }
  return late;
}

/** The stance-word families, written by their stance word or in the stance list. */
export const STANCE_FRAMES = frameEntry(["stance", "phase", "residue", "notional", "mirative", "sake", "intention", "ability"], stanceFrame);

/** A standalone stance join (`polarity`), written last in the body. */
export const STANDALONE_JOIN_FRAMES = frameEntry(["polarity"], standaloneJoinFrame);
