/**
 * What a short reply answers (docs/meta/argument-map.md#targets): *yes*, *no* and `darth` answer a whole sentence, so one
 * sent to a part of it says more than its writer pointed at. Browser-safe: no Node APIs.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { memberText } from "../forms/set-jobs.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { saidWords, type PassageWord } from "../interpret/clause-words.js";
import type { Target } from "../interpret/conversation.js";
import { readingTree } from "../interpret/match.js";
import { allReadings } from "../interpret/read.js";
import type { Frame, Reading } from "../interpret/types.js";
import { tryParseWord } from "../parse/try-parse.js";
import type { Exchange, ExchangeTurn } from "./exchange.js";
import { PUT_FORWARD, sameClaim } from "./same.js";
import { bareClaim, sidesOf, type Side, type Sides, type Stand } from "./sides.js";

/** A reply that answers more than the part it points to, and the replies that answer that part alone. */
export type WholeAnswer = {
  /** The words the reply answers. */
  sentence: string;
  /** The claim of the part pointed at, as its writer said it; absent for a part that makes none. */
  part?: string;
  /** The words that hold the part's claim and the words that deny it; one only when the reply says yes or says no. */
  offers: { says: "yes" | "no"; text: string }[];
};

/**
 * What `reply`, the next turn of the exchange, answers when that is more than its target: one word (`yaol`, `yuol`), or
 * a word that points back to a whole sentence (`darth`). Undefined for every other reply, and for one with no target.
 */
export function wholeAnswer(exchange: Exchange, reply: ExchangeTurn, tables: ClassifyTables): WholeAnswer | undefined {
  const { target } = reply;
  if (!target) return undefined;
  const at = exchange.turns.length;
  const sides = sidesOf({ ...exchange, turns: [...exchange.turns, reply] }, tables);
  const entry = sides.log.entries.find((e) => e.at === at);
  if (!entry) return undefined;
  const oneWord = entry.words?.count === 1;
  const links = allReadings(entry.readings).flatMap((r) => r.links);
  const link = links.find((l) => l.to !== undefined && (l.kind === "standInBack" || (oneWord && l.kind === "polar")));
  const sentence = link && sentenceAt(sides, link.to!);
  if (!sentence || sentence.turn === at) return undefined;
  if (sentence.turn === target.turn && sentence.words.every((w) => target.words.includes(w.at))) return undefined;
  const part = claimAt(sides, target);
  const says = sides.stands.some((s) => s.turn === at && s.yesTo) ? "yes" : sides.noes.some((n) => n.turn === at) ? "no" : undefined;
  return {
    sentence: textOf(sentence.words),
    ...(part ? { part: part.text } : {}),
    offers: (["yes", "no"] as const).flatMap((one) => {
      const text = (says ?? one) === one ? answerTo(exchange, reply, one, tables) : undefined;
      return text ? [{ says: one, text }] : [];
    }),
  };
}

const textOf = (words: readonly PassageWord[]): string => words.map((w) => w.raw).join(" ");

/** The whole sentence a reading stands in, with its dependents: its turn, and its words counted in the turn. */
export function sentenceAt({ log }: Pick<Sides, "log">, id: string): { turn: number; words: PassageWord[] } | undefined {
  for (const entry of log.entries) {
    const top = entry.readings.find((r) => r.id === id || id.startsWith(`${r.id}/`));
    if (!top || !entry.words) continue;
    const words = new Map([...readingTree([top]).keys()].filter((r) => !r.id.includes("/q")).flatMap((r) => saidWords([r])).map((w) => [w.at, w.raw]));
    const { first } = entry.words;
    return { turn: entry.at, words: [...words].sort(([a], [b]) => a - b).map(([at, raw]) => ({ at: at - first, raw })) };
  }
  return undefined;
}

/** The claim a target names: of the clauses that hold all its words, the smallest. A badge's claim is its clause's. */
export function claimAt({ stands }: Pick<Sides, "stands">, target: Target): Stand | undefined {
  const holding = stands.filter((s) => s.turn === target.turn && !s.yesTo && target.words.every((w) => s.words.includes(w)));
  return holding.reduce<Stand | undefined>((least, s) => (least && least.words.length <= s.words.length ? least : s), undefined);
}

/**
 * The reply that says yes or no to the part `reply` points to and to nothing else: `zuwen vaorn` or `zuwen vuorn`, then
 * the part's own claim. Undefined when no spelling tried here reads back as that answer, so none is offered on trust.
 */
function answerTo(exchange: Exchange, reply: ExchangeTurn, says: "yes" | "no", tables: ClassifyTables): string | undefined {
  const part = claimAt(sidesOf(exchange, tables), reply.target!);
  if (!part || part.reading.id.includes("/q")) return undefined;
  const texts = claimAgain(part.reading, true).map((claim) => `${ownAnswer(says)} ${claim}.`);
  return texts.find((text) => answers({ ...exchange, turns: [...exchange.turns, { ...reply, text }] }, reply.target!, says, tables));
}

/** The words that say yes or no to the claim after them as the writer's own act: `zuwen vaorn`, `zuwen vuorn`. */
export function ownAnswer(says: "yes" | "no"): string {
  const verb = memberText("form.roleLetter", ROLE.verb) + memberText("parser.JOIN_SERIES", says === "yes" ? SERIES.inOrder : SERIES.rankLess) + endingText(ENDING.standInNamed);
  return `${memberText("form.roleLetter", ROLE.subject)}${memberText("closed.pronoun", "speaker")} ${verb}`;
}

/**
 * The spellings to try for saying a claim again in a later turn, best first: without what only says how it is put, and
 * with a noun brought in as new pointed back to. `other`: said by the other person, so *I* and *you* change places.
 */
export function claimAgain(reading: Reading, other: boolean): string[] {
  const { words, put } = claimWords(reading);
  const kept = [words.filter((w) => !put.has(w.at)), words];
  return [...new Set(kept.flatMap((all) => [true, false].map((resume) => all.map((w) => again(w, other, resume)).join(" "))))];
}

type ClaimWord = PassageWord & { word: ReturnType<typeof tryParseWord> };

const endingText = (ending: keyof typeof ENDING): string => memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING[ending]);

/**
 * A claim's words with the dependents it can't be said without (*Alazun sees that …*), and which of them only say how it
 * is put (how its writer knows it), with the `bl-` word that completes each. What such a frame holds, a reason say, is a
 * claim of its own and is left out. A sake stays: an act called for is called for with it.
 */
function claimWords(reading: Reading): { words: ClaimWord[]; put: Set<number> } {
  const put = new Set<number>();
  const held = new Set<Reading>();
  const add = (frame: Frame): void => {
    frame.words.forEach((w) => w.at !== undefined && put.add(w.at));
    const inside = [...(frame.content ?? []), ...(frame.hosted?.kind === "clause" ? [frame.hosted.reading] : [])];
    for (const r of readingTree(inside).keys()) held.add(r);
    frame.inner?.forEach(add);
  };
  reading.frames.filter((f) => f.family !== "sake" && PUT_FORWARD.has(f.family)).forEach(add);
  const said = new Map([...readingTree([reading]).keys()].filter((r) => !held.has(r) && !r.id.includes("/q")).flatMap((r) => saidWords([r])).map((w) => [w.at, w.raw]));
  const words = [...said].sort(([a], [b]) => a - b).map(([at, raw]) => ({ at, raw, word: tryParseWord(raw) }));
  words.forEach((w, i) => {
    if (w.word?.bl && i > 0 && put.has(words[i - 1]!.at)) put.add(w.at);
  });
  return { words, put };
}

/** A word of a claim said again: *I* and *you* change places for the `other` person and, with `resume`, a noun brought in as new is pointed back to. */
function again({ raw, word }: ClaimWord, other: boolean, resume: boolean): string {
  const [me, you] = [memberText("closed.pronoun", "speaker"), memberText("closed.pronoun", "listener")];
  const stem = word?.family.kind === "content" && word.ending === ENDING.named ? word.family.roots.join("") + endingText(ENDING.named) : undefined;
  if (other && stem === me) return raw.replace(me, you);
  if (other && stem === you) return raw.replace(you, me);
  const noun = word?.pos === ROLE.subject || word?.pos === ROLE.object || word?.pos === ROLE.extraNoun;
  if (!resume || !noun || word.family.kind !== "content" || (word.ending !== ENDING.concrete && word.ending !== ENDING.abstract)) return raw;
  const at = raw.lastIndexOf(endingText(word.ending));
  return raw.slice(0, at) + endingText("resume") + raw.slice(at + 1);
}

/** Whether the exchange's last turn says yes or no to the target's claim, and leaves the turns before it as they were. */
function answers(exchange: Exchange, target: Target, says: "yes" | "no", tables: ClassifyTables): boolean {
  const sides = sidesOf(exchange, tables);
  const part = claimAt(sides, target);
  const turn = exchange.turns.length - 1;
  if (!part || sides.notRead.some((n) => n.turn === turn)) return false;
  const denied = (bareClaim(part.reading.claim).claim !== part.reading.claim) !== (says === "no");
  // To deny that an act is called for is not to call against it: the reply then claims nothing of the act.
  const called = part.side === "calls for" || part.side === "calls against";
  const side: Side = called ? (says === "yes" ? part.side : "nothing") : denied ? "denies" : "holds";
  const said = sides.stands.filter((s) => s.turn === turn);
  // Beside the claim itself the reply says only that its writer says yes or no to it (`zuwen vuorn`).
  const answer = said.find((s) => s.side === side && sameClaim(part, s, sides) === "same");
  return !!answer && said.every((s) => s === answer || s.side === "nothing" || answer.path.readings.includes(s.reading));
}
