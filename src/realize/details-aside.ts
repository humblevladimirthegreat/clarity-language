/**
 * Asides for the realizer (spans.md#pos): a whole sentence in round brackets on a part-of-speech letter
 * (`th(zemem gelazem)`, `ASIDE[…]`), standing after the verb on `/th/` and on `/h/`, where a stance word may stand
 * (clause.md#stance-th) and an adverb may (clause.md#adverbs-h), and where the page writes each (spans.md#asides-th).
 */
import type { MeaningDetail } from "./meaning.js";
import { bracketInside } from "./brackets.js";
import { detailsAt, type DetailContext, type PlacedDetails } from "./details.js";
import { detailEntry } from "./entries.js";
import { Unrealized } from "./gaps.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { memberText } from "../parse/set-jobs.js";
import type { Pos } from "../parse/types.js";
import { frontLeaf } from "../parse/leaf-front.js";

/** Where an aside on `pos` goes among the placed details: on `/th/` or `/h/`, where its row (`spanSlot.aside`) places it. */
function placeOf(pos: string, out: PlacedDetails): string[] | undefined {
  return pos === ROLE.stance || pos === ROLE.adverb ? detailsAt(out, "spanSlot.aside") : undefined;
}

/**
 * A sentence as the inside of the aside's labeled bracket, which stands for the bracket of a sentence that is one unit
 * (glosses.md#phrase-brackets: `th(hugowul)` → `th-ASIDE[h-quiet]`; spans.md#asides-th: `h(al blabahal)` →
 * `h-ASIDE[in | bl-bank]`).
 */
function labeled(gloss: string): string {
  return bracketInside(gloss) ?? gloss;
}

/** The `aside` detail realizer (details.ts): `POS-ASIDE[…]`, its sentence written as a reading of its own. */
export function asideDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (detail.key !== "unit:writingSpan") return false;
  // A writing span stands on a part-of-speech letter (spans.md#pos), which the view keeps.
  const pos = detail.values["pos"];
  if (pos === undefined) throw new Unrealized("missingValue", "an aside with no part-of-speech letter in the view");
  const place = placeOf(pos, out);
  if (!place) return false;
  const [content, ...rest] = detail.content ?? [];
  if (!content || rest.length || !context.clause) throw new Unrealized("noRule", `an aside on /${memberText("form.roleLetter", pos as Pos)}/ with no one sentence`);
  place.push(frontLeaf(pos as Pos, `ASIDE[${labeled(context.clause(content))}]`));
  return true;
}

/** Asides among the claim's details. */
export const ASIDE_DETAILS = detailEntry(["aside"], asideDetail);
