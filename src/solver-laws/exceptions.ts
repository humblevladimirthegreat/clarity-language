/**
 * Which breaks of a law the lists of lists.ts cover (docs/meta/truth-check.md#laws), and what fails: a break nothing covers, an
 * entry that covers nothing, and a known break whose line has come right.
 */
import { CORPUS_PARSER, parseExample } from "../find/examples.js";
import type { Slot } from "../grammar/types.js";
import type { PageQuote } from "../interpret/word-test.js";
import type { ClassifyTables } from "../parse/classify.js";
import { slotMatches } from "../parse/slot-match.js";
import type { Break, Law } from "./laws.js";

/** What an entry covers: a law's breaks on the pairs of some grammar rows (`same`, `differ`), on the pairs it names, or on statements with a word of a slot. */
export type LawCover = { law: Law } & ({ rows: readonly string[] } | { pairs: readonly (readonly [string, string])[] } | { slot: Slot });

/** A rule of the grammar that breaks a law, with the page sentences that say so. */
export type LawException = LawCover & { why: string; quotes: readonly [PageQuote, ...PageQuote[]] };

/** A wrong answer not yet fixed: the two statements that show it, and the story of the epic that fixes it. */
export type KnownBreak = LawCover & { line: readonly [string, string]; story: string };

/** Whether an entry covers a break. */
export function covers(entry: LawCover, { law, from, sides }: Break, tables: ClassifyTables): boolean {
  if (entry.law !== law) return false;
  if ("rows" in entry) return entry.rows.includes(from);
  if ("pairs" in entry) return entry.pairs.some(([a, b]) => a === sides[0] && b === sides[1]);
  const { slot } = entry;
  return sides.some((side) => parseExample(side, "sentence", tables, CORPUS_PARSER)?.words.some(({ word }) => slotMatches(slot, word, undefined, undefined, tables)));
}

/** The breaks sorted by the lists, a known one asked first so that no exception hides a wrong answer, and what is wrong with the entries after a run of every case. */
export function againstLists(breaks: readonly Break[], exceptions: readonly LawException[], known: readonly KnownBreak[], tables: ClassifyTables): { fresh: Break[]; marked: Break[]; excepted: Break[]; idle: string[] } {
  const used = new Set<LawCover>();
  const out = { fresh: [] as Break[], marked: [] as Break[], excepted: [] as Break[] };
  for (const one of breaks) {
    const mark = known.find((entry) => covers(entry, one, tables));
    const entry = mark ?? exceptions.find((exception) => covers(exception, one, tables));
    if (entry) used.add(entry);
    out[mark ? "marked" : entry ? "excepted" : "fresh"].push(one);
  }
  const shown = ({ law, line }: KnownBreak) => breaks.some((one) => one.law === law && one.sides[0] === line[0] && one.sides[1] === line[1]);
  return {
    ...out,
    idle: [
      ...exceptions.filter((entry) => !used.has(entry)).map(({ law, why }) => `an exception to ${law} covers nothing: ${why} (src/solver-laws/lists.ts)`),
      ...known.filter((mark) => !shown(mark)).map(({ law, line }) => `a known break of ${law} came right, take its mark off: ${line.join(" / ")} (src/solver-laws/lists.ts)`),
    ],
  };
}
