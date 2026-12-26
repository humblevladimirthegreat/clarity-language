/** The lists of an exchange as text, for `npm run argument` (docs/meta/argument-map.md#command). Browser-safe: no Node APIs. */
import { channelLabel } from "../search/search.js";
import { endingOf, type Ending, type Exchange } from "./exchange.js";
import { claimAt } from "./reply.js";
import { LISTS, type ArgumentLists, type Line } from "./lists.js";
import { sakeQuestions } from "./sakes.js";
import type { Said, Sides, Stand } from "./sides.js";

/** What the lists leave out, said each time, so that a short or an empty one is not read as *you agree on nothing*. */
export const WHAT_THE_LISTS_HOLD = "The lists hold only claims that match.";

/** One person's stand on a claim, in parts: what they do with it, their words, the sentence a *yes* answers, how they know it, and what an act is for. */
export type StandText = { does: string; words: string; yesTo?: string; known: string; sakes: string };

export function standText(s: Stand): StandText {
  return {
    does: `${s.side}${s.denied ? " its denial" : ""}`,
    words: s.text,
    ...(s.yesTo ? { yesTo: s.yesTo.text } : {}),
    known: s.evidence.length ? s.evidence.map(channelLabel).join(", ") : "evidence not stated",
    sakes: s.sakes.flatMap((f) => f.words.map((w) => w.raw)).join(", "),
  };
}

/** The claim that an open ending waits on evidence for, as its writer said it; undefined for any other ending. */
export function waitedOn(ending: Ending, sides: Pick<Sides, "stands">): Stand | undefined {
  return ending.name === "open" ? claimAt(sides, ending.waitsOn) : undefined;
}

/** The lines of a report: each list that holds something, the noes to whole sentences, who is asked for a sake, the turns that do not parse, and the ending. */
export function formatLists(exchange: Exchange, lists: ArgumentLists): string[] {
  const { lines, noes, notRead, sides } = lists;
  const { names } = exchange;
  const who = ({ by, turn }: Pick<Said, "by" | "turn">): string => `${names[by]}, turn ${turn + 1}`;
  const stand = (s: Stand): string => {
    const { does, words, known, sakes } = standText(s);
    const said = s.yesTo ? `${words} (to ${who(s.yesTo)}: ${s.yesTo.text})` : words;
    return `${who(s)}, ${does}: ${said} [${known}${sakes ? `; for ${sakes}` : ""}]`;
  };
  const line = (l: Line): string[] => {
    const why = l.why?.reasons.map((r) => `  the reason, ${who(r)}: ${r.text}`) ?? [];
    return [`- ${stand(l.claims[0])}`, `  ${stand(l.claims[1])}`, ...why, ...(l.why ? [`  ${names[l.why.deniedBy]} denies the link`] : [])];
  };
  const title = (name: string): string => name[0]!.toUpperCase() + name.slice(1);
  const out = LISTS.flatMap((list) => {
    const held = lines.filter((l) => l.list === list);
    return held.length ? [title(list), ...held.flatMap(line)] : [];
  });
  if (noes.length) out.push("No to a whole sentence: which part is meant?", ...noes.map((n) => `- ${who(n)}: ${n.text} (to ${who(n.to)}: ${n.to.text})`));
  const questions = sakeQuestions(lists);
  if (questions.length) out.push("What do you want it for?", ...questions.map(({ call }) => `- ${who(call)}: ${call.text}`));
  if (notRead.length) out.push("Turns that do not parse", ...notRead.map((n) => `- ${who(n)}: ${n.text} [${n.error.split("\n")[0]}]`));
  const confirmed = (exchange.confirmed ?? []).map(({ by, ending }) => {
    const on = waitedOn(ending, sides);
    return `- ${names[by]}: ${ending.name}${on ? `, waiting on evidence for ${on.text} (${who(on)})` : ""}`;
  });
  if (confirmed.length) out.push(endingOf(exchange) ? "Ended: both confirmed it" : "Not ended: confirmed by one, or not the same", ...confirmed);
  return [...out, WHAT_THE_LISTS_HOLD];
}
