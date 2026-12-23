/**
 * Spell-back: a match as the party who has it would say it (evidentiality.md#hand-depth). `spellView` projects the
 * match's top reading into the meaning view (docs/meta/realizer.md#meaning-view), puts the party's evidence in place of
 * the speaker's channel, source and hand number, and realizes the result. *The book is in the box*, heard from Azozon,
 * spells as the claim under `thebam blazozon`. A view never strips a frame from a reading: the swap is on the projected
 * copy, which the realizer reads in place of the reading.
 *
 * Declines, with a reason, rather than spell a line that would say something else: a nested match (its line is part of
 * another sentence), a reading that states no fact (`statementKind`), a reading with a holder's channel (that channel
 * is the holder's, holder.md#what-the-holder-covers), a speaker key that spells no name word for the `bl-` source, or a
 * gap the realizer files.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { unlessRejected } from "../parse/try-parse.js";
import { project, type MeaningFrame, type MeaningReading, type MeaningStanceList, type MeaningTerm } from "../realize/meaning.js";
import { realize, type Line } from "../realize/realize.js";
import type { Match } from "./ask.js";
import { evidenceOf } from "./evidence.js";
import { statementKind } from "./kinds.js";
import { readText } from "./read.js";
import type { PartyEvidence, ViewMatch } from "./view.js";
import { ENDING } from "../grammar/jobs.generated.js";

/** The speaker's channel frame's key and member, and the `th#N` hand number's key, as `project` gives them. */
const CHANNEL = "overlay:evidential:stance";
const HAND = "lexReading:number:stance";

/**
 * An added channel's strength ending: `-m`, the form to use when unsure of the strength (evidentiality.md#evidence-strength,
 * knowing.md#when-unsure). How strong the party's evidence is, the log does not say.
 */
const UNSURE = ENDING.abstract;

/** Why a match is not spelled back. */
export type SpellDecline =
  /** The match is a nested reading, not a turn's top reading. */
  | { reason: "nested" }
  /** The top reading states no fact: the kinds `statementKind` gives. */
  | { reason: "notStatement"; kinds: string[] }
  /** A holder seam: an `evidenceOf` entry whose channel is the holder's, or the seam word's own (a seam with no channel under it). */
  | { reason: "holder" }
  /** The evidence's source is a speaker key that spells no name word, so no `bl-` word names it. */
  | { reason: "source"; source: string }
  /** The realizer filed a gap: its kind, key and detail. */
  | { reason: "gap"; kind: string; key: string; detail: string };

/** A spelled line, or why not. */
export type Spelled = Line | { decline: SpellDecline };

/** A source's `bl-` term as `project` builds it, from a carrier line that names it (`blazozon`); undefined when it does not read. */
function sourceTerm(key: string, tables: ClassifyTables): MeaningTerm | undefined {
  const readings = unlessRejected(() => readText(`zazozon thebam bl${key} vudurul.`, tables));
  if (!readings || readings.length !== 1) return undefined;
  const frame = project(readings, tables)[0]?.frames.find((f) => f.key === CHANNEL);
  return frame?.hosted?.kind === "thing" && frame.hosted.named ? frame.hosted : undefined;
}

/** Index pairs remapped by `to`; a pair with an index `to` drops is dropped. */
function remap(view: MeaningReading, to: (index: number) => number | undefined): void {
  view.order = view.order.flatMap((p) => {
    const [over, under] = [to(p.over), to(p.under)];
    return over === undefined || under === undefined ? [] : [{ ...p, over, under }];
  });
  view.unordered = view.unordered.flatMap(([a, b]) => {
    const [x, y] = [to(a), to(b)];
    return x === undefined || y === undefined ? [] : [[x, y] as [number, number]];
  });
  if (view.termOrder)
    view.termOrder = view.termOrder.flatMap((p) => {
      const over = to(p.over);
      return over === undefined ? [] : [{ ...p, over }];
    });
}

/** Puts `next` in place of `old` in the reading's stance lists, which hold its frames as the same objects. */
function replaceInLists(lists: MeaningStanceList[] | undefined, old: MeaningFrame, next: MeaningFrame | undefined): void {
  for (const list of lists ?? []) {
    list.members = list.members.flatMap((m) => (m === old ? (next ? [next] : []) : [m]));
    replaceInLists(list.members.filter((m): m is MeaningStanceList => "members" in m), old, next);
  }
}

/** Inserts `frame` at `at`, shifting the indices from `at` on. */
function insert(view: MeaningReading, frame: MeaningFrame, at: number): void {
  view.frames.splice(at, 0, frame);
  remap(view, (i) => (i >= at ? i + 1 : i));
}

/**
 * The view with the party's channel, source and hand number in place of the speaker's: the channel frame replaced in
 * place (keeping its order with the other frames) or added first, and the hand frame replaced, added under the channel,
 * or removed.
 */
function withEvidence(view: MeaningReading, evidence: Extract<PartyEvidence, { kind: "added" }>, source: MeaningTerm | undefined): MeaningReading {
  const channel: MeaningFrame = {
    family: "stance",
    key: CHANNEL,
    values: { gloss: evidence.channel, ending: UNSURE },
    ...(source ? { hosted: source } : {}),
    member: "channel",
  };
  let at = view.frames.findIndex((f) => f.key === CHANNEL && f.member === "channel");
  if (at < 0) insert(view, channel, (at = 0));
  else {
    replaceInLists(view.stanceLists, view.frames[at]!, channel);
    view.frames[at] = channel;
  }
  const handAt = view.frames.findIndex((f) => f.key === HAND);
  if (evidence.hand === undefined) {
    if (handAt < 0) return view;
    replaceInLists(view.stanceLists, view.frames[handAt]!, undefined);
    view.frames.splice(handAt, 1);
    remap(view, (i) => (i === handAt ? undefined : i > handAt ? i - 1 : i));
    return view;
  }
  const hand: MeaningFrame = {
    family: "stance",
    key: HAND,
    values: { number: `#${evidence.hand}`, marker: "#", ending: ENDING.concrete },
    member: "number",
  };
  if (handAt >= 0) {
    replaceInLists(view.stanceLists, view.frames[handAt]!, hand);
    view.frames[handAt] = hand;
  } else insert(view, hand, at + 1);
  const index = view.frames.indexOf(hand);
  if (!view.order.some((p) => p.over === at && p.under === index)) view.order.push({ over: at, under: index, kind: "rule" });
  return view;
}

/**
 * A match spelled back as the party who has it would say it: the top reading's meaning view with the party's evidence
 * (`said`: the reading's own frames), realized; or why not.
 */
export function spellView(match: Pick<Match, "path"> & Pick<ViewMatch, "evidence">, tables: ClassifyTables): Spelled {
  if (match.path.readings.length !== 1) return { decline: { reason: "nested" } };
  const top = match.path.readings[0]!;
  const kinds = statementKind(top);
  if (!kinds.includes("fact")) return { decline: { reason: "notStatement", kinds } };
  if (evidenceOf(match.path).some((e) => e.whose === "holder" || e.seam)) return { decline: { reason: "holder" } };
  let view = project([top], tables)[0]!;
  const evidence = match.evidence;
  if (evidence.kind === "added") {
    const source = evidence.source === undefined ? undefined : sourceTerm(evidence.source, tables);
    if (evidence.source !== undefined && !source) return { decline: { reason: "source", source: evidence.source } };
    view = withEvidence(view, evidence, source);
  }
  const out = realize(view, tables);
  return "gap" in out ? { decline: { reason: "gap", kind: out.gap.kind, key: out.gap.key, detail: out.gap.detail } } : out;
}
