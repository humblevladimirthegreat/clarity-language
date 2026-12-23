/**
 * Short replies and blank answers: a reading that carries parts of the
 * sentence before it (fill-ask-jobs.md#short-replies, questions.md#fill-ask) is written as the parts it said, which the
 * reader carries back in again when it reads the reply after the sentence before.
 */
import { carriedParts, claimTerms, type MeaningDetail, type MeaningFrame, type MeaningReading, type MeaningTerm } from "./meaning.js";
import { preferOf } from "./rows.js";
import { SERIES } from "../grammar/jobs.generated.js";

/** Whether a reply leaves out the parts it carries from the sentence before: its row's `implied` is `carried`. */
function carriedImplied(): boolean {
  return preferOf("reading.shortReply").implied === "carried";
}

/**
 * The part of a reading its spelling writes: the reading itself, or for a short reply (`replyTo`) the reading without
 * the roles, verb, predicate words, details, frames and stance lists it shares with the sentence before, which
 * `reading.shortReply` leaves implied (`implied: carried`; `reading.blankAnswer` holds the same). The order pairs
 * keep the frames that stay, renumbered. A list whose members all come from the sentence before says only its join: a
 * lone `vul` (fill-ask-jobs.md#short-replies, `yel zahelan vowurol. vul.`), which the reader reads as the verb before
 * with its denial, or the landmark of a place claim before with its denial, is written `vul.`. A reply that answers an asked `/w/` restrictor on an adjective
 * (fill-ask-jobs.md#short-replies: `yel war guzemel zazozon. wal.`) is written as its restrictor word alone, the
 * adjective it restricts carried from the sentence before: the restrictor moves to the reading's frames. A reply of
 * `om` + `bl-` alone (fill-ask-jobs.md#short-replies: `zodozel om blalazun veruvol. om blazozon.`) is written as that
 * pair alone, the noun on its left carried: the genitive moves to the claim's details (`genitiveReplaced`).
 */
export function saidPart(view: MeaningReading): MeaningReading {
  const before = view.replyTo;
  if (!before || !carriedImplied()) return view;
  const terms = claimTerms(before);
  // A carried list's members count as carried too: a reply's `vul` on a joined verb or a denied predicate holds them.
  const members = terms.flatMap((term) => (term.kind === "list" ? term.members : []));
  const carried = carriedParts(view) ?? new Set<object>([...terms, ...members, ...before.claim.details, ...before.frames, ...(before.stanceLists ?? [])]);
  const own = <T extends object>(part: T): boolean => !carried.has(part);
  const said = (term: MeaningTerm): MeaningTerm => joinOnly(term, carried);
  const claim = view.claim;
  // A place whose landmark the reply's `vul` denies (`zazozon el blohahal. vul.`) is written as that `vul` alone, as a
  // denied verb is: its landmark comes from the sentence before.
  const landmarks = new Set<object>(before.claim.details.flatMap(({ hosted }) => (!hosted ? [] : hosted.kind === "list" ? [hosted, ...hosted.members] : [hosted])));
  const deniedPlace = claim.details.find(
    (detail) => own(detail) && detail.hosted?.kind === "list" && detail.hosted.values["series"] === SERIES.not && detail.hosted.members.length > 0 && detail.hosted.members.every((m) => landmarks.has(m)),
  );
  const answered = new Map(claim.predicate.filter(own).flatMap((term) => {
    const frame = answeredRestrictor(term, before);
    return frame ? [[term, frame] as const] : [];
  }));
  // The noun a lone `om` + `bl-` reply hangs on is the one before, so the new member that noun brings is carried too.
  const genitive = genitiveReplaced(view, before);
  const kept = view.frames.map((frame, index) => [frame, index] as const).filter(([frame]) => own(frame) && (!genitive || frame.hosted !== genitive.term));
  const at = new Map(kept.map(([, index], to) => [index, to]));
  const both = (a: number, b: number): boolean => at.has(a) && at.has(b);
  const stanceLists = view.stanceLists?.filter(own);
  // A predicate list the reply's `vul` closes says only its join (`zodozer gelazem. vul.`), which the reader reads as the
  // predicate before with its denial: it is written as a denied verb is, since a predicate list with no items of its own
  // is a blank on `/ɡ/` (`zodozel gar.`, terms.ts).
  const predicate = claim.predicate.filter((term) => own(term) && !answered.has(term));
  const verb = claim.verb && own(claim.verb) ? said(claim.verb) : deniedPlace?.hosted && !claim.verb ? joinOnly(deniedPlace.hosted, landmarks) : undefined;
  const deniedPredicate = verb ? undefined : predicate.find((term) => said(term) !== term);
  return {
    id: view.id,
    frames: [...kept.map(([frame]) => frame), ...answered.values()],
    order: view.order.filter((pair) => both(pair.over, pair.under)).map((pair) => ({ ...pair, over: at.get(pair.over)!, under: at.get(pair.under)! })),
    unordered: view.unordered.filter(([a, b]) => both(a, b)).map(([a, b]): [number, number] => [at.get(a)!, at.get(b)!]),
    ...(stanceLists?.length ? { stanceLists } : {}),
    claim: {
      ...(verb ? { verb } : deniedPredicate ? { verb: said(deniedPredicate) } : {}),
      roles: Object.fromEntries(Object.entries(claim.roles).filter(([, term]) => own(term) && term !== genitive?.term).map(([role, term]) => [role, said(term)])),
      predicate: predicate.filter((term) => term !== deniedPredicate).map(said),
      details: [...claim.details.filter((detail) => own(detail) && detail !== deniedPlace), ...(genitive ? [genitive.detail] : [])],
      ...(claim.clauses ? { clauses: claim.clauses } : {}),
    },
    links: view.links,
  };
}

/**
 * A reply's list as its join alone when every member comes from the sentence before, else the term itself. The join is
 * the last part's: the reply's `vul` closes a carried list (`val vul`) or replaces the join that closed it.
 */
function joinOnly(term: MeaningTerm, carried: ReadonlySet<object>): MeaningTerm {
  if (term.kind !== "list" || !term.members.length || !term.members.every((member) => carried.has(member))) return term;
  const last = term.parts.at(-1);
  return { ...term, members: [], parts: last ? [{ ...last, members: [] }] : [] };
}

/** An `om` + `bl-` pair on a noun (social-ties.md#genitive), as the reader keys it. */
const GENITIVE = "hookJob:genitive";

/** A term with the `bl-` word of its genitive left out, as text to compare. */
function apartFromGenitive(term: Extract<MeaningTerm, { kind: "thing" }>): string {
  return JSON.stringify({ ...term, details: term.details.map((detail) => (detail.key === GENITIVE ? { ...detail, hosted: undefined } : detail)) });
}

/**
 * The role a reply of `om` + `bl-` alone fills (fill-ask-jobs.md#short-replies), the reader having put the pair in
 * place of the one `om` + `bl-` the sentence before holds: a role whose noun is the one before but for that pair's
 * `bl-` word, with the reply's genitive. Undefined when the sentence before holds no such pair, or two or more, since
 * then the pair alone is no reply (`genitiveHost`).
 */
function genitiveReplaced(view: MeaningReading, before: MeaningReading): { term: MeaningTerm; detail: MeaningDetail } | undefined {
  if (JSON.stringify(before.claim).split(`"key":"${GENITIVE}"`).length !== 2) return undefined;
  for (const [role, term] of Object.entries(view.claim.roles)) {
    const was = before.claim.roles[role as keyof typeof before.claim.roles];
    if (term === was || term.kind !== "thing" || was?.kind !== "thing") continue;
    const detail = term.details.find((d) => d.key === GENITIVE);
    if (detail && was.details.some((d) => d.key === GENITIVE) && apartFromGenitive(term) === apartFromGenitive(was)) return { term, detail };
  }
  return undefined;
}

/** A restrictor on an adjective (restrictors.md#on-the-following-adjective-w), as the reader keys it. */
const RESTRICTOR_W = "lexReading:restrictor:nextDescriber";

/** The `/w/` restrictors on a term's adjectives. */
function restrictorsOf(term: Extract<MeaningTerm, { kind: "thing" }>): MeaningFrame[] {
  return term.details.flatMap((detail) => (detail.frames ?? []).filter((frame) => frame.key === RESTRICTOR_W));
}

/** A term with no `/w/` restrictor on its adjectives, as text to compare. */
function apartFromRestrictors(term: Extract<MeaningTerm, { kind: "thing" }>): string {
  return JSON.stringify({ ...term, details: term.details.map((detail) => ({ ...detail, frames: (detail.frames ?? []).filter((frame) => frame.key !== RESTRICTOR_W) })) });
}

/**
 * The restrictor a reply's predicate word answers: its one `/w/` restrictor when the sentence before has the same word
 * with that restrictor asked (`yel war guzemel zazozon. wal.`), else undefined.
 */
function answeredRestrictor(term: MeaningTerm, before: MeaningReading): MeaningFrame | undefined {
  if (term.kind !== "thing") return undefined;
  const [frame, ...more] = restrictorsOf(term);
  if (!frame || more.length || frame.values["ask"] !== undefined) return undefined;
  const bare = apartFromRestrictors(term);
  const asked = before.claim.predicate.some(
    (word) => word.kind === "thing" && restrictorsOf(word).some((f) => f.values["ask"] !== undefined) && apartFromRestrictors(word) === bare,
  );
  return asked ? frame : undefined;
}
