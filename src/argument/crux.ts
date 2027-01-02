/**
 * The crux (docs/meta/argument-map.md#crux): each smallest set of claims, taken from both people, that can't all hold. The
 * lists give a claim one of them denies, and the solver the sets that take more than one step. A set of one person's
 * claims alone is dropped here, so no caller can show it. Browser-safe: the solver loads on its first call.
 */
import { everyClash } from "../interpret/solve-browser.js";
import { calledFor } from "../interpret/standing.js";
import { leftWhole, type LeftOut } from "../interpret/translate-types.js";
import type { ReadingId } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isVouched, latest, type ArgumentLists } from "./lists.js";
import { sentenceAt } from "./reply.js";
import type { Said, Side, Sides, Stand } from "./sides.js";
import type { Exchange } from "./exchange.js";

/**
 * Words of one turn, with those of the other person's that a *yes* takes over. `side`: what the writer does with a claim
 * the lists give, whose own words may not show a denial (`zuwen vuorn` stands before them); a whole sentence has none.
 */
export type Sentence = Said & { yesTo?: Said; side?: Side };

/**
 * Claims that can't all hold, in the order said: both people's, and none that could be left out. `overAct`: each says only
 * that an act ought to happen or not, as a *should* and the *no* to it do, so the two differ on what to do.
 */
export type Crux = { claims: Sentence[]; overAct?: true };

/** A sentence that was not compared: silence about it says nothing. `part`: only a part of it was left out. */
export type NotChecked = Sentence & { part?: true };

export type CruxResult = {
  cruxes: Crux[];
  left: NotChecked[];
  /** Why the solver answered nothing: only the claims one of them denies are then in `cruxes`. */
  refused?: string;
  /** The search stopped at its limit: there may be sets it does not give. */
  more?: true;
};

/** The crux of an exchange as it stands. */
export async function cruxOf(exchange: Exchange, { lines, sides }: ArgumentLists, tables: ClassifyTables): Promise<CruxResult> {
  const denied = lines.filter((l) => l.list === "one of you denies").map((l) => l.claims);
  const now = new Set([...latest(sides, 0), ...latest(sides, 1)]);
  const { among, aside } = standingSentences(sides, now, () => true);
  const found = await everyClash(sides.log, among, { lexicon: tables });
  const said = (id: ReadingId): Sentence => sentenceOf(exchange, sides, id);
  const sets = beyondPairs(found.clashes.map((c) => c.readings), denied).map((ids): Crux => ({ claims: ids.map(said), ...(ids.every((id) => isOverAct(sides, id)) ? { overAct: true } : {}) }));
  return {
    cruxes: [...denied.map((pair): Crux => ({ claims: [...pair].sort((x, y) => x.turn - y.turn) })), ...sets.filter(({ claims }) => claims.some((c) => c.by !== claims[0]!.by))],
    left: notChecked(sides, among, aside, found.left).map(({ id, part }) => ({ ...said(id), ...(part ? { part } : {}) })),
    ...(found.refused ? { refused: found.refused } : {}),
    ...(found.more ? { more: true } : {}),
  };
}

/** Whether a sentence only calls for an act or against it, or asks whether it ought to happen. An answer is over what the sentence it answers is over. */
function isOverAct(sides: Sides, id: ReadingId): boolean {
  const answered = sides.log.readings.find((r) => r.id === id)?.links.find((l) => l.kind === "polar" && l.to)?.to;
  if (answered) return isOverAct(sides, sentenceId(answered));
  const made = sides.stands.filter((s) => sentenceId(s.from) === id);
  return made.length > 0 && made.every(({ steps: [first, ...rest] }) => calledFor(first?.kind === "mode" && first.mode === "asked" ? rest : first ? [first, ...rest] : []) !== undefined);
}

/** The sentence a reading stands in, as the solver names it. */
export const sentenceId = (id: ReadingId): ReadingId => id.split("/")[0]!;

export function sentenceOf({ turns }: Exchange, sides: Sides, id: ReadingId): Sentence {
  const { turn, words } = sentenceAt(sides, id)!;
  const yesTo = sides.stands.find((s) => s.from === id && s.yesTo)?.yesTo;
  return { by: turns[turn]!.by, turn, words: words.map((w) => w.at), text: words.map((w) => w.raw).join(" "), ...(yesTo ? { yesTo } : {}) };
}

/** The solver's sets that do not hold a pair the lists already give: a smaller set is the crux, in the claims' own words. */
export const beyondPairs = (sets: readonly ReadingId[][], pairs: readonly (readonly [Stand, Stand])[]): ReadingId[][] =>
  sets.filter((ids) => !pairs.some((pair) => pair.every((s) => ids.includes(sentenceId(s.from)))));

/**
 * The sentences the solver is asked about (`among`): each that its writer stands by whole, given where they stand (`now`).
 * One that passes a claim on from a source is left out, since its writer vouches for none of it, and so is one with a claim
 * taken back since; when such a sentence also says something that still stands, it is `aside`, to be shown as not checked.
 */
export function standingSentences(sides: Sides, now: ReadonlySet<Stand>, of: (turn: number) => boolean): { among: Set<ReadingId>; aside: ReadingId[] } {
  const among = new Set<ReadingId>();
  const aside: ReadingId[] = [];
  for (const { id } of sides.log.entries.filter((e) => of(e.at)).flatMap((e) => e.readings)) {
    const made = sides.stands.filter((s) => sentenceId(s.from) === id);
    if (!made.some((s) => s.side === "passes on" || (isVouched(s) && !now.has(s)))) among.add(id);
    else if (made.some((s) => s.side !== "passes on" && now.has(s))) aside.push(id);
  }
  return { among, aside };
}

/** The sentences not compared, in the order said: those left aside, and what the solver left out. A question claims nothing, so it is none. */
export function notChecked(sides: Sides, among: ReadonlySet<ReadingId>, aside: readonly ReadingId[], left: readonly LeftOut[]): { id: ReadingId; part?: true }[] {
  const asks = (id: ReadingId): boolean => {
    const [first] = sides.stands.find((s) => s.from === id)?.steps ?? [];
    return first?.kind === "mode" && first.mode === "asked";
  };
  const whole = new Set([...aside, ...left.filter(leftWhole).map((l) => sentenceId(l.reading)).filter((id) => among.has(id))]);
  const parts = new Set(left.map((l) => sentenceId(l.reading)).filter((id) => among.has(id)));
  return sides.log.readings.flatMap(({ id }) => (asks(id) ? [] : whole.has(id) ? [{ id }] : parts.has(id) ? [{ id, part: true as const }] : []));
}
