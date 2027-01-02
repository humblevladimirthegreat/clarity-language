/**
 * Binder frames for the realizer (joins.md#everything-ua, joins.md#new-member-in-a-statement): a join's binder frame,
 * written by the list it closes, and a first mention's new-member frame, written by its noun on the frame's ending.
 */
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { isMemberJob } from "../forms/set-jobs.js";
import type { Series } from "../parse/types.js";
import { isPlainEnding, type Ending } from "./words.js";
import type { MeaningDetail, MeaningFrame, MeaningReading, MeaningTerm } from "./meaning.js";
import type { FrameSlots } from "./frames.js";
import { Unrealized } from "./gaps.js";
import { frameEntry } from "./entries.js";
import { preferOf } from "./rows.js";
import { CLAIM_ROLES, type ClaimRole } from "../interpret/claim-roles.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/**
 * A plain new member (joins.md#new-member-in-a-statement): the frame a first-mention noun in a role brings, hosting
 * that role's term, which carries the noun's ending.
 */
export function newMemberOf(frame: MeaningFrame, roles: Partial<Record<ClaimRole, MeaningTerm>>): ClaimRole | undefined {
  if (frame.key !== "slot:newMember" || frame.party || frame.content || frame.inner?.length || frame.details?.length) return undefined;
  if (frame.member !== undefined || frame.holderHost || frame.occasions) return undefined;
  const role = CLAIM_ROLES.find((r) => roles[r] === frame.hosted);
  const term = role && roles[role]!;
  // A new one (pronouns.md#a-new-one) brings in a new member, as the noun it copies does; so does an and-list of
  // such nouns, as one phrase where the list stands, and a one-vowel join's `-r` list with items (`dur`,
  // joins.md#everything-ua).
  const newOne = term?.kind === "pronoun" && term.values?.["ending"] === ENDING.concrete;
  const andList = term?.kind === "list" && memberList(term);
  return term && (term.kind === "thing" || newOne || andList) ? role : undefined;
}

/**
 * Each term another word hosts (a hook's landmark, a relation's or a stance word's phrase), by who writes it: the role
 * whose noun or list the hosting word hangs on, or `landmark` for a word outside the roles.
 */
export type HostedTerms = ReadonlyMap<MeaningTerm, ClaimRole | "landmark">;

/**
 * One walk over every place a detail can sit, the one lookup for a binder frame whose term is no role's own
 * (joins.md#new-member-in-a-statement): the claim's details; each role's noun or list; the verb, predicate and
 * clause-join terms; each stance list; then the frames. From each it goes on to the details of what a detail hosts, in
 * turn, so a hook is found wherever it hangs. It visits a term once, so the first place that hosts a term is the one
 * that counts, and a frame that hosts a role's own term is no place. A binder frame writes no word of its own, nor does
 * a cite's `quote` frame, so neither hosts anything here.
 */
export function hostedTerms(view: MeaningReading): HostedTerms {
  return placedTerms(view).hosted;
}

/** {@link hostedTerms}'s walk: the hosted terms, and each cite a word of the reading writes, a list's item among them. */
export function placedTerms(view: MeaningReading): { hosted: HostedTerms; cites: ReadonlySet<MeaningTerm> } {
  const out = new Map<MeaningTerm, ClaimRole | "landmark">();
  const cites = new Set<MeaningTerm>();
  const seen = new Set<MeaningTerm>();
  const host = (term: MeaningTerm | undefined, by: ClaimRole | "landmark"): void => {
    if (!term || seen.has(term)) return;
    out.set(term, by);
    walk(term, by);
  };
  const walk = (term: MeaningTerm | undefined, by: ClaimRole | "landmark"): void => {
    if (!term || seen.has(term)) return;
    seen.add(term);
    if (term.kind === "list") {
      for (const detail of [...(term.sharedDetails ?? []), ...term.parts.flatMap((part) => [...(part.shared ?? []), ...(part.details ?? [])]), ...(term.bound ? [term.bound] : [])]) detailOf(detail, by);
      for (const member of term.members) walk(member, by);
    } else if (term.kind === "quote") {
      cites.add(term);
    } else {
      for (const detail of term.details ?? []) detailOf(detail, by);
    }
    if (term.kind !== "clause") for (const frame of term.frames ?? []) frameOf(frame, by);
  };
  const detailOf = (detail: MeaningDetail, by: ClaimRole | "landmark"): void => {
    host(detail.hosted, by);
    for (const inner of detail.details ?? []) detailOf(inner, by);
    for (const frame of detail.frames ?? []) frameOf(frame, by);
  };
  const frameOf = (frame: MeaningFrame, by: ClaimRole | "landmark"): void => {
    if (frame.family === "binder" || frame.family === "quote") return;
    host(frame.hosted, by);
    host(frame.party, by);
    for (const detail of frame.details ?? []) detailOf(detail, by);
    for (const inner of frame.inner ?? []) frameOf(inner, by);
  };
  const { claim } = view;
  for (const detail of claim.details) detailOf(detail, "landmark");
  for (const role of CLAIM_ROLES) walk(claim.roles[role], role);
  for (const term of [claim.verb, ...claim.predicate, claim.clauses]) walk(term, "landmark");
  for (const list of view.stanceLists ?? []) for (const detail of list.details ?? []) detailOf(detail, "landmark");
  for (const frame of view.frames) frameOf(frame, "landmark");
  return { hosted: out, cites };
}

/** The thing a new-member frame hosts when another word hosts it (a hook's landmark), not a role's own noun. */
export function hostedNewMember(frame: MeaningFrame, places: HostedTerms): MeaningTerm | undefined {
  if (frame.key !== "slot:newMember" || frame.party || frame.content || frame.inner?.length || frame.details?.length) return undefined;
  if (frame.member !== undefined || frame.holderHost || frame.occasions) return undefined;
  const hosted = frame.hosted;
  // An and-list (`el bal`, *at no place*, here-there.md) brings one in as a landmark, as it does in a role (`newMemberOf`).
  const andList = hosted?.kind === "list" && memberList(hosted);
  return hosted && (hosted.kind === "thing" || andList) && places.has(hosted) ? hosted : undefined;
}

/** A list that brings in a new member (joins.md#everything-ua): an `a`-series list, or a one-vowel join's `-r` list. */
function memberList(list: Extract<MeaningTerm, { kind: "list" }>): boolean {
  const series = list.values["series"];
  return series === SERIES.and || (list.values["ending"] === ENDING.resume && series !== undefined && isMemberJob("parser.JOIN_SERIES", series) && ONE_VOWEL_SERIES.has(series));
}

/** The series a join word writes with one vowel: *and*, *rank more*, *not*, *or exactly one*. */
const ONE_VOWEL_SERIES: ReadonlySet<Series> = new Set([SERIES.and, SERIES.rankMore, SERIES.not, SERIES.orExactlyOne]);

/** A tone mark that is a list's own frame (tone-marks.md#showing-your-tone), which the list's join word writes. */
function ownTone(inner: MeaningFrame, list: MeaningTerm & { kind: "list" }): boolean {
  return inner.key === "edge:tone" && !inner.hosted && !inner.inner?.length && (list.frames ?? []).some((f) => f.key === inner.key && JSON.stringify(f.values) === JSON.stringify(inner.values));
}

/**
 * A join's own binder frame (joins.md#everything-ua: `zual godozel`, *every dog*), hosting the list it closes in a role:
 * the list's join writes it.
 */
export function binderListOf(frame: MeaningFrame, roles: Partial<Record<ClaimRole, MeaningTerm>>, places: HostedTerms): ClaimRole | "landmark" | undefined {
  if (frame.family !== "binder" || !frame.key.startsWith("joinSeries:") || frame.hosted?.kind !== "list") return undefined;
  if (frame.party || frame.content || frame.details?.length || frame.member !== undefined || frame.holderHost || frame.occasions) return undefined;
  // *No K* (`zul godozel`, universals-domains.md#universals-domains-generics) holds its join's own denial, which the
  // join word writes too.
  const list = frame.hosted;
  const ownDenial = (inner: MeaningFrame): boolean =>
    inner.key === `joinSeries:${list.values["series"]}` && !inner.hosted && !inner.party && !inner.content && !inner.inner?.length && !inner.details?.length;
  // A tone mark on the join word (tone-marks.md#showing-your-tone: `?zual godozel`) is the list's own frame, which the
  // join word writes too.
  if (!(frame.inner ?? []).every((inner) => ownTone(inner, list) || (frame.key === "joinSeries:not:kind" && ownDenial(inner)))) return undefined;
  return places.get(list) ?? CLAIM_ROLES.find((r) => roles[r] === list);
}

/**
 * A join on **-r** with no items (joins.md#unspecified-member-r-phrase: `zar`, *something*) brings in a new member
 * (joins.md#everything-ua: "a join in `-r`"): its new-member frame carries the join's own values, and the join word
 * writes it, in a role or as a hook's landmark (`el bar`).
 */
export function unspecifiedMemberOf(frame: MeaningFrame, roles: Partial<Record<ClaimRole, MeaningTerm>>, places: HostedTerms): ClaimRole | "landmark" | undefined {
  if (frame.key !== "slot:newMember" || frame.party || frame.content || frame.details?.length) return undefined;
  if (frame.member !== undefined || frame.holderHost || frame.occasions) return undefined;
  const list = frame.hosted;
  if (list?.kind !== "list" || list.values["ending"] !== ENDING.resume || list.members.length) return undefined;
  // A tone mark on the join word (tone-marks.md#showing-your-tone: `?zar vowurol.`) is the list's own frame too, which
  // the join word writes; any other inner frame is not the join word's.
  if (!(frame.inner ?? []).every((inner) => ownTone(inner, list))) return undefined;
  const keys = Object.keys(frame.values);
  if (keys.length !== Object.keys(list.values).length || keys.some((k) => frame.values[k] !== list.values[k])) return undefined;
  // A landmark, wherever its hook hangs (`zodozel om blar vowurol.`, *someone's dog walks*), or a role's own list.
  return places.get(list) ?? CLAIM_ROLES.find((r) => roles[r] === list);
}

/**
 * The ending a new-member frame gives its term's first word, the noun or the first member of a list: -l or -m. It is
 * undefined when that word says another ending itself (joins.md#unspecified-member-r-phrase: `zalazun zodozel zer`, a name on -n,
 * then a noun on -l); each later member is written on its own ending (lists.ts `listGloss`). An ending that the word
 * neither takes nor says is a gap.
 */
function endingToWrite(term: MeaningTerm, ending: string | undefined): Ending | undefined {
  const lead = term.kind === "list" ? (term.parts[0] ?? term).members[0] : term;
  const named = lead?.kind === "thing" && lead.named;
  if (!named && isPlainEnding(ending, [ENDING.concrete, ENDING.abstract])) return ending;
  if (ending !== undefined && lead && "values" in lead && lead.values?.["ending"] === ending) return undefined;
  throw noRule(`a new member on -${ending}`);
}

/**
 * The `binder` family's frame realizer (frames.ts): a join's binder frame is written by the list it closes, in a role
 * or as a hook's landmark (`el bual`, *everywhere*); a new member, by its noun or hosted phrase on the frame's ending
 * (joins.md#new-member-in-a-statement).
 */
export function binderFrame(frame: MeaningFrame, index: number, slots: FrameSlots): boolean {
  const claim = slots.view.claim;
  const places = hostedTerms(slots.view);
  const binder = binderListOf(frame, claim.roles, places) ?? unspecifiedMemberOf(frame, claim.roles, places);
  if (binder) {
    if (binder !== "landmark") slots.framed.set(index, binder);
    return true;
  }
  const ending = frame.values["ending"];
  // A landmark or hosted phrase brings in a new member as a role's noun does (joins.md#new-member-in-a-statement), and
  // the word that hosts it writes it: a hook on the claim, on a noun or on another landmark (`zodozel om blodozel
  // vowurol.`), a stance word (`thebam blazozon el bubogal`), a list's shared hook (`zual ul banaham`). One that hangs on
  // a role's noun or list is written with that role, so it frames the role, as the role's own new member does.
  const hosted = hostedNewMember(frame, places);
  if (hosted) {
    const written = endingToWrite(hosted, ending);
    if (written) slots.hostedEndings.set(hosted, written);
    const by = places.get(hosted)!;
    if (by !== "landmark") slots.framed.set(index, by);
    return true;
  }
  const role = newMemberOf(frame, claim.roles);
  if (!role) return reachesOver(frame, slots);
  const written = endingToWrite(claim.roles[role]!, ending);
  if (written) slots.endings.set(role, written);
  slots.framed.set(index, role);
  return true;
}

/**
 * An earlier clause-join member's new-member frame, which the scope stage hands on to each later member
 * (joins.md#everything-ua: `zodozel vowurol xam zogozel veruvol.`, the second member's view keeps `zodozel`'s frame):
 * its hosted noun is no role, predicate word or hosted phrase of this member, and the earlier member's noun writes it,
 * so it writes no word here. A join's binder handed on the same way (evidentiality.md#deduced: `zual gwozeduyol veduyol
 * xam zazozon gwozeduyol.`, *every teacher* in the second member's view) keeps no list, since its list is the earlier
 * member's: it is implied there when its row says so (`joinSeries.everythingBut`'s `implied: "carried"`, read for every join's
 * binder).
 */
function reachesOver(frame: MeaningFrame, slots: FrameSlots): boolean {
  const join = frame.key.startsWith("joinSeries:");
  if ((frame.key !== "slot:newMember" && !join) || frame.party || frame.content || frame.inner?.length || frame.details?.length) return false;
  if (frame.member !== undefined || frame.holderHost || frame.occasions) return false;
  const { view } = slots;
  const hosted = frame.hosted;
  if (!/\/m\d+$/.test(view.id)) return false;
  if (join) return !hosted && preferOf("joinSeries.everythingBut").implied === "carried";
  // A join's new member keeps no list here either, since its list is the earlier member's, which writes it
  // (joins.md#unspecified-member-r-phrase: `zar vowurol xam zazozon vezuvel.`).
  if (!hosted && frame.values["series"] !== undefined) return true;
  if (hosted?.kind !== "thing") return false;
  const claim = view.claim;
  const terms: unknown[] = [...Object.values(claim.roles), claim.verb, ...claim.predicate, ...claim.details.map((d) => d.hosted)];
  return !terms.includes(hosted);
}

/** Binder frames: a join's binder, written by the list it closes, or a new member, by its noun. */
export const BINDER_FRAMES = frameEntry(["binder"], binderFrame);
