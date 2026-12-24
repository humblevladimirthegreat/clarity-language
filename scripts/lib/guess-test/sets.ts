/** Which forms a run of the guess test asks about (docs/meta/procedures/fresh-reader.md). */
import { BANDS, type Band } from "../../../src/lint/learning-order.ts";
import type { GuessItem } from "./items.ts";

export const SET_NAMES = ["shortlist", "strong", "possible", "taught"] as const;
export type SetName = (typeof SET_NAMES)[number];

/**
 * `count` of the taught items, spread over the bands and the kinds of word: every nth one when they stand by band, and
 * by kind in it. A band and a kind so get their share of the language's own forms, and a rerun takes the same ones.
 */
export function spreadTaught(taught: readonly GuessItem[], count: number): GuessItem[] {
  const key = (i: GuessItem): string => (i.from.kind === "taught" ? `${BANDS.indexOf(i.from.band)} ${i.from.wordKind}` : "");
  const inOrder = taught.map((item) => ({ item, key: key(item) })).sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  if (count >= inOrder.length) return inOrder.map((x) => x.item);
  return Array.from({ length: count }, (_, i) => inOrder[Math.floor(((i + 0.5) * inOrder.length) / count)]!.item);
}

/** What a run asks for: a set, some forms by name, one band's taught forms, or a set narrowed by the other two. */
export type Wanted = { set?: SetName | undefined; band?: Band | undefined; forms: readonly string[] };

/**
 * The items of a run. The shortlist takes as many taught forms as it has ideas that can be asked, `askable` saying of
 * an item that its summaries don't hold its form. A form that no item of the run has throws.
 */
export function pickItems(wanted: Wanted, taught: readonly GuessItem[], proposed: readonly GuessItem[], askable: (item: GuessItem) => boolean): GuessItem[] {
  const rated = (rating: string): GuessItem[] => proposed.filter((i) => i.from.kind === "proposed" && i.from.rating === rating);
  const ofSet = (): GuessItem[] => {
    if (wanted.set === "strong" || wanted.set === "possible") return rated(wanted.set);
    if (wanted.set === "taught") return [...taught];
    if (wanted.set === undefined) return [...proposed, ...taught];
    const ideas = proposed.filter((i) => i.from.kind === "proposed" && i.from.shortlist);
    return [...ideas, ...spreadTaught(taught.filter(askable), ideas.filter(askable).length)];
  };
  const items = ofSet().filter((i) => wanted.band === undefined || (i.from.kind === "taught" && i.from.band === wanted.band));
  if (wanted.forms.length === 0) return items;
  for (const form of wanted.forms) if (!items.some((i) => i.form === form)) throw new Error(`no item for the form \`${form}\``);
  return items.filter((i) => wanted.forms.includes(i.form));
}
