/** The reader's helpers for a join's own words: its list-reach frames, a *no K* binder, the `/w/` words before it. */
import type { LexWord } from "../parse/types.js";
import { classOf } from "./classes.js";
import { type Here, wordKey, detailOf, frameOf, link, unread } from "./read-context.js";
import type { Detail, Frame } from "./types.js";

/** A join's list-reach frame (`u`, `ue`): it denies only its items, so it nests in its list term (rule 2). */
export function listFrames(joins: (LexWord | undefined)[], here: Here): Frame[] {
  const out: Frame[] = [];
  for (const join of joins) {
    if (!join) continue;
    const key = wordKey(join);
    if (classOf(key)?.reach === "list") out.push(frameOf(key, join, here));
  }
  return out;
}

/**
 * *No K* (`zul` + kind, universals-domains.md#universals-domains-generics): the fence is a binder, as `zual`'s is, and its
 * denial rides in it as `inner`, not on the list term. The reading has the binder from its scope record. `hostOnJoin`
 * hosts the list (interpreter.md `joinSeries:u:kind`).
 */
export function noKindBinder(join: LexWord, here: Here): void {
  const frame = here.reading.frames.find((f) => f.key === "joinSeries:u:kind" && f.words[0] === join);
  if (frame) frame.inner = [frameOf("joinSeries:u", join, here)];
}

/**
 * `/w/` words right before a join word (`joinModifiers`): *respectively* is a pairing link (list-structure.md#respectively).
 * The unpicked marker (knowing.md#when-unsure), on the tie `zoem` or a hooked join on `-m` (the only joins the parser
 * lets it stand before), comes back as a detail for that join's part: `listTerm` hosts it there (`unpickOn`).
 */
export function joinModifiers(mods: LexWord[] | undefined, join: LexWord | undefined, here: Here): Detail[] {
  const marks: Detail[] = [];
  for (const w of mods ?? []) {
    const key = wordKey(w);
    const row = classOf(key);
    if (row?.cls === "link" && w.overlay?.kind === "pairing") {
      const pairing = link("pairing", key, join ? [w, join] : [w]);
      here.reading.links.push(pairing);
      here.ctx.pairings.push({ link: pairing, marker: w });
    } else if (row?.cls === "detail:unpicked" && join) marks.push(detailOf(key, w, "unpicked"));
    else unread(here, row ? "unplaced" : "noRow", key, w);
  }
  return marks;
}
