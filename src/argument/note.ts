/**
 * The note to the writer alone (docs/meta/argument-map.md#note): what the next turn contradicts of what its writer said
 * before, found before it is sent, and the ways out. It is an answer about a turn not yet in the exchange, so nothing here
 * writes to one. Browser-safe: the solver loads on its first call.
 */
import { everyClash } from "../interpret/solve-browser.js";
import { memberText } from "../forms/set-jobs.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { ReadingId } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { beyondPairs, notChecked, sentenceOf, standingSentences, type NotChecked, type Sentence } from "./crux.js";
import type { Exchange, ExchangeTurn } from "./exchange.js";
import { isVouched, latest, stops } from "./lists.js";
import { claimAgain, ownAnswer } from "./reply.js";
import { sameClaim } from "./same.js";
import { sidesOf, type Sides, type Stand } from "./sides.js";

/** A way out that has words: the turn to send in place of the draft, which takes `claim` back or says that it held then and not now. */
export type Exit = { does: "take back" | "no longer"; claim: Sentence; text: string };

/** Claims of one writer that can't all hold: some said before, some in the draft. */
export type Conflict = { earlier: Sentence[]; now: Sentence[]; exits: Exit[] };

export type Note = {
  conflicts: Conflict[];
  /** The writer's sentences that were not compared, the draft's among them. */
  left: NotChecked[];
  /** Why the solver answered nothing: only a claim the draft denies outright is then in `conflicts`. */
  refused?: string;
  /** The search stopped at its limit: there may be conflicts it does not give. */
  more?: true;
};

/** Whether the writer of the next turn has said anything before, which it could contradict. */
export const hasEarlierTurn = ({ turns }: Exchange, by: 0 | 1): boolean => turns.some((t) => t.by === by);

/**
 * What `draft`, the next turn, contradicts of its writer's own earlier claims. The whole exchange is read, so that a
 * pronoun finds its noun, and only the writer's own sentences are compared, so no word of the other person's is named.
 */
export async function noteOf(exchange: Exchange, draft: ExchangeTurn, tables: ClassifyTables): Promise<Note> {
  if (!hasEarlierTurn(exchange, draft.by)) return { conflicts: [], left: [] };
  const read = readDraft(exchange, draft, tables);
  if (!read) return { conflicts: [], left: [] };
  const { sides, next, at, earlier, said } = read;
  const now = new Set([...earlier, ...said]);
  const { among, aside } = standingSentences(sides, now, (turn) => next.turns[turn]!.by === draft.by);
  const found = await everyClash(sides.log, among, { lexicon: tables });
  const inDraft = (id: ReadingId): boolean => sides.log.entries.some((e) => e.at === at && e.readings.some((r) => r.id === id));
  const pairs = earlier.flatMap((e) => said.filter((s) => contradicts(e, s, sides)).map((s) => [e, s] as const));
  const sets = beyondPairs(found.clashes.map((c) => c.readings), pairs).filter((ids) => ids.some(inDraft) && !ids.every(inDraft));
  const sentence = (id: ReadingId): Sentence => sentenceOf(next, sides, id);
  const exits = (claims: readonly Stand[], alone: boolean): Exit[] => claims.flatMap((c) => exitsFrom(exchange, draft, read, c, alone, tables));
  // A draft that is the denial and nothing else is said again by its exit, which then stands alone.
  const alone = said.length === 1 && sides.log.entries.find((e) => e.at === at)?.readings.length === 1;
  return {
    conflicts: [
      ...pairs.map(([e, s]) => ({ earlier: [e], now: [s], exits: exits([e], alone) })),
      ...sets.map((ids) => {
        const before = ids.filter((id) => !inDraft(id));
        const claims = earlier.filter((e) => before.includes(e.from));
        return { earlier: before.map(sentence), now: ids.filter(inDraft).map(sentence), exits: exits(claims, false) };
      }),
    ],
    left: notChecked(sides, among, aside, found.left).map(({ id, part }) => ({ ...sentence(id), ...(part ? { part } : {}) })),
    ...(found.refused ? { refused: found.refused } : {}),
    ...(found.more ? { more: true } : {}),
  };
}

type Draft = {
  sides: Sides;
  next: Exchange;
  /** The draft's place in the exchange. */
  at: number;
  /** Where its writer stood before it, less what the draft openly takes back. */
  earlier: Stand[];
  takenBack: Stand[];
  /** What the draft itself says, as it ends. */
  said: Stand[];
};

/** The exchange with the draft as its last turn; undefined for a draft that does not parse. */
function readDraft(exchange: Exchange, draft: ExchangeTurn, tables: ClassifyTables): Draft | undefined {
  const at = exchange.turns.length;
  const next = { ...exchange, turns: [...exchange.turns, draft] };
  const sides = sidesOf(next, tables);
  if (sides.notRead.some((n) => n.turn === at)) return undefined;
  const inDraft = sides.stands.filter((s) => s.turn === at);
  const stood = latest(sides, draft.by, at);
  const takenBack = stood.filter((e) => inDraft.some((s) => (isOpenDenial(s) && contradicts(e, s, sides)) || stops(s, e, sides)));
  return { sides, next, at, earlier: stood.filter((e) => !takenBack.includes(e)), takenBack, said: latest(sides, draft.by).filter((s) => s.turn === at) };
}

const contradicts = (a: Stand, b: Stand, sides: Sides): boolean => isVouched(a) && isVouched(b) && a.side !== b.side && sameClaim(a, b, sides) === "same";

/** A denial that its writer makes as an act (`zuwen vuorn`), which takes back a claim of theirs. A plain `vul` only says the opposite. */
const isOpenDenial = (s: Stand): boolean => s.steps.some((x) => x.kind === "mode" && x.mode === "denied" && !!x.link);

/**
 * The turns that take an earlier claim back, or say that it no longer holds, and then say the draft. Each is given only when
 * it reads back so and leaves the draft's own claims as they were; a claim no spelling tried here fits gets none.
 */
function exitsFrom(exchange: Exchange, draft: ExchangeTurn, was: Draft, claim: Stand, alone: boolean, tables: ClassifyTables): Exit[] {
  const stopped = memberText("form.roleLetter", ROLE.adverb) + memberText("overlay.phasal", "noLonger");
  const spelled = claimAgain(claim.reading, !!claim.yesTo);
  const tries: [Exit["does"], string[]][] = [
    ["take back", spelled.map((c) => `${ownAnswer("no")} ${c}.`)],
    ["no longer", claim.side === "holds" ? spelled.map((c) => `${c} ${stopped}.`) : []],
  ];
  return tries.flatMap(([does, texts]): Exit[] => {
    const text = texts.map((t) => (alone ? t : `${t} ${draft.text}`)).find((t) => leavesOnly(readDraft(exchange, { ...draft, text: t }, tables), was, claim, alone));
    return text ? [{ does, claim, text }] : [];
  });
}

/** Whether a turn takes back `claim` and nothing else, and still says what the draft, `was`, says. */
function leavesOnly(read: Draft | undefined, was: Draft, claim: Stand, alone: boolean): boolean {
  if (!read || read.takenBack.length !== was.takenBack.length + 1) return false;
  const taken = read.takenBack.some((s) => s.from === claim.from && s.reading.id === claim.reading.id);
  return taken && (alone || was.said.every((s) => read.said.some((r) => r.side === s.side && r.text === s.text && sameClaim(r, s, read.sides) !== undefined)));
}
