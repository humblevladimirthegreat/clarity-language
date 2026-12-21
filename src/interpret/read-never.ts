/** `hual` over a denied kind, read as `hal` over the kind (label-reach.md#how-firmly-a-kind-holds). */
import type { Here } from "./read-context.js";
import type { Frame } from "./types.js";
import { ENDING } from "../parse/ending-jobs.js";
import { SERIES } from "../parse/series-jobs.js";

/**
 * Bare `hual` over a classification whose kind `gul` denies (`zazozon godozel gul hual.`) is *never* a dog, "a second
 * way to say `hal`" (label-reach.md#how-firmly-a-kind-holds): the restrictor reads as bare `hal` (`series` `a`), its
 * words `gul` and `hual` in text order, over the kind with no denial, as `zazozon godozel hal.` reads. Only a lone kind on `/ɡ/`, one
 * `gul` and no shared word, and a `hual` with no occasions, no occasion clause and no blank; any other `hual` stays.
 */
export function alwaysNotAsNever(here: Here, clauseFrames: readonly Frame[]): void {
  const { reading, ctx } = here;
  const claim = reading.claim;
  const [kind, more] = claim.predicate;
  if (claim.verb || more || kind?.kind !== "list" || kind.values["series"] !== SERIES.not || kind.values["ending"] !== ENDING.concrete) return;
  if (kind.members.length !== 1 || kind.parts.length !== 1 || kind.shared.length || kind.sharedDetails?.length || kind.bound) return;
  const denial = kind.frames?.length === 1 ? kind.frames[0]! : undefined;
  if (!denial || denial.key !== "joinSeries:not" || !kind.join) return;
  const always = clauseFrames.filter((f) => f.key === "lexReading:restrictor");
  const frame = always.length === 1 ? always[0]! : undefined;
  const word = frame?.words.length === 1 ? frame.words[0]! : undefined;
  if (!frame || !word || frame.values["series"] !== SERIES.everythingBut || frame.values["ending"] !== ENDING.concrete) return;
  if (frame.occasions?.length || frame.hosted || ctx.blanks.has(word)) return;
  frame.values = { ...frame.values, series: SERIES.and };
  frame.words = [kind.join, word].sort((a, b) => a.at! - b.at!);
  claim.predicate = [kind.members[0]!];
}
