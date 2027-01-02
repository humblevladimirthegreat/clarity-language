/** Translator atoms, ranges and claim helpers (docs/meta/solver.md): the pure functions the Translator calls. */
import type { LexWord, NumberStem } from "../parse/types.js";
import { firstPlace } from "./steps.js";
import { isExistenceVerb, listedAction, type ListTerm, oneOf, throughAntecedent, unnamedMember } from "./steps.js";
import type { Claim, Detail, Frame, Reading, Term } from "./types.js";
import { approx, boundRange, hedgedFrames, hedgeOf, isNameInstance, numberRange, numberValue, possibly, stemInfinity, wordStem, wordValue, type NumberValue, type Range } from "./value.js";
import { exactHook } from "./looser.js";
import { type Conditional, type Ctx, type Frames, type LeftOut, type Literal, type Part, type Why, type Wrap, wrapText } from "./translate-types.js";
import type { Translator } from "./translate.js";
import { wrapHolder } from "./translate-rows.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { isMemberJob, memberText } from "../forms/set-jobs.js";
import type { VowelJob } from "../forms/vowel-parts.js";
import { CLAIM_ROLES } from "./claim-roles.js";

// ── Atoms ───────────────────────────────────────────────────────────────────

/** Function names the encoding uses; a root with one of these names is written through `act/N`. */
export const RESERVED = new Set([
  "holds", "neg", "isa", "be", "on", "fired", "used", "fits", "clash", "member", "head", "switch", "candidate", "nm", "ls",
  "z", "d", "b", "g", "w", "dt", "v", "pct", "pts", "rk", "rke", "cd", "inf", "ninf", "rng", "count", "detail", "within",
  "less", "same", "always", "never", "each", "possible", "notall", "none", "more", "c", "o", "i", "act", "lit", "called", "pro", "cl", "quote", "speaker",
  "listener", "blank", "not", "view", "say", "via", "source", "at", "rel", "to", "grp", "sp", "rules", "unsaid", "interlocutors", "generic", "against",
  "requires", "asact", "may", "maybe", "some", "noneof", "notone", "likely", "bans", "cause", "fault", "share", "plan", "channel",
  "if", "onlyif", "iff", "we", "every", "because", "want", "decision", "hope", "feels", "grounds", "place", "notional", "while", "onlywhile",
  "sake", "then", "px", "ap", "although", "evenif", "kind", "k", "stops", "nolonger", "withdrawn", "lifted", "live", "stated", "cand",
  "beats", "beaten", "ban", "ask", "later", "able", "abl", "unable", "aim", "bid", "narrowed", "limit", "involving", "sameevent", "unnamed", "part", "filled", "residue", "former", "already", "still", "notyet", "sa",
  "all", "but", "set", "almost", "barely", "sometimes",
  "mark", "asof", "would", "looser", "tighter", "replaced", "present", "past", "settled", "passing", "mechanism", "make", "degree", "with", "addressed", "mention", "apart", "dated", "stopped", "ended", "restated", "outdated", "lapsed", "denied", "turn", "only", "other", "notonly", "closed", "phrase", "rest", "elsewhere", "corrected", "placed", "underway", "joint", "hedged", "hooked", "instead", "several", "by", "source", "at", "steps", "met", "both", "urge", "landmark", "strength", "feeling", "cases",
]);

/** Rows 67 and 68: the RESIDUE and FORMER words on `/h/`, by key, each with the name of its term. */
export const CLIMATES: Readonly<Record<string, "residue" | "former">> = { "overlay:residue:adverb": "residue", "overlay:former_climate:adverb": "former" };

/** Row 72: the phase words' clause keys, `/h/` (*already*, *still*, *no longer*) and `/th/` (*not yet*). */
export const PHASE_KEYS: ReadonlySet<string> = new Set(["overlay:phasal:adverb", "overlay:phasal:stance"]);

/**
 * Decision 4 (solver-followups N1, notional.md#notional-as-if-framing): one holder per supposition, the stated
 * NOTIONAL reading's id, `view(notional(Id), T)`, from the notional family's wrap (row 45). `id` is the reading's quoted
 * id, as `Ctx.id` has it.
 */
export const NOTIONAL = "notional";
export const notionalHolder = (id: string): string => wrapHolder(NOTIONAL, { Id: id });
export const isNotionalHolder = (holder: string): boolean => holder.startsWith(`${NOTIONAL}(`);

/** R4b decision 3: the intention adverbs after `uom` and their zone terms (contrary-to.md#contrary-to-stance). */
export const ZONE_INTENTIONS: Record<string, string> = { "overlay:plan:stance": "plan", "overlay:want:stance": "want", "overlay:decision:stance": "decision" };

export const str = (s: string): string => JSON.stringify(s);

/** A frame's seam vowel (a stance, a label reach, a say word's answer) by its job in the vowel series, which an atom holds; undefined when the frame has none. */
export function seamVowelOf(frame: Frame, key: "stanceVowel" | "reach" | "answer"): VowelJob | undefined {
  const vowel = frame.values[key];
  return isMemberJob("form.vowelSeries", vowel) ? vowel : undefined;
}
/**
 * The id a list `ls(Id, ..)` or a first mention `nm(Id, ..)` is keyed by: `ctx.id` for the reading it files, and a
 * nested reading's own suffix on that id (`"t:0.0/d"` for a content clause), so the inner list is not the outer one. An
 * answer re-says its question's claim under its own id, so the question's reading never lends its id.
 */
export function holderId(ctx: Ctx): string {
  const own = ctx.reading.id;
  const slash = own.indexOf("/");
  if (slash < 0 || str(own) === ctx.id) return ctx.id;
  return str((JSON.parse(ctx.id) as string).split("/")[0] + own.slice(slash));
}
export const name = (s: string): string => (/^[a-z][a-z0-9_]*$/.test(s) && !RESERVED.has(s) ? s : str(s));
export const raws = (words: readonly { raw: string }[]): string => words.map((w) => w.raw).join(" ");

export function numberText(n: number): string {
  return Number.isInteger(n) && Math.abs(n) < 2 ** 30 ? String(n) : str(String(n));
}

/** A number word: its value as a term, `inf` / `ninf` for a ray's end, or the word itself when it has no value. */
export function valueTerm(word: LexWord): string {
  const value = wordValue(word);
  if (value) return valueText(value);
  const stem = wordStem(word);
  return stem ? stemTerm(stem, word.raw) : `w(${str(word.raw)})`;
}

/** A number stem's value as a term, `inf` / `ninf` for a digitless `e` on an amount marker, else `w(text)`. */
export function stemTerm(stem: NumberStem, text: string): string {
  const value = numberValue(stem);
  if (value) return valueText(value);
  const end = stemInfinity(stem);
  if (end) return end > 0 ? "inf" : "ninf";
  return `w(${str(text)})`;
}

export function valueText(value: NumberValue): string {
  if (value.kind === "scalar") return `${value.percent === "percent" ? "pct" : value.percent === "points" ? "pts" : "v"}(${numberText(value.value)})`;
  if (value.kind === "rank") return `${value.fromEnd ? "rke" : "rk"}(${value.ranks.map(numberText).join(",")})`;
  if (value.kind === "kin") return `kin(${value.generation},${value.closeness})`;
  return `${value.kind === "date" ? "date" : "cd"}(${value.fields.map(str).join(",")})`;
}

// ── Ranges ──────────────────────────────────────────────────────────────────

/** The range a number detail carries in its nested `range` detail (R1-7): the ends as said, the range, and its term. */
export function detailRange(detail: Detail): { values: [string, NumberValue][]; range: Range; text: string } | undefined {
  const stated = numberRange(detail);
  const bound = stated ? undefined : boundRange(detail);
  if (bound) {
    const hook = memberText("parser.HOOK_EXTRA_NOUN", "toward");
    const [low, high] = bound.map(valueText) as [string, string];
    return { values: [[low, bound[0]], [high, bound[1]]], range: { first: { value: bound[0] }, second: { value: bound[1] }, hook }, text: `rng(${low},${high},${name(hook)})` };
  }
  if (!stated) return undefined;
  const [first, second] = stated.ends;
  const values = stated.ends.flatMap((end): [string, NumberValue][] => {
    const value = wordValue(end);
    return value ? [[valueTerm(end), value]] : [];
  });
  return { values, range: stated.range, text: `rng(${valueTerm(first)},${valueTerm(second)},${name(stated.range.hook)})` };
}

/**
 * What a noun is counted as: `v(3)`, or `ap(v(3))` for *about three* (measures-and-percent.md#measure-phrases), and for
 * a range its two ends and its hook. After it, each count that says as much (looser.ts): *three* is *about three*, and
 * never the other way round.
 */
export function looserCounts(detail: Detail, number: LexWord): [said: string, ...exact: string[]] {
  const amount = (word: LexWord): string[] => (approx(word) && wordValue(word)?.kind === "scalar" ? [`ap(${valueTerm(word)})`, valueTerm(word)] : [valueTerm(word)]);
  const stated = numberRange(detail);
  if (!stated) return (detailRange(detail) ? [detailRange(detail)!.text] : amount(number)) as [string, ...string[]];
  const exact = exactHook(stated.range.hook);
  const hooks = [stated.range.hook, ...(exact === undefined ? [] : [exact])];
  const [first, second] = stated.ends.map(amount) as [string[], string[]];
  return first.flatMap((a) => second.flatMap((b) => hooks.map((hook) => `rng(${a},${b},${name(hook)})`))) as [string, ...string[]];
}

// ── Helpers ─────────────────────────────────────────────────────────────────

/** R3-1 row 8: an *or* list with a row: `e` or `ae`, ending `-l` or `-m`, or *one of these* ({@link oneOf}). */
export function orRow(list: ListTerm): boolean {
  const { series, ending } = list.values;
  return oneOf(list) || ((series === SERIES.orExactlyOne || series === SERIES.andOr) && (ending === ENDING.concrete || ending === ENDING.abstract));
}

/** The view an item's own word holds it in (*possibly*), and the sign of what the view holds. */
export type HeldView = { wrap: Wrap; sign: 1 | -1 };
type HeldItem = { slot: string; sign?: number; view?: HeldView };

/** An item in a view of its own, held there: what says at least the claim inside. */
const viewHeld = (slot: string, view: HeldView, w: (t: string) => string, n: number): Literal[] => held([{ slot, sign: view.sign }], 0, (t) => w(wrapText(view.wrap, t)), n);

/** An item in a view of its own, denied as a whole (`neg(view(possible, T))`), by the denial of a view that says no more. */
function viewDenied(slot: string, { wrap, sign }: HeldView, w: (t: string) => string, n: number): Literal[] {
  const [v, fits] = sign < 0 ? [`neg(P${n + 1})`, `fits(${slot},P${n + 1})`] : [`N${n + 1}`, `fits(N${n + 1},${slot})`];
  const text = w(`neg(${wrapText(wrap, v)})`);
  return [{ atom: fits }, { atom: `holds(${text})`, premise: text }];
}

/**
 * Item k held: a claim that says at least the item (row 4's join); of a denied item (`sign` below 0), its denial; of one
 * in a view of its own, either of these in that view.
 * `n` numbers the rule's variable, the item's own place when it is not given.
 */
export function held(items: readonly HeldItem[], k: number, w: (t: string) => string = (t) => t, n = k): Literal[] {
  const { slot, sign = 1, view } = items[k]!;
  if (view) return sign < 0 ? viewDenied(slot, view, w, n) : viewHeld(slot, view, w, n);
  if ((items[k]!.sign ?? 1) < 0) return denied([{ slot: items[k]!.slot }], 0, w, n);
  return [{ atom: `fits(${items[k]!.slot},P${n + 1})` }, { atom: `holds(${w(`P${n + 1}`)})`, premise: w(`P${n + 1}`) }];
}

/** R4a-2: a holder's own view, with no MAY and no say word inside it, where the holder's rules run as stated. */
export function plainView(wrap: Wrap): boolean {
  return wrap.kind === "view" && !wrap.may && !wrap.say;
}

/**
 * Item j denied: a denial the item says at least (row 6's join); of a denied item (`sign` below 0), a claim that says
 * it. `n` is as in {@link held}.
 */
export function denied(items: readonly HeldItem[], j: number, w: (t: string) => string = (t) => t, n = j): Literal[] {
  const { slot, sign = 1, view } = items[j]!;
  if (view) return sign < 0 ? viewHeld(slot, view, w, n) : viewDenied(slot, view, w, n);
  if ((items[j]!.sign ?? 1) < 0) return held([{ slot: items[j]!.slot }], 0, w, n);
  return [{ atom: `fits(N${n + 1},${items[j]!.slot})` }, { atom: `holds(${w(`neg(N${n + 1})`)})`, premise: w(`neg(N${n + 1})`) }];
}

/**
 * Row 52: a written statement act word, `yal`, `yam` or `yar` (speech-moves.md#speech-act-beginner): the reading
 * takes the row its body takes, as with no act word, and the word goes to the notes. Every other act word has no row.
 */
export const statementAct = (f: Frame): boolean => f.key === "edge:force" && f.values["series"] === SERIES.and && (f.values["ending"] === ENDING.concrete || f.values["ending"] === ENDING.abstract || f.values["ending"] === ENDING.resume);

/** A claim with no role, predicate, verb, detail or clause (a call alone, `yazozon.`). */
/**
 * R4d-2: a reading a verdict can answer: a statement or a yes / no question with no frame but its act word and first
 * mentions, and a claim with no list, blank, clause or quote.
 */
export function answerable(reading: Reading): boolean {
  const force = reading.frames.find((f) => f.key === "edge:force");
  if (force && !(force.values["series"] === SERIES.and || force.values["ask"] === "yesNo")) return false;
  if (reading.unread.length || reading.claim.clauses || isEmptyClaim(reading.claim)) return false;
  if (!reading.frames.every((f) => f.key === "edge:force" || f.key === "slot:newMember" || f.key === "edge:vocative")) return false;
  const negative = negativeBody(reading.claim);
  return !claimTerms(reading.claim).some((t) => (t.kind === "list" && t !== negative) || t.kind === "blank" || t.kind === "clause" || t.kind === "quote");
}

/**
 * A negative body a verdict answers (polar-inventory.md#polar-endings): the claim's one plain `u` denial of one listed
 * item (`yel zazozon veruvol vul.`), the claim's only list.
 */
export function negativeBody(claim: Claim): ListTerm | undefined {
  const lists = claimTerms(claim).filter((t): t is ListTerm => t.kind === "list");
  const only = lists.length === 1 ? lists[0]! : undefined;
  if (!only || only.parts.length !== 1 || only.members.length !== 1 || only.shared.length || only.bound) return undefined;
  return only.frames?.length && only.frames.every((f) => f.key === "joinSeries:not") ? only : undefined;
}

export function isEmptyClaim(claim: Claim): boolean {
  return !claim.verb && !claim.predicate.length && !Object.keys(claim.roles).length && !claim.details.length && !claim.clauses;
}

/** Does frame `a` cover frame `b`? */
export function over(reading: Reading, a: Frame, b: Frame): boolean {
  return reading.order.some((o) => o.over === a && o.under === b);
}

/** The hinges that claim two facts and a link between them: *because* and *although*. */
const LINKING = /^(because(\.|$)|although$)/;

/**
 * The word that takes something back of a *because* or an *although* right after it (`waburom thahum`, *sort of
 * because*), with the name its link goes by in `hedged(Name, Link)`. It holds back the link alone, and the two facts
 * stand (longer-chains.md#complex-chaining). Undefined with no such word, or two.
 */
export function linkHedge(frame: Frame): { hedge: Detail; name: string } | undefined {
  const own = LINKING.test(frame.values["gloss"] ?? "") ? (frame.details ?? []).filter(hedgeOf) : [];
  return own.length === 1 ? { hedge: own[0]!, name: hedgeOf(own[0]!)! } : undefined;
}

/**
 * Why a reading is left out for a word that takes something back of one of its frames (`waburom thebam`, `hedgedFrames`),
 * naming that word: no row says what is left of the frame, and written without the word it would claim too much. `own`:
 * the reading is written by itself, where the rows of *because* and *although* take a hedge on their link (`linkHedge`).
 */
export function heldBack(reading: Reading, own = false): Omit<LeftOut, "reading"> | undefined {
  const first = hedgedFrames(reading).find(({ frame }) => !(own && reading.frames.includes(frame) && linkHedge(frame)));
  return first && { construction: first.frame.construction, key: first.frame.key, reason: `hedged by ${str(raws(first.hedge.words))}` };
}

/** The one frame a `thul` stance list denies, when that list is the reading's one stance list and its one member is a frame. */
function thulDenied(reading: Reading): Frame | undefined {
  const lists = reading.stanceLists ?? [];
  const only = lists.length === 1 ? lists[0]! : undefined;
  const member = only?.key === "joinSeries:not" && only.values["ending"] === ENDING.concrete && !only.details?.length && only.members.length === 1 ? only.members[0] : undefined;
  return member && !("kind" in member && member.kind === "stanceList") ? (member as Frame) : undefined;
}

/**
 * The accounting guard at a reading's end: leaves the reading on its first part no row used and returns false, else
 * records the reading's accounting and returns true. The caller then writes its own last lines. A word no row used that
 * takes something back of a frame is named first, as in `heldBack`.
 */
export function accountReading(tr: Translator, reading: Reading, parts: Part[]): boolean {
  const unused = parts.filter((p) => !tr.used.has(p.of));
  if (unused.length) {
    const held = unused.some((p) => p.kind === "hedge") ? heldBack(reading) : undefined;
    tr.leave(reading, held ?? { construction: unused[0]!.key, key: unused[0]!.key, reason: "unused", unused: unused.map((p) => p.text) });
    return false;
  }
  tr.accounting.set(reading.id, { parts, used: tr.used });
  return true;
}

/** R3-1 row 3: the MAY frame a `thul` stance list denies (`thomam thul`), when that is the reading's one stance list. */
export function mayDenied(reading: Reading): Frame | undefined {
  const f = thulDenied(reading);
  return f?.key === "overlay:may:stance" ? f : undefined;
}

/** R2-1 row 6: the *because* hinge a `thul` stance list denies (*not because*), when that is the reading's one stance list. */
export function becauseDenied(reading: Reading): Frame | undefined {
  const f = thulDenied(reading);
  return f && HINGE_KEYS.has(f.key) && /^because(\.|$)/.test(f.values["gloss"] ?? "") ? f : undefined;
}

/** R4e-3: the condition hinge a `thul` stance list denies (`thohem thul blarl`), when that is the reading's one stance list. */
export function hingeDenied(reading: Reading): Frame | undefined {
  const f = thulDenied(reading);
  return f && HINGE_KEYS.has(f.key) && CONDITIONAL[f.values["gloss"] ?? ""] ? f : undefined;
}

/**
 * R4e-7: a `/ɡ/` hinge on a common noun with no verb (`zerulal gohem blugalal.`): the outcome noun, the hinge's detail
 * and frame, and its `bl-` noun. Undefined for any other shape, or when the reading has any other frame or part.
 */
export type NounHinge = { outcome: Extract<Term, { kind: "thing" }>; detail: Detail; frame: Frame; cond: Extract<Term, { kind: "thing" }>; stack?: { detail: Detail; frame: Frame } };
export function nounHinge(reading: Reading): NounHinge | undefined {
  const c = reading.claim;
  const z = c.roles.subject;
  const pred = c.predicate[0];
  if (c.verb || c.roles.object || c.roles.extraNoun || c.details.length || c.clauses || z?.kind !== "thing") return undefined;
  if (reading.unread.length || reading.stanceLists?.length || reading.frames.some((f) => f.key !== "slot:newMember")) return undefined;
  if (!c.predicate.length) return stackedNounHinge(z);
  if (c.predicate.length !== 1 || pred?.kind !== "thing") return undefined;
  // A stacked pair is one hinge predicate (`zerulal gebem gahum blugalal.`, because-and-iff.md#choosing-a-hinge).
  if (pred.details.length === 2 && !z.details.length) return stackedNounHinge({ ...z, details: pred.details });
  const detail = pred.details.length === 1 ? pred.details[0]! : undefined;
  const frame = detail?.frames?.length === 1 ? detail.frames[0]! : undefined;
  const cond = detail?.hosted;
  if (!detail || !frame || detail.key !== "overlay:clause_hinge:adjective" || frame.key !== detail.key || detail.content?.length || cond?.kind !== "thing") return undefined;
  if (z.named || z.details.length || cond.named || cond.details.length) return undefined;
  return { outcome: z, detail, frame, cond };
}

/**
 * R4b-3 (because-and-iff.md#choosing-a-hinge): *only because* on a noun, `zerulal gebem gahum blugalal.`: the outcome
 * noun's two details, `gebem` then `gahum`, sharing one `hosted` noun (the reader's stacked hinge); `nounHinge` passes the
 * pair from the one hinge predicate that holds them.
 */
export function stackedNounHinge(z: Extract<Term, { kind: "thing" }>): NounHinge | undefined {
  const [needs, fact] = z.details;
  const hinge = (d: Detail | undefined, gloss: string): Frame | undefined =>
    d?.key === "overlay:clause_hinge:adjective" && d.values["gloss"] === gloss && d.frames?.length === 1 && d.frames[0]!.key === d.key && !d.content?.length ? d.frames[0] : undefined;
  if (z.details.length !== 2 || z.named || !needs || !fact) return undefined;
  const needsFrame = hinge(needs, "only-if");
  const frame = hinge(fact, "because");
  const cond = fact.hosted;
  if (!needsFrame || !frame || cond?.kind !== "thing" || needs.hosted !== cond || cond.named || cond.details.length) return undefined;
  return { outcome: { ...z, details: [] }, detail: fact, frame, cond, stack: { detail: needs, frame: needsFrame } };
}

/** A join word's series and ending. */
/** Whether a stance number says how likely the claim is (`th+70`, `thral`), and not where it is from (`th_N`, `th#N`; number-roles.md#number-as-stance-by-marker). */
const isLikelihood = (f: Frame): boolean => ["+", "-"].includes((f.words[0] && wordStem(f.words[0])?.marker) ?? "");

/**
 * R4c-8 (D8): the channel on your own claim (no holder) and any numbers beside it that say where it is from (`th_N`,
 * `th#N`), when they and a likelihood, which stays the reading's `likely` frame (R3-7), are the reading's only frames;
 * undefined otherwise.
 */
export function ownChannel(reading: Reading): { channel: Frame; frames: Set<Frame> } | undefined {
  if (reading.frames.some((f) => f.key === "xFamily:holder")) return undefined;
  const channels = reading.frames.filter((f) => f.key === "overlay:evidential:stance" && !f.holderHost);
  const channel = channels[0];
  if (channels.length !== 1 || !channel || channel.inner?.length) return undefined;
  // Rows 67 and 68: RESIDUE or FORMER beside the channel is its own row's (translate-climate.ts), never the channel's.
  // Row 71: so is MIRATIVE (translate-holder.ts). Row 63: so is the `uom` pair, whose own channel is inside it.
  // Row 72: so is a phase word (translate-phase.ts).
  const rest = reading.frames.filter((f) => f !== channel && f.key !== "slot:newMember" && f.key !== "edge:vocative" && !statementAct(f) && !CLIMATES[f.key] && !PHASE_KEYS.has(f.key) && f.key !== "overlay:mirative:stance" && f.key !== "hookJob:zone");
  if (!rest.every((f) => f.key === "lexReading:number:stance" && !f.inner?.length)) return undefined;
  return { channel, frames: new Set([channel, ...rest.filter((f) => !isLikelihood(f))]) };
}

/**
 * R4c decision 5: a verbless list in a phrase with no end mark, whose one role is a list with a join frame
 * (`zobudal zuel`, `zobonol zabewol zen`); with an end mark it is a short reply, which never reaches here.
 * B6b: a table fragment, a verbless reading with no link that points anywhere: a stand-in with nothing after it
 * (`herom blarl`, `huxal blarl`, `ul barl`), a discourse hook alone (`ul ul`), or a point-back hook with no verb to follow
 * (`zarx ar`). No row can use a link that reaches nothing.
 */
export function fragment(reading: Reading): Why | undefined {
  const c = reading.claim;
  if (c.verb || c.predicate.length || c.roles.object || c.roles.extraNoun || c.clauses) return undefined;
  const reaches = reading.links.some((l) => l.to);
  const dangling = reaches
    ? undefined
    : reading.links.find((l) => l.kind === "standIn" || l.kind === "hookResume" || (l.key === "edge:hook" && !c.roles.subject && !c.details.length));
  if (dangling) return { construction: "fragment", key: dangling.key, reason: "fragment" };
  if (c.details.length) return undefined;
  const f = c.roles.subject?.kind === "list" ? termFrames(c.roles.subject).find((x) => x.key.startsWith("joinSeries:") && x.key !== "joinSeries:not") : undefined;
  return f ? { construction: "fragment", key: f.key, reason: "fragment" } : undefined;
}

/** No frame on the reading but the ones every row reads, no wrap and no denial: the shape the list rows R1-8 and R4c take. */
export function bareFrames(frames: Frames, ctx: Ctx): boolean {
  return !ctx.deny && !ctx.wrap && Object.entries(frames).every(([k, v]) => (k === "standalone" ? !(v as Frame[]).length : !v));
}

export function joinOf(word: LexWord | undefined): { series: string; ending: string } | undefined {
  return word?.family.kind === "joinMarker" ? { series: word.family.series, ending: word.ending ?? "" } : undefined;
}

/**
 * A list's SHARED `/ɡ/` adjectives that reach each member (`slot:adj`, role `distribute`, or `ordinary` on an *or* list),
 * when every SHARED detail is one with no frame of its own (`zal wal gonumul`, *never angry*).
 */
export function sharedAdjectives(list: ListTerm): Detail[] | undefined {
  const shared = list.sharedDetails ?? [];
  const each = isOrList(list) && !oneOf(list) ? "ordinary" : "distribute";
  return shared.length && shared.every((d) => d.key === "slot:adj" && d.values["role"] === each && !d.hosted && !d.details?.length && !d.frames?.length) ? shared : undefined;
}

/** An *or* list (R3-1 row 8): one `e` or `ae` part, no frame on it; or *one of these* ({@link oneOf}), which needs one of its items as `ae` does. With no items (`zel`, *no options*) there is nothing to choose. */
export function isOrList(term: Term): term is ListTerm {
  return oneOf(term) || term.kind === "list" && (term.values["series"] === SERIES.orExactlyOne || term.values["series"] === SERIES.andOr) && term.members.length > 0 && term.parts.length === 1 && !term.frames?.length && !term.bound;
}

export function termFrames(term: Term): Frame[] {
  return "frames" in term && term.frames ? term.frames : [];
}

export function termDetails(term: Term): Detail[] {
  return "details" in term && term.details ? term.details : [];
}

/** Whether a topic word's term is something new, which the first claim about it says is there; a name, a person and a return are known (topic.md#topic-return). */
export const newTopic = (t: Term): boolean => t.kind === "thing" && t.head.pos === ROLE.joiner && t.head.ending !== ENDING.resume && (!t.named || isNameInstance(t));

/**
 * Whether an item of a verb list has *possibly* on it. This one may be so, which does not say that it is
 * (scope-islands.md#scope-islands), so its claim is held in the word's view and kept from a question that asks it plainly.
 */
export const unsureVerb = (m: Term): boolean => m.kind === "clause" && m.reading.claim.details.some(possibly);

/** The claim's own terms: verb, roles, predicate, and (with `deep`) list members. */
export function claimTerms(claim: Claim, deep = true): Term[] {
  const top = [claim.verb, claim.roles.subject, claim.roles.object, claim.roles.extraNoun, ...claim.predicate].filter((t): t is Term => t !== undefined);
  if (!deep) return top;
  const out: Term[] = [];
  const visit = (t: Term): void => {
    out.push(t);
    if (t.kind === "list") t.members.forEach(visit);
  };
  top.forEach(visit);
  return out;
}

/**
 * The terms a `u` join on the claim denies the claim through: its own terms (verb, roles, predicate), and its first
 * place detail's landmark (row 75, hooks.md#extra-noun). Beside a verb only an extra-noun hook's landmark is one: a
 * locative relation's (`hedam` *between*) is one place made of its two landmarks.
 */
export function deniableTerms(claim: Claim): Term[] {
  const place = firstPlace(claim);
  const landmark = claim.verb && place?.key !== "hookJob:extraNoun" ? undefined : place?.hosted;
  return [...claimTerms(claim, false), ...(landmark ? [landmark] : [])];
}

/** The claim inside a plain denial of one word (`vowurol vul`, `gelazem gul`), its denied list and the word; undefined for any other claim. */
export function deniedClaim(claim: Claim): { list: ListTerm; item: Term; claim: Claim } | undefined {
  const lists = claimTerms(claim).filter((t): t is ListTerm => t.kind === "list");
  const [list] = lists;
  if (lists.length > 1 || !list || !deniableTerms(claim).includes(list) || !list.frames?.some((f) => f.key === "joinSeries:not") || list.parts.length !== 1 || list.members.length !== 1) return undefined;
  const item = list === claim.verb ? listedAction(list.members[0]!) : list.members[0]!;
  return item && { list, item, claim: replaceTerm(claim, list, item) };
}

/**
 * The landmark of *somewhere other than X* in a claim that says only where someone is (`zazozon el blohahal blur.`):
 * they are not at X (hooks.md#extra-noun, "somewhere else, not at the house"). Beside a verb or a quality it denies
 * nothing, as someone who walks elsewhere may walk at X too.
 */
export function elsewhere(claim: Claim): ListTerm | undefined {
  const landmark = claim.verb || claim.predicate.length ? undefined : firstPlace(claim)?.hosted;
  return landmark && unnamedMember(landmark) && landmark.members.length ? landmark : undefined;
}

/**
 * A `u` or `ue` list some detail of the claim hosts, as its landmark or a described noun's, that the claim is not denied
 * through: none of {@link deniableTerms}, or a relation's, on which the reader puts no polarity frame.
 */
export function undeniedLandmark(claim: Claim): ListTerm | undefined {
  const deniable = deniableTerms(claim);
  const within = (details: Detail[]): Term[] => details.flatMap((d) => [...(d.hosted ? [d.hosted, ...within(termDetails(d.hosted))] : []), ...within(d.details ?? [])]);
  return within([...claim.details, ...claimTerms(claim).flatMap(termDetails)]).find((t): t is ListTerm => t.kind === "list" && (t.values["series"] === SERIES.not || t.values["series"] === SERIES.anythingBut) && !(deniable.includes(t) && termFrames(t).length));
}

export function placeOf(claim: Claim, term: Term): string {
  if (claim.verb === term) return memberText("form.roleLetter", ROLE.verb);
  for (const r of CLAIM_ROLES) if (claim.roles[r] === term) return memberText("form.roleLetter", r);
  const i = claim.predicate.indexOf(term);
  return predicatePlace(claim, i);
}

/** The place of a claim's predicate word `i`: the adjective code, numbered when the claim has several. */
export function predicatePlace(claim: Claim, i: number): string {
  const code = memberText("form.roleLetter", ROLE.adjective);
  return claim.predicate.length > 1 ? `${code}${i + 1}` : code;
}

/**
 * A claim with `to` where it says `from`. A sentence that fills one of its roles says the same of `to` where it points
 * back at `from`: of several people told to sit, each is told to sit themselves (`zazozon vezuyol balazun bahelan bam dorl vehohel.`).
 */
export function replaceTerm(claim: Claim, from: Term, to: Term): Claim {
  const swap = (t: Term | undefined): Term | undefined => (t === from ? to : t && pointedAt(t, from, to));
  const roles: Claim["roles"] = {};
  for (const r of CLAIM_ROLES) {
    const t = swap(claim.roles[r]);
    if (t) roles[r] = t;
  }
  // Row 75: a place detail's landmark is swapped in its detail.
  const details = claim.details.some((d) => d.hosted === from) ? claim.details.map((d) => (d.hosted === from ? { ...d, hosted: to } : d)) : claim.details;
  return { ...claim, verb: swap(claim.verb), roles, predicate: claim.predicate.map((p) => swap(p)!), details };
}

/** A sentence term, or a list of them, with `to` for each pointer to `from` in its claims' roles; any other term as it is. */
function pointedAt(term: Term, from: Term, to: Term): Term {
  if (term.kind === "list") {
    const members = term.members.map((m) => (m.kind === "clause" ? pointedAt(m, from, to) : m));
    return members.every((m, i) => m === term.members[i]) ? term : { ...term, members, parts: term.parts.map((p) => ({ ...p, members: p.members.map((m) => members[term.members.indexOf(m)] ?? m) })) };
  }
  if (term.kind !== "clause") return term;
  const { claim } = term.reading;
  const said: Claim = { ...claim, roles: { ...claim.roles } };
  for (const r of CLAIM_ROLES) {
    const t = claim.roles[r];
    if (t) said.roles[r] = throughAntecedent(t) === from ? to : pointedAt(t, from, to);
  }
  if (claim.clauses) said.clauses = pointedAt(claim.clauses, from, to);
  const same = said.clauses === claim.clauses && CLAIM_ROLES.every((r) => said.roles[r] === claim.roles[r]);
  return same ? term : { ...term, reading: { ...term.reading, claim: said } };
}

export const HINGE_KEYS = new Set(["overlay:clause_hinge:stance", "overlay:clause_hinge:adjective"]);
/** R4e-1: a condition hinge's gloss and its conditional term's name; the closed `thohel` and `thebel` are `iff` (because-and-iff.md#closed-hinges). */
export const CONDITIONAL: Record<string, Conditional["name"]> = { if: "if", "only-if": "onlyif", iff: "iff", "iff.enough": "iff", "iff.needed": "iff" };

/**
 * Existence (predication.md#existence): a `vuzuvem` clause whose one role is a new noun (`zodozel vuzuvem.`) or a
 * universal's list (`zul godozel vuzuvem.`), as the existence claim with no verb. The claim on a new noun is written
 * `isa(nm(Id, z), K)`, its witness, and matched as *there is K*, so any first mention of K answers it; the *no K* fence
 * takes row 9's `none(Id)`. Undefined for any other claim, a name's included (`zalazun vuzuvem.` keeps its verb).
 */
export function existenceClaim(reading: Reading): Claim | undefined {
  const c = reading.claim;
  const z = c.roles.subject;
  if (!z || c.roles.object || c.roles.extraNoun || c.predicate.length || c.details.length || c.clauses || !isExistenceVerb(c.verb)) return undefined;
  const fresh = z.kind === "thing" && !z.named && reading.frames.some((f) => f.key === "slot:newMember" && f.hosted === z);
  const every = z.kind === "list" && reading.frames.some((f) => (f.key === "joinSeries:everythingBut" || f.key === "joinSeries:not:kind") && f.hosted === z);
  return fresh || every ? { roles: { subject: z }, predicate: [], details: [] } : undefined;
}

/**
 * Say rows 6 to 8 (R2-7, R2-8): which say words clash, a requirement's permission, a ban's denial. `w` wraps each
 * term: plain in every program; R4a-13 runs them inside a holder's view, `view(V, say(..))`, where one is held.
 */
export function sayRules(w: (t: string) => string): string[] {
  return [
    "% Say words (R2-7): the same party, part, reach and ending, allow or require against forbid; e clashes with nothing.",
    ...["", ", X"].flatMap((x) => [
      `clash(${w(`say(W, P, R, close, E, T${x})`)}) :- holds(${w(`say(W, P, R, open, E, T${x})`)}), holds(${w(`say(W, P, R, close, E, T${x})`)}).`,
      `clash(${w(`say(W, P, R, close, E, T${x})`)}) :- holds(${w(`say(W, P, R, back, E, T${x})`)}), holds(${w(`say(W, P, R, close, E, T${x})`)}).`,
      `clash(${w(`say(W, P, R, close, E, Q${x})`)}) :- holds(${w(`say(W, P, R, open, E, T${x})`)}), holds(${w(`say(W, P, R, close, E, Q${x})`)}), fits(Q, T).`,
      `clash(${w(`say(W, P, R, close, E, Q${x})`)}) :- holds(${w(`say(W, P, R, back, E, T${x})`)}), holds(${w(`say(W, P, R, close, E, Q${x})`)}), fits(Q, T).`,
    ]),
    "% A requirement gives permission (R2-8).",
    ...["", ", X"].flatMap((x) => {
      const body = `holds(${w(`say(W, P, R, back, E, T${x})`)})`;
      const head = w(`say(W, P, R, open, E, T${x})`);
      return [`holds(${head}) :- ${body}.`, `fired(requires, ${head}) :- ${body}.`, `used(requires, ${head}, ${w(`say(W, P, R, back, E, T${x})`)}) :- ${body}.`];
    }),
    "% A ban denies the matching permission (permission-consent.md#permission).",
    ...["", ", X"].flatMap((x) =>
      [["T", ""], ["Q", ", fits(T, Q)"]].flatMap(([q, fit]) => {
        const body = `holds(${w(`say(W, P, R, close, E, T${x})`)})${fit}`;
        const head = w(`neg(say(W, P, R, open, E, ${q}${x}))`);
        return [`holds(${head}) :- ${body}.`, `fired(bans, ${head}) :- ${body}.`, `used(bans, ${head}, ${w(`say(W, P, R, close, E, T${x})`)}) :- ${body}.`];
      }),
    ),
  ];
}

/**
 * Say row 6, which say word holds on an act (docs/meta/solver.md#holders-and-say-words). Every program carries the
 * rules; only `sayStands` (solve-say.ts) gives the facts they need: `ask(T)` for each act that fits the one it asks
 * about, `later(J, I)` for the log's order. Each say word is `s(I, Say)`, its reading and its term, so two say words of
 * one clause rank as two (permission-consent.md#say-reach). In that order: a later say withdraws an earlier one (the opposite answer,
 * or the same say under *no longer*); a tacit say counts only when no stated one fits; a ban beats a permission or an
 * `e`; where a requirement meets a ban, the rules beat a person, and between persons the ban holds.
 */
export const SAY_RANK = [
  "% Which say word holds on an act (row 6): withdrawal, then tacit after stated, then the ban, then the rules over a person.",
  "sayAt(s(I, say(W, P, R, A, E, T)), W, k(P, R), A, E, T) :- fired(I, say(W, P, R, A, E, T)), on(I).",
  "sayAt(s(I, say(W, P, R, A, E, T, X)), W, k(P, R, X), A, E, T) :- fired(I, say(W, P, R, A, E, T, X)), on(I).",
  "stops(J, W, k(P, R), A, E, T) :- fired(J, nolonger(say(W, P, R, A, E, T))), on(J).",
  "stops(J, W, k(P, R, X), A, E, T) :- fired(J, nolonger(say(W, P, R, A, E, T, X))), on(J).",
  "withdrawn(s(I, S), J) :- sayAt(s(I, S), W, K, close, E, T), sayAt(s(J, Q), W, K, B, E, T), later(J, I), B != close, B != front.",
  "withdrawn(s(I, S), J) :- sayAt(s(I, S), W, K, A, E, T), sayAt(s(J, Q), W, K, close, E, T), later(J, I), A != close, A != front.",
  "withdrawn(s(I, S), J) :- sayAt(s(I, S), W, K, A, E, T), stops(J, W, K, A, E, T), later(J, I).",
  "lifted(I) :- withdrawn(I, J).",
  "live(I, W, A, E) :- sayAt(I, W, K, A, E, T), ask(T), not lifted(I).",
  "stated(I) :- live(I, W, A, concrete).",
  "stated(I) :- live(I, W, A, abstract).",
  "anyStated :- stated(I).",
  "cand(I, W, A) :- live(I, W, A, E), stated(I).",
  "cand(I, W, A) :- live(I, W, A, resume), not anyStated.",
  "beats(J, I, ban) :- cand(J, V, close), cand(I, W, A), A != close, A != back.",
  "beats(J, I, rules) :- cand(J, rules, close), cand(I, W, back), W != rules.",
  "beats(J, I, rules) :- cand(J, rules, back), cand(I, W, close), W != rules.",
  "beats(J, I, ban) :- cand(J, V, close), cand(I, W, back), V != rules, W != rules.",
  "beaten(I) :- beats(J, I, X).",
  "sayHolds(I) :- cand(I, W, A), not beaten(I).",
];
