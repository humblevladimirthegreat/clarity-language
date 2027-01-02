/**
 * A `/ɡ/` span after its noun for the realizer (spans.md#pos, spans-as-words.md#gl-spans: `zodozel g(gerulol)
 * vowurol.`, `zodozel g<rouge> vowurol.`): one with no `side` (a span before its noun has `side` `gl`), written among
 * the noun's adjectives as the `/ɡ/` word it stands for: an aside as `g-ASIDE[…]`, its sentence a reading of its own,
 * and a loan word by its payload (`g-OPAQUE["rouge"]`); one before its noun (`gl(gerulol) zodozel`, `side` `gl`) the same
 * under `gl`, before the noun's head (terms-thing.ts). A `/w/` span, before the word it is on, is written here too.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { claimGloss } from "./claim.js";
import { Unrealized } from "./gaps.js";
import type { MeaningDetail, MeaningFrame } from "./meaning.js";
import { payloadGloss } from "./terms-literal.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { frontText, frontLeaf, LEFT_BOUND, type LeafFront } from "../forms/leaf-front.js";

/** The after-noun `/ɡ/` span `detail` stands for, or `undefined` when it is not one. */
export function afterNounSpan(detail: MeaningDetail, tables: ClassifyTables): string | undefined {
  return detail.values["side"] === undefined ? gSpan(detail, ROLE.adjective, tables) : undefined;
}

/** Whether `detail` is a `/ɡl/` span, one before its noun (spans-as-words.md#gl-spans: `gl(gerulol) zodozel`). */
export const isBeforeNounSpan = (detail: MeaningDetail): boolean => detail.key === "unit:writingSpan" && detail.values["pos"] === ROLE.adjective && detail.values["side"] === frontText(LEFT_BOUND);

/** A `/ɡl/` span before its noun, written as the `gl-` word it stands for (`gl-ASIDE[g-red]`). */
export function beforeNounSpan(detail: MeaningDetail, tables: ClassifyTables): string {
  const span = isBeforeNounSpan(detail) ? gSpan(detail, LEFT_BOUND, tables) : undefined;
  if (!span) throw new Unrealized("noRule", "a /ɡl/ span that is not an aside or a loan word");
  return span;
}

/** A `/ɡ/` span under `pos` (`g` after its noun, `gl` before it): an aside, or a loan word by its payload. */
function gSpan(detail: MeaningDetail, pos: typeof ROLE.adjective | typeof LEFT_BOUND, tables: ClassifyTables): string | undefined {
  if (detail.key !== "unit:writingSpan" || detail.values["pos"] !== ROLE.adjective) return undefined;
  if (detail.details?.length) throw new Unrealized("noRule", "a /ɡ/ span with words on it");
  if (detail.kind === "aside") return asideGloss(detail, pos, tables);
  const [frame, ...more] = detail.frames ?? [];
  if (detail.kind !== "adjective" || !frame || more.length || frame.family !== "quote" || detail.content) return undefined;
  // The span's `side` is where it stands, given by `pos` (`gl` before the noun), not a part of its label.
  const { side: _side, ...values } = frame.values;
  return payloadGloss(pos, values, tables);
}

/** An aside span's one sentence, a reading of its own, under `pos` (`g-ASIDE[…]`). */
function asideGloss(detail: MeaningDetail, pos: LeafFront, tables: ClassifyTables): string {
  const [content, ...rest] = detail.content ?? [];
  if (!content || rest.length || detail.frames?.length) throw new Unrealized("noRule", `an aside on /${frontText(pos)}/ with no one sentence`);
  return frontLeaf(pos, `ASIDE[${claimGloss(content, tables)}]`);
}

/** Whether a detail or frame is a span on `/w/`. */
const isDegreeSpan = (view: MeaningDetail | MeaningFrame): boolean => view.key === "unit:writingSpan" && view.values["pos"] === ROLE.nextDescriber && view.values["side"] === undefined;

/**
 * A `/w/` span among an adjective's degree words, or `undefined` when `detail` is not one: an aside (spans.md:
 * `zodozel w(zazozon vezuyol) gerulol`, `[w-ASIDE[z-Azozon | v-tell] | g-red]`), or a cite or a loan word that is a
 * restrictor's occasion (restrictors.md#on-the-following-adjective-w: `w[azozon] wal guzemel`), by its payload.
 */
export function degreeSpan(detail: MeaningDetail, tables: ClassifyTables): string | undefined {
  if (!isDegreeSpan(detail)) return undefined;
  if (detail.details?.length) throw new Unrealized("noRule", "a /w/ span with words on it");
  if (detail.kind === "aside") return asideGloss(detail, ROLE.nextDescriber, tables);
  if (detail.content || detail.hosted || detail.frames?.length) throw new Unrealized("noRule", "a /w/ cite or loan word with its own parts");
  return payloadGloss(ROLE.nextDescriber, detail.values, tables);
}

/** Whether `frame` is a cite or a loan word on `/w/` that is no restrictor's occasion (spans.md#pos: `w[azozon] guzemel`). */
export const isDegreeSpanFrame = (frame: MeaningFrame): boolean => frame.family === "quote" && isDegreeSpan(frame);

/** A `/w/` span the view keeps as its word's frame ({@link isDegreeSpanFrame}), by its payload. */
export function degreeSpanFrame(frame: MeaningFrame, tables: ClassifyTables): string {
  if (frame.party || frame.content || frame.hosted || frame.inner?.length || frame.details?.length) throw new Unrealized("noRule", "a /w/ cite or loan word with its own parts");
  return payloadGloss(ROLE.nextDescriber, frame.values, tables);
}
