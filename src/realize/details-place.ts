/**
 * Place details for the realizer: the `place` kind holds both a locative relation (locative-relations.md), an `/h/`
 * word before the verb (details-relation.ts), and an extra-noun hook (extra-noun-hooks.md), its hook and a `bl-`
 * landmark, an extra noun after the verb. The entry is keyed by kind, so it branches on the detail's key.
 */
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import { EXTRA_NOUN, hookWord, hostedOf, unit, type DetailContext, type PlacedDetails } from "./details.js";
import { relationDetail } from "./details-relation.js";
import { detailEntry } from "./entries.js";
import { liftRanges } from "./terms-range.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** A hook's landmark as a `bl-` word (hooks.md#extra-noun); a list's first member takes the `bl-`, as the parser reads it. */
const landmarkWord = (context: DetailContext, term: MeaningTerm): string => {
  const phrase = context.phrase(term, "b", context.endingOf(term));
  // A hooked join as the landmark (`al baexar bledohel`, hooked-joins.md#hooked-joins) is never a `bl-` word yet.
  return /^\[?b-[^ |\]]*-x-/.test(phrase) ? phrase : phrase.replace(/^(\[?)b-/, "$1bl-");
};

/**
 * An extra-noun hook (extra-noun-hooks.md): its hook word and its hosted phrase as a `bl-` word, buffered in
 * `context.extraNouns` for `placeDetails` to split around the verb.
 */
export function extraNounDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (detail.key !== "hookJob:extraNoun") return false;
  if (detail.values["onLeft"]) throw noRule("an extra-noun hook on the left");
  // A hook on -n names the unit before it and its landmark together (proper-names.md#titled-phrases: `vozuyel aon
  // bedudal`, `NAME[v-sing | using | bl-tea]`): the hook's plain label and the landmark go right after that unit (the
  // reader's `titleLeft`: a role letter, `v` the verb, `g` the predicate), which the claim writes as one name with them.
  if (detail.values["ending"] === "n" && !detail.values["gloss"] && !detail.values["fromTo"]) {
    const left = detail.values["titleLeft"];
    if (!left) throw noRule("a titled extra-noun hook with nothing before it");
    const plain = { ...detail, values: { ...detail.values, ending: "l" } };
    const pieces = [hookWord(plain, EXTRA_NOUN, context), landmarkWord(context, hostedOf(detail))];
    out.attached.set(left, [...(out.attached.get(left) ?? []), ...pieces]);
    out.named.add(left);
    return true;
  }
  // A range on the landmark's count follows the hook's bracket (terms-range.ts: `[in | [bl-room | g-_3]] | through | g-_5`).
  const ranges = liftRanges(hostedOf(detail), context);
  const pieces = [hookWord(detail, EXTRA_NOUN, context), landmarkWord(context, hostedOf(detail))];
  // The second hook of *from X to Y* (hooks.md#extra-noun) stays with the first, in one bracket, as it reads
  // (`[from | bl-_9 | toward | bl-_17]`): two brackets side by side read back as that one range anyway.
  const group = context.extraNouns.at(-1);
  const first = group?.at(-1);
  if (detail.values["fromTo"] && ranges.length) throw noRule("a range on the second noun of from X to Y");
  if (detail.values["fromTo"] && group && first?.startsWith("[") && first.endsWith("]")) group[group.length - 1] = `${first.slice(0, -1)} | ${pieces.join(" | ")}]`;
  else context.extraNouns.push([unit(pieces), ...ranges]);
  return true;
}

/** The `place` detail realizer (details.ts): a locative relation, or an extra-noun hook. */
export const placeDetail = (detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean =>
  relationDetail(detail, out, context) || extraNounDetail(detail, out, context);

/** Locative relations and extra-noun hooks among the claim's details. */
export const PLACE_DETAILS = detailEntry(["place"], placeDetail);
