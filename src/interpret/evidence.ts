/**
 * The evidence a frame path carries (evidentiality.md#evidentiality): each channel with its strength, its source, the
 * stance numbers beside it, and whose channel it is. Reads the path's frames and their values, never the parse tree
 * (interpreter.md#reader-rules). Browser-safe: no Node APIs.
 */
import { crosses } from "../parse/boundaries.js";
import { endingOfCode } from "../parse/ending-jobs.js";
import type { Ending } from "../parse/types.js";
import type { FramePath, PathFrame } from "./match.js";
import { nestedKinds } from "./read-context.js";
import type { Frame, Reading, Term } from "./types.js";
import { asCode } from "../forms/spelling.js";

const CHANNEL = "overlay:evidential:stance";
const NUMBER = "lexReading:number:stance";
const HOLDER = "xFamily:holder";

/** One channel on a path, or a stance number with no channel beside it. */
export type Evidence = {
  /**
   * The channel: LIVE, MEMORY, PATTERN, CLUES, DEDUCED, REPORTED or INTUITION, the base of its gloss. Absent for a
   * stance number with no channel: `zalazun throdol vudurul.`, passed on to you, form unsaid (evidentiality.md#hand-depth).
   */
  channel?: string;
  /**
   * How strong the evidence is, the channel's ending `concrete`, `abstract` or `resume` (evidentiality.md#evidence-strength);
   * on a seam word the ending its holder grade spells, since its own ending names the holder (holder.md#naming-a-holder).
   * Absent when unpicked.
   */
  strength?: string;
  /**
   * The channel's `/b/` source (evidentiality.md#source), or the clause after its `blarl` (evidentiality.md#evidence-clause).
   * Absent when the hosted term dates the event, a date label or a signed offset, which is no source
   * (dated-channel.md#counting-from-now).
   */
  source?: Term;
  /** `th#N`, how many hands the claim passed through, as `#N` (evidentiality.md#hand-depth). */
  hand?: string;
  /** `th_N`, which numbered source, as `_N` (evidentiality.md#hand-depth). */
  sourceNumber?: string;
  /** `th+N`, how likely, as `+N` (number-roles.md#number-as-stance-by-marker). */
  likelihood?: string;
  /** Every stance number paired with the channel, in text order, those above included. */
  numbers: Frame[];
  /**
   * Whose channel it is (holder.md#what-the-holder-covers): `holder` for a channel a holder covers (how the holder knows);
   * `speaker` otherwise, the seam word included (how you know the holder's view). The speaker is the one who says the
   * reading the channel sits in.
   */
  whose: "speaker" | "holder";
  /** The holder: whose channel it is when `whose` is `holder`; on a seam word, the holder whose view it reports. */
  holder?: Term;
  /** The channel is a holder seam word's host (holder.md#naming-a-holder). */
  seam?: true;
  /** The channel frame. Absent with no channel. */
  frame?: Frame;
  /** The path frame that holds it: the channel's own, or the holder frame whose `inner` holds a seam host. */
  at: PathFrame;
  /** Carried over from an earlier sentence (evidentiality.md#carry-forward). */
  carried: boolean;
};

/** One channel or number on the path, with the holder that covers it. */
type Placed = { frame: Frame; at: PathFrame; owner: Owner };
type Owner = { holder?: Frame | undefined; seam?: true };

const depthOf = (reading: Reading): number => reading.id.split("/").length - 1;
const within = (inner: Reading, outer: Reading): boolean => inner === outer || inner.id.startsWith(`${outer.id}/`);
const position = (frame: Frame): number => frame.words[0]?.at ?? -1;

/**
 * The channels and stance numbers on a path, outermost reading first (frames in each reading as the path lists them):
 * each channel with its numbers, and each number with no channel of its own as an entry of its own. MAY is not a
 * channel. A channel held in another frame's `inner` is left out (after `uom` it says nothing about how you know,
 * contrary-to.md#contrary-to-stance), except a seam host in a holder's `inner` (holder.md#naming-a-holder).
 */
export function evidenceOf(path: FramePath): Evidence[] {
  const readings = [...new Set([...path.readings, ...path.frames.map((pf) => pf.reading)])];
  const byId = new Map(readings.map((r) => [r.id, r]));
  const holderOf = holderReach(path, byId);
  const channels: Placed[] = [];
  const numbers: Placed[] = [];
  for (const pf of path.frames) {
    const frame = pf.frame;
    if (frame.key === CHANNEL) channels.push({ frame, at: pf, owner: frame.holderHost ? { holder: seamHolder(path, pf), seam: true } : { holder: holderOf(pf.reading) } });
    else if (frame.key === NUMBER) numbers.push({ frame, at: pf, owner: { holder: holderOf(pf.reading) } });
    else if (frame.key === HOLDER)
      for (const host of frame.inner ?? []) if (host.key === CHANNEL && host.holderHost) channels.push({ frame: host, at: pf, owner: { holder: frame, seam: true } });
  }
  const paired = new Map<Placed, Placed[]>(channels.map((c) => [c, []]));
  const alone: Placed[] = [];
  for (const number of numbers) {
    const channel = pairOf(number, channels);
    if (channel) paired.get(channel)!.push(number);
    else alone.push(number);
  }
  return [...channels.map((c) => entry(c, paired.get(c)!)), ...alone.map((n) => entry(undefined, [n]))];
}

/**
 * The channel a stance number goes with: of the channels in its reading with the same owner, the nearest before it
 * (the count goes before or after the channel with one reading, evidentiality.md#hand-depth), else the first after it. A seam word is the
 * speaker's, and a number under a holder is the holder's, so a number never pairs with the seam host.
 */
function pairOf(number: Placed, channels: readonly Placed[]): Placed | undefined {
  const mine = channels.filter((c) => c.at.reading === number.at.reading && !c.owner.seam && c.owner.holder === number.owner.holder);
  const at = position(number.frame);
  const before = mine.filter((c) => position(c.frame) < at);
  return before.length ? before.reduce((a, b) => (position(b.frame) > position(a.frame) ? b : a)) : mine[0];
}

/**
 * A hosted term that dates the event, not a source: a date label (a `number` term whose stem marker is `_`, as `channelDate`
 * reads it) or an offset from now (an `amount` detail marked `-` or `+`, zero included: `+0`), dated-channel.md#counting-from-now.
 */
const datesEvent = (term: Term): boolean =>
  (term.kind === "number" && term.stem.marker === "_") ||
  ("details" in term && !!term.details?.some((d) => d.kind === "amount" && (d.values["marker"] === "-" || d.values["marker"] === "+")));

function entry(channel: Placed | undefined,numbers: readonly Placed[]): Evidence {
  const placed = channel ?? numbers[0]!;
  const owner = placed.owner;
  const party = owner.holder?.party;
  const out: Evidence = {
    numbers: numbers.map((n) => n.frame),
    whose: owner.holder && !owner.seam ? "holder" : "speaker",
    at: placed.at,
    carried: placed.at.how === "carried",
  };
  if (party) out.holder = party;
  if (channel) {
    const frame = channel.frame;
    const gloss = frame.values["gloss"];
    if (gloss) out.channel = gloss.split(".")[0]!;
    const strength = owner.seam ? seamGrade(frame) : frame.values["ending"];
    if (strength) out.strength = strength;
    if (frame.hosted && !datesEvent(frame.hosted)) out.source = frame.hosted;
    if (owner.seam) out.seam = true;
    out.frame = frame;
  }
  for (const n of numbers) {
    const { number, marker } = n.frame.values;
    if (!number) continue;
    if (marker === "#" && !out.hand) out.hand = number;
    if (marker === "_" && !out.sourceNumber) out.sourceNumber = number;
    if (marker === "+" && !out.likelihood) out.likelihood = number;
  }
  return out;
}

/**
 * A seam word's grade as the ending it spells: its ending is the holder's (holder.md#naming-a-holder), the grade the
 * evidence strength. The grade keeps its letters, so it is cut to the job a channel's own ending holds.
 */
function seamGrade(frame: Frame): Ending | undefined {
  const family = frame.words[0]?.family;
  return family?.kind === "x" && family.grade ? endingOfCode(asCode(family.grade)) : undefined;
}

/** The holder frame of a seam host: the one on the same word, in the host's reading. */
function seamHolder(path: FramePath, host: PathFrame): Frame | undefined {
  const word = host.frame.words[0];
  return path.frames.find((pf) => pf.reading === host.reading && pf.frame.key === HOLDER && pf.frame.words[0] === word)?.frame;
}

/**
 * The holder that covers a reading's frames (holder.md#what-the-holder-covers): its own holder frame, own or carried,
 * else the nearest containing reading's, where every boundary between passes the holder by nesting
 * (interpreter.md#boundaries) and the reading is not the grounds after that holder's own seam word, which stay yours.
 * A dependent with its own seam word switches holder for that sentence only.
 */
function holderReach(path: FramePath, byId: ReadonlyMap<string, Reading>): (reading: Reading) => Frame | undefined {
  const holders = new Map<Reading, PathFrame>();
  for (const pf of path.frames) if (pf.frame.key === HOLDER && !holders.has(pf.reading)) holders.set(pf.reading, pf);
  return (reading) => {
    const own = holders.get(reading);
    if (own) return own.frame;
    const kinds = nestedKinds(reading, byId);
    const outer = [...holders.keys()].filter((r) => r !== reading && within(reading, r)).sort((a, b) => depthOf(b) - depthOf(a))[0];
    if (!outer) return undefined;
    if (!kinds.slice(depthOf(outer)).every((kind) => crosses(kind, "holder", "nesting"))) return undefined;
    const seamGrounds = path.frames.some((pf) => {
      const hosted = pf.reading === outer && pf.frame.holderHost ? pf.frame.hosted : undefined;
      return hosted?.kind === "clause" && within(reading, hosted.reading);
    });
    return seamGrounds ? undefined : holders.get(outer)!.frame;
  };
}
