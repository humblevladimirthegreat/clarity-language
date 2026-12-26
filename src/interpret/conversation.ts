/**
 * A conversation file: turns by name, one to a line, as `npm run reading -- log` and `ask` read it and as two people's
 * exchange is written (docs/meta/argument-map.md#text). Browser-safe: no Node APIs.
 */
import type { Turn } from "./log.js";

/** A line's `Name:` and what follows it. */
export const NAME_LINE = /^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/;

/** The part of an earlier turn a turn replies to: the turn, and its words as `LexWord.at` counts them, both from 0. */
export type Target = { turn: number; words: number[] };

export type ConversationTurn = Turn & { line: number; target?: Target };

/** A line `! Name: …` after the last turn: what that person confirms of the conversation as it stands. */
export type ConfirmLine = { speaker: string; text: string; line: number };

/** `names`: the names on lines of their own above the first turn, for people who take part before they speak. */
export type Conversation = { names: string[]; turns: ConversationTurn[]; confirmed: ConfirmLine[] };

/**
 * A witness line, `+ alazun heard, ahelan saw`: who else has the turn just before it (`Turn.witnesses`, view.ts), each
 * a speaker key and `heard` or `saw`. `line` is the file line, for the error a malformed one throws.
 */
export function parseWitnesses(text: string, line: number): NonNullable<Turn["witnesses"]> {
  return text.replace(/^\+/, "").split(",").map((part) => {
    const m = /^\s*([A-Za-z][A-Za-z0-9_-]*)\s+(heard|saw)\s*$/.exec(part);
    if (!m) throw new Error(`line ${line}: a witness line is \`+ party heard|saw, ...\`: ${text}`);
    return { party: m[1]!, how: m[2] as "heard" | "saw" };
  });
}

/** Add a witness line's witnesses to the turn before it; throws when there is none. */
export function addWitnesses(turn: Turn | undefined, text: string, line: number): void {
  if (!turn) throw new Error(`line ${line}: a witness line needs a turn before it: ${text}`);
  turn.witnesses = [...(turn.witnesses ?? []), ...parseWitnesses(text, line)];
}

/**
 * A target line, `> 1 5-7 9`: the turn a reply is to and the words in it, both counted from 1. `turns`: how many turns
 * stand before the line; a target names one of them. A malformed line throws.
 */
export function parseTarget(text: string, line: number, turns: number): Target {
  const refuse = (why: string): never => {
    throw new Error(`line ${line}: a target line is \`> TURN WORD|FIRST-LAST ...\`, ${why}: ${text}`);
  };
  const [turn, ...parts] = text.replace(/^>\s*/, "").split(/\s+/);
  if (!turn || !/^[1-9]\d*$/.test(turn) || !parts.length) refuse("a turn and its words");
  if (Number(turn) > turns) refuse("the turn one before it");
  const words = parts.flatMap((part) => {
    const m = /^([1-9]\d*)(?:-([1-9]\d*))?$/.exec(part);
    const [first, last] = m ? [Number(m[1]), Number(m[2] ?? m[1])] : refuse("each part a word's number or a range");
    if (last < first || last - first > MOST_WORDS) refuse("a range from its first word to its last");
    return Array.from({ length: last - first + 1 }, (_, i) => first + i - 1);
  });
  return { turn: Number(turn) - 1, words: [...new Set(words)].sort((a, b) => a - b) };
}

/** No turn is this long: a mistyped range is refused before its words are listed. */
const MOST_WORDS = 10_000;

/** A target as its line: {@link parseTarget} reads it back. */
export function targetLine({ turn, words }: Target): string {
  const runs: [number, number][] = [];
  for (const word of [...new Set(words)].sort((a, b) => a - b)) {
    const last = runs.at(-1);
    if (last && last[1] === word - 1) last[1] = word;
    else runs.push([word, word]);
  }
  return `> ${turn + 1} ${runs.map(([a, b]) => (a === b ? `${a + 1}` : `${a + 1}-${b + 1}`)).join(" ")}`;
}

/**
 * The turns of a conversation file: one per line, `Name:` sets the speaker, which carries to the lines after it. A line
 * above the first turn that is a name alone says who takes part (`names`). A `>` line gives the turn after it its target
 * ({@link parseTarget}), and a `+` line gives the turn before it its witnesses ({@link parseWitnesses}); a malformed one
 * throws, as does a target with no turn after it. A `!` line ({@link ConfirmLine}) speaks of the turns above it, so a turn
 * after it drops it. A spec file's `@ id` and `= English` lines are skipped, as in a probe
 * file.
 */
export function parseConversation(text: string): Conversation {
  const names: string[] = [];
  const turns: ConversationTurn[] = [];
  let confirmed: ConfirmLine[] = [];
  let speaker = "speaker";
  let target: { target: Target; line: number } | undefined;
  text.split("\n").forEach((raw, i) => {
    let line = raw.trim();
    if (!line || line.startsWith("#") || line.startsWith("@") || line.startsWith("=")) return;
    if (line.startsWith("+")) return addWitnesses(turns.at(-1), line, i + 1);
    if (line.startsWith(">")) {
      if (target) throw new Error(`line ${i + 1}: a turn has one target line: ${line}`);
      target = { target: parseTarget(line, i + 1, turns.length), line: i + 1 };
      return;
    }
    if (line.startsWith("!")) {
      const said = NAME_LINE.exec(line.slice(1).trim());
      if (!said?.[2] || !turns.length) throw new Error(`line ${i + 1}: a line that confirms is \`! Name: ENDING\`, after a turn: ${line}`);
      confirmed.push({ speaker: said[1]!, text: said[2].trim(), line: i + 1 });
      return;
    }
    const named = NAME_LINE.exec(line);
    if (named) {
      speaker = named[1]!;
      line = named[2]!.trim();
      if (!line && !turns.length && !names.includes(speaker)) names.push(speaker);
    }
    if (!line) return;
    turns.push({ speaker, at: turns.length, text: line, line: i + 1, ...(target ? { target: target.target } : {}) });
    target = undefined;
    confirmed = [];
  });
  if (target) throw new Error(`line ${(target as { line: number }).line}: a target line needs a turn after it`);
  return { names, turns, confirmed };
}
