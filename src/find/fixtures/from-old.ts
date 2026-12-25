/** The page of `from-old.md` as an older commit spells it. */
import { readFileSync } from "node:fs";

import { onEnding } from "../../forms/word-endings.js";
import { ENDING } from "../../grammar/jobs.generated.js";

/** An old spelling of a join word, which the tests' stub parser reads: today's in a series letter that spells none. */
export const OLD_JOIN = onEnding("bi", ENDING.concrete);
/** One that no parser reads. */
const UNREAD_JOIN = onEnding("by", ENDING.concrete);

/** The lines whose last word is spelled the old way. */
const OLD_WORD_AT: Readonly<Record<number, string>> = { 3: OLD_JOIN, 9: UNREAD_JOIN, 11: OLD_JOIN };

/** `from-old.md`, which spells every example as today so that a retie can read it, with the old spellings put in. */
export function oldPage(): string {
  const lines = readFileSync(new URL("from-old.md", import.meta.url), "utf8").split("\n");
  return lines.map((line, i) => (OLD_WORD_AT[i + 1] ? line.replace(/[a-z]+(?=\.`$)/, OLD_WORD_AT[i + 1]!) : line)).join("\n");
}
