/**
 * Where two people agree and differ (docs/meta/argument-map.md#lists), from what each of them holds. A list holds only
 * claims that match, so an empty one never says that they agree on nothing. Browser-safe: no Node APIs.
 */
import type { ClassifyTables } from "../parse/classify.js";
import type { Frame, Reading } from "../interpret/types.js";
import type { Exchange } from "./exchange.js";
import { sameClaim } from "./same.js";
import { sidesOf, type SentenceNo, type Sides, type Stand } from "./sides.js";

/** The lists, in the order they are shown. */
export const LISTS = ["you both accept", "one of you denies", "passed on, and denied", "you disagree on why", "you both want it", "you want opposite things", "might be the same", "not checked"] as const;
export type ListName = (typeof LISTS)[number];

/** One line of a list: the claim as each of the two put it, the first person's first. */
export type Line = {
  list: ListName;
  claims: [Stand, Stand];
  /** *You disagree on why*: the hinge between `claims` and `reasons`, and who denies it. */
  why?: { hinges: [Frame, Frame]; reasons: [Stand, Stand]; deniedBy: 0 | 1 };
};

export type ArgumentLists = {
  lines: Line[];
  /** Each no to a whole sentence, which is on no list: which part is meant is the next question. */
  noes: SentenceNo[];
  notRead: Sides["notRead"];
  sides: Sides;
};

/** The lists of an exchange as it stands. */
export function listsOf(exchange: Exchange, tables: ClassifyTables): ArgumentLists {
  const sides = sidesOf(exchange, tables);
  const [a, b] = [latest(sides, 0), latest(sides, 1)];
  const lines: Line[] = [];
  for (const x of a) {
    for (const y of b) {
      const list = listOf(x, y);
      if (!list) continue;
      const same = sameClaim(x, y, sides);
      if (same) lines.push({ list: same === "maybe" && list !== "not checked" ? "might be the same" : list, claims: [x, y] });
    }
  }
  lines.push(...disagreeOnWhy(sides, a, b));
  return { lines: lines.sort((x, y) => LISTS.indexOf(x.list) - LISTS.indexOf(y.list)), noes: sides.noes, notRead: sides.notRead, sides };
}

/** Whether a person claims it, or claims that it is not so. */
export const isVouched = (s: Stand): boolean => s.side === "holds" || s.side === "denies";
/** Whether a person calls for the act, or against it. */
export const isCall = (s: Stand): boolean => s.side === "calls for" || s.side === "calls against";
/** A claim held is so, and a claim passed on is said to be so, unless denied. */
const isDenied = (s: Stand): boolean => s.side === "denies" || !!s.denied;

/** The list two people's stands on one claim put it on, if any. */
function listOf(x: Stand, y: Stand): ListName | undefined {
  if (x.side === "nothing" || y.side === "nothing") return undefined;
  if (x.side === "not checked" || y.side === "not checked") return "not checked";
  if (isCall(x) && isCall(y)) return x.side === y.side ? "you both want it" : "you want opposite things";
  if (isCall(x) || isCall(y)) return undefined;
  const agree = isDenied(x) === isDenied(y);
  if (isVouched(x) && isVouched(y)) return agree ? "you both accept" : "one of you denies";
  return !agree && (isVouched(x) || isVouched(y)) ? "passed on, and denied" : undefined;
}

/**
 * Where one person stands now: their latest word on each claim, since a person may change their mind. What they pass on
 * never takes the place of what they say themselves, and is left out once they have said it or its denial themselves. A
 * claim they later say no longer holds is left out. `before`: where they stood before that turn.
 */
export function latest(sides: Sides, by: 0 | 1, before = Infinity): Stand[] {
  const own = sides.stands.filter((s) => s.by === by && s.turn < before);
  const over = (later: Stand, s: Stand): boolean =>
    (isVouched(later) && (isVouched(s) ? own.indexOf(later) > own.indexOf(s) : s.side === "passes on")) ||
    (own.indexOf(later) > own.indexOf(s) && ((isCall(later) && isCall(s)) || (later.side === "passes on" && s.side === "passes on")));
  return own.filter((s) => !own.some((later) => (over(later, s) && sameClaim(later, s, sides) === "same") || (own.indexOf(later) > own.indexOf(s) && stops(later, s, sides))));
}

/** Whether `later` says that the claim of `s` no longer holds (`huvum`), so that `s` held then and not now. */
export function stops(later: Stand, s: Stand, sides: Sides): boolean {
  const ends = later.steps.flatMap((x) => (x.kind === "mode" && x.mode === "former" && x.frame?.family === "phase" && x.reading === later.reading ? [x.frame] : []));
  if (!ends.length || !isVouched(s)) return false;
  const denied = later.steps.some((x) => x.kind === "mode" && x.mode === "denied");
  if (denied !== (s.side === "denies") || later.steps.some((x) => x.kind !== "mode" || (x.mode !== "former" && x.mode !== "denied"))) return false;
  const path = { ...later.path, frames: later.path.frames.filter((pf) => !ends.includes(pf.frame)) };
  return sameClaim({ ...later, path }, s, sides) === "same";
}

/** A hinge a person holds or denies, with the claims at its two ends. */
type Hinge = { frame: Frame; denied: boolean; outcome: Stand; reason: Stand };

function hingesOf(sides: Sides, by: 0 | 1): Hinge[] {
  const own = sides.stands.filter((s) => s.by === by && isVouched(s));
  return own.flatMap((outcome) =>
    outcome.path.frames.flatMap(({ frame, reading, lists }): Hinge[] => {
      if (frame.family !== "hinge" || reading !== outcome.reading || !lists.every((l) => l.standing === "denied")) return [];
      const reason = own.find((s) => s.reading.id === hostedId(reading, frame) && (outcome.yesTo ? s.from === outcome.from : !s.yesTo));
      return reason ? [{ frame, denied: lists.length % 2 === 1, outcome, reason }] : [];
    }),
  );
}

/** The clause a hinge takes, in its own sentence or past a period. */
export function hostedId(reading: Reading, frame: Frame): string | undefined {
  if (frame.hosted?.kind === "clause") return frame.hosted.reading.id;
  return reading.links.find((l) => l.kind === "grounds" && l.frame === frame)?.to;
}

/** Both people hold the two ends of a hinge now, and one denies that it joins them (`thahum thul blarl`). */
function disagreeOnWhy(sides: Sides, a: readonly Stand[], b: readonly Stand[]): Line[] {
  const same = (x: Stand, y: Stand): boolean => isDenied(x) === isDenied(y) && sameClaim(x, y, sides) === "same";
  const joins = (x: Hinge, y: Hinge): boolean => x.frame.values["gloss"] === y.frame.values["gloss"] && same(x.outcome, y.outcome) && same(x.reason, y.reason);
  const now = (by: 0 | 1, held: readonly Stand[]): Hinge[] => {
    const own = hingesOf(sides, by);
    const stands = (end: Stand): boolean => held.some((s) => isVouched(s) && same(s, end));
    return own.filter((h, i) => !own.slice(i + 1).some((later) => joins(later, h)) && stands(h.outcome) && stands(h.reason));
  };
  const theirs = now(1, b);
  return now(0, a).flatMap((x) =>
    theirs.filter((y) => x.denied !== y.denied && joins(x, y)).map((y): Line => ({
      list: "you disagree on why",
      claims: [x.outcome, y.outcome],
      why: { hinges: [x.frame, y.frame], reasons: [x.reason, y.reason], deniedBy: x.denied ? 0 : 1 },
    })),
  );
}
