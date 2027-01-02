// What a body with no verb reads as: a claim, kept as it stands, or a short reply.
// The resolve stage's `fillAnswers` calls it.
import { isGreeting, isNoKindFence } from "./ast-walk.js";
import { isClauseAdverb } from "./classify.js";
import { endsAt } from "./discourse-slots.js";
import type { FormInventory } from "../forms/inventory.js";
import { isTopicCompound, isTopicSpan, linkerEnglish } from "./linkers.js";
import { actWord, isCommandAct } from "./series.js";
import type { Unit, SharedRecord, Utterance, Clause, NpCoord, BodyClause, LexWord, LeftEdge } from "./types.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";

/** A clause or island with a verb anywhere in its own units, its islands, or its clause list's members. */
export function hasVerb(units: Unit[]): boolean {
  return units.some(
    (unit) =>
      unit.kind === "vp" ||
      (unit.kind === "island" && hasVerb(unit.island.units)) ||
      (unit.kind === "clauseCoord" && [unit.coord.first, ...unit.coord.links.map((link) => link.clause)].some((c) => c && hasVerb(c.units))),
  );
}

/** What a body with no verb reads as (predication.md#existence, fill-ask-jobs.md#short-replies). */
export type VerblessKind = "claim" | "kept" | "shortReply";

/** A sentence in text order: its utterance and body (none for an utterance with no body). */
export type SentenceAt = { utteranceIndex: number; bodyIndex?: number };

/** What `verblessKind` reads besides the tree: the resolve stage's shared records and goodbye sentences. */
export type VerblessContext = { shared: readonly SharedRecord[]; goodbyes: readonly { utteranceIndex: number; bodyIndex: number }[] };

function sentencesOf(utterances: readonly Utterance[]): SentenceAt[] {
  return utterances.flatMap((utterance, utteranceIndex) =>
    utterance.bodies.length === 0 ? [{ utteranceIndex }] : utterance.bodies.map((_body, bodyIndex) => ({ utteranceIndex, bodyIndex })),
  );
}

/**
 * A sentence with a clause: a body that is not a citation, a reaction's target or a lone clause join with no clause in it.
 * A reply of `/w/` words alone holds no clause of its own, but it says the sentence before again with its words, as any
 * reply does, so the next reply builds on it (`yel zazozon guzemel. wal. hanurul.`, fill-ask-jobs.md#short-replies).
 */
function hasClause(utterances: readonly Utterance[], at: SentenceAt): boolean {
  const body = at.bodyIndex === undefined ? undefined : utterances[at.utteranceIndex]!.bodies[at.bodyIndex];
  if (!body || body.fragment || isGreeting(body.clause)) return false;
  // What a reaction reacts to is no clause, so a reply skips it as it skips a bare interjection.
  if (at.bodyIndex === 0 && isReactionTarget(utterances[at.utteranceIndex]!)) return false;
  return body.wReply !== undefined || (!isEmptyClauseJoin(body.clause) && body.clause.units.length > 0);
}

/**
 * The sentence a short reply reaches back to (the `sentenceBefore` row): the latest
 * earlier sentence with a clause, whoever said it; a call, a polar word or an interjection is skipped, and a goodbye ends it.
 */
export function sentenceBeforeReply(
  utterances: readonly Utterance[],
  goodbyes: VerblessContext["goodbyes"],
  utteranceIndex: number,
  bodyIndex: number,
): SentenceAt | undefined {
  const sentences = sentencesOf(utterances);
  const at = sentences.findIndex((s) => s.utteranceIndex === utteranceIndex && s.bodyIndex === bodyIndex);
  for (let i = at - 1; i >= 0; i--) {
    const s = sentences[i]!;
    if (endsWindow(goodbyes, s)) return undefined;
    if (hasClause(utterances, s)) return s;
  }
  return undefined;
}

/** A goodbye sentence, after which nothing reads the sentence before (the `sentenceBefore` row's goodbye cell). */
function endsWindow(goodbyes: VerblessContext["goodbyes"], s: SentenceAt): boolean {
  return goodbyes.some((g) => g.utteranceIndex === s.utteranceIndex && g.bodyIndex === (s.bodyIndex ?? 0)) && endsAt("sentenceBefore", "goodbye");
}

/**
 * The sentence right before this one (the `sentenceBefore` row), which a sentence linker, a discourse hook or a polar word
 * reads, whoever said it and whatever it is (sentence-linkers.md#past-a-period): none for a text's first sentence (a
 * conversation's, or a quote's, whose words are parsed as a text of their own) and for the sentence after a goodbye.
 */
export function sentenceRightBefore(utterances: readonly Utterance[], goodbyes: VerblessContext["goodbyes"], utteranceIndex: number, bodyIndex?: number): SentenceAt | undefined {
  const sentences = sentencesOf(utterances);
  const at = sentences.findIndex((s) => s.utteranceIndex === utteranceIndex && (s.bodyIndex ?? 0) === (bodyIndex ?? 0));
  const before = at > 0 ? sentences[at - 1]! : undefined;
  return before && !endsWindow(goodbyes, before) ? before : undefined;
}

/**
 * The words of a sentence that read the sentence right before it, in text order: its polar words and the discourse hooks
 * at its front (the turn's edge, so its first sentence's), and its sentence linker: a published linker
 * (sentence-linkers.md#sentence-linkers) or a join word that opens the sentence (sentence-linkers.md#continue-x). A topic
 * word on `/x/` sets or returns to a topic (topic.md#topic) and a number on `/x/` numbers a point
 * (number-roles.md), so neither is one of them.
 */
export function readsSentenceBefore(left: LeftEdge | undefined, body: BodyClause | undefined, inventory: FormInventory): LexWord[] {
  const edge = left ? [...left.polars, left.hook, ...(left.moreHooks ?? [])] : [];
  const linker = body?.linker && (linkerEnglish(body.linker, inventory) !== undefined || body.linker.family.kind === "joinMarker") ? body.linker : undefined;
  return [...edge, linker].filter((word): word is LexWord => word !== undefined).sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
}

/** `xal.`, `xam.`: a clause join with no clause in it (verb-and-stance-joins.md). */
function isEmptyClauseJoin(clause: Clause): boolean {
  const [only, ...rest] = clause.units;
  return rest.length === 0 && only?.kind === "clauseCoord" && !only.coord.first && only.coord.links.every((link) => !link.clause);
}

/**
 * A claim with no verb (predication.md#existence): a `/z/` subject plus a predicate, a `/ɡ/` word (a predicate unit, a
 * hinge's predicate adjective, or a shared `/ɡ/` right after a list's join that is not a fence's kind, with no place hook
 * after it), an IDENTITY pair, or a place hook with its `/b/`. A genitive `om` pair is not a predicate, but a `/ɡ/` the subject's package
 * keeps right before it is (`zodozel gelazem om bluwen.`). `g` for a claim that says a `/ɡ/` word of its subject, which a
 * lone `vul` reply denies (fill-ask-jobs.md#short-replies); `place` for a place hook with its `/b/` and no `/ɡ/` word.
 * Before the resolver has read the shared words, `kinds` takes each as a fence's kind, which says nothing.
 */
export function verblessClaim(clause: Clause, shared: readonly SharedRecord[] | "kinds"): "g" | "place" | undefined {
  if (saysG(clause, shared)) return "g";
  const subjectAt = clause.units.findIndex((unit) => unit.kind === "np" && unit.coord.level === ROLE.subject);
  return subjectAt >= 0 && hasPlace(clause.units.slice(subjectAt + 1)) ? "place" : undefined;
}

const isBNoun = (unit: Unit | undefined): boolean => unit?.kind === "np" && unit.coord.level === ROLE.extraNoun;

/**
 * A place hook with its `/b/` among the units after the subject (hooks.md#extra-noun). A hook right after a `/b/` noun
 * says where that noun is and not the subject, as in a sentence with a verb, so it is no claim (`zazozon bozerom el blohahal`).
 */
function hasPlace(rest: readonly Unit[]): boolean {
  return rest.some((unit, i) => unit.kind === "hook" && unit.job === "extraNoun" && isBNoun(rest[i + 1]) && !isBNoun(rest[i - 1]));
}

/** A verbless claim's `/ɡ/` word: each way a subject has one said of it (`verblessClaim`). */
function saysG(clause: Clause, shared: readonly SharedRecord[] | "kinds"): boolean {
  const subjectAt = clause.units.findIndex((unit) => unit.kind === "np" && unit.coord.level === ROLE.subject);
  if (subjectAt < 0) return false;
  if (clause.predicateAdj) return true;
  // A `/ɡ/` predicate, graded or a blank, may come before its subject too (`gamahum zarl zazozon vowurol.`, `yel gar zodozel.`).
  if (clause.units.some((unit) => unit.kind === "predicate" || unit.kind === "adjectiveCoord")) return true;
  const rest = clause.units.slice(subjectAt + 1);
  const subject = clause.units[subjectAt] as { coord: NpCoord };
  const next = rest[0];
  const last = subject.coord.parts.at(-1)?.items.at(-1);
  // `/h/` words before a noun with one `/ɡ/` keep that `/ɡ/` its predicate, as `markPredicateAdj` reads it with none before
  // (`hual zerulal gohem blugalal.`); a name with nothing after keeps its `/ɡ/` words (proper-names.md#multipart-names).
  const onlyH = (units: readonly Unit[]): boolean => units.every((unit) => unit.kind === ROLE.adverb);
  const onePart = subject.coord.parts.length === 1 && !subject.coord.parts[0]!.join && subject.coord.parts[0]!.items.length === 1;
  if (subjectAt > 0 && onlyH(clause.units.slice(0, subjectAt)) && onlyH(rest) && onePart && last?.kind === "package") {
    const { package: noun } = last;
    const name = rest.length === 0 && !noun.head.pos && noun.head.ending === ENDING.named;
    if (!noun.adjCoord && noun.adjs.length === 1 && noun.adjs[0]!.word.pos === ROLE.adjective && !name) return true;
  }
  if (next?.kind === "hook" && next.job === "genitive" && last?.kind === "package" && last.package.adjs.at(-1)?.word.pos === ROLE.adjective) return true;
  // A lone content noun whose package keeps several `/ɡ/` words, with nothing but `/h/` words after: the last is its
  // predicate (`zodozel gonumul gelazem.`), as one `/ɡ/` is (`markPredicateAdj`).
  if (
    onePart &&
    last?.kind === "package" &&
    last.package.head.family.kind === "content" &&
    last.package.adjs.length > 1 &&
    last.package.adjs.every((adj) => adj.word.pos === ROLE.adjective) &&
    rest.every((unit) => unit.kind === ROLE.adverb)
  )
    return true;
  // With no verb, a shared `/ɡ/` after a list's join says what the members are (`zoledel zagedal zal gerulol.`,
  // `zol garolem.`). Before a place hook the place is the claim and the `/ɡ/` describes the members
  // (`zoledel zagedal zal gerulol el blohahal.`), as a `/ɡ/` on a noun does (`zazozon gadamul el blohahal.`).
  // A fence's shared kind (`zul godozel`, *no dog*) or a universal's (`zual godozel`) names the members, not what they are.
  if (hasPlace(rest)) return false;
  return subject.coord.parts.some(
    (part) =>
      part.join &&
      part.shared.some((item) => item.word.pos === ROLE.adjective) &&
      !isNoKindFence(part) &&
      shared !== "kinds" &&
      shared.find((r) => r.join === part.join)?.role !== "kind",
  );
}

/**
 * A lone feeling or sake word, a sentence about you (how-you-feel.md): with no noun, its `/th/` stance words and their
 * partners stay part of it (`thomam thobathumum.`, `thudathumum thahum blerulal.`).
 */
function isLoneSake(clause: Clause): boolean {
  const stances = clause.units.every((unit) => unit.kind === ROLE.adverb && unit.unit.word.pos === ROLE.stance);
  return stances && clause.units.some((unit) => unit.kind === ROLE.adverb && unit.unit.word.family.kind === "x" && unit.unit.word.family.xFamily === "sake");
}

/**
 * A lone topic word: `/x/` on a name or noun with no clause after it, a sentence of its own (topic.md): a content word,
 * a compound (`xwuzeduyol`, `xazozoxalazun`), or a marked span (`glegol x<kimchi>`).
 */
export function isLoneTopic(body: BodyClause): boolean {
  const word = body.linker;
  if (body.clause.units.length > 0 || word?.pos !== ROLE.joiner) return false;
  return word.family.kind === "content" || isTopicCompound(word) || isTopicSpan(word);
}

/** A turn whose first sentence is a reaction with its hook and `/b/`: what you react to (`yohumal ol blazozon.`, more-turn-words.md). */
function isReactionTarget(utterance: Utterance): boolean {
  const [hook, target, ...rest] = utterance.bodies[0]!.clause.units;
  if (utterance.left.interjections.length === 0 || rest.length > 0) return false;
  return hook?.kind === "hook" && hook.job === "extraNoun" && target?.kind === "np" && target.coord.level === ROLE.extraNoun;
}

/** An intention adverb: ATTEMPT, a hostless ability word, a say word (can-and-cant.md#intention-adverbs). */
function isIntentionAdverb(word: LexWord): boolean {
  return isClauseAdverb(word) && word.overlay?.kind !== "residue" && word.overlay?.kind !== "former_climate";
}

/** The ability word on `/h/`, which says there what it says in the verb's place (can-and-cant.md#ability-fallback). */
function isAbilityAdverb(word: LexWord): boolean {
  return isIntentionAdverb(word) && (word.overlay ?? word.hostOverlay)?.kind === "ability";
}

/** A word about the whole claim: a `/th/` word, a clause adverb, or already / still / not yet / no longer on `/h/`. */
function isWholeClaimWord(word: LexWord): boolean {
  return word.pos === ROLE.stance || isClauseAdverb(word) || word.overlay?.kind === "phasal";
}

/** Clauses joined by an `/x/` join, each a claim with no verb (`zodozel gelazem xam zogozel guzemel.`, joins.md#clause-joins). */
function joinsClaims(clause: Clause, shared: readonly SharedRecord[]): boolean {
  const [unit, ...rest] = clause.units;
  if (unit?.kind !== "clauseCoord" || rest.length > 0) return false;
  const members = [unit.coord.first, ...unit.coord.links.map((link) => link.clause)];
  return members.every((member) => member !== undefined && (verblessClaim(member, shared) !== undefined || joinsClaims(member, shared)));
}

/**
 * What a verbless body reads as: a claim (a subject plus a predicate, or a join of such claims), a kept reading (a lone feeling or sake word, a
 * citation, a command with no command before it, a bare *can't* with no clause before it, a lone clause join, a lone topic
 * word, a reaction's hook and `/b/`), or a short
 * reply to the sentence before. `undefined` for a body with a verb.
 */
export function verblessKind(
  utterances: readonly Utterance[],
  context: VerblessContext,
  utteranceIndex: number,
  bodyIndex: number,
): VerblessKind | undefined {
  const utterance = utterances[utteranceIndex]!;
  const body = utterance.bodies[bodyIndex]!;
  const { clause } = body;
  if (hasVerb(clause.units)) return undefined;
  if (body.fragment || isGreeting(clause) || isLoneSake(clause) || isEmptyClauseJoin(clause) || isLoneTopic(body)) return "kept";
  if (bodyIndex === 0 && isReactionTarget(utterance)) return "kept";
  if (verblessClaim(clause, context.shared) || joinsClaims(clause, context.shared)) return "claim";
  const before = sentenceBeforeReply(utterances, context.goodbyes, utteranceIndex, bodyIndex);
  if (isCommandAct(actWord(utterance.left)) && !(before && isCommandAct(actWord(utterances[before.utteranceIndex]!.left)))) return "kept";
  // A bare *can't*: a subject and intention adverbs, in either order (can-and-cant.md#intention-adverbs). Beside the ability
  // word, any word about the whole claim may stand, as it may beside `oda` on `/v/` (`zazozon havem hodaxol.`).
  const subjects = clause.units.filter((unit) => unit.kind === "np" && unit.coord.level === ROLE.subject);
  const ability = clause.units.some((unit) => unit.kind === ROLE.adverb && isAbilityAdverb(unit.unit.word));
  const about = ability ? isWholeClaimWord : isIntentionAdverb;
  const adverbs = clause.units.filter((unit) => unit.kind === ROLE.adverb && about(unit.unit.word));
  if (!before && subjects.length === 1 && adverbs.length > 0 && subjects.length + adverbs.length === clause.units.length) return "kept";
  return "shortReply";
}
