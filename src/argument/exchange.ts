/**
 * An exchange: two people's names and their turns in order, and its text (docs/meta/argument-map.md#text), a conversation
 * file that `npm run reading -- ask` reads too. Browser-safe: no Node APIs.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { NAME_LINE, parseConversation, targetLine, type Target } from "../interpret/conversation.js";
import { buildLog, type Log } from "../interpret/log.js";

/** One turn: whose it is, as a place in `names`, its Ageben, and the part of an earlier turn it replies to. */
export type ExchangeTurn = { by: 0 | 1; text: string; target?: Target };

export type Exchange = { names: readonly [string, string]; turns: ExchangeTurn[] };

/** Why a name can't be one of an exchange's two, or undefined when it can: the text writes it before a colon. */
export function nameProblem(name: string, other?: string): string | undefined {
  if (NAME_LINE.exec(`${name}:`)?.[1] !== name) return `a name starts with a letter and holds only letters without accents, digits, - and _: ${JSON.stringify(name)}`;
  return name === other ? `the two people need different names: ${name}` : undefined;
}

/** Read an exchange's text. Throws, with the line, on anything that is not two names and their turns. */
export function readExchange(text: string): Exchange {
  const { names, turns } = parseConversation(text);
  const [a, b] = names;
  if (a === undefined || b === undefined || names.length > 2) throw new Error("an exchange starts with its two people, each name on a line of its own: `Name:`");
  return {
    names: [a, b],
    turns: turns.map(({ speaker, text: said, target, witnesses, line }): ExchangeTurn => {
      if (!names.includes(speaker)) throw new Error(`line ${line}: ${speaker} is not one of the two people, ${a} and ${b}`);
      if (witnesses) throw new Error(`line ${line}: an exchange has no witnesses`);
      return { by: speaker === a ? 0 : 1, text: said, ...(target ? { target } : {}) };
    }),
  };
}

/** Write an exchange's text: {@link readExchange} gives the same exchange back. Throws on what the text can't hold. */
export function writeExchange({ names, turns }: Exchange): string {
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
  return `${lines.join("\n")}\n`;
}

/** The log of an exchange, which knows both people from the first turn. A turn's `at` is its place in `turns`. */
export function exchangeLog({ names, turns }: Exchange, tables: ClassifyTables): Log {
  return buildLog(turns.map(({ by, text }, at) => ({ speaker: names[by], at, text })), tables, { participants: names });
}
