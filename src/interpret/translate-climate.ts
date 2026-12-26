/**
 * Rows 67 to 69, the climate rows (residue-and-former.md#residue, #former-climate): the two `/h/` words that say how an
 * event stands now.
 * - Row 67, RESIDUE (`zalazun haram vudurul.`): the event is your claim, as row 1 writes it, and beside it
 *   `residue(T)`, its outcome still in effect. The claim keeps no wrap, so a question without the word is answered by
 *   the event and one with it only by `residue(T)`.
 * - Row 68, FORMER (`zazozon vozuyel helam.`): `former(T)` and no `holds(T)`, since the word claims nothing for now.
 *   Over bare `hual` (either text order) row 15 runs inside the wrap, as it does inside a holder's view.
 * - Row 69, FORMER as a comparison bar (`zazozon helam zol guzemel.`): `more(S, A, former(A))`, the one name ranked
 *   against how it used to be.
 * A channel of your own that covers the word stays row 30's, in the notes. Any other frame beside the word, a carried
 * holder or supposition, an ability vowel and a list claim stay left.
 */
import { verbAbility, predicateAbility } from "./translate-ability.js";
import { CLIMATES, over, ownChannel, termDetails, termFrames } from "./translate-helpers.js";
import { only } from "./translate-holder.js";
import { periodsOf } from "./translate-period.js";
import type { Frames, Why, Wrap } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Frame, Reading } from "./types.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";

export type ClimateWrap = Extract<Wrap, { kind: "climate" }>;

/** Whether `restrictor` is `hual` (*always*) with no listed occasion, alone or with a time (`hual blazurom`, *every day*): the one restrictor row 68 reads under FORMER. */
function bareAlways(restrictor: Frame): boolean {
  const v = restrictor.values;
  return v["series"] === SERIES.everythingBut && v["ending"] === ENDING.concrete && !restrictor.occasions?.length && (!restrictor.hosted || !!periodsOf(restrictor));
}

/**
 * Rows 67 and 68: the reading's RESIDUE or FORMER word (`frames.climate`) as a wrap, when it is the reading's one frame
 * (FORMER also over bare `hual`; a channel of your own over either); a `Why` when the reading has one with anything
 * else, and undefined when it has none.
 */
export function climateOf(tr: Translator, reading: Reading, frames: Frames): ClimateWrap | Why | undefined {
  const f = frames.climate;
  if (!f) return undefined;
  const bad: Why = { construction: f.construction, key: f.key, reason: "noRow" };
  const name = CLIMATES[f.key];
  const restrictor = name === "former" ? frames.restrictor : undefined;
  if (!name || !only(frames, restrictor ? ["climate", "restrictor"] : ["climate"])) return bad;
  if (f.hosted || f.inner?.length || f.content?.length || reading.stanceLists?.length) return bad;
  // FORMER covers the pattern in either text order (the residue family's case over an occasion).
  if (restrictor && !(bareAlways(restrictor) && over(reading, f, restrictor))) return bad;
  // Row 30: a channel of your own covers the word; its grounds after `blarl` have no row beside it.
  const channel = ownChannel(reading)?.channel;
  if (channel && (!over(reading, channel, f) || (channel.hosted && channel.hosted.kind !== "thing"))) return bad;
  const carried = reading.links.filter((l) => l.kind === "carriedFrame");
  // R4c-8: a carried channel covers the word beside bare `hual` too, as it covers a plain claim; no other carried frame does.
  if (carried.some((l) => l.key !== "carry:channel")) return bad;
  const claim = reading.claim;
  if (verbAbility(claim) || predicateAbility(claim)) return bad;
  if ([claim.verb, claim.roles.subject, claim.roles.object, claim.roles.extraNoun, ...claim.predicate].some((t) => t?.kind === "list")) return bad;
  tr.use(f);
  return { kind: "climate", name };
}

/**
 * Row 69: the FORMER bar of a verbless rank of one name (`zazozon helam zol guzemel.`), the bar its second member with
 * nothing on it; undefined for any other claim.
 */
export function formerBarOf(claim: Claim): Frame | undefined {
  const z = claim.roles.subject;
  if (claim.verb || z?.kind !== "list" || z.values["series"] !== SERIES.rankMore || z.members.length !== 2) return undefined;
  const bar = z.members[1]!;
  const frames = termFrames(bar);
  const f = frames.length === 1 ? frames[0]! : undefined;
  if (bar.kind !== "thing" || termDetails(bar).length || !f) return undefined;
  return f.key === "slot:bar" && f.values["gloss"] === "FORMER" && f.values["pos"] === ROLE.adverb && !f.inner?.length && !f.hosted && !f.party ? f : undefined;
}
