/**
 * An exchange: two people's names and their turns in order, and its text (docs/meta/argument-map.md#text), a conversation
 * file that `npm run reading -- ask` reads too. Browser-safe: no Node APIs.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { NAME_LINE, parseConversation, parseTarget, targetLine, type ConfirmLine, type Target } from "../interpret/conversation.js";
import { buildLog, type Log } from "../interpret/log.js";

/** One turn: whose it is, as a place in `names`, its Ageben, and the part of an earlier turn it replies to. */
export type ExchangeTurn = { by: 0 | 1; text: string; target?: Target };

/** How an exchange can end (docs/meta/argument-map.md#endings), in the order the page gives them. */
export const ENDINGS = ["converged", "crux agreed", "different sakes", "open"] as const;
export type EndingName = (typeof ENDINGS)[number];

/** An ending: an open one waits on evidence for the claim at `waitsOn`. */
export type Ending = { name: Exclude<EndingName, "open"> } | { name: "open"; waitsOn: Target };

/** `confirmed`: who has confirmed which ending since the last turn, at most one a person. */
export type Exchange = { names: readonly [string, string]; turns: ExchangeTurn[]; confirmed?: readonly { by: 0 | 1; ending: Ending }[] };

/** Why a name can't be one of an exchange's two, or undefined when it can: the text writes it before a colon. */
export function nameProblem(name: string, other?: string): string | undefined {
  if (NAME_LINE.exec(`${name}:`)?.[1] !== name) return `a name starts with a letter and holds only letters without accents, digits, - and _: ${JSON.stringify(name)}`;
  return name === other ? `the two people need different names: ${name}` : undefined;
}

/** Read an exchange's text. Throws, with the line, on anything that is not two names and their turns. */
export function readExchange(text: string): Exchange {
  const { names, turns, confirmed } = parseConversation(text);
  const [a, b] = names;
  if (a === undefined || b === undefined || names.length > 2) throw new Error("an exchange starts with its two people, each name on a line of its own: `Name:`");
  const who = (speaker: string, line: number): 0 | 1 => {
    if (speaker !== a && speaker !== b) throw new Error(`line ${line}: ${speaker} is not one of the two people, ${a} and ${b}`);
    return speaker === a ? 0 : 1;
  };
  const twice = confirmed.find((c, i) => confirmed.slice(0, i).some((earlier) => earlier.speaker === c.speaker));
  if (twice) throw new Error(`line ${twice.line}: ${twice.speaker} confirms one ending, on one line`);
  return {
    names: [a, b],
    turns: turns.map(({ speaker, text: said, target, witnesses, line }): ExchangeTurn => {
      const by = who(speaker, line);
      if (witnesses) throw new Error(`line ${line}: an exchange has no witnesses`);
      return { by, text: said, ...(target ? { target } : {}) };
    }),
    ...(confirmed.length ? { confirmed: confirmed.map((c) => ({ by: who(c.speaker, c.line), ending: readEnding(c, turns.length) })) } : {}),
  };
}

/** `converged`, `crux agreed`, `different sakes`, or `open > TURN WORDS`. */
function readEnding({ text, line }: ConfirmLine, turns: number): Ending {
  const [said, rest] = text.split(/\s*(?=>)/);
  const name = ENDINGS.find((e) => e === said);
  if (!name || (name === "open") !== (rest !== undefined)) throw new Error(`line ${line}: an ending is one of ${ENDINGS.slice(0, -1).join(", ")}, or \`open > TURN WORDS\`, the claim it waits on evidence for: ${text}`);
  return name === "open" ? { name, waitsOn: parseTarget(rest!, line, turns) } : { name };
}

/** Write an exchange's text: {@link readExchange} gives the same exchange back. Throws on what the text can't hold. */
export function writeExchange({ names, turns, confirmed = [] }: Exchange): string {
  const problem = nameProblem(names[0]) ?? nameProblem(names[1], names[0]);
  if (problem) throw new Error(problem);
  const lines = names.map((name) => `${name}:`);
  turns.forEach(({ by, text, target }, i) => {
    const said = text.trim().replace(/\s*\n\s*/g, " ");
    if (!said) throw new Error(`turn ${i + 1} is empty`);
    if (target && (target.turn >= i || !target.words.length)) throw new Error(`turn ${i + 1} replies to no part of an earlier turn`);
    if (target) lines.push(targetLine(target));
    lines.push(`${names[by]}: ${said}`);
  });
  confirmed.forEach(({ by, ending }, i) => {
    const told = ending.name === "open" ? ending.waitsOn : undefined;
    if (!turns.length || confirmed.slice(0, i).some((c) => c.by === by)) throw new Error(`${names[by]} can confirm one ending, after a turn`);
    if (told && (told.turn >= turns.length || !told.words.length)) throw new Error("an open ending waits on evidence for a claim of the exchange");
    lines.push(`! ${names[by]}: ${ending.name}${told ? ` ${targetLine(told)}` : ""}`);
  });
  return `${lines.join("\n")}\n`;
}

/** The exchange with a turn more, which opens it again: what was confirmed was confirmed of the turns before it. */
export const withTurn = ({ names, turns }: Exchange, turn: ExchangeTurn): Exchange => ({ names, turns: [...turns, turn] });

/** The exchange with one person's confirmation in place of any they gave before; with no ending, that one is taken back. */
export function withConfirmed({ names, turns, confirmed = [] }: Exchange, by: 0 | 1, ending?: Ending): Exchange {
  const now = [...confirmed.filter((c) => c.by !== by), ...(ending ? [{ by, ending }] : [])];
  return { names, turns, ...(now.length ? { confirmed: now } : {}) };
}

export const sameEnding = (a: Ending, b: Ending): boolean =>
  a.name === "open" ? b.name === "open" && targetLine(a.waitsOn) === targetLine(b.waitsOn) : a.name === b.name;

/** How the exchange has ended: only when both people confirm the same ending. */
export function endingOf({ confirmed = [] }: Exchange): Ending | undefined {
  const [a, b] = confirmed;
  return a && b && a.by !== b.by && sameEnding(a.ending, b.ending) ? a.ending : undefined;
}

/** The log of an exchange, which knows both people from the first turn. A turn's `at` is its place in `turns`. */
export function exchangeLog({ names, turns }: Exchange, tables: ClassifyTables): Log {
  return buildLog(turns.map(({ by, text }, at) => ({ speaker: names[by], at, text })), tables, { participants: names });
}
