/**
 * Tags for the realizer (tag-pronouns.md#naming-with-a-tag): a tag pronoun from the tag vowels and the ending the reader
 * records, and an assigning tag written right after the term its link names.
 */
import { ENDING } from "../grammar/jobs.generated.js";
import { TAG_NAME } from "../parse/morph-gloss-tables.js";
import { isMemberJob } from "../forms/set-jobs.js";
import { VOWEL_PARTS } from "../forms/vowel-parts.js";
import type { MeaningLink, MeaningTerm } from "./meaning.js";
import { Unrealized } from "./gaps.js";

/**
 * A tag's label without its role letter, from `values.tag` (the job of the vowels it is made of) and `values.ending`: **-l** assigns (`tag.A`), **-r** recalls
 * (`←tag.A`), **-m** is A's part in the latest event (`←tag.A.part`), **-n** a pseudonym (`tag.A.name`); two stacked tags
 * join at `+` (`←tag.A+O`, tag-pronouns.md#tag-pairs).
 */
export function tagLabel(values: Record<string, string>): string {
  const tag = values["tag"];
  if (!isMemberJob("form.vowelSeries", tag)) throw new Unrealized("missingValue", "a tag with no tag vowel in the view");
  const name = `tag.${VOWEL_PARTS[tag].map((vowel) => TAG_NAME[vowel]).join("+")}`;
  switch (values["ending"]) {
    case ENDING.concrete:
      return name;
    case ENDING.resume:
      return `←${name}`;
    case ENDING.abstract:
      return `←${name}.part`;
    case ENDING.named:
      return `${name}.name`;
    default:
      throw new Unrealized("missingValue", "a tag with no ending in the view");
  }
}

/**
 * The claim's assigning tags (`slot:tag` links), by the term each names: written right after that term in its role
 * (`zodozel zwal`), or after the whole list's last join. A tag link that names no term is left to the caller.
 */
export function assignedTags(links: readonly MeaningLink[]): { tags: Map<MeaningTerm, string>; rest: MeaningLink[] } {
  const tags = new Map<MeaningTerm, string>();
  const rest: MeaningLink[] = [];
  for (const link of links) {
    if (link.kind === "tag" && link.tagged && link.values?.["tag"] && !tags.has(link.tagged)) tags.set(link.tagged, tagLabel(link.values));
    else rest.push(link);
  }
  return { tags, rest };
}
