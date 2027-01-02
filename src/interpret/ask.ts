/**
 * Asking a log (the matcher in the interpreter plan): every reading in the log whose claim fits the question's, with the
 * blanks it binds and the frame path it sits under.
 *
 * The question's frames other than its own ask force, its new-member binders, and the frames outside what is asked
 * (those a command passes through, and MIRATIVE) are filters: a reading matches only if
 * its path carries a frame of that family with equal values and a matching party. A frame a stance list denies or
 * excludes still passes, with its standing on the path: the matcher never decides that a framed claim holds; that is
 * the host's verdict.
 *
 * A discourse hook is a link, not a frame, but it changes what is said (discourse-hooks.md#discourse): a reading matches
 * only a question under the same hooks, in the same order, or none on both sides (`sameHooks`).
 *
 * Read the question against the log with `readQuestion` (log.ts), so its pronouns bind to the log's terms.
 */
import { entryOf, speakerId, turnPersons, youOf, type Log, type LogEntry } from "./log.js";
import { passThrough, referentOf, type Host } from "./host.js";
import { framePath, match, sakeSayers, withIslands, withListFrames, readingTree, type Binding, type FramePath, type MatchOptions, type PathFrame, type Switch } from "./match.js";
import { standingOf } from "./standing.js";
import type { Frame, Reading, ReadingId, Term } from "./types.js";

export type { Host };

/** One reading in the log that answers the question: what it binds, and the frame path it sits under. */
export type Match = {
  /** The reading whose claim fits the question's; a nested reading when the answer sits inside another. */
  reading: Reading;
  /** The turn it was said in. */
  entry?: LogEntry;
  /** The term each of the question's blanks binds, and what the match went through. */
  binding: Binding;
  /** The frames the reading sits under, outermost first. */
  path: FramePath;
  /** The pairs no rule orders on the path: a consumer never files this match under an order. */
  unsettled: [Frame, Frame][];
  /** The switches the match went through (`binding.switches`); empty for a match on the claim as said. */
  switches: Switch[];
};

/** The question's own ask force: the act word's frame that carries the question type. */
function isAskForce(frame: Frame): boolean {
  return frame.family === "force" && frame.values["ask"] !== undefined;
}

const sameValues = (a: Record<string, string>, b: Record<string, string>): boolean => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => a[k] === b[k]);
};

/**
 * A new-member binder on a question term (`slot:newMember`, open decision 18, decided (b)): not a filter. *Who saw a
 * cat?* asks about a cat, not about a cat newly brought in, so the term matches by root (or referent) like a bare noun:
 * it finds *Sam saw the cat*. Other binders (universals, *no*) stay filters.
 */
function isNewMember(frame: Frame): boolean {
  return frame.family === "binder" && frame.key === "slot:newMember";
}

/**
 * Frames outside what is asked (open decision 25, decided (a)): every frame a command passes through (`passThrough`:
 * a later act word, a call, an attitude, a clause sake, contrary to a stance), plus MIRATIVE, which mirative.md#mirative
 * keeps outside what is asked. Adding one to a question asks the same thing.
 */
function outsideAsked(frame: Frame, rest: readonly Frame[]): boolean {
  return frame.family === "mirative" || passThrough(frame, rest) !== undefined;
}

/**
 * Frames on the question, other than its ask force, its new-member binders, and the frames outside what is asked: each
 * must be carried on the path.
 */
export function questionFilters(question: Reading): Frame[] {
  const rest = question.frames.filter((f) => !isAskForce(f));
  return rest.filter((f) => !isNewMember(f) && !outsideAsked(f, rest));
}

/**
 * The values a filter compares. On a holder seam the word's ending is the holder's own (`-n` a name, `-r` a resume;
 * holder.md#naming-a-holder), so on the holder frame it is the party's form, not the frame's: the party match compares
 * the holder, through referent and antecedent, and the ending is left out. The host stance compares the seam letter
 * instead, the ending it keeps as a plain stance word: "The seam letter keeps its meaning" (the evidence strength on a
 * channel, the follow-up ending on MAY), so a logged channel and a question's compare the same ending.
 */
function filterValues(frame: Frame): Record<string, string> {
  if (frame.holderHost) {
    const { ending: _party, ...rest } = frame.values;
    const family = frame.words[0]?.family;
    return family?.kind === "x" && family.grade ? { ...rest, ending: family.grade } : rest;
  }
  // A say word's party (permission-consent.md#say-words) is who says it, and its ending still counts.
  if (!frame.party || frame.key === "wordFamily:say") return frame.values;
  const { ending: _party, ...rest } = frame.values;
  return rest;
}

/**
 * The holder a held stance gives the view of: the party of the holder frame on the same seam word. A plain stance has
 * none (holder.md#naming-a-holder: with no holder the claim stays yours).
 */
function holderOf(frame: Frame, frames: readonly Frame[]): Term | undefined {
  if (!frame.holderHost) return undefined;
  return frames.find((f) => f.key === "xFamily:holder" && f.words[0] === frame.words[0])?.party;
}

/** A one-role claim, so two parties compare as terms do: through antecedent, by referent, else by root. */
const sameParty = (a: Term, b: Term, options: MatchOptions): boolean =>
  match({ roles: { subject: a }, predicate: [], details: [] }, { roles: { subject: b }, predicate: [], details: [] }, options) !== undefined;

/**
 * A stance filter fits only a path frame with the same holder: a plain stance is your own view, a held one the holder's
 * (holder.md#naming-a-holder), so a question with no holder is not answered by a held reading, nor the other way round.
 */
function sameHolder(filter: Frame, question: Reading, pf: PathFrame, path: FramePath, options: MatchOptions): boolean {
  if (!filter.holderHost && !pf.frame.holderHost) return true;
  if (!filter.holderHost || !pf.frame.holderHost) return false;
  const want = holderOf(filter, question.frames);
  const have = holderOf(pf.frame, path.frames.map((f) => f.frame));
  return !want || !have || sameParty(want, have, options);
}

/**
 * D1 (reader-solver boundary B5): a NOTIONAL question's `supposition` link (readQuestion) names the one supposition it
 * asks inside, so its NOTIONAL filter is carried only by that reading's frame, stated there or carried from it. With no
 * link, any NOTIONAL frame carries it.
 */
function supposedBy(question: Reading, filter: Frame): ((pf: PathFrame) => boolean) | undefined {
  const to = filter.family === "notional" ? question.links.find((l) => l.kind === "supposition")?.to : undefined;
  if (to === undefined) return undefined;
  return (pf) => (pf.how === "carried" ? pf.link?.to : pf.reading.id) === to;
}

function carries(question: Reading, path: FramePath, filter: Frame, options: MatchOptions, supposed?: (pf: PathFrame) => boolean): boolean {
  return path.frames.some(
    (pf) =>
      pf.frame.family === filter.family &&
      (!supposed || supposed(pf)) &&
      sameValues(filterValues(pf.frame), filterValues(filter)) &&
      sameHolder(filter, question, pf, path, options) &&
      (!filter.party || (pf.frame.party !== undefined && sameParty(filter.party, pf.frame.party, options))),
  );
}

/**
 * The discourse hooks over a reading (discourse-hooks.md#discourse; the `hook` rows' `compare: "bySpelling"`), each by its
 * word: those of every reading on the path, outermost first, each reading's in text order. A sentence's hooks are on
 * the reading of the whole sentence, so they cover each clause in it; a later clause's own hooks are on that clause.
 */
const hooksOf = (readings: readonly Reading[]): string[] =>
  readings.flatMap((r) => r.links.filter((l) => l.kind === "discourse").map((l) => l.words.map((w) => w.raw).join(" ")));

/**
 * A reading fits a question only under the same discourse hooks in the same order (`er al` and `al er` differ,
 * discourse-hooks.md#discourse-placements), or none on both sides: `al zalazun vowurol.` (*Also, Alazun walks.*) does not
 * answer `yel zalazun vowurol.`, and `yel al zalazun vowurol.` does. A hook is a link, never on the frame path, so
 * no verdict could tell a hooked match from a plain one: the question finds no match.
 */
function sameHooks(question: Reading, path: FramePath): boolean {
  const want = hooksOf([question]);
  const have = hooksOf(path.readings);
  return want.length === have.length && want.every((h, i) => h === have[i]);
}

export type AskOptions = {
  /**
   * Who asks, as the log names speakers. A speaker term in the question then fits only a reading said by the asker
   * (`TermSite`): *did I walk?* is about the asker. Unset: a speaker term fits any turn's speaker.
   */
  asker?: string;
};

/** Who said the reading `id` of the log, as {@link TermSite} names a speaker. */
const sayerIn = (log: Log, id: ReadingId): string | undefined => {
  const entry = log.entries.find((e) => e.readings.some((r) => r.id === id.split("/")[0]));
  return entry && speakerId(entry.speaker);
};

/**
 * One name for each thing a plain claim of the log brings in, and undefined for any other noun, so a resume in the question
 * fits only what is said of that one ({@link TermSite.thing}). A noun in a condition, a denial or a question is a mere kind.
 */
function thingsIn(tree: ReturnType<typeof readingTree>, question: Reading): (t: Term) => string | undefined {
  let homes: Map<Term, Reading> | undefined;
  const homesOf = (): Map<Term, Reading> =>
    new Map([...tree.keys()].flatMap((r) => (r === question ? [] : r.frames.flatMap((f): [Term, Reading][] => (f.key === "slot:newMember" && f.hosted?.kind === "thing" ? [[f.hosted, r]] : [])))));
  return (t) => {
    const home = t.kind === "thing" && !t.named ? (homes ??= homesOf()).get(t) : undefined;
    return home && t.kind === "thing" && !standingOf(framePath(home, tree)).length ? `${home.id}#${t.head.at}` : undefined;
  };
}

/** Every reading in the log, nested ones included, that answers the question. */
export function ask<E>(question: Reading, log: Log, host: Host<E> = {}, ask: AskOptions = {}): Match[] {
  const referent = referentOf(host);
  const tree = readingTree([...log.readings, question]);
  const filters = questionFilters(question);
  const sakes = sakeSayers([...tree.keys()].filter((r) => r !== question));
  const thing = thingsIn(tree, question);
  const out: Match[] = [];
  for (const [reading] of tree) {
    if (reading === question) continue;
    let top = reading;
    for (let parent = tree.get(top); parent; parent = tree.get(top)) top = parent.reading;
    const entry = entryOf(log, top);
    const options: MatchOptions = {
      ...(referent
        ? { referent: (term, side, site) => referent(term, side, side === "target" ? { ...site, ...(entry ? { entry } : {}) } : site) }
        : {}),
      querySite: { reading: question, thing, ...(ask.asker !== undefined ? { speaker: speakerId(ask.asker) } : {}) },
      targetSite: { reading, thing, ...(entry ? { ...turnPersons(entry, log.entries.indexOf(entry)), person: youOf(top, log.entries.indexOf(entry)), sayer: (sake) => sayerIn(log, sakes(sake) ?? reading.id) } : {}) },
      ...(host.switches ? { switches: host.switches } : {}),
      ...(host.lexicon ? { lexicon: host.lexicon } : {}),
    };
    const binding = match(question.claim, reading.claim, options);
    if (!binding) continue;
    const path = withIslands(withListFrames(framePath(reading, tree), binding.listFrames, reading), binding.islands);
    if (!filters.every((f) => carries(question, path, f, options, supposedBy(question, f)))) continue;
    if (!sameHooks(question, path)) continue;
    out.push({ reading, ...(entry ? { entry } : {}), binding, path, unsettled: path.unsettled, switches: binding.switches });
  }
  return out;
}
