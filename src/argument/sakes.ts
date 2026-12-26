/**
 * The sake question (docs/meta/argument-map.md#sake-question): when two people want opposite things and neither denies a
 * claim of the other, each one who has named no sake is asked what theirs is for. Browser-safe: no Node APIs.
 */
import { VOWEL } from "../grammar/jobs.generated.js";
import { framePath, readingTree } from "../interpret/match.js";
import { calledFor, commitment, standingOf } from "../interpret/standing.js";
import type { Frame, Reading, ReadingId } from "../interpret/types.js";
import { isCall, latest, type ArgumentLists } from "./lists.js";
import { sameClaim } from "./same.js";
import type { SentenceNo, Sides, Stand } from "./sides.js";

/** The person asked is the writer of `call`, the act they call for or against. */
export type SakeQuestion = { call: Stand };

/** The questions still open, in the order of the lines they come from. */
export function sakeQuestions(lists: ArgumentLists): SakeQuestion[] {
  if (deniesAClaim(lists)) return [];
  const calls = lists.lines.flatMap((l) => (l.list === "you want opposite things" ? l.claims : []));
  return calls.filter((call, i) => calls.indexOf(call) === i && !sakesNamed(call, lists.sides).length).map((call) => ({ call }));
}

/** Whether one of the two denies something the other said: a claim, one they passed on, a link, or a whole sentence. */
export function deniesAClaim(lists: ArgumentLists): boolean {
  return lists.lines.some((l) => l.list === "one of you denies" || l.list === "passed on, and denied" || l.list === "you disagree on why") || openNoes(lists).length > 0;
}

/**
 * The noes to a whole sentence that still leave open which part is meant: the one who said it has said nothing since of
 * a claim or an act of that sentence, and the other person still stands by one.
 */
export function openNoes({ noes, sides }: Pick<ArgumentLists, "noes" | "sides">): SentenceNo[] {
  return noes.filter((no) => {
    const parts = sides.stands.filter((s) => s.turn === no.to.turn && !s.yesTo && no.to.words.some((w) => s.words.includes(w)));
    const since = sides.stands.filter((s) => s.by === no.by && s.side !== "nothing" && (s.turn > no.turn || (s.turn === no.turn && s.words[0]! > no.words[0]!)));
    if (since.some((s) => parts.some((part) => sameClaim(s, part, sides) !== undefined))) return false;
    const now = latest(sides, no.to.by);
    return !parts.length || parts.some((part) => now.some((s) => s.side === part.side && sameClaim(s, part, sides) === "same"));
  });
}

/**
 * The sake words a person has put, at any turn, to what they want done: on a call of theirs for the same act and the same
 * way, on the act said another way (*that would harm my safety*) when it speaks for their side, or alone after it.
 */
export function sakesNamed(call: Stand, sides: Sides): Frame[] {
  const same = sides.stands.filter((s) => sameClaim(s, call, sides) === "same");
  const said = same.filter((s) => s.by === call.by).flatMap((s) => s.sakes.filter((sake) => (isCall(s) && !isEffect(sake) ? s.side === call.side : speaksFor(sake, s, call))));
  const alone = sakesAlone(sides, call.by).flatMap(({ sake, to }) => same.filter((s) => s.from === to && (!isEffect(sake) || speaksFor(sake, s, call))).map(() => sake));
  return [...new Set([...said, ...alone])];
}

/** A sake word that says what the act does to the sake, `tha` or `thu`, not why it is or ought to be done. */
const isEffect = ({ values }: Frame): boolean => values["stanceVowel"] === VOWEL.open || values["stanceVowel"] === VOWEL.close;

/** Whether a sake word on `s` is a reason for the side of `call`: the act serves the sake, or not doing it detracts from it. */
function speaksFor(sake: Frame, s: Stand, call: Stand): boolean {
  const undone = s.steps.some((x) => x.kind === "mode" && x.mode === "denied");
  const harms = sake.values["stanceVowel"] === VOWEL.close;
  return (undone !== harms) === (call.side === "calls against");
}

/** The sake words a person says with nothing else (`thobathem.`), each with the reading of the act it is about. */
function sakesAlone({ log }: Sides, by: 0 | 1): { sake: Frame; to: ReadingId }[] {
  const tree = readingTree(log.readings);
  const actOf = (reading: Reading): ReadingId | undefined => reading.links.find((l) => l.kind === "sakeAct")?.to;
  return log.entries.filter((e) => e.speaker === log.options.participants?.[by]).flatMap((e) => e.readings).flatMap((reading) => {
    const steps = standingOf(framePath(reading, tree));
    if (commitment(steps).value !== "yes" && !calledFor(steps)) return [];
    let to = actOf(reading);
    // Such a word after another one is about the same act.
    for (let before = to; before !== undefined; before = log.readings.filter((r) => r.id === before).map(actOf)[0]) to = before;
    return to === undefined ? [] : reading.frames.filter((f) => f.family === "sake").map((sake) => ({ sake, to: to! }));
  });
}
