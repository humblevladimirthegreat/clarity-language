/**
 * Hooks and relations for the realizer: a claim detail that hosts a phrase.
 * A range (ranges.md#ranges) and an in-clause hook (in-clause-hooks.md#in-clause) sit between two phrases of one kind,
 * right after the first; an extra-noun hook (extra-noun-hooks.md) is its hook and a `/b/` landmark, an extra noun after
 * the verb; a hosted relation (relations.md, locative-relations.md) is its `/h/` word and a `bl-` landmark, an adverb
 * before the verb. A hook's label is written from the reader's `values.series` and `values.ending`; a relation's from
 * its `values.gloss`.
 */
import { ENDING, isEnding } from "../parse/ending-jobs.js";
import type { ClassifyTables } from "../parse/classify.js";
import { hookCodeKeyed } from "../parse/word-codes.js";
import type { FormInventory } from "../forms/inventory.js";
import { namedInPackage, spanHookGloss } from "../parse/morph-gloss-labels.js";
import { extraNoun, hookInClause } from "../parse/morph-gloss-tables.js";
import type { MeaningDetail, MeaningFrame, MeaningReading, MeaningTerm } from "./meaning.js";
import { attempt, PLACEHOLDER, Unrealized } from "./gaps.js";
import { viewEndingCode, type Ending, type WordEnding, hostedUnit } from "./words.js";
import { coversLater } from "./frames-order.js";
import type { FrameSlots, HostedWriters } from "./frames.js";
import { tableOf } from "./entries.js";
import { DETAIL_ENTRIES } from "./tables.generated.js";
import { besideHost, preferOf } from "./rows.js";
import { sayGloss } from "./frames-say.js";
import { stanceWordGloss } from "./frames-stance.js";
import { ROLE } from "../parse/role-jobs.js";
import { frontLeaf, HOSTED, type LeafFront } from "../parse/leaf-front.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/**
 * Each range hook's label by its spelling (vowels and ending) in an inventory, for `hookWord`: the glosser's own table
 * (`spanHookGloss`), so the realizer writes what the glosser writes (-m `.approx`, -n `.named`, -r `some.`).
 */
export const spanLabels = spanHookGloss;

/** Each in-clause hook's label by its spelling in an inventory (`parser.HOOK_IN_CLAUSE`), for `hookWord`: the glosser's `hookInClause`. */
export const inClauseLabels = hookInClause;

/** Each extra-noun hook's label by its spelling in a given inventory, the parser's table; `built.ts` reuses it for hook prefixes. */
export { extraNoun };

/** What writes a detail's parts: a hosted phrase under its role letter, a hook's degree word, a landmark's ending. */
export type DetailWriters = {
  /** A hosted phrase under `part` (`z`, `d`, `b`, `v`), on `ending` where it brings in a new member. */
  phrase: (term: MeaningTerm, part: LeafFront, ending: Ending | undefined) => string;
  degree: (detail: MeaningDetail) => string;
  /** The ending a hosted term's new-member frame records. */
  endingOf: (term: MeaningTerm) => Ending | undefined;
  /** A restrictor on the next word (restrictors.md#on-the-following-adjective-w), right before a hook (`[w-never | in]`). */
  restrictor?: (frame: MeaningFrame) => string;
  /** A whole sentence a detail holds (an aside, spans.md#pos), written as a reading of its own. */
  clause?: (reading: MeaningReading) => string;
};

/**
 * Where the claim's details go: `lead` after the subject and object, `before` right before the verb (adverbs,
 * relations), `after` it (extra nouns), `attached` right after a part, or `hinges` after the outcome, before the
 * frame hinges (time hinges, details-hinge.ts). `named` holds the parts whose piece and attached words are one name;
 * `clauseName`, the part a name over the whole verbless clause starts at (a span hook on -n, details-range.ts), which
 * the body writes as one name from that part's piece through the predicate (claim.ts).
 */
export type PlacedDetails = { lead: string[]; before: string[]; after: string[]; attached: Map<LeafFront, string[]>; hinges: string[]; named: Set<LeafFront>; clauseName?: LeafFront };

/**
 * What a detail family's realizer writes with: the detail writers, a hosted term as a `bl-` landmark, a plain adverb's
 * word, and the extra-noun hooks so far, grouped (a *from X to Y* pair is one group), which `placeDetails` splits
 * around the verb once every detail is placed.
 */
export type DetailContext = DetailWriters & {
  landmark: (term: MeaningTerm) => string;
  adverb: (detail: MeaningDetail) => string;
  extraNouns: string[][];
  /** The tables' inventory, which labels a range or in-clause hook by its spelling (`spanLabels`, `inClauseLabels`). */
  inventory: FormInventory;
};

/**
 * Writes one claim detail of its kind into the placed details: true when it wrote it, false when it has no rule for it,
 * which files the detail as a `noRule` gap.
 */
export type DetailRealizer = (detail: MeaningDetail, out: PlacedDetails, context: DetailContext) => boolean;

/** Each details position (body-details.ts) by the list of the placed details that fills it. */
const DETAIL_LISTS: Readonly<Record<string, "lead" | "before" | "after" | "hinges">> = {
  detailsLead: "lead",
  detailsBefore: "before",
  detailsAfter: "after",
  detailHinges: "hinges",
};

/**
 * The list of `out` a detail goes into: the one that fills the body position its row's `preferSlot` names (row `id`),
 * or with `afterFirstPhrase` the words attached right after `part`.
 */
export function detailsAt(out: PlacedDetails, id: string, part?: LeafFront): string[] {
  const slot = preferOf(id).preferSlot;
  if (slot === "afterFirstPhrase" && part) return out.attached.get(part) ?? out.attached.set(part, []).get(part)!;
  const list = slot ? DETAIL_LISTS[slot] : undefined;
  if (!list) throw new Error(`realizer rows: ${id} places its detail at ${slot ?? "no position"}, which no details list fills`);
  return out[list];
}

let detailTable: Readonly<Partial<Record<string, DetailRealizer>>> | undefined;

/**
 * Each detail family (the detail's `kind`) with a realizer of its own file, by that realizer: the `detailEntry`
 * constants, from the generated list. Built on first use, as `frameRealizers` (frames.ts) is.
 */
export function detailRealizers(): Readonly<Partial<Record<string, DetailRealizer>>> {
  return (detailTable ??= tableOf(DETAIL_ENTRIES));
}

export const unit = (pieces: string[]): string => (pieces.length === 1 ? pieces[0]! : `[${pieces.join(" | ")}]`);

/** A same-role word's form suffix by its ending (same-role-words.md): closed on -l, open on -m, named on -n. */
const SAME_ROLE_SUFFIX: Readonly<Partial<Record<WordEnding, string>>> = { [ENDING.concrete]: ".closed", [ENDING.abstract]: ".open", [ENDING.named]: ".named" };

/** A same-role word's label: its own sense with its ending's suffix; an ending with no suffix throws. */
function sameRoleLabel(gloss: string, ending: string | undefined): string {
  const suffix = isEnding(ending) ? SAME_ROLE_SUFFIX[ending] : undefined;
  if (suffix === undefined) throw noRule(`a same-role word ${gloss} on -${ending ?? "(no ending)"}`);
  return `${gloss}${suffix}`;
}

/**
 * A hook's label by its job, with its degree words before it (in-clause-hooks.md#hook-w). The reader gives a hook's
 * `series` and `ending` as its code (`readHookMembers`, src/parse/word.ts), so `table` is keyed by code (`hookCodeKeyed`).
 */
export function hookWord(detail: MeaningDetail, table: Readonly<Record<string, string>>, writers: DetailWriters): string {
  const { series, ending, gloss } = detail.values;
  // A same-role word (same-role-words.md) glosses by its own sense, closed on -l and open on -m.
  const label = gloss ? sameRoleLabel(gloss, ending) : table[`${series ?? "?"}${ending === undefined ? "?" : viewEndingCode(ending)}`];
  if (!label) throw noRule(`${detail.key} on the hook ${series ?? "?"}${ending ?? "?"}`);
  const degrees = (detail.details ?? []).map((d) => {
    if (d.key !== "slot:nextDescriber") throw noRule(`${d.key} on ${detail.key}`);
    return writers.degree(d);
  });
  // A restrictor on the hook (in-clause-hooks.md: `zuvayal wal ul zazozon`) after its degree words, on the side of the
  // hook its row places it (`sentence.hookUnit.W`: right before it).
  const restrictors = hookRestrictors(detail).map((frame) => {
    if (!writers.restrictor) throw noRule(`${detail.key} with its own frame`);
    return writers.restrictor(frame);
  });
  return unit([...degrees, ...besideHost("sentence.hookUnit.W", [label], restrictors)]);
}

/**
 * A hook on **-n** right inside the `NAME[…]` it makes (proper-names.md#titled-phrases: `NAME[z-Azozon | through |
 * z-Ahelan]`): its `hookWord`, the package carrying a lone label's `.named` (`namedInPackage`), as the glosser writes
 * it; a hook bracketed with its degree words or restrictor keeps its own (`[w-never | taking-turns.named]`).
 */
export function titledHookWord(detail: MeaningDetail, table: Readonly<Record<string, string>>, writers: DetailWriters): string {
  const word = hookWord(detail, table, writers);
  return word.startsWith("[") ? word : namedInPackage(word);
}

/**
 * A hook's own restrictor frames (`lexReading:restrictor:nextDescriber`), each plain or covering only the hosted phrase's new-member
 * frame, which the phrase writes; any other frame is a gap.
 */
function hookRestrictors(detail: MeaningDetail): MeaningFrame[] {
  const frames = detail.frames ?? [];
  const plain = (frame: MeaningFrame): boolean =>
    frame.key === "lexReading:restrictor:nextDescriber" && !frame.party && !frame.content && !frame.hosted && !frame.details?.length && !frame.occasions?.length &&
    (frame.inner ?? []).every((inner) => inner.key === "slot:newMember" && inner.hosted === detail.hosted && !inner.inner?.length);
  if (frames.length > 1 || !frames.every(plain)) throw noRule(`${detail.key} with its own frame`);
  return [...frames];
}

/** A detail's hosted term, or a gap: a hook with nothing hosted, or one with its own frame. */
export function hostedOf(detail: MeaningDetail): MeaningTerm {
  if (!detail.hosted) throw noRule(`${detail.key} with no hosted phrase`);
  if (detail.content) throw noRule(`${detail.key} with its own frame`);
  if (detail.frames?.length) hookRestrictors(detail);
  return detail.hosted;
}

/** A landmark as a `bl-` word, the letter of a word that completes the one before it (relations.md). */
export function landmark(term: MeaningTerm, writers: DetailWriters): string {
  // A list landmark's members are each a `bl-` word, its join a `b-` word (locative-relations.md: `[bl-train | bl-station | b-and]`).
  if (term.kind === "list") return writers.phrase(term, HOSTED, writers.endingOf(term));
  return hostedUnit(writers.phrase(term, ROLE.extraNoun, writers.endingOf(term)));
}

/**
 * The claim's details, placed, each by its kind's entry: a plain adverb by `adverb` (details-adverb.ts), a relation
 * before the verb (details-relation.ts), an extra-noun hook after it (details-place.ts), and a range or in-clause hook
 * right after the part whose letter its hosted phrase shares (details-range.ts).
 */
export function placeDetails(details: readonly MeaningDetail[], adverb: (detail: MeaningDetail) => string, writers: DetailWriters, inventory: FormInventory): PlacedDetails {
  const out: PlacedDetails = { lead: [], before: [], after: [], attached: new Map(), hinges: [], named: new Set() };
  const extraNouns: string[][] = [];
  const context: DetailContext = { ...writers, landmark: (term) => landmark(term, writers), adverb, extraNouns, inventory };
  // Each detail goes to its kind's entry (details-*.ts); a kind with no entry, or an entry with no rule for its key, is a gap.
  const place = (detail: MeaningDetail): void => {
    const realizer = detailRealizers()[detail.kind];
    if (!realizer || !realizer(detail, out, context)) throw noRule(`claim detail ${detail.key}`);
  };
  for (const detail of details) if (!attempt(detail.key, () => (place(detail), true), false)) out.before.push(PLACEHOLDER);
  // A hook right after a landmark describes that landmark (ranges.md#ranges), so two extra nouns sit apart: the first
  // before the verb, the second after it.
  if (extraNouns.length > 2) throw noRule("more than two extra-noun hooks");
  if (extraNouns.length === 2) out.lead.push(...extraNouns.shift()!);
  detailsAt(out, "sentence.hookUnit.ExtraNoun").push(...(extraNouns[0] ?? []));
  return out;
}

/**
 * A contrary-to zone (contrary-to.md#contrary-to-stance): `uom` and the stance words it holds, which the reader keeps
 * as the frame's inner frames, in order, a held one on its holder's seam (`[contrary-to | th-CLUES-Alazun |
 * th-plan-itinerary]`, contrary-to.md#contrary-to-stance), or the say word it holds (contrary-to.md#contrary-to-say).
 */
export function zoneGloss(frame: MeaningFrame, tables: ClassifyTables, writers: HostedWriters): string | undefined {
  if (frame.key !== "hookJob:zone") return undefined;
  const label = hookCodeKeyed(extraNoun(tables.inventory), tables.inventory)[`${frame.values["series"] ?? "?"}${frame.values["ending"] === undefined ? "?" : viewEndingCode(frame.values["ending"])}`];
  const inner = frame.inner ?? [];
  if (!label || frame.party || frame.content || frame.hosted || frame.details?.length || !inner.length) throw noRule("a zone that is not one stance");
  const [only] = inner;
  // A say word writes its own party or hosted word, as it does in the unit list (`uom hwuvum blalazun`).
  if (inner.length === 1 && only!.family === "say") return `[${label} | ${sayGloss(only!, tables)}]`;
  return `[${[label, ...inner.map((stance) => zoneStance(stance, tables, writers))].join(" | ")}]`;
}

/**
 * One stance word a zone holds: its gloss on `/th/`, or a holder's stance word on the holder's seam (frames-stance.ts);
 * a channel's grounds is its `blarl` (`uom theyom blarl`, contrary-to.md#channel-zone), written by the writers.
 */
function zoneStance(inner: MeaningFrame, tables: ClassifyTables, writers: HostedWriters): string {
  if (inner.family === "holder") {
    const [stance, ...rest] = inner.inner ?? [];
    if (!stance || rest.length || inner.content || inner.hosted || inner.details?.length) throw noRule("a zone holder that is not one stance word");
    return stanceWordGloss(stance, tables, writers, inner);
  }
  // Hope, the one speaker attitude a zone holds (`[contrary-to | th-hope]`), is its root on its ending.
  if (inner.key === "slot:stance" && !inner.party && !inner.inner?.length && !inner.content && !inner.details?.length) return stanceWordGloss(inner, tables, writers);
  if (inner.party || inner.inner?.length || inner.content || inner.details?.length || !inner.values["gloss"]) throw noRule("a zone that is not one stance");
  // A channel with its source or grounds (`uom theyom blarl`) is the stance word with its `bl-` word.
  return inner.hosted ? stanceWordGloss(inner, tables, writers) : frontLeaf(ROLE.stance, inner.values["gloss"]);
}

/**
 * The list of the frame slots that fills the body position row `id`'s `preferSlot` names, among the positions whose
 * piece writes a frame slots list as it is (body-frames.ts).
 */
function frameListAt(slots: FrameSlots, id: string): string[] {
  const slot = preferOf(id).preferSlot;
  if (slot === "zones" || slot === "restrictors" || slot === "stanceList") return slots[slot];
  throw new Error(`realizer rows: ${id} places its frame at ${slot ?? "no position"}, which no frame slots list fills`);
}

/**
 * The `contrary` family's frame realizer (frames.ts): a contrary-to zone, written where its row
 * (`sentence.hookUnit.zone`) places it, late in the body, or first when it covers another frame (`uom thagom zazozon
 * vowurol haram`, frames-order.ts).
 */
export function zoneFrame(frame: MeaningFrame, index: number, slots: FrameSlots): boolean {
  const zone = zoneGloss(frame, slots.tables, slots.writers);
  if (!zone) return false;
  if (coversLater(slots.view, index)) slots.early.push({ index, pieces: [zone] });
  else frameListAt(slots, "sentence.hookUnit.zone").push(zone);
  return true;
}
