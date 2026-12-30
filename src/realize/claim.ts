/**
 * The bare clause: roles, verb, predicate and plain adverbs in the default
 * order of clause.md, the statement act left out, and a first-mention noun's new-member frame written by its noun.
 */
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isNounFirstMention, qualityCan, type MeaningDetail, type MeaningLink, type MeaningReading, type MeaningTerm } from "./meaning.js";
import { adverb, degreeLeaf, landmarkOf, marked, ownFrames, predicateTerm, restrictorOnHook, roleTerm, toneMark, unit, verbTerm } from "./terms.js";
import { attempt, PLACEHOLDER, skip, Unrealized } from "./gaps.js";
import { placeDetails, type DetailWriters } from "./details.js";
import { hostedStyle, type ListStyle } from "./lists.js";
import { assignedTags } from "./tags.js";
import { actOrder, isActKey, isStatementAct } from "./acts.js";
import { holderHosts, placeStanceWords, stanceListGloss } from "./frames-stance.js";
import { offsetGroundsDetails } from "./grounds-offset.js";
import { placeHinges, type ClauseTerm } from "./frames-hinge.js";
import { placeSays } from "./frames-say.js";
import { earlyPieces } from "./frames-order.js";
import { hostedWriters, writeFrame, type FrameSlots, type HostedWriters } from "./frames.js";
import { BODY_POSITIONS, OPENING_ORDER, OPENING_POSITIONS, STATEMENT_ORDER, VERB_FIRST_ORDER, type BodyContext, type BodyPiece, type BodyPosition, type LinkKind, type LinkRealizer, type LinkWords, type OpeningPosition } from "./body-order.js";
import { preferOf } from "./rows.js";
import { standInWords, type StandInWords } from "./body-stand-in.js";
import { afterPhrase, liftRanges } from "./terms-range.js";
import { endsBeforeFraction, isCountPredicate, isFractionPredicate } from "./terms-thing.js";
import { isBareStandIn } from "./terms-stand-in.js";
import { blankTerm } from "./terms-blank.js";
import { askedHNumberLeaf } from "./numbers.js";
import { joinedBody } from "./clause-join.js";
import { tableOf, type PieceEntry, type Sourced } from "./entries.js";
import { LINK_ENTRIES, PIECE_ENTRIES } from "./tables.generated.js";
import { movedBodies, type FilledPosition } from "./placement.js";
import { frontText, HOSTED, type LeafFront } from "../forms/leaf-front.js";
import { CLAIM_ROLES, type ClaimRole } from "../interpret/claim-roles.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** True when a written piece ends in a `/ɡ/` word (`[d-cat-x | g-five]`), the word a same-role hook after it pairs with. */
const endsInG = (piece: string | undefined): boolean => !!piece && new RegExp(`(^|[\\s[|])${frontText(ROLE.adjective)}-[^\\s|\\]]*\\]*$`).test(piece.trim());

/**
 * Each role's frame rank: how many other roles' new-member frames cover its own, a new member on a hook inside the
 * role among them (frames-binder.ts `hostedTerms`). The earlier word covers the later
 * (clause.md#which-covers-which), so the roles are written in rank order where they carry frames; an unordered pair
 * keeps its text order. Two first mentions by their nouns say the same in either order (`isNounFirstMention`), so an
 * entry between them ranks neither, and they keep the default order.
 */
function ranks(view: MeaningReading, framed: Map<number, ClaimRole>): Map<ClaimRole, number> {
  const over = new Map<ClaimRole, Set<ClaimRole>>();
  const cover = (a: number, b: number): void => {
    if (isNounFirstMention(view.frames[a]!) && isNounFirstMention(view.frames[b]!)) return;
    const [above, below] = [framed.get(a), framed.get(b)];
    if (above && below && above !== below) (over.get(below) ?? over.set(below, new Set()).get(below)!).add(above);
  };
  for (const pair of view.order) cover(pair.over, pair.under);
  for (const [a, b] of view.unordered) cover(a, b);
  return new Map([...framed.values()].map((role) => [role, over.get(role)?.size ?? 0]));
}

/**
 * The lists that take *respectively* (list-structure.md#respectively): for each pairing link, the one `a` list of the
 * claim other than its partner. The link names only the partner, so a claim with more candidates is a `missingValue`.
 */
function respectivelyLists(view: MeaningReading): Set<MeaningTerm> {
  const out = new Set<MeaningTerm>();
  const claim = view.claim;
  const lists = [...CLAIM_ROLES.map((r) => claim.roles[r]), claim.verb, ...claim.predicate].filter((t): t is MeaningTerm => t?.kind === "list");
  for (const link of view.links) {
    if (link.kind !== "pairing") continue;
    // The reader names the list whose join the word sits before.
    if (link.list && lists.includes(link.list)) {
      out.add(link.list);
      continue;
    }
    const partners = link.partners ?? [];
    const candidates = lists.filter((t) => !partners.includes(t) && t.kind === "list" && t.values["series"] === SERIES.and);
    if (partners.length !== 1 || !lists.includes(partners[0]!) || candidates.length !== 1) {
      throw new Unrealized("missingValue", "a respectively link that does not name which list it closes");
    }
    out.add(candidates[0]!);
  }
  return out;
}

/** The `restMarks` entry of a piece whose word carries a mark of its own and no copied one. */
const OWN_MARK = "";

/**
 * The written pieces with each copied tone mark before the first piece that carries it (tone-marks.md#showing-your-tone).
 * Every piece after a copied mark must carry it, or a later one: a mark colors all the words after it, but for a word
 * with a mark of its own (`OWN_MARK`), which keeps the copied mark going after it.
 */
function withRestMarks(pieces: readonly string[], marks: ReadonlyMap<string, string>): string[] {
  const out: string[] = [];
  let current: string | undefined;
  for (const piece of pieces) {
    const mark = marks.get(piece);
    if (mark === OWN_MARK) {
      out.push(piece);
      continue;
    }
    if (mark && mark !== current) out.push(mark);
    else if (!mark && current) throw noRule("a word after a tone mark that the mark does not color");
    current = mark;
    out.push(piece);
  }
  return out;
}

/**
 * The position the grammar rows `ids` place their piece in (`prefer.preferSlot`), one of `positions`.
 * The rows of one piece name one position; throws, naming the rows, when they name two or one outside `positions`.
 */
function rowsPosition<P extends string>(ids: readonly string[], positions: Readonly<Record<P, unknown>>): P {
  const named = new Set(ids.map((id) => preferOf(id).preferSlot));
  const [slot] = named;
  if (named.size !== 1 || slot === undefined || !Object.hasOwn(positions, slot)) {
    throw new Error(`realizer rows: ${ids.join(", ")} place one piece in ${[...named].join(", ") || "no position"}, not one position here`);
  }
  return slot as P;
}

/** `words` filled in at the position the rows `ids` name; throws when another piece already holds that position. */
function placeAt<P extends string>(filled: Partial<Record<P, readonly string[]>>, positions: Readonly<Record<P, unknown>>, ids: readonly string[], words: readonly string[]): void {
  const position = rowsPosition(ids, positions);
  if (filled[position]) throw new Error(`realizer rows: ${ids.join(", ")} place a piece in ${position}, which another piece holds`);
  filled[position] = words;
}

/** The frame slots that hold a body position's words under the position's own name. */
type WordSlot = { [K in keyof FrameSlots]: FrameSlots[K] extends string[] ? K : never }[keyof FrameSlots] & BodyPosition;

/** The word slots, for {@link slotWords}. */
const WORD_SLOTS: Readonly<Record<WordSlot, true>> = { stanceList: true, zones: true, restrictors: true, grounds: true, detailsBefore: true };

/** The frame slot that holds the words of the position the rows `ids` name (`prefer.preferSlot`). */
function slotWords(slots: FrameSlots, ids: readonly string[]): string[] {
  return slots[rowsPosition(ids, WORD_SLOTS)];
}

// ── Stages ──

/**
 * The frame stage's slots, with the stance list already written: it goes last in the body, its join right after its
 * stance words (verb-and-stance-joins.md#stance-joins); a standalone stance join goes there in its place. A list hinge's
 * clause condition goes into `listClauses`, its stand-in word written with the body's (`bodyPieces`).
 */
function frameSlots(view: MeaningReading, tables: ClassifyTables, listClauses: ClauseTerm[], writers: HostedWriters): FrameSlots {
  for (const extra of view.stanceLists?.slice(1) ?? []) skip(extra.key, noRule("more than one stance list"));
  const listed = new Set<number>();
  const firstList = view.stanceLists?.[0];
  const stanceList = firstList ? [attempt(firstList.key, () => stanceListGloss(view, firstList, tables, listed, writers, listClauses), PLACEHOLDER)] : [];
  // A holder is written in the stance word it sits on (holder.md#naming-a-holder).
  const holders = holderHosts(view);
  const written = new Set([...holders.values(), ...listed]);
  // The opening `/y/` words (speech-moves.md): calls and reactions, then the act words, in the reading's order.
  const acts = view.frames.filter((frame) => isActKey(frame.key));
  return { view, tables, acts, written, holders, opening: [], actWords: [], framed: new Map(), endings: new Map(), hostedEndings: new Map(), stances: [], says: [], zones: [], hinges: [], beforeHinge: [], stanceList, grounds: [], occasions: new Set(), restrictors: [], listRestrictors: [], detailsBefore: [], early: [], writers };
}

let linkTable: Readonly<Partial<Record<LinkKind, LinkRealizer>>> | undefined;

/**
 * Each link kind the realizer writes, by its realizer: the `linkEntry` constants of the `link-*.ts` files, from the
 * generated list (`npm run realizer-tables -- --write`). Built on first use, since a link file loaded first reaches
 * this file before its own entry is set. A kind with no entry is a `noRule` gap.
 */
function linkRealizers(): Readonly<Partial<Record<LinkKind, LinkRealizer>>> {
  return (linkTable ??= tableOf(LINK_ENTRIES));
}

/** The `/w/` words right before a hook or an asked `har`, as its details and frames hold them: degree words, then restrictors. */
const graders = (on: Pick<MeaningDetail, "key" | "details" | "frames">, tables: ClassifyTables): string[] => [
  ...(on.details ?? []).map((d) => degreeLeaf(d, on.key, tables)),
  ...ownFrames(on.frames).map((f) => restrictorOnHook(f, tables)),
];

/** The links that are a hook, whose details and frames are the `/w/` words right before it (in-clause-hooks.md#hook-w). */
const HOOK_LINKS: ReadonlySet<LinkKind> = new Set(["discourse", "hookResume"]);

/**
 * One link by its kind's realizer, a tone mark on its word written in front of that word (tone-marks.md#showing-your-tone:
 * `!!y-sure`), and the `/w/` words that grade a hook before it (`[w-very | additionally]`). False when the kind has no
 * rule; a link with either that writes no one word is a gap.
 */
function writeLink(link: MeaningLink, words: Parameters<LinkRealizer>[1], tables: ClassifyTables): boolean {
  const realize = linkRealizers()[link.kind];
  if (!realize) return false;
  const grades = HOOK_LINKS.has(link.kind) ? { details: link.details ?? [], frames: ownFrames(link.frames) } : { details: [], frames: [] };
  if (!link.frames?.length && !grades.details.length) return realize(link, words, tables);
  const lists = Object.values(words);
  const before = lists.map((list) => list.length);
  if (!realize(link, words, tables)) return false;
  attempt(
    link.key,
    () => {
      if (ownFrames(link.frames).length > grades.frames.length) throw noRule(`a ${link.kind} link with a frame that is no tone mark`);
      const grown = lists.filter((list, at) => list.length !== before[at]);
      const list = grown[0];
      if (grown.length !== 1 || !list || list.length !== before[lists.indexOf(list)]! + 1) throw noRule(`a tone mark or a \`/w/\` word on a ${link.kind} link that writes no one word`);
      list[list.length - 1] = unit([...graders({ key: link.key, ...grades }, tables), marked(link.frames, list[list.length - 1]!)]);
    },
    undefined,
  );
  return true;
}

/** Opening and closing words from the links: discourse and point-back hooks, polar words, tags and *respectively*. */
function linkWords(view: MeaningReading, tables: ClassifyTables, named: ReturnType<typeof assignedTags>, style: ListStyle): LinkWords {
  // Each link kind's entry (link-*.ts) writes its words into these, or writes none when reading the realized sentence
  // makes the link again.
  const front: string[] = [];
  const resumes: string[] = [];
  const polar: string[] = [];
  const linkers: string[] = [];
  // An assigning tag is its word right after the term it names (tag-pronouns.md#naming-with-a-tag).
  // {@link claimLayout} puts them in the style, before any word that hosts a term is written.
  const { tags, rest } = named;
  const words = { front, resumes, polar, linkers };
  const links = rest.filter((link) => !writeLink(link, words, tables));
  for (const link of links) skip(link.key, noRule(`a ${link.kind} link`));
  const pairing = view.links.find((link) => link.kind === "pairing")?.key ?? "claim";
  const respectively = attempt(pairing, () => respectivelyLists(view), new Set<MeaningTerm>());
  if (respectively.size) style = { ...style, respectively };
  return { front, resumes, polar, linkers, tags, style };
}

/** The whole-clause frames, each by its family's realizer (frames.ts); a frame that fails leaves a placeholder first. */
function clauseFrames(slots: FrameSlots): void {
  slots.view.frames.forEach((frame, index) => {
    if (!attempt(frame.key, () => (writeFrame(frame, index, slots), true), false)) slots.opening.push(PLACEHOLDER);
  });
}

let pieceTable: Readonly<Partial<Record<string, BodyPiece>>> | undefined;

/**
 * Each body position a piece fills, by its piece: the `pieceEntry` constants of the `body-*.ts` files, from the
 * generated list (`npm run realizer-tables -- --write`). Built on first use, since a piece file loaded first reaches
 * this file before its own entry is set.
 */
function bodyPieceTable(): Readonly<Partial<Record<string, BodyPiece>>> {
  return (pieceTable ??= tableOf(PIECE_ENTRIES as readonly Sourced<PieceEntry<BodyPiece>>[]));
}

/**
 * The body (clause.md): its roles, verb, predicate and details in the default order, or the order its act word or a
 * fill-ask sets, with the stance words, zones and stance list around them; and the tone mark each written term carries.
 * The core here fills the role, verb and predicate positions and builds the {@link BodyContext} in the order a part's
 * gap is found in; each other position is a piece that reads the context, and the positions join in the order
 * body-order.ts gives.
 */
export function bodyPieces(slots: FrameSlots, said: LinkWords, late: string[], listClauses: readonly ClauseTerm[], standIns: StandInWords): { body: string[]; restMarks: Map<string, string>; filled: FilledPosition[] } {
  const { view, tables, acts, framed, endings, hostedEndings, occasions } = slots;
  const { tags } = said;
  // A CLUES bar's grounds (stance-bars.md: `theyom blarl`) is the turn's stand-in word on `bl-`, as a channel's is
  // (evidentiality.md#evidence-clause), its clause after the body.
  const hostsStandIn = (term: ClauseTerm): boolean => view.links.some((link) => link.kind === "standIn" && link.to === term.reading.id);
  const style: ListStyle = { ...said.style, clause: (term) => (hostsStandIn(term) ? standIns.clause(term, ROLE.extraNoun) : undefined) };
  // A list hinge's stand-in word comes right after the list's join (verb-and-stance-joins.md#stance-join-before-barl).
  for (const term of listClauses) slotWords(slots, ["sentence.adverbCoordPart.adverbJoinClose"]).push(attempt(view.stanceLists![0]!.key, () => standIns.clause(term, HOSTED), PLACEHOLDER));
  const hinges = placeHinges(slots);
  const says = placeSays(slots);
  const { first: early, afterFramed: framedEarly } = earlyPieces(view, slots.early, new Set(framed.keys()));
  const claim = view.claim;
  // A clause in a role is its stand-in word, written with the clause after the body (stand-in-roles.md#stand-in-words).
  // A noun every joined verb shares goes after the join, inside the verb list (verb-and-stance-joins.md#vp-clause-forms:
  // `[v-cooking | v-eat | v-and | d-popcorn]`), so it leaves its own slot.
  // A shared `/h/` adverb (`part: adverb`) is the claim detail its link names, written after the shared noun:
  // `[v-tell | v-pay | v-and | b-Azozon | h-intensity]`.
  const verbShared = view.links.filter((link) => link.kind === "verbShared");
  const sharedPart = verbShared.find((link) => link.values?.["part"] !== ROLE.adverb)?.values?.["part"];
  const shared = sharedPart as ClaimRole | undefined;
  const sharedAdverbs = new Set(verbShared.filter((link) => link.values?.["part"] === ROLE.adverb).flatMap((link) => link.details ?? []));
  // A bare named stand-in (`dorn`, `dorl`) goes right after the verb (terms-stand-in.ts): before it, the body would read
  // as a short reply (`zazozon vayebel dorn.`).
  const last = CLAIM_ROLES.filter((r) => r !== shared && claim.roles[r] && standIns.role(claim.roles[r]!, r));
  const bare = claim.verb ? CLAIM_ROLES.filter((r) => r !== shared && claim.roles[r] && !last.includes(r) && isBareStandIn(claim.roles[r]!, r, tables)) : [];
  const roles = CLAIM_ROLES.filter((r) => r !== shared && claim.roles[r] && !bare.includes(r) && !last.includes(r));
  // Framed roles keep the default slots, filled in the order their frames cover each other.
  const rank = ranks(view, framed);
  const inFrameOrder = roles.filter((r) => rank.has(r)).sort((a, b) => rank.get(a)! - rank.get(b)!);
  const placed = roles.map((r) => (rank.has(r) ? inFrameOrder.shift()! : r));
  // A verb that takes the following sentence as its content (stand-in-roles.md#speech-act-verbs) keeps it for after the body, the
  // claim's own verb or the one an in-clause hook puts beside it (`zalazun vehohel ul varn zazozon vowurol.`).
  let holdsSentence = false;
  const verbWords = (term: MeaningTerm): string => {
    const kept = standIns.trailing.length;
    const words = standIns.verb(term, tables);
    holdsSentence ||= standIns.trailing.length > kept;
    return words ?? verbTerm(term, tables, style);
  };
  const hosted = hostedStyle(style);
  const writers: DetailWriters = {
    phrase: (term, part, ending) => {
      const standIn = standIns.phrase(term, part);
      if (standIn !== undefined) return standIn;
      if (part === ROLE.subject || part === ROLE.object || part === ROLE.extraNoun) return roleTerm(term, part, ending, tables, style);
      if (part === ROLE.verb) return verbWords(term);
      if (part === ROLE.adjective) return predicateTerm(term, tables, style);
      if (part === HOSTED) return landmarkOf(term, tables, style, ending);
      throw noRule(`a hook hosting a /${frontText(part)}/ phrase`);
    },
    degree: (detail) => degreeLeaf(detail, "a claim", tables, hosted),
    endingOf: (term) => hostedEndings.get(term),
    restrictor: (frame) => restrictorOnHook(frame, tables),
    clause: (reading) => claimGloss(reading, tables),
  };
  // A blank that completes another word comes first together with that word (questions.md#fill-ask: `el bar`, `abam zar`),
  // as an asked adverb does (`yel thar zazozon vowurol`), and an adverb whose degree word is the blank
  // (digitless-exponents.md#how-big: `yel wrar hadurom zodozel veruvol`).
  // In a fill-ask question a number adverb on -r is the blank *how many times?* (digitless-exponents.md#how-big:
  // `yel hrar zodozel veruvol`), which the view keeps as a plain number under the force frame's `ask`.
  const askedNumber = (detail: MeaningDetail): boolean => !!style.fillAsk && detail.key === "lexReading:number" && !detail.hosted && detail.values["ending"] === ENDING.resume;
  const hostsBlank = (detail: MeaningDetail): boolean =>
    detail.hosted?.kind === "blank" || detail.values["ask"] === "fillAsk" || askedNumber(detail) || !!detail.details?.some((degree) => degree.hosted?.kind === "blank");
  // The *when?* blank (`yel har zahelan vowurol`, fill-ask-jobs.md#when) sits in the occasion place as a blank `/h/` word.
  const adverbOrBlank = (detail: MeaningDetail): string =>
    detail.key === "unit:adverb" && detail.hosted?.kind === "blank" ? unit([...graders(detail, tables), blankTerm(detail.hosted, ROLE.adverb, tables)]) : askedNumber(detail) ? askedHNumberLeaf(detail) : adverb(detail, tables, style);
  const placeAll = (some: readonly MeaningDetail[]) => placeDetails(some, adverbOrBlank, writers);
  // A restrictor writes its occasions right before it (frames-occasion.ts).
  // A forecast channel writes its grounds clause after its offset (grounds-offset.ts).
  const grounds = offsetGroundsDetails(view);
  const unshared = claim.details.filter((detail) => !sharedAdverbs.has(detail));
  // An extra-noun hook whose landmark brings in a new member over a framed role goes before the roles, so the order the
  // reader saw survives (clause.md#which-covers-which: `al bler zodozel vezuvel.`); after the verb, its member would
  // come under the role's. A hook whose member covers no role keeps its place after the verb, and so does one a framed
  // role covers, which no place before the roles can write (`zodozel al bler dar vayebel.`).
  const brings = (detail: MeaningDetail, index: number): boolean => detail.hosted !== undefined && view.frames[index]?.hosted === detail.hosted;
  const coversRole = (detail: MeaningDetail): boolean =>
    detail.key === "hookJob:extraNoun" &&
    view.order.some((pair) => brings(detail, pair.over) && framed.has(pair.under)) &&
    !view.order.some((pair) => brings(detail, pair.under) && framed.has(pair.over));
  const plain = unshared.filter((detail) => !hostsBlank(detail) && !occasions.has(detail) && !grounds.includes(detail));
  const details = placeAll(plain.filter((detail) => !coversRole(detail)));
  const covering = placeAll(plain.filter(coversRole));
  const coveringFront = [...covering.lead, ...covering.before, ...[...covering.attached.values()].flat(), ...covering.after, ...covering.hinges];
  // A frame's own adverb (a loan adverb, frames-span.ts) goes with the claim's adverbs, and moves as they do.
  details.before.push(...slots.detailsBefore);
  const asked = placeAll(unshared.filter(hostsBlank));
  const askedFirst = [...asked.lead, ...asked.before, ...[...asked.attached.values()].flat(), ...asked.after, ...asked.hinges];
  // A range or in-clause hook and its second phrase go right after the first (ranges.md#ranges).
  const withAttached = (part: LeafFront, piece: string): string[] => {
    const attached = details.attached.get(part) ?? [];
    details.attached.delete(part);
    // A named hook makes A, the hook and B one name (in-clause-hooks.md#in-clause: `NAME[d-tea | instead | d-coffee]`).
    if (details.named.has(part)) return [`NAME[${[piece, ...attached].join(" | ")}]`];
    return [piece, ...attached];
  };
  // A later free-standing mark is copied onto each term after it (tone-marks.md#showing-your-tone); each written term
  // records the mark it carries, and the mark is written once, before the first.
  const restMarks = new Map<string, string>();
  const carrying = (term: MeaningTerm | undefined, piece: string): string => {
    const mark = term && "frames" in term ? toneMark(term.frames, "rest") : undefined;
    if (mark && (restMarks.get(piece) ?? mark) !== mark) throw noRule("two words written alike under different tone marks");
    if (mark) restMarks.set(piece, mark);
    // A word's own mark replaces a free-standing one on it, so the word may stand inside that mark's reach.
    else if (term && "frames" in term && (toneMark(term.frames, "word") ?? toneMark(term.frames, "span"))) restMarks.set(piece, OWN_MARK);
    return piece;
  };
  // Whether the subject's phrase ends in a plain noun or count, which makes a minus number predicate right after it a
  // fraction (measures-and-percent.md#fractions: `zodozel grugel`), with a verb or with none.
  let fractionNext = false;
  const piece = (r: ClaimRole): string[] => {
    const term = claim.roles[r]!;
    const standIn = standIns.phrase(term, r);
    // A range on the noun's count follows its phrase (terms-range.ts: `[z-dog | g-three] | through | g-five`).
    const ranges = standIn === undefined ? attempt(term.kind, () => liftRanges(term, writers), { pieces: [PLACEHOLDER], titled: false }) : { pieces: [], titled: false };
    // A lone subject with no verb: a `/ɡ/` word after it is the predicate (predication.md#property-is-adj). Before one, a
    // hosting relation word goes before the noun as `gl-` (longer-chains.md#complex-chaining: `glorel blazozon zagayul gorel
    // blebayol`); when the subject is the whole body, its plain adjectives do (left-bound-adjectives.md#left-bound-adjectives:
    // `glonumul zodozel`). A list's join comes after each of its nouns, so its adjectives stay after them (joins.md#right-close:
    // `zodozel gerulol zogozel zal`).
    const lone = r === ROLE.subject && !claim.verb && Object.keys(claim.roles).length === 1;
    const whole = lone && term.kind !== "list" && !claim.predicate.length && !claim.details.length;
    const termStyle = lone && claim.predicate.length ? { ...style, beforeG: true } : whole ? { ...style, adjsBefore: true } : style;
    // Read before the term is written, which takes its tag.
    if (r === ROLE.subject && claim.predicate.length && standIn === undefined) fractionNext = endsBeforeFraction(term, endings.get(r), termStyle);
    return afterPhrase(withAttached(r, carrying(term, standIn ?? roleTerm(term, r, endings.get(r), tables, termStyle))), ranges);
  };
  // The roles written before the verb, and their pieces; `backRoles` below are the ones after it.
  const frontRoles = placed.filter((_, i) => roles[i] !== ROLE.extraNoun);
  const groups = frontRoles.map(piece);
  // A same-role hook between two `/ɡ/` words goes right after the first (hooks.md#rather): the predicate, or with none,
  // the last noun before the verb whose own `/ɡ/` word ends it, an adjective or a number (`[d-cat-x | g-five] |
  // including | g-plus-infinity`).
  const gAfter = (pieces: string[]): string[] => [...pieces.slice(0, -1), ...withAttached(ROLE.adjective, pieces.at(-1)!)];
  if (details.attached.has(ROLE.adjective) && !claim.predicate.length) {
    const own = groups.map((pieces) => endsInG(pieces.at(-1))).lastIndexOf(true);
    if (own >= 0) groups[own] = gAfter(groups[own]!);
  }
  // An object every joined verb shares, read before the subject rather than after the join (no verbShared link), stays
  // there (verb-and-stance-joins.md#vp-clause-forms: `dabedal zazozon vugudol vozedal val`); between the subject and the
  // join it would be the first verb's own. A list of one verb has no other verb to share it, so its roles keep their order.
  if (claim.verb?.kind === "list" && claim.verb.members.length > 1 && shared === undefined) {
    const [d, z] = [frontRoles.indexOf(ROLE.object), frontRoles.indexOf(ROLE.subject)];
    if (d > z && z >= 0) {
      groups.splice(z, 0, ...groups.splice(d, 1));
      frontRoles.splice(z, 0, ...frontRoles.splice(d, 1));
    }
  }
  // A span hook on -n names the whole verbless clause from the part it titles (details-range.ts): that part's first
  // written word starts the name, which the predicate ends.
  const clauseName = details.clauseName;
  const nameStart = clauseName === undefined ? undefined : groups[frontRoles.indexOf(clauseName as ClaimRole)]?.[0];
  if (clauseName !== undefined && (nameStart === undefined || claim.verb || !claim.predicate.length)) throw noRule(`a span hook on -n that names a whole clause from a /${frontText(clauseName)}/ part`);
  const barePieces = bare.flatMap(piece);
  const backRoles = placed.filter((_, i) => roles[i] === ROLE.extraNoun);
  const backGroups = backRoles.map(piece);
  // A bare restrictor whose occasions are the list's shared words ends the list's bracket (frames-occasion.ts).
  const withShared = (words: string): string => {
    if (shared === undefined && !sharedAdverbs.size && !slots.listRestrictors.length) return words;
    if ((shared !== undefined && !claim.roles[shared]) || !words.endsWith("]")) throw noRule(`a verbShared link on a /${frontText(shared ?? ROLE.adverb)}/ part the verb list does not take`);
    const adverbs = [...sharedAdverbs].map((detail) => attempt(detail.key, () => adverb(detail, tables, style), PLACEHOLDER));
    return `${words.slice(0, -1)} | ${[...(shared === undefined ? [] : piece(shared)), ...adverbs, ...slots.listRestrictors].join(" | ")}]`;
  };
  const verb = claim.verb ? withAttached(ROLE.verb, carrying(claim.verb, withShared(verbWords(claim.verb)))) : [];
  // Each act's default order (speech-moves.md#act-word-order): a question puts its verb second, a command first, and
  // the receiver stays right after the verb; a statement or prohibition keeps the verb late.
  const actOrdered = verb.length ? actOrder(acts.filter((act) => acts.length > 1 || !isStatementAct(act, tables)), tables) : "statement";
  // A fill-ask puts its blank first and the rest in statement order (questions.md#fill-ask), whichever role it asks
  // for (`yel bar zazozon vezuyol`), and with a noun it is joined to (`yel dodozel dar zazozon vayebel`: the list's
  // join on -r is the blank, lists.ts); several blanks all come first (questions.md#fill-all), in role order.
  const asksRole = (r: ClaimRole): boolean => {
    const term = claim.roles[r]!;
    return term.kind === "blank" || (!!style.fillAsk && term.kind === "list" && (term.values?.["ending"] === ENDING.resume || term.parts.some((part) => part.values?.["ending"] === ENDING.resume)));
  };
  const blankRoles = [...frontRoles, ...backRoles].some(asksRole);
  // A predicate whose degree word is the blank is asked as a blank predicate is (digitless-exponents.md#how-big: `yel wrar gelazem zodozel`).
  const askedPredicate = (term: MeaningTerm): boolean =>
    term.kind === "blank" || ("details" in term && !!term.details?.some((d) => d.details?.some((degree) => degree.hosted?.kind === "blank")));
  // A verb that is the blank is asked as a blank role is, first in the body (questions.md#fill-ask: `yel var zazozon`);
  // a command's blank verb keeps its place.
  const blankVerb = claim.verb?.kind === "blank";
  const blankFirst = actOrdered !== "command" && (askedFirst.length > 0 || blankRoles || blankVerb || claim.predicate.some(askedPredicate));
  const order = blankFirst ? "statement" : actOrdered;
  // The predicate follows the subject when no word is written between them: with no verb, nothing from `framedEarly` to
  // `verb` (body-order.ts); with one, the subject's group ends the roles before it and takes the predicate (below).
  const nextToSubject =
    fractionNext && !blankFirst && (claim.verb ? order === "statement" && frontRoles.at(-1) === ROLE.subject : !claim.details.length && !slots.detailsBefore.length && !framedEarly.length && !late.length);
  // A predicate after a plain count predicate is a fraction too (measures-and-percent.md#fractions: `grabal grugel`), as
  // the reader takes it (`isCountBefore`, morph-gloss.ts).
  const written = claim.predicate.map((term, at) => carrying(term, predicateTerm(term, tables, style, at === 0 ? nextToSubject : isCountPredicate(claim.predicate[at - 1]!))));
  const predicate = written.length && details.attached.has(ROLE.adjective) ? gAfter(written) : written;
  // With a verb, a fraction predicate stays right after the subject's phrase, before the verb, where the glosser reads it
  // (`endsBeforeFraction`); after the verb it would be a plain minus number.
  if (claim.verb && nextToSubject && isFractionPredicate(claim.predicate[0]!)) groups.at(-1)!.push(...predicate.splice(0));
  // The blank roles' pieces, taken out of the places their roles have in a statement.
  const takeBlanks = (pieces: string[][], of: readonly ClaimRole[]): string[] => {
    const taken = pieces.filter((_, i) => asksRole(of[i]!));
    pieces.splice(0, pieces.length, ...pieces.filter((_, i) => !asksRole(of[i]!)));
    return taken.flat();
  };
  const blankLead = blankFirst && (blankRoles || blankVerb) ? [...(blankVerb ? verb.splice(0) : []), ...takeBlanks(groups, frontRoles), ...takeBlanks(backGroups, backRoles)] : [];
  const questionLead = order === "question" ? (groups.shift() ?? []) : [];
  const before = groups.flat();
  const after = [...barePieces, ...backGroups.flat()];
  const blankPredicate = blankFirst && !blankRoles && !blankVerb ? predicate.splice(0) : [];
  // With no predicate and no noun that a `/ɡ/` word ends, the hook pairs with the number an extra noun's landmark ends
  // in, right after that extra noun (`[in | [bl-room | g-_3]] | including | g-_5`).
  for (const list of [details.lead, details.after]) {
    const at = details.attached.has(ROLE.adjective) ? list.map(endsInG).lastIndexOf(true) : -1;
    if (at >= 0) list.splice(at, 1, ...withAttached(ROLE.adjective, list[at]!));
  }
  if (details.attached.size) throw noRule(`a hook after a /${[...details.attached.keys()][0]}/ part the claim does not have`);
  if (tags.size) throw noRule("a tag on a term the claim does not write in a role");
  standIns.skipUnwritten();
  // A claim's adverb on a verb list goes before the subject, where it covers every joined verb; between the subject and
  // the join it would be the first verb's own (verb-and-stance-joins.md#vp-clause-forms: `h_15,30 zazozon vowurol veruvol val`).
  // A list of one verb (`vowurol vul`, a denied verb with its shared hinge) has no other verb to cover, so its adverbs keep
  // their place after the subject.
  const verbListFront = order === "statement" && claim.verb?.kind === "list" && claim.verb.members.length > 1 && claim.roles.subject && before.length ? details.before : [];
  const front = [...coveringFront, ...verbListFront];
  const core: Partial<Record<BodyPosition, readonly string[]>> = { askedFirst, blankPredicate, standInClause: standIns.trailing };
  // A fill-ask's blank roles and blank verb go where the fill-ask row places them (`ask.fillAsk`); with none, the position is a
  // question's first role group (speech-moves.md#act-word-order), which no row places.
  if (blankLead.length) placeAt(core, BODY_POSITIONS, ["ask.fillAsk"], blankLead);
  // The person told goes before a speech-act verb that holds its sentence: the sentence starts right after the verb, at
  // the stand-in clause's position (stand-in-roles.md#speech-act-verbs; the row `standInVerbRecipient`), in every act's
  // order. So the roles go in the last role position before the verb: the subject's and object's in a statement, the
  // lead in the verb-first order (`yel zazozon balazun varn zalazun vehohel.`), where the others come after the verb.
  const toldFirst = holdsSentence && order !== "statement";
  core.lead ??= toldFirst ? [...questionLead, ...before, ...after] : questionLead;
  // The roles before the verb (the subject's and object's rows name one position: they are one group), the verb, the
  // predicate and the roles after it go where their rows place them.
  placeAt(core, BODY_POSITIONS, ["sentence.unit.subjectCoord", "sentence.unit.objectCoord"], toldFirst ? [] : holdsSentence ? [...before, ...after] : before);
  placeAt(core, BODY_POSITIONS, ["sentence.unit.vpCoord"], verb);
  placeAt(core, BODY_POSITIONS, ["sentence.unit.predicate"], predicate);
  placeAt(core, BODY_POSITIONS, ["sentence.unit.extraNounCoord"], holdsSentence ? [] : after);
  const context: BodyContext = { slots, said, early, framedEarly, late, hinges, says, details: verbListFront.length ? { ...details, before: [] } : details, front, asked, writers, carrying, restMarks, withAttached, order };
  const fill = (position: BodyPosition): readonly string[] => {
    const filled = core[position] ?? bodyPieceTable()[position]?.(context);
    if (!filled) throw new Error(`bodyPieces: no core value or piece for the body position ${position}`);
    return filled;
  };
  // A question or command (a verb, so `lead`, `verb` and `after` are not all empty) takes the verb-first order.
  // A verb list's item ends at its verb (verb-and-stance-joins.md#vp-clause-forms: `[b-Ahelan | v-tell]`).
  const itemOrder = (): readonly BodyPosition[] => {
    const rest = STATEMENT_ORDER.filter((position) => position !== "verb");
    const at = rest.indexOf("detailsAfter") + 1;
    return [...rest.slice(0, at), "verb", ...rest.slice(at)];
  };
  const positions = order === "statement" ? (style.item ? itemOrder() : STATEMENT_ORDER) : VERB_FIRST_ORDER;
  const clauseAt = positions.indexOf("standInClause");
  // Each position with its words, in order, so `realize` can move a word that reads back otherwise (placement.ts).
  const filled: FilledPosition[] = positions.slice(0, clauseAt).map((position) => [position, fill(position)]);
  if (nameStart !== undefined) nameClause(filled, nameStart, predicate.at(-1)!, restMarks);
  const body = filled.flatMap(([, words]) => words);
  standIns.check(body);
  filled.push(...positions.slice(clauseAt).map((position): FilledPosition => [position, fill(position)]));
  return { body: filled.flatMap(([, words]) => words), restMarks, filled };
}

/**
 * The words from `first` through `last` as one name over the whole clause (a span hook on -n, details-range.ts:
 * `NAME[[z-Azozon | g-tired] | taking-turns | g-sleepy]`), in the position that holds `first`; the positions after it
 * that held the rest are left empty.
 */
function nameClause(filled: FilledPosition[], first: string, last: string, restMarks: ReadonlyMap<string, string>): void {
  const words = filled.flatMap(([position, placed], at) => placed.map((word) => ({ word, at, position })));
  const start = words.findIndex((entry) => entry.word === first);
  const end = words.map((entry) => entry.word === last && entry.position === "predicate").lastIndexOf(true);
  if (start < 0 || end < start) throw noRule("a span hook on -n whose clause name has no titled part before its predicate");
  const named = words.slice(start, end + 1);
  if (named.some((entry) => restMarks.has(entry.word))) throw noRule("a copied tone mark inside a span hook's clause name");
  const name = `NAME[${named.map((entry) => entry.word).join(" | ")}]`;
  const kept = [...words.slice(0, start), { word: name, at: words[start]!.at }, ...words.slice(end + 1)];
  filled.splice(0, filled.length, ...filled.map(([position], at): FilledPosition => [position, kept.filter((entry) => entry.at === at).map((entry) => entry.word)]));
}

/**
 * The opening words and the body as one gloss with their tone marks (tone-marks.md#showing-your-tone): the calls and
 * reactions first, a discourse hook right before the first act word (firm-soft.md#firm-or-soft-act), then the act words
 * and polar words, the sentence's `/x/` word (a sentence linker, sentence-linkers.md#sentence-linkers, or a topic word, topic.md#topic); a sentence mark after the opening `/y/` words that lead, which it would color for no reading, as `yel ? zazozon vowurol.` writes it (a mark after only `/y/` words colors the whole body, as one at the start does: the parser's `initial`), and each copied mark before the first piece that carries it.
 */
function toneMarked(slots: FrameSlots, said: LinkWords, body: readonly string[], restMarks: ReadonlyMap<string, string>): string {
  const { sentenceMark } = slots;
  const pieces = openingPieces(slots, said, body);
  if (!sentenceMark) return withRestMarks(pieces.all, restMarks).join(" | ");
  const lead = pieces.all.slice(0, pieces.lead);
  if (lead.some((piece) => restMarks.has(piece))) throw noRule("a copied tone mark on an opening /y/ word before a sentence mark");
  return [...lead, sentenceMark, ...withRestMarks(pieces.all.slice(pieces.lead), restMarks)].join(" | ");
}

/** The opening `/y/` positions: the calls and reactions, the act words, the polar words. */
const Y_POSITIONS: ReadonlySet<OpeningPosition> = new Set(["opening", "actWords", "polar"]);

/** The opening words and the body in their order, and how many of them are the `/y/` words that lead. */
function openingPieces(slots: FrameSlots, said: LinkWords, body: readonly string[]): { all: string[]; lead: number } {
  const { opening, actWords } = slots;
  const { front, polar, linkers } = said;
  const words: Partial<Record<OpeningPosition, readonly string[]>> = { polar, linker: linkers, body };
  // The calls and reactions, the discourse hook and the act words go where their rows place them.
  placeAt(words, OPENING_POSITIONS, ["sentence.leftEdge.turnWord", "sentence.leftEdge.reaction"], opening);
  placeAt(words, OPENING_POSITIONS, ["sentence.leftEdge.Hook"], front);
  placeAt(words, OPENING_POSITIONS, ["sentence.leftEdge.Force"], actWords);
  const all = OPENING_ORDER.flatMap((position) => words[position] ?? []);
  if (!all.length) throw noRule("an empty claim");
  let lead = 0;
  for (const position of OPENING_ORDER) {
    const placed = words[position] ?? [];
    if (!placed.length) continue;
    if (!Y_POSITIONS.has(position)) break;
    lead += placed.length;
  }
  return { all, lead };
}

/**
 * A reading's whole morph gloss (act words, the clause in default order, its details and tags), or throws
 * {@link Unrealized}. The stages run in the order a part's gap is found in: the stance list, the links, the clause
 * frames, the stance words, the body, then the tone marks.
 */
export function claimGloss(view: MeaningReading, tables: ClassifyTables, style: ListStyle = { standalone: true }): string {
  const { slots, said, body, restMarks } = claimLayout(view, tables, style);
  return toneMarked(slots, said, body, restMarks);
}

/**
 * The reading's gloss with one body word moved to the next position `PLACEMENT_FALLBACKS` allows for its own
 * (placement.ts), each distinct one once, in the order `realize` tries them when its line reads back otherwise; none
 * for a clause join.
 */
export function movedGlosses(view: MeaningReading, tables: ClassifyTables, style: ListStyle = { standalone: true }): string[] {
  const { slots, said, restMarks, filled } = claimLayout(view, tables, style);
  return [...new Set(movedBodies(filled).map((body) => toneMarked(slots, said, body, restMarks)))];
}

/**
 * The reading with each hook between two phrases that a list holds (`zual godozel ul zazozon`, hooks.md#except-ul) as the
 * claim's own, since it is written after the list's phrase, as every such hook is (details-range.ts).
 */
function hooksOut(view: MeaningReading): MeaningReading {
  const isBetween = (detail: MeaningDetail): boolean => detail.key === "hookJob:clause";
  const roles = Object.values(view.claim.roles);
  const hooks = roles.flatMap((term) => (term?.kind === "list" ? (term.sharedDetails ?? []).filter(isBetween) : []));
  if (!hooks.length) return view;
  const moved = new Map<MeaningTerm, MeaningTerm>();
  const without = <T extends MeaningTerm>(term: T): T => {
    if (term.kind !== "list" || !term.sharedDetails?.some(isBetween)) return term;
    const known = moved.get(term);
    if (known) return known as T;
    const rest = (details: readonly MeaningDetail[] = []): MeaningDetail[] => details.filter((detail) => !isBetween(detail));
    const out = { ...term, sharedDetails: rest(term.sharedDetails), parts: term.parts.map((part) => (part.shared ? { ...part, shared: rest(part.shared) } : part)) };
    moved.set(term, out);
    return out;
  };
  const claim = { ...view.claim, roles: Object.fromEntries(Object.entries(view.claim.roles).map(([role, term]) => [role, without(term)])), details: [...view.claim.details, ...hooks] };
  return { ...view, claim, frames: view.frames.map((frame) => (frame.hosted ? { ...frame, hosted: without(frame.hosted) } : frame)) };
}

/** {@link claimGloss}'s stages up to the tone marks: the frame slots, the link words, the body and its filled positions. */
function claimLayout(read: MeaningReading, tables: ClassifyTables, style: ListStyle): { slots: FrameSlots; said: LinkWords; body: readonly string[]; restMarks: Map<string, string>; filled: readonly FilledPosition[] } {
  let view = hooksOut(read);
  // The same word as a quality (can-and-cant.md#can-xa): a claim's one quality with *can* on it is written as the verb
  // with the vowel (`zazozon gozuyexal.` as `zazozon vozuyexal.`), the form the ability row prefers (`verbWord`).
  const can = view.claim.verb ? undefined : qualityCan(view.claim.predicate);
  if (can) view = { ...view, claim: { ...view.claim, verb: can, predicate: [] } };
  // The tags and the fill-ask hold for every word of the claim, so the style has them before the first word is written.
  const named = assignedTags(view.links);
  if (named.tags.size) style = { ...style, tags: named.tags };
  // A join on -r in a fill-ask question is the member asked for (fill-ask-roles.md#fill-ask-vowels-and-how-many-items-you-list).
  if (view.frames.some((frame) => frame.key === "edge:force" && frame.values["ask"] === "fillAsk")) style = { ...style, fillAsk: true };
  const listClauses: ClauseTerm[] = [];
  // The stand-in words are made after the links, whose list style writes their clauses, so the stance list, written
  // first, finds none: a clause it holds is written as no stand-in word, or a gap.
  let standIns: StandInWords | undefined;
  const slots = frameSlots(view, tables, listClauses, hostedWriters(() => (view.claim.clauses ? undefined : standIns), tables, style));
  // A list's shared hook writes its landmark on the ending its new-member frame records (`zual ul banaham`), which the
  // clause frames fill in below.
  style = { ...style, hostedEndings: slots.hostedEndings };
  const said = linkWords(view, tables, named, style);
  // The stand-in words, made before the clause frames so a hooked restrictor's clause landmark
  // (hooked-joins.md#hooked-joins-clause) and a zone's grounds (contrary-to.md#channel-zone) are one, and before the
  // stance words so a channel's grounds (evidentiality.md#evidence-clause) is one. A clause join's members write no
  // clause after the body, so its writers write none.
  const words = standInWords(view, (reading) => claimGloss(reading, tables, said.style), tables);
  standIns = words;
  clauseFrames(slots);
  const late = placeStanceWords(slots);
  // A clause join is its members with its join words between them, after the opening words (joins.md#clause-joins).
  const joined = view.claim.clauses && attempt("claim", () => joinedBody(view, slots, late, said.resumes, (reading) => claimGloss(reading, tables)), [PLACEHOLDER]);
  const { body, restMarks, filled } = joined ? { body: joined, restMarks: new Map<string, string>(), filled: [] } : bodyPieces(slots, said, late, listClauses, words);
  return { slots, said, body, restMarks, filled };
}

