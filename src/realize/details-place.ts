/**
 * Place details for the realizer: the `place` kind holds both a locative relation (locative-relations.md), an `/h/`
 * word before the verb (details-relation.ts), and an extra-noun hook (extra-noun-hooks.md), its hook and a `bl-`
 * landmark, an extra noun after the verb. The entry is keyed by kind, so it branches on the detail's key.
 */
import { ENDING } from "../parse/ending-jobs.js";
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import { hookCodeKeyed } from "../parse/word-codes.js";
import { Unrealized } from "./gaps.js";
import { extraNoun, hookWord, hostedOf, landmark, titledHookWord, unit, type DetailContext, type PlacedDetails } from "./details.js";
import { relationDetail } from "./details-relation.js";
import { detailEntry } from "./entries.js";
import { afterPhrase, liftRanges } from "./terms-range.js";
import { roleCode, type RoleJob } from "../parse/role-jobs.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** A hook's landmark as a `bl-` word (hooks.md#extra-noun): each list member, and a hooked join (`al blaexar bledohel`), too. */
const landmarkWord = (context: DetailContext, term: MeaningTerm): string => landmark(term, context);

/**
 * A hook unit `[hook | landmark]` with `inner` on its landmark, as the glosser nests a hook that describes the landmark
 * before it (`[on | [bl-_9 | [toward | bl-_17]]]`), down a chain of such hooks; undefined when `unit` is not one.
 */
function onLandmark(unit: string, inner: string): string | undefined {
  if (!unit.startsWith("[") || !unit.endsWith("]")) return undefined;
  const inside = unit.slice(1, -1);
  let depth = 0;
  let cut = -1;
  for (let i = 0; i < inside.length; i++) {
    if (inside[i] === "[") depth++;
    else if (inside[i] === "]") depth--;
    else if (inside[i] === "|" && depth === 0) cut = i;
  }
  if (cut < 0) return undefined;
  const last = inside.slice(cut + 1).trim();
  const nested = last.startsWith("[") ? onLandmark(last, inner) : `[${last} | ${inner}]`;
  return nested && `[${inside.slice(0, cut).trim()} | ${nested}]`;
}

/**
 * An extra-noun hook (extra-noun-hooks.md): its hook word and its hosted phrase as a `bl-` word, buffered in
 * `context.extraNouns` for `placeDetails` to split around the verb. It goes where its row places it
 * (`sentence.hookUnit.ExtraNoun`), and when that line reads back otherwise, `realize` moves it on (placement.ts).
 */
export function extraNounDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (detail.key !== "hookJob:extraNoun") return false;
  // A hook on -n names the unit before it and its landmark together (proper-names.md#titled-phrases: `vozuyel aon
  // bedudal`, `NAME[v-sing | using | bl-tea]`): the hook's plain label and the landmark go right after that unit (the
  // reader's `titleLeft`: a role, `verb` the verb, `adjective` the predicate), which the claim writes as one name with them;
  // a hook bracketed with its degree words keeps its `.named` (`NAME[v-sleep | [w-never | using.named] | bl-house]`).
  // With nothing before it, it titles nothing and is written as the glosser writes it, its own label (`[using.named |
  // bl-house]`), as any extra noun: first in the body, since after a unit it would title that unit (placement.ts).
  const left = detail.values["titleLeft"] === undefined ? undefined : roleCode(detail.values["titleLeft"] as RoleJob);
  if (detail.values["ending"] === ENDING.named && !detail.values["gloss"] && !detail.values["fromTo"] && left) {
    const pieces = [titledHookWord(detail, hookCodeKeyed(extraNoun(context.inventory), context.inventory), context), landmarkWord(context, hostedOf(detail))];
    out.attached.set(left, [...(out.attached.get(left) ?? []), ...pieces]);
    out.named.add(left);
    return true;
  }
  // A range on the landmark's count follows the hook's bracket (terms-range.ts: `[in | [bl-room | g-_3]] | through | g-_5`).
  const ranges = liftRanges(hostedOf(detail), context, context.inventory);
  const pieces = [hookWord(detail, hookCodeKeyed(extraNoun(context.inventory), context.inventory), context), landmarkWord(context, hostedOf(detail))];
  // A hook right after a landmark describes that landmark (extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m);
  // the reader keeps it on the claim when that landmark's term holds no details (a number), so it goes on the last extra
  // noun's landmark, as the glosser nests it (`[on | [bl-_9 | [toward | bl-_17]]]`).
  if (detail.values["onLeft"]) {
    const group = context.extraNouns.at(-1);
    const nested = !ranges.pieces.length && group?.length ? onLandmark(group[group.length - 1]!, unit(pieces)) : undefined;
    if (!nested) throw noRule("an extra-noun hook on the left with no extra noun before it to describe");
    group![group!.length - 1] = nested;
    return true;
  }
  // The second hook of *from X to Y* (hooks.md#extra-noun) stays with the first, in one bracket, as it reads
  // (`[from | bl-_9 | toward | bl-_17]`): two brackets side by side read back as that one range anyway.
  const group = context.extraNouns.at(-1);
  const first = group?.at(-1);
  if (detail.values["fromTo"] && ranges.pieces.length) throw noRule("a range on the second noun of from X to Y");
  if (detail.values["fromTo"] && group && first?.startsWith("[") && first.endsWith("]")) group[group.length - 1] = `${first.slice(0, -1)} | ${pieces.join(" | ")}]`;
  else context.extraNouns.push(afterPhrase([unit(pieces)], ranges));
  return true;
}

/** The `place` detail realizer (details.ts): a locative relation, or an extra-noun hook. */
export const placeDetail = (detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean =>
  relationDetail(detail, out, context) || extraNounDetail(detail, out, context);

/** Locative relations and extra-noun hooks among the claim's details. */
export const PLACE_DETAILS = detailEntry(["place"], placeDetail);
