/**
 * Rows 80 and 81 (conversation-length.md#conversation-length): a bid, a greeting on your own name with a talk-length
 * vowel (`azozoxan.`), offers how much time its greeter has, and the bids of a conversation set its limit.
 *
 * - Row 80: the bid is `holds(bid(Who, V, N)) :- on(Id).`, `Who` the name it greets with (`azozo`; the speaker word's
 *   `sp("…")`), `V` the vowel's job, and `N` its place on the size series the token.greeting row orders in `reads.values.scale`
 *   (`open` > `back` > `front` > `close`: `open` 4 down to `close` 1).
 * - Row 81: the limit is the least bid said: `holds(narrowed(N))` for a level some bid lies below, and
 *   `holds(limit(V))` for a bid's level that none does. So the other party's lesser bid sets the shared limit
 *   (`azozoxan. alazuxen.`: `limit(front)`), and a later, lower bid narrows it while a higher one leaves it as it is.
 *
 * A departure (`bid: departure`) is a bid on the same scale. A bid may "open the sentence you say with it", which says
 * the same as the two apart ({@link openingBids}). A bid with a frame or a detail of its own, and a call with a vowel
 * (`yalazuxon.`, read with its call), are not this row's.
 */
import { grammar as compounds } from "../grammar/compounds.js";
import { accountReading, isEmptyClaim, str } from "./translate-helpers.js";
import type { Ctx } from "./translate-types.js";
import { type Translator } from "./translate.js";
import { readingParts } from "./translate-steps.js";
import { carriedOf } from "./reply-record.js";
import type { Frame, Reading, ReadingId } from "./types.js";
import { memberText } from "../forms/set-jobs.js";
import { ROLE } from "../grammar/jobs.generated.js";

/** The size series from the most time down (`open>back>front>close`), as the token.greeting row's `reads.values.scale` gives it. */
const SCALE: readonly string[] = (() => {
  const scale = compounds.constructions.find((r) => r.id === "token.greeting")?.reads?.values?.["scale"];
  if (!scale) throw new Error("translate-bid: the token.greeting row gives no reads.values.scale");
  return scale.split(">");
})();

/** The values a bid's frame carries: its ending, its vowel and a departure. */
const BID_VALUES: ReadonlySet<string> = new Set(["ending", "stanceVowel", "bid"]);

/** Whether a frame is a bid with nothing of its own beside its name and its vowel. */
function plainBid(f: Frame): boolean {
  if (f.key !== "reading:greeting" || !SCALE.includes(f.values["stanceVowel"] ?? "")) return false;
  if (!Object.keys(f.values).every((k) => BID_VALUES.has(k)) || f.party || f.content?.length || f.inner?.length || f.details?.length) return false;
  return f.hosted?.kind === "speaker" || (f.hosted?.kind === "thing" && !!f.hosted.named);
}

/** The bid frame of a reading that is one bid and nothing else, or undefined. */
export function bidOf(reading: Reading): Frame | undefined {
  const [f, ...rest] = reading.frames;
  if (!f || rest.length || !plainBid(f)) return undefined;
  if (reading.unread.length || reading.links.length || reading.stanceLists?.length || !isEmptyClaim(reading.claim)) return undefined;
  return f;
}

/**
 * Takes the bid off each sentence it opens (`azozoxun zalazun vezuvel.`, conversation-length.md#conversation-length: "with
 * no period between them"), in place, until `restore()`, and gives it by that sentence's id, as a reading of the bid alone
 * for {@link openingBidRow}. One a short reply carries from the sentence before is no new offer, so it gives none.
 */
export function openingBids(readings: readonly Reading[]): { bids: Map<ReadingId, Reading>; restore: () => void } {
  const bids = new Map<ReadingId, Reading>();
  const undo: (() => void)[] = [];
  for (const reading of readings) {
    const { frames } = reading;
    const bid = frames.find(plainBid);
    if (!bid || (frames.length === 1 && isEmptyClaim(reading.claim))) continue;
    reading.frames = frames.filter((f) => f !== bid);
    undo.push(() => (reading.frames = frames));
    if (carriedOf(reading)?.parts.has(bid)) continue;
    bids.set(reading.id, { id: `${reading.id}/bid`, source: reading.source, frames: [bid], order: [], unordered: [], claim: { roles: {}, predicate: [], details: [] }, links: [], unread: [] });
  }
  return { bids, restore: () => undo.forEach((put) => put()) };
}

/** Rows 80 and 81's rules for a bid {@link bidOf} took. */
export function bidRow(tr: Translator, reading: Reading, f: Frame): void {
  const lines = bidLines(tr, reading, f);
  if (!accountReading(tr, reading, readingParts(reading))) return;
  tr.readings.push(reading.id);
  tr.lines.push(...lines);
}

/**
 * The same rules for the bid that opens the sentence `of`, which the translator has read without it. They stand on an
 * `on` of their own, so the offer holds also where the sentence has no row or is taken back, as with a period between
 * them. The bid is a part of the sentence, so it is in that reading's accounting and is no reading of the program.
 */
export function openingBidRow(tr: Translator, of: ReadingId, bid: Reading): void {
  tr.used = new Set();
  const lines = bidLines(tr, bid, bid.frames[0]!);
  const parts = readingParts(bid);
  const own = tr.accounting.get(of);
  if (own) tr.accounting.set(of, { parts: [...own.parts, ...parts], used: new Set([...own.used, ...tr.used]) });
  tr.lines.push(...lines);
}

/** The lines of a bid on its reading's `on`. */
function bidLines(tr: Translator, reading: Reading, f: Frame): string[] {
  const id = str(reading.id);
  const out: string[] = [];
  const ctx: Ctx = { reading, id, subst: new Map(), asserted: true, out };
  const vowel = f.values["stanceVowel"]!;
  const who = tr.term(f.hosted!, memberText("form.roleLetter", ROLE.subject), ctx);
  tr.fromRow(ctx, 80, { values: { Who: who, V: vowel, N: String(SCALE.length - SCALE.indexOf(vowel)) } });
  tr.fromRow(ctx, 81);
  tr.use(f);
  return [`% ${reading.id}`, `on(${id}).`, ...out];
}
