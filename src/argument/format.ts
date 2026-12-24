/** The lists of an exchange as text, for `npm run argument` (docs/meta/argument-map.md#command). Browser-safe: no Node APIs. */
import { channelLabel } from "../search/search.js";
import type { Exchange } from "./exchange.js";
import { LISTS, type ArgumentLists, type Line } from "./lists.js";
import type { Said, Stand } from "./sides.js";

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

/** The lines of a report: each list that holds something, the noes to whole sentences, and the turns that do not parse. */
export function formatLists(exchange: Exchange, { lines, noes, notRead }: ArgumentLists): string[] {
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
  if (notRead.length) out.push("Turns that do not parse", ...notRead.map((n) => `- ${who(n)}: ${n.text} [${n.error.split("\n")[0]}]`));
  return [...out, WHAT_THE_LISTS_HOLD];
}
