/**
 * Row 100, marks (docs/meta/solver.md#marks): what a word says beside a claim that the claim's own term does not hold,
 * `mark(Id, M) :- on(Id).` on the reading that says it. A question with the word asks for the mark too, so only a
 * reading that carries it answers *yes* (`marked`, solve-marks.ts); a question without the word is answered by the claim.
 * - **Time** (knowing.md#live-vs-memory): `present` for LIVE and `past` for MEMORY, on your own channel, a holder's or a
 *   carried one. A claim of one time and a denial of the other never clash ({@link timeRules}).
 * - **How you know** (evidentiality.md#evidentiality): `by(C)` for the channel of your own claim, so a report does not say
 *   what was deduced. A holder's seam word says how you know their view, which row 57 keeps as data (`via`).
 * - **What a channel, PLAN or a stance hosts** ({@link hostedFact}): `source(S)` for whom it came from
 *   (evidentiality.md#source), and `at(When)` for the offset or the date (dated-channel.md#counting-from-now).
 * - **A stage on the settled-to-passing scale** (knowing.md#settled-to-passing): `settled(W)` for `-l` and `passing(W)`
 *   for `-r` on a channel, NOTIONAL, WANT, PLAN, DECISION and a phase word. The middle `-m`, the best guess of a speaker
 *   who is not sure (knowing.md#when-unsure), writes none, so a question on `-m` is answered by each of the three. PLAN's
 *   `-m` is no middle but says that the steps are worked out (intention.md#endings-how-much-of-the-plan-is-worked-out), so
 *   it writes `steps(plan)`.
 * - **CAUSE** (cause.md#mechanism, cause.md#make): `mechanism` right before a hinge, and `make(C)` with a causer.
 * - **How strongly a restrictor holds** (very-and-slightly.md#grading-a-quality): `degree(D)`.
 * - **A topic said as a spelling** (spans-as-words.md#mention): `mention(E)`, E the marker's ending. On a noun phrase the
 *   marker is in the term itself.
 * - **A person with their people** (plurality.md#associative, plurality.md#person-role-x): `with(R, P)`, R the role they
 *   have, so *he sees them and their people* does not say *he and his people see them*. Plural *you* (`zawanx`) is the
 *   people called and nobody else, `addressed(R, P)`, so it does not say *you and your people*, and *you*
 *   alone does not say it. Someone called with their people (`yazozonx.`) is there with them.
 * - **The clause a later one replaces** in one sentence (`A xam el B`, hooks.md#discourse-hooks): `replaced(T)`, written
 *   by the clause list.
 * - **Only the gist after a hinge** (`thahum blarm`, stand-in-vowels.md#stand-in): `gist`. A reading that carries it
 *   does not answer a question about the whole link, and one that does not carry it answers one about the gist.
 * - **Which of two words covers the other** (word-reach.md#earlier-covers-later): `looser(R, W)` or `tighter(R, W)` for a new noun
 *   and a word that covers a claim, as *always*, a say word or PLAN does ({@link orders}). A looser reading does not answer a question on the tighter one.
 * - **What an action taken again involves** (`zalazun vazozor`, *does the same with Azozon*,
 *   resume-sense.md#resuming-in-a-different-role): `involving(E)`, so that *does too* does not say it.
 * - **A sake word on `/w/` before an adjective** (`zedudal wodetham gohamul`, *the tea is pleasantly hot*,
 *   for-a-sake.md#attachment-sites): `property(N, W, S, V, E)`, how the property W of the noun N stands toward the sake S.
 *   The sake is the speaker's, which the mark leaves unsaid, as row 48's question does.
 * - **A feeling word's tail** (`thudathumum.`, how-you-feel.md#feeling-word, row 106): `urge(Who, V)`, `landmark(L)`,
 *   `strength(D)` ({@link feelingMarks}), and how long the feeling lasts (feelings.md#feeling-duration) as `settled(feeling)`
 *   or `passing(feeling)`, none for the middle `-m`.
 * - **What a sentence inside another says so** (`darl`, stand-in-vowels.md#stand-in): `inside(P, M)`, each mark M of its own
 *   words that no term holds (a sake word's property, what an action taken again involves), P the place of its stand-in.
 * - **Whose now** (as-of.md#as-of): `asof(H)` for the snapshot a clause or its stances are measured from, and `would(H)`
 *   for one on `/h/` that nobody claims. These two ask the other way round ({@link shifts}): a reading that carries one
 *   answers only a question that does. A plain claim under `would(H)` is in that snapshot's view too ({@link unclaimedNow}).
 */
import { frontText, HOSTED } from "../forms/leaf-front.js";
import { hookVowelsText } from "../forms/hook-members.js";
import { memberText } from "../forms/set-jobs.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { splitAtom } from "./atom-text.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { rowOf } from "./classes.js";
import { throughAntecedent } from "./steps.js";
import { plainWords } from "./match.js";
import { ZONE_INTENTIONS, claimTerms, deniedClaim, elsewhere, name, over, plainView, seamVowelOf, str, termDetails } from "./translate-helpers.js";
import { leftOpen } from "./translate-closed.js";
import { exceptionsTo, resumedDetails } from "./translate-links.js";
import { adjectiveWord, lapsed, stageOf } from "./adjective-words.js";
import { recastActionsOf } from "./translate-recast.js";
import { feelingMarks, isFeeling, sakeWords } from "./translate-feeling.js";
import { thingKind } from "./translate-numeric.js";
import { wrapText, type Ctx, type Frames } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Detail, Frame, Link, Reading, Term } from "./types.js";
import { BOOKMARK, detailNumber, isNameInstance, possibly, unclaimed, wholeDetails } from "./value.js";

/** When a channel places what it claims (dated-channel.md#counting-from-now: "MEMORY is the past, LIVE is now"), by the first part of its gloss (`MEMORY.strong`); the other channels leave the time free. */
const TIMES: Readonly<Partial<Record<string, "present" | "past">>> = { LIVE: "present", MEMORY: "past" };
const channelName = (channel: Frame | undefined): string => (channel?.values["gloss"] ?? "").split(".")[0]!;
const timeOf = (channel: Frame | undefined): "present" | "past" | undefined => TIMES[channelName(channel)];

/** The two ends of the settled-to-passing scale, by the ending. */
const GRADES: Readonly<Partial<Record<string, "settled" | "passing">>> = { [ENDING.concrete]: "settled", [ENDING.resume]: "passing" };

/** A graded word's end of the scale around `what`, none for the middle `-m`. */
export function gradeOf(frame: Frame, what: string): string | undefined {
  const grade = GRADES[frame.values["ending"] ?? ""];
  return grade && `${grade}(${what})`;
}

/** What the `bl-` word after a channel, PLAN or a stance says: whom or what the claim came from, or when the event is. */
type HostedFact = { when: "source"; S: string } | { when: "at"; When: string };

/**
 * What a frame's `bl-` word says (evidentiality.md#source, dated-channel.md#counting-from-now): the source, a label in the
 * offset's place, a date (`bl_#22,7`) or a digitless offset (`blral`, some time after now), as its value, or an offset
 * (`blazurom grubal`, `rel(Unit, N)`), which `offset` is the count of. Undefined when the frame hosts nothing, and
 * `noRow` when the hosted word is none of these (a list, a clause, an offset noun with more than its count).
 */
export function hostedFact(tr: Translator, frame: Frame, source: (t: Term) => string): { fact: HostedFact; offset?: Detail } | "noRow" | undefined {
  const hosted = frame.hosted;
  if (!hosted) return undefined;
  if (hosted.kind === "number") return { fact: { when: "at", When: tr.value(hosted.word) } };
  const offset = hosted.kind === "thing" ? hosted.details.find((d) => d.kind === "amount") : undefined;
  if (offset && hosted.kind === "thing") {
    const amount = detailNumber(offset);
    if (!amount || hosted.details.length !== 1) return "noRow";
    return { fact: { when: "at", When: `rel(${name(hosted.root)},${tr.value(amount)})` }, offset };
  }
  if (hosted.kind === "thing" || hosted.kind === "pronoun" || hosted.kind === "listener" || hosted.kind === "speaker" || hosted.kind === "we") return { fact: { when: "source", S: source(hosted) } };
  return "noRow";
}

/**
 * The person a word with `-x` stands for with their people: a name, the speaker, a listener or *you and I*; undefined for
 * any other term, a kind's indefinite group and one of a name (`-lnx`) among them. A pointer to the group is the group
 * (the topic, a landmark), but on a plain `-r` it is the person alone (plurality.md#associative).
 */
function anchorOf(term: Term): Term | undefined {
  const word = term.kind === "thing" ? term.head : "word" in term ? term.word : undefined;
  if (term.kind === "pronoun" && !word?.plural) return term.antecedent && term.word.ending !== ENDING.resume ? anchorOf(term.antecedent) : undefined;
  if (!word?.plural) return undefined;
  const t = throughAntecedent(term);
  return (t.kind === "thing" && t.named && t.values?.["ending"] !== ENDING.nameInstance) || t.kind === "speaker" || t.kind === "listener" || t.kind === "we" ? t : undefined;
}

/** Those whom plural *you* was called by with their people (`yazozonx. zawanx vehohel.`, collectives.md#vocatives-y). */
function calledWithPeople(tr: Translator, you: Extract<Term, { word: unknown }>, ctx: Ctx): Term[] {
  const links = [ctx.reading, tr.home(you, ctx)].flatMap((r) => r.links.filter((l) => l.kind === "addressees" && l.words.includes(you.word)));
  return [...new Set(links.flatMap((l) => (l.frame?.party ? [l.frame.party] : [])))].flatMap((party) => anchorOf(party) ?? []);
}

/** A term with every one inside it: a list's members, and what its details host. */
function ofTerm(t: Term): Term[] {
  if (t.kind !== "list") return [t, ...termDetails(t).flatMap(ofDetail)];
  return [t, ...t.members.flatMap(ofTerm), ...[...(t.bound ? [t.bound] : []), ...(t.sharedDetails ?? [])].flatMap(ofDetail)];
}

/** The terms a detail hosts, itself or through its own details. */
const ofDetail = (d: Detail): Term[] => [...(d.hosted ? ofTerm(d.hosted) : []), ...(d.details ?? []).flatMap(ofDetail)];

/** Every term a reading says, in its claim's places, on its details and under its frames; a content clause's are its own reading's. */
function termsOf(tr: Translator, reading: Reading): Term[] {
  const ofFrame = (f: Frame): Term[] => [...[f.party, f.hosted].flatMap((t) => (t ? ofTerm(t) : [])), ...(f.details ?? []).flatMap(ofDetail), ...(f.inner ?? []).flatMap(ofFrame)];
  return [...claimTerms(reading.claim, false).flatMap(ofTerm), ...[...reading.claim.details, ...resumedDetails(tr, reading.claim, reading)].flatMap(ofDetail), ...reading.frames.flatMap(ofFrame)];
}

/** The mark of a list that no rule closes to the rest, at its place in the claim. */
export const closedMark = (place: string): string => `closed(${place})`;
/** The mark of a hinge's stand-in on `-rm` (`thahum blarm`), whose sentence is only the gist of what the link is with. */
const GIST = "gist";
/** Whether a mark is a {@link closedMark}, which only a question on what follows asks for. */
export const isClosing = (mark: string): boolean => mark.startsWith("closed(");
/** Whether no question asks for a mark itself: a hinge's gist and an order ({@link orders}), which are compared with what the question says instead ({@link fallsShort}). */
export const isCompared = (mark: string): boolean => mark === GIST || /^(looser|tighter)\(/.test(mark);
/**
 * Whether a statement's mark says that its claim is less than the question's, `asked` the question's marks: a hinge's
 * gist to a question on the whole, and the looser of two orders to one that has the tighter. Whoever says more says the
 * less too.
 */
export const fallsShort = (mark: string, asked: ReadonlySet<string>): boolean => (mark === GIST ? !asked.has(GIST) : mark.startsWith("looser(") && asked.has(mark.replace("looser", "tighter")));

/** Whether a stand-in says its sentence is the whole content: one on `-rl`, or one that stands for what was said. */
const saysWhole = (l: Link): boolean => l.kind === "standInBack" || l.values?.["ending"] === ENDING.standInLocked;

/** Whether a link is the stand-in of one of the reading's hinges, not of a channel, whose grounds are data on the reading. */
const hingeLink = (reading: Reading, l: Link): boolean => reading.frames.some((f) => f.member !== "channel" && f.hosted?.kind === "clause" && f.hosted.reading.id === l.to);

/** Whether a hinge of the reading takes only the gist of its sentence (`thahum blarm`). */
const hingeGist = (reading: Reading): boolean => reading.links.some((l) => l.kind === "standIn" && hingeLink(reading, l) && !saysWhole(l));

/** The stand-ins of the time hinges a reading says again (`habar` after `habam blarl …`): each is in the reading that said its hinge. */
function resumedStandIns(tr: Translator, reading: Reading): Link[] {
  const said = reading.claim.details.flatMap((d) => (d.resumes && d.hosted?.kind === "clause" ? [d.hosted.reading.id] : []));
  return said.length ? [...tr.byId.values()].flatMap((r) => (r === reading ? [] : r.links.filter((l) => l.kind === "standIn" && l.to !== undefined && said.includes(l.to)))) : [];
}

/** A sentence that a stand-in's place holds (`darl`), and whether the stand-in says that it is the whole content. */
type Content = { place: string; content: Reading; whole: boolean };

/**
 * The sentences a reading's stand-ins hold, and those inside them. A stand-in inside another's content has both their
 * letters (`dd`). One on `-rl`, and `darth`, which stands for all of what was said, closes its content at its place, as
 * one on `-rm` does not (stand-in-vowels.md#stand-in). A hinge's own stand-in has no place here: its sentence is claimed, or
 * linked by a term, as one said by itself is, which is whole too, so the one on `-rm` has the mark ({@link hingeGist}).
 */
function contentsOf(tr: Translator, reading: Reading, outer = "", seen: readonly Reading[] = []): Content[] {
  if (seen.includes(reading)) return [];
  return [...reading.links, ...resumedStandIns(tr, reading)].flatMap((l) => {
    const content = l.to && (l.kind === "standIn" || l.kind === "standInBack") ? (tr.visited.find((v) => v.id === l.to) ?? tr.byId.get(l.to)) : undefined;
    if (!content) return [];
    const word = l.words[0]!;
    if (!outer && hingeLink(reading, l)) return contentsOf(tr, content, frontText(HOSTED), [...seen, reading]);
    const place = outer + (word.bl ? frontText(HOSTED) : memberText("form.roleLetter", word.pos!));
    return [{ place, content, whole: saysWhole(l) }, ...contentsOf(tr, content, place, [...seen, reading])];
  });
}

/** The sentences that `reading` claims as one: each clause of its join, or itself. */
const clausesIn = (reading: Reading): Reading[] => {
  const inTerm = (t: Term): Reading[] => (t.kind === "list" ? t.members.flatMap(inTerm) : t.kind === "clause" ? clausesIn(t.reading) : []);
  return reading.claim.clauses ? inTerm(reading.claim.clauses) : [reading];
};

/**
 * What a list's join says beside the claims of its items: `phrase` for a set phrase said as one (`-n`,
 * set-joins.md#named-phrase-n), and `rest` for the free choice `ue` offers outside the items it denies (*anything
 * but*, rank-joins.md#invert-u-stacks).
 */
function joinMark(t: Term): string[] {
  if (t.kind !== "list" || !t.members.length) return [];
  return [...(t.values["ending"] === ENDING.named ? ["phrase"] : []), ...(t.values["series"] === SERIES.anythingBut ? ["rest"] : [])];
}

/** The end of the key of an as-of pair whose snapshot is real (as-of.md#as-of); {@link BOOKMARK} is the one you don't claim. */
const LEDGER = ":as-of.ledger";

/** The view and the mark of a claim that *possibly* covers. */
export const POSSIBLE = "possible";

/** The marks of a claim's as-of pairs, resumed ones through the snapshot they take. */
function asOfMarks(claim: Claim, text: (t: Term) => string): string[] {
  return wholeDetails(claim).flatMap((d) => {
    if (!d.hosted || !(d.key.endsWith(LEDGER) || d.key.endsWith(BOOKMARK))) return [];
    const snapshot = text(throughAntecedent(d.hosted));
    return [`asof(${snapshot})`, ...(unclaimed(d) ? [`would(${snapshot})`] : [])];
  });
}

/**
 * The view a claim measured from a snapshot nobody claims is held in, `would(H)` (as-of.md#as-of: "a placeholder you are
 * not claiming"), as an imagined scene is held in its own: *would be sitting* says nothing of now, so a plain denial
 * leaves it be and no rule about sitting takes it. What *possibly* covers is held in a view of its own (`possible`) for the
 * same reasons. Undefined for any other claim.
 */
export function unclaimedNow(tr: Translator, claim: Claim, ctx: Ctx): { holder: string; says: string } | undefined {
  if (wholeDetails(claim).some(possibly)) return { holder: POSSIBLE, says: "what may be so" };
  const hosted = wholeDetails(claim).find(unclaimed)?.hosted;
  return hosted && { holder: `would(${tr.term(throughAntecedent(hosted), frontText(HOSTED), { ...ctx, asserted: false })})`, says: "a snapshot nobody claims" };
}

/** Whether a word on a claim says that it may be so, or that it would be, and not that it is (`hogugem`, `hunom`). */
export const unsure = (claim: Claim): boolean => wholeDetails(claim).some((d) => possibly(d) || unclaimed(d));

/**
 * {@link unclaimedNow} as the wrap of a clause that is no reading of its own: a clause of a join, or the clause of a
 * hinge. Its words write no mark, since the reading's other clauses are claimed without them, so the view alone says
 * that nobody claims it ({@link inView}).
 */
export function unclaimedView(tr: Translator, claim: Claim, ctx: Ctx): { kind: "view"; holder: string } | undefined {
  const now = unclaimedNow(tr, claim, ctx);
  if (now) tr.holders.set(now.holder, now.says);
  return now && { kind: "view", holder: now.holder };
}

/** What a term says in the view of its own word (`view(possible, T)`, `view(would(H), T)`), with that view; undefined for any other term. */
export function viewed(term: string): { wrap: { kind: "view"; holder: string }; inner: string } | undefined {
  const { name, args } = splitAtom(term);
  const [holder, inner] = args;
  return name === "view" && args.length === 2 && (holder === POSSIBLE || holder!.startsWith("would(")) ? { wrap: { kind: "view", holder: holder! }, inner: inner! } : undefined;
}

/** A clause's own term in the view its own word holds it in ({@link unclaimedView}), or the term itself. */
export const inOwnView = (tr: Translator, claim: Claim, text: string, ctx: Ctx): string => (viewed(text) ? text : wrapText(unclaimedView(tr, claim, ctx), text));

/**
 * The context of what follows from a clause that its own word holds in a view: that view, inside the holder's where
 * there is one. Undefined under any other wrap, where no row holds one in the other.
 */
export function ownViewCtx(tr: Translator, claim: Claim, ctx: Ctx): Ctx | undefined {
  const view = unclaimedView(tr, claim, ctx);
  const outer = ctx.wrap;
  if (!view || !outer) return view ? { ...ctx, wrap: view } : ctx;
  return outer.kind === "view" && plainView(outer) && !outer.scene ? { ...ctx, wrap: { ...outer, scene: view.holder } } : undefined;
}

/** Whether an atom is held in the view of a mark's word, and so carries the mark by itself: `possible`, or `would(H)` with the `asof(H)` beside it. */
export const inView = (mark: string, atom: string): boolean => atom.startsWith(`view(${mark},`) || (mark.startsWith("asof(") && atom.startsWith(`view(${mark.replace("asof", "would")},`));

/**
 * Whether a statement's mark keeps an atom of it from a question that lacks the mark: `would(H)` and `possible` any atom,
 * since nobody claims it, and `asof(H)` one that is no plain claim (`residue(T)`, `want(H, T)`), since its word is measured
 * from that snapshot and the question's from now. A mark that {@link fallsShort} keeps the same atoms, a hinge's link
 * among them, from the question that asks more; the two sentences a hinge links are claimed all the same.
 */
export const shifts = (mark: string, plain: boolean): boolean => mark.startsWith("would(") || mark === POSSIBLE || (!plain && mark.startsWith("asof("));

/** What a channel says of how you know: which one it is, and how strong the evidence is. */
const channelMarks = (f: Frame): (string | undefined)[] => {
  const channel = channelName(f).toLowerCase();
  return channel ? [`by(${name(channel)})`, gradeOf(f, name(channel))] : [];
};

/** PLAN's `-m`: the steps are worked out, which neither a direction nor a plan with its backups ready says of itself. */
const stepsMark = (f: Frame): string | undefined =>
  ZONE_INTENTIONS[f.key] === "plan" && f.values["ending"] === ENDING.abstract && !(f.details ?? []).length ? "steps(plan)" : undefined;

/**
 * A new noun beside a word that covers a claim (*always*, *never*, a say word, PLAN, WANT, a decision, a prescription,
 * *still*, *no longer* or *not yet*), where the one said first covers the other (word-reach.md#earlier-covers-later). The two orders have one term, so a mark tells them apart, `looser(R, W)` or
 * `tighter(R, W)`, R the noun's role and W the word: *always, a dog walks* may be another dog each time, so it does not say that one dog
 * always walks, and *you may walk by a lake* does not say that there is a lake you may walk by. Under *never*, a ban,
 * *no longer* and *not yet* it is the other way round: that one dog never walks leaves the others open. So it is where the
 * act is denied (*he ought to give no gift* says more than *there is a gift he ought not to give*). *Already* asks for no
 * more than the claim, whichever noun it is of, so it has no order. Nor has a channel, which says only how you know.
 */
function orders(reading: Reading): string[] {
  /** Whether a word denies what it covers; undefined for a word that has no order here. */
  const denies = (f: Frame): boolean | undefined => {
    if (f.family === "say") return seamVowelOf(f, "answer") === VOWEL.close;
    if (ZONE_INTENTIONS[f.key]) return false;
    if (f.key === "lexReading:sake") return seamVowelOf(f, "stanceVowel") === VOWEL.front ? false : undefined;
    const stage = f.family === "phase" ? stageOf(f) : undefined;
    if (stage) return stage === "already" ? undefined : lapsed(stage);
    if (f.key !== "lexReading:restrictor" || f.values["ending"] !== ENDING.concrete) return undefined;
    return f.values["series"] === SERIES.everythingBut ? false : f.values["series"] === SERIES.and && !f.occasions?.length ? true : undefined;
  };
  const denied = deniedClaim(reading.claim);
  // `vur` is *something else*, which denies no act.
  const noAct = !!denied && denied.list.values["ending"] !== ENDING.resume;
  return reading.frames.flatMap((word) => {
    const own = denies(word);
    if (own === undefined) return [];
    const bars = own !== noAct;
    return reading.frames.flatMap((f) => {
      if (f.key !== "slot:newMember" || !f.hosted) return [];
      const before = over(reading, f, word);
      if (!before && !over(reading, word, f)) return [];
      const role = CLAIM_ROLES.find((r) => reading.claim.roles[r] && ofTerm(reading.claim.roles[r]).includes(f.hosted!));
      return [`${before === bars ? "looser" : "tighter"}(${role ? memberText("form.roleLetter", role) : frontText(HOSTED)},${str(word.words[0]!.raw)})`];
    });
  });
}

/** Whether a claim is clauses under a closed *and* join, as a *because*'s condition may be (`… thahum blarl A xal B`): nothing else happened. */
const closedClauses = ({ clauses }: Claim): boolean => clauses?.kind === "list" && clauses.values["series"] === SERIES.and && clauses.values["ending"] === ENDING.concrete;

/** The marks of a reading's words, `own` the channel on your own claim. */
function marksOf(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx, own: Frame | undefined): string[] {
  // Your own channel, a holder's or another inside the holder's view (row 53); with none stated, the one carried here.
  const stated = [own, frames.channel, frames.heldChannel].filter((f) => f !== undefined);
  const carried = reading.links.filter((l) => l.kind === "carriedFrame" && l.key === "carry:channel").map((l) => l.frame);
  const channels = (stated.length ? stated : carried).filter((f) => f !== undefined);
  const time = channels.map(timeOf).find((t) => t !== undefined);
  const notional = frames.notional ?? reading.links.find((l) => l.kind === "carriedFrame" && l.key === "carry:notional")?.frame;
  const intention = frames.intention && ZONE_INTENTIONS[frames.intention.key];
  const stage = frames.phase && stageOf(frames.phase);
  const against = (frames.zone?.inner ?? []).flatMap((f) => (ZONE_INTENTIONS[f.key] ? [gradeOf(f, `against(${ZONE_INTENTIONS[f.key]})`)] : []));
  const cause = frames.cause;
  const hinged = !!(frames.because ?? frames.hinge);
  const text = (t: Term): string => tr.term(t, frontText(HOSTED), { ...ctx, asserted: false });
  const mention = reading.links.find((l) => l.key === "body:topicMarker")?.words[0];
  // A question reads the noun it resumes afresh, with no constant of the log's, so a thing with no name goes by its kind.
  const byKind = (t: Term): string => {
    const of = throughAntecedent(t);
    return of.kind === "thing" && (!of.named || isNameInstance(of)) ? thingKind(tr, of) : text(of);
  };
  const degrees = (frames.restrictor?.details ?? []).filter((d) => d.values["degree"] !== undefined);
  tr.write(...degrees);
  const people = tr.visited.flatMap((v) => termsOf(tr, v).flatMap((t) => {
    const anchor = anchorOf(t);
    if (!anchor) return [];
    const role = CLAIM_ROLES.find((r) => v.claim.roles[r] && ofTerm(v.claim.roles[r]).includes(t));
    const mark = (kind: "with" | "addressed", who: Term): string =>
      `${kind}(${role ? memberText("form.roleLetter", role) : frontText(HOSTED)},${tr.term(who, frontText(HOSTED), { ...ctx, reading: v, asserted: false })})`;
    // `awanx` is the address set; a pointer with `-x` back to one *you* is that person with their people.
    if (anchor.kind !== "listener" || !anchor.word.plural) return [mark("with", anchor)];
    return [mark("addressed", anchor), ...calledWithPeople(tr, anchor, { ...ctx, reading: v }).map((p) => mark("with", p))];
  }));
  // A source with no name goes by its kind, as what an action taken again involves does.
  const source = (t: Term): string => (t.kind === "thing" && !t.named ? thingKind(tr, t) : text(t));
  const held = !!frames.holder || reading.links.some((l) => l.kind === "carriedFrame" && l.key === "carry:holder");
  const mine = held ? [] : channels;
  const hosts = [...mine, frames.intention, frames.may, frames.notional].flatMap((f) => {
    const said = f && hostedFact(tr, f, source);
    // On LIVE an offset, which is zero there, only repeats *now* (dated-channel.md#now).
    if (!said || said === "noRow" || (said.offset && timeOf(f) === "present")) return [];
    return [said.fact.when === "source" ? `source(${said.fact.S})` : `at(${said.fact.When})`];
  });
  const properties = (reading: Reading): string[] => claimTerms(reading.claim).flatMap((t) => termDetails(t).flatMap((d) => {
    const word = adjectiveWord(d);
    const f = word?.term === "beside" ? word.frame : undefined;
    const noun = reading.claim.predicate.includes(t) ? reading.claim.roles.subject : t;
    if (!f || !noun) return [];
    tr.write(f);
    const { root, ending } = f.values;
    return [`property(${byKind(noun)},${str(plainWords(d))},${name(root!)},${seamVowelOf(f, "stanceVowel")!},${name(ending!)})`];
  }));
  // *Not at X* leaves open where they are, and *somewhere else* does not.
  const ofClaim = (r: Reading): string[] => [...(elsewhere(r.claim) ? ["elsewhere"] : []), ...recastActionsOf(r.claim).map((a) => `involving(${byKind(a.of)})`), ...properties(r)];
  const contents = contentsOf(tr, reading);
  // The outcome of *because*, *although* or *so* is in the view of its own word, and the condition is claimed beside it.
  const ownView = !!(frames.because ?? frames.although ?? frames.result) && !ctx.wrap && unsure(reading.claim);
  return [
    ...(ctx.deny ? [] : [...leftOpen(tr, reading), ...contents.flatMap((c) => (c.whole ? [c.place] : []))]).map(closedMark),
    ...contents.flatMap(({ place, content }) => clausesIn(content).flatMap(ofClaim).map((m) => `inside(${place},${m})`)),
    ctx.deny || !hingeGist(reading) ? undefined : GIST,
    (hinged || frames.although) && tr.visited.some((v) => v !== reading && closedClauses(v.claim)) ? closedMark(memberText("form.roleLetter", ROLE.joiner)) : undefined,
    ...orders(reading),
    ...tr.visited.flatMap((v) => termsOf(tr, v).flatMap(joinMark)),
    ...ofClaim(reading),
    time,
    ...mine.flatMap(channelMarks),
    ...hosts,
    notional && gradeOf(notional, "notional"),
    intention && (gradeOf(frames.intention!, intention) ?? stepsMark(frames.intention!)),
    stage && gradeOf(frames.phase!, stage),
    ...against,
    ...(ctx.contrary ?? []),
    cause && (hinged ? "mechanism" : cause.hosted && `make(${text(cause.hosted)})`),
    ...degrees.map((d) => `degree(${d.values["degree"]!.toLowerCase()})`),
    mention?.ending && `mention(${mention.ending.toLowerCase()})`,
    ...(ownView ? [] : [wholeDetails(reading.claim).some(possibly) ? POSSIBLE : undefined, ...asOfMarks(reading.claim, text)]),
    ...feelingMarks(tr, reading, frames, ctx, source),
    ...sakeWords(frames).filter(isFeeling).map((f) => gradeOf(f, "feeling")),
    ...people,
  ].filter((m) => m !== undefined);
}

/** Row 100: a reading's marks, written beside its claim and kept for a question ({@link Translator.marks}). */
export function markRows(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx, own?: Frame): void {
  writeMarks(tr, reading, ctx, new Set(marksOf(tr, reading, frames, ctx, own)));
}

/** A reading's marks as row 100's rules, kept for a question. */
export function writeMarks(tr: Translator, reading: Reading, ctx: Ctx, marks: ReadonlySet<string>): void {
  if (!marks.size) return;
  tr.marks.set(reading.id, marks);
  for (const M of marks) tr.fromRow({ ...ctx, gate: undefined, choice: false }, 100, { values: { Id: ctx.id, M } });
}

/**
 * The rules that keep a claim and a denial of two times from clashing: `apart(Q, P)`, which the clash rules read, holds
 * when every reading that denies Q is of one time and every one that claims P of the other. A reading with no time may
 * be of either, so it still clashes with both. Written only where the log has both times.
 */
export function timeRules(tr: Translator): string[] {
  const said = new Set([...tr.marks.values()].flatMap((marks) => [...marks]));
  if (!said.has("past") || !said.has("present")) return [];
  const view = (t: string): string => `view(H, ${t})`;
  const pairs = [(t: string) => t, view].flatMap((w) => [
    `apart(${w("P")}, ${w("P")}) :- dated(${w("neg(P)")}, T), dated(${w("P")}, U), T != U.`,
    `apart(${w("Q")}, ${w("P")}) :- dated(${w("neg(Q)")}, T), dated(${w("P")}, U), T != U, fits(Q, P).`,
  ]);
  return [
    "time(past). time(present).",
    "timed(R) :- mark(R, T), time(T).",
    "said(C, T) :- fired(R, C), mark(R, T), time(T).",
    "undated(C) :- fired(R, C), not timed(R).",
    "undated(C) :- said(C, past), said(C, present).",
    "dated(C, T) :- said(C, T), not undated(C).",
    ...pairs,
  ];
}

/** Whether two terms of a role are one person: the same term once each is read through its antecedent. */
const sameOne = (tr: Translator, a: Term, b: Term, ctx: Ctx, other: Reading): boolean => {
  const [x, y] = [throughAntecedent(a), throughAntecedent(b)];
  if (x.kind === "thing" && y.kind === "thing") return !!x.named && !!y.named && x.root === y.root;
  return x.kind === y.kind && (x.kind === "speaker" || x.kind === "listener" || x.kind === "we") && tr.term(x, HOSTED, ctx) === tr.term(y, HOSTED, { ...ctx, reading: other });
};

/**
 * The claim of a person with their people whom a later sentence takes out (`zazozonx vowurol. ul zazozor vowurol vul.`,
 * hooks.md#except-ul): written with the hook and that person as a detail, as the one sentence `zazozonx ul zazozor
 * vowurol.` is, so it says nothing of them alone. Undefined when nothing takes them out.
 */
export function exceptAnchor(tr: Translator, reading: Reading, ctx: Ctx): Claim | undefined {
  const claim = reading.claim;
  const details = CLAIM_ROLES.flatMap((role) => {
    const group = claim.roles[role];
    const anchor = group && anchorOf(group);
    if (!anchor) return [];
    return exceptionsTo(tr, reading.id).flatMap(({ hook, reading: later }): Detail[] => {
      const t = later.claim.roles[role];
      const one = (t?.kind === "list" ? t.members : t ? [t] : []).find((m) => !anchorOf(m) && sameOne(tr, anchor, m, ctx, later));
      if (!one) return [];
      const key = "hookJob:clause";
      return [{ kind: "hook", construction: key, key, anchor: rowOf(key).anchor, words: [...hook.words], values: { series: hookVowelsText(VOWEL.close), ending: ENDING.concrete }, hosted: throughAntecedent(one) }];
    });
  });
  return details.length ? { ...claim, details: [...claim.details, ...details] } : undefined;
}
