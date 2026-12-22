/**
 * The turn's opening `/y/` words (speech-moves.md, firm-soft.md): act words, calls and reactions, each written from its
 * frame in the meaning view. An act word's gloss is read off the gloss index by its series and ending, so the realizer
 * names no act itself.
 */
import { builtText } from "../forms/built.js";
import { actPartsCode, actPartsJob } from "../parse/word-codes.js";
import type { ClassifyTables } from "../parse/classify.js";
import { ENDING, endingCode, isEnding } from "../parse/ending-jobs.js";
import { seriesGlossIndex } from "../parse/gloss-inverse.js";
import { isSeries, seriesCode } from "../parse/series-jobs.js";
import type { MeaningDetail, MeaningFrame, MeaningLink } from "./meaning.js";
import { isPlainEnding, leaf } from "./words.js";
import { leafOf, marked, ownFrames, plainWord, roleTerm, thingLeaf, toneOf, unit, withPlural } from "./terms.js";
import type { FrameSlots } from "./frames.js";
import { Unrealized } from "./gaps.js";
import { stanceFrame } from "./frames-stance.js";
import { pronounWordLeaf } from "./terms-special.js";
import { payloadGloss } from "./terms-literal.js";
import { preferOf } from "./rows.js";
import { reactionNumberLeaf } from "./numbers.js";
import { ROLE } from "../parse/role-jobs.js";
import { frontCode, frontLeaf } from "../parse/leaf-front.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

const actGlosses = new WeakMap<ClassifyTables, Map<string, string>>();

/**
 * Each act word's or polar word's surface in codes (`yel`, `yaol`) → its leaf gloss (`y-question`, `y-yes`), from the
 * gloss index's closed join forms.
 */
function actGlossOf(surface: string, tables: ClassifyTables): string | undefined {
  let map = actGlosses.get(tables);
  if (!map) {
    map = new Map();
    const act = new RegExp(`^${frontCode(ROLE.act)}[aeou]{1,2}r?[lmr]$`);
    for (const [gloss, surfaces] of seriesGlossIndex(tables).forms) {
      for (const form of [...surfaces].map(builtText)) if (act.test(form) && !map.has(form)) map.set(form, gloss);
    }
    actGlosses.set(tables, map);
  }
  return map.get(surface);
}

/** The act or polar word whose series and ending (series-parts.ts) are the view's, by set and job; undefined for parts none has. */
function actOfParts(series: string | undefined, ending: string | undefined): { set: string; job: string } | undefined {
  return isSeries(series) && isEnding(ending) ? actPartsJob(series, ending) : undefined;
}

/** An act word's or a polar word's code (`yol`): the default spelling of the job its series and ending name. */
function actForm(series: string | undefined, ending: string | undefined): string | undefined {
  return isSeries(series) && isEnding(ending) ? actPartsCode(series, ending) : undefined;
}

/** A view's series as a gap's detail shows it: its code letters, or the value as it is when it is no series. */
const seriesShown = (series: string | undefined): string => (isSeries(series) ? seriesCode(series) : (series ?? "?"));

/**
 * An act word (speech-moves.md#speech-act-beginner, firm-soft.md#firm-or-soft-act, firm-soft.md#act-for-now): `y`,
 * the act's vowel and the ending that stands behind it, offers it softly or holds it for now. The question type
 * (`ask`) is read off the body, so the word does not write it.
 */
export function actGloss(frame: MeaningFrame, tables: ClassifyTables): string {
  const { series, ending, ask, endsCarry, ...rest } = frame.values;
  void ask;
  // A written `yal` that ends a carried frame (evidentiality.md#carry-forward: "A written `yal` ends the frame without
  // starting a new one") is the plain act word: the reader marks it `endsCarry`, and writing it is what ends the frame.
  if (endsCarry !== undefined && (endsCarry !== "yes" || !isStatementWord(frame.values))) throw noRule(`an act word that ends a carried frame on y${seriesShown(series)}${ending ?? "?"}`);
  if (Object.keys(rest).length || frame.party || frame.content || frame.hosted || ownFrames(frame.inner).length || frame.details?.length) {
    throw noRule("an act word with its own parts");
  }
  const form = actForm(series, ending);
  const gloss = form && actGlossOf(form, tables);
  if (!gloss) throw noRule(`an act word of series ${seriesShown(series)} on -${ending ?? "?"}`);
  // A mark on the act word colors that word only (tone-marks.md#showing-your-tone).
  return marked(frame.inner, gloss);
}

/**
 * A polar word (questions.md#polar-particle, polar-inventory.md): `y`, its two vowels and its ending, from the polar
 * link's values. It stands after the act words and before the body.
 */
export function polarGloss(link: MeaningLink, tables: ClassifyTables): string {
  const { series, ending, gloss, ...rest } = link.values ?? {};
  void gloss;
  if (Object.keys(rest).length || link.frame) throw noRule("a polar word with its own parts");
  const form = actForm(series, ending);
  const found = form && actGlossOf(form, tables);
  if (!found) throw noRule(`a polar word of series ${seriesShown(series)} on -${ending ?? "?"}`);
  return found;
}

/** The first act word's default body order (speech-moves.md#act-word-order). */
export type ActOrder = "statement" | "question" | "command";

/**
 * An act word's set and job (`closed.turn.question`), from the series and ending the reader records, which its job
 * names (series-parts.ts); undefined for parts no act word has.
 */
function actJob(values: Readonly<Record<string, string>>): string | undefined {
  const found = actOfParts(values["series"], values["ending"]);
  return found && `${found.set}.${found.job}`;
}

/** The act words that set a body order other than a statement's, by set and job: those that ask and those that direct. */
const ACT_ORDER: Readonly<Record<string, ActOrder>> = {
  "closed.turn.question": "question",
  "closed.stance.justChecking": "question",
  "closed.polar.wonder": "question",
  "closed.turn.command": "command",
  "closed.stance.please": "command",
  "closed.stance.untilToldOtherwise": "command",
};

/** The body order the turn's first act word sets, by its job: an asking word a question, a directing one a command, else a statement. */
export function actOrder(acts: readonly MeaningFrame[], tables: ClassifyTables): ActOrder {
  const job = acts[0] ? actJob(acts[0].values) : undefined;
  return job !== undefined && Object.hasOwn(ACT_ORDER, job) ? ACT_ORDER[job]! : "statement";
}

/**
 * A call's or a reaction's own describing words (speech-moves.md#vocative, more-turn-words.md#describe-turn-word):
 * each on the side of the `/y/` word its row places it (`sentence.reaction.W`, and `sentence.turnWord.gPackage` or
 * `sentence.reaction.gPackage` by `rule`, the trace name of the call or the reaction): `/w/` words before it, `/ɡ/`
 * words after it. A `gl-` word before it reads as the `/ɡ/` word after it, so it is written so.
 */
function described(rule: "turnWord" | "reaction", head: string, details: readonly MeaningDetail[] | undefined, tables: ClassifyTables): string {
  const before: string[] = [];
  const after: string[] = [];
  /** The words on the side of the head that row `id` places its word on (`preferSlot`). */
  const side = (id: string): string[] => {
    const slot = preferOf(id).preferSlot;
    if (slot === "beforeHost") return before;
    if (slot === "afterHost") return after;
    throw new Error(`realizer rows: ${id} places a turn word's describing word at ${slot ?? "no position"}, not beside it`);
  };
  for (const detail of details ?? []) {
    if (detail.key === "slot:nextDescriber") {
      // A call takes no `/w/` (`turnWordModifier`, more-turn-words.md#describe-turn-word).
      if (rule !== "reaction") throw noRule("slot:nextDescriber on a call");
      side("sentence.reaction.W").push(plainWord(detail, ROLE.nextDescriber, detail.values["root"], tables));
    } else if (detail.key === "slot:adj" && detail.values["ending"] === ENDING.named && detail.values["root"] && !detail.details?.length) {
      // A name after a name (`yalon golowon`, a family name): its gloss is the name itself (glosses.md#word-shape).
      const root = detail.values["root"];
      side(`sentence.${rule}.gPackage`).push(leaf(ROLE.adjective, root, ENDING.named, tables) ?? frontLeaf(ROLE.adjective, `${root.charAt(0).toUpperCase()}${root.slice(1)}${endingCode(ENDING.named)}`));
    } else if (detail.key === "slot:adj") side(`sentence.${rule}.gPackage`).push(plainWord(detail, ROLE.adjective, detail.values["root"], tables));
    else throw noRule(`${detail.key} on a /y/ word`);
  }
  return unit([...before, head, ...after]);
}

/**
 * How long the speaker can talk (conversation-length.md#conversation-length), by the stance vowel on a call's or a
 * greeting's name, as the glosser labels it after the name (`y-Alazun-minutes`). The realizer writes the label itself,
 * as lists.ts writes a join's job; `spell` keeps only a line that glosses back to it.
 */
const TALK_LENGTH: Record<string, string> = { a: "presence", o: "minutes", e: "ask", u: "passing" };

/**
 * A call (speech-moves.md#vocative): `/y/` and the one called, a name or a kind as a title; a stance vowel on the name
 * says how long the speaker can talk (conversation-length.md#conversation-length: `yalazuxon.`, `y-Alazun-minutes`).
 * A call to the people already addressed (collectives.md#vocatives-y: `yawanx.`, `y-listener-x`) has the listener
 * term for its party, and is the listener root under `/y/`.
 */
export function callGloss(frame: MeaningFrame, tables: ClassifyTables): string {
  // A call by a span (spans.md#pos: `y@[azozon alazun].`) is its payload, as a reaction span is.
  if (frame.values["bracket"] !== undefined) {
    if (ownFrames(frame.inner).length || frame.content || frame.hosted || frame.details?.length) throw noRule("a call span with its own frame");
    return marked(frame.inner, payloadGloss(ROLE.act, frame.values, tables));
  }
  const party = frame.party;
  if ((party?.kind !== "thing" && party?.kind !== "listener") || party.details?.length || party.frames?.length) throw noRule("a call to a party that is not one thing");
  if (frame.inner?.length || frame.content || frame.hosted) throw noRule("a call with its own frame");
  const { stanceVowel } = frame.values;
  const head = withPlural(party.kind === "thing" ? thingLeaf(party, ROLE.act, undefined, tables) : pronounWordLeaf(ROLE.act, "listener", tables), party.values);
  if (stanceVowel === undefined) return described("turnWord", head, frame.details, tables);
  if (party.kind !== "thing" || !party.named || party.values?.["plural"]) throw noRule("a talk length on a call that is not one name");
  const length = TALK_LENGTH[stanceVowel];
  if (!length) throw noRule(`a call with the stance vowel ${stanceVowel}`);
  return described("turnWord", `${head}-${length}`, frame.details, tables);
}

/**
 * A reaction (speech-moves.md#interjections-reactions): its root under `/y/` on its ordinary ending, or a span under
 * `/y/` (spans.md#pos: `y<Wow>.`), its payload, or a number under `/y/` (number-roles.md: `yrobal`, *First!*), its
 * number leaf.
 */
export function interjectionGloss(frame: MeaningFrame, tables: ClassifyTables): string {
  if (frame.values["bracket"] !== undefined) {
    if (ownFrames(frame.inner).length || frame.content || frame.hosted || frame.party || frame.details?.length) throw noRule("a reaction span with its own frame");
    return marked(frame.inner, payloadGloss(ROLE.act, frame.values));
  }
  if (frame.values["number"] !== undefined) {
    const { number, marker, ending, ...rest } = frame.values;
    void marker;
    if (Object.keys(rest).length || ownFrames(frame.inner).length || frame.content || frame.hosted || frame.party) throw noRule("a reaction with its own frame");
    return described("reaction", marked(frame.inner, reactionNumberLeaf(number, ending)), frame.details, tables);
  }
  const { root, ending, ...rest } = frame.values;
  if (Object.keys(rest).length || ownFrames(frame.inner).length || frame.content || frame.hosted || frame.party) throw noRule("a reaction with its own frame");
  if (!root) throw new Unrealized("missingValue", "a reaction with no root in the view");
  if (!isPlainEnding(ending, [ENDING.concrete, ENDING.abstract])) throw noRule(`a reaction on -${ending ?? "?"}`);
  return described("reaction", marked(frame.inner, leafOf(ROLE.act, root, ending, tables)), frame.details, tables);
}

/**
 * Whether a frame key is an act word's: `edge:force`, or `reading:bareQuestion`, a question word with no body
 * (questions.md#question), which the reader keys apart but is still the turn's act.
 */
export const isActKey = (key: string): boolean => key === "edge:force" || key === "reading:bareQuestion";

/** Whether an act word's series and ending spell the plain statement act (`closed.turn` `statement`). */
const isStatementWord = (values: Readonly<Record<string, string>>): boolean => actJob(values) === "closed.turn.statement";

/** The statement act `yal`, which an omitted act word stands for (speech-moves.md#speech-act-statement-question-command). */
export const isStatementAct = (frame: MeaningFrame, tables: ClassifyTables): boolean =>
  frame.key === "edge:force" && isStatementWord(frame.values) && Object.keys(frame.values).length === 2 && !frame.party && !frame.inner?.length;

/** The acts an absent act word stands for, by the name a row's `implied` gives them. */
const IMPLIED_ACTS: Readonly<Record<string, (frame: MeaningFrame, tables: ClassifyTables) => boolean>> = { statementAct: isStatementAct };

/**
 * Whether `frame` is the act `force.and` leaves implied when no act word is written (its `implied`), so it is left out;
 * none is, with no `implied`. Throws, naming the act, on an `implied` the realizer cannot tell.
 */
function impliedAct(frame: MeaningFrame, tables: ClassifyTables): boolean {
  const implied = preferOf("force.and").implied;
  if (implied === undefined) return false;
  const isImplied = IMPLIED_ACTS[implied];
  if (!isImplied) throw new Error(`realizer rows: force.and implies ${implied}, an act the realizer cannot tell`);
  return isImplied(frame, tables);
}

/** The opening words an act word is written among: the position `sentence.leftEdge.Force` places it in. */
function actWordsOf(slots: FrameSlots): string[] {
  const slot = preferOf("sentence.leftEdge.Force").preferSlot;
  if (slot === "actWords" || slot === "opening") return slots[slot];
  throw new Error(`realizer rows: sentence.leftEdge.Force places the act word at ${slot ?? "no position"}, not an opening position`);
}

// ── Frame realizers (frames.ts) ──

/**
 * Whether the claim, with its act word left out, would be a greeting: one bare named citation (or the speaker word's)
 * and nothing else, which the reader reads as a greeting when the left edge is bare (`greetingHead`, src/parse/scope.ts;
 * word-endings.md#greeting: "To say hello or a simple goodbye, say your own name: your named citation, followed by a
 * period."). Only the written act keeps the citation a claim's subject (`zalazun veruvol. yal alazun.`).
 */
function wouldGreet(slots: FrameSlots): boolean {
  const { claim } = slots.view;
  const name = claim.roles.subject;
  if (name?.kind !== "speaker" && (name?.kind !== "thing" || !name.named)) return false;
  if (name.values?.["citation"] !== "bare" || Object.keys(claim.roles).length !== 1) return false;
  return !claim.verb && !claim.predicate.length && !claim.details.length && !claim.clauses;
}

/**
 * The `force` family: an act word, among the opening `/y/` words in the reading's order. A lone act its row leaves
 * implied, the plain statement act, is left out (speech-moves.md#speech-act-beginner: "`yal` is usually left out"); a
 * stacked one is written, and so is one whose sentence would be a greeting without it (`wouldGreet`).
 */
export function forceFrame(frame: MeaningFrame, _index: number, slots: FrameSlots): boolean {
  if (frame.key === "reading:greeting") return isGreeting(frame, slots) || talkLengthGreeting(frame, slots);
  if (!isActKey(frame.key)) return false;
  // An act a sentence linker carries over from the sentence before (sentence-linkers.md#sentence-linkers: `yel … xezem
  // …`, the later sentence asks too): the earlier sentence's act word writes it, so this one writes no word.
  if (frame.values["carried"] === "linker") return true;
  if (slots.acts.length > 1 || !impliedAct(frame, slots.tables) || wouldGreet(slots)) actWordsOf(slots).push(actGloss(frame, slots.tables));
  return true;
}

/**
 * A greeting (word-endings.md#greeting): the speaker's own named citation and a period, `SELFn.`, or the speaker word's
 * (`uwen.`), as the reader frames it. The claim's subject
 * is that citation, written bare (`cited`, terms.ts), and reading it makes the greeting again, so it has no word of
 * its own.
 */
export function isGreeting(frame: MeaningFrame, slots: FrameSlots): boolean {
  const { claim } = slots.view;
  const name = frame.hosted;
  if (name?.kind !== "speaker" && (name?.kind !== "thing" || !name.named)) return false;
  if (name.values?.["citation"] !== "bare" || claim.roles.subject !== name) return false;
  if (frame.party || frame.content || frame.inner?.length || frame.details?.length || Object.keys(frame.values).some((k) => k !== "ending")) return false;
  return frame.values["ending"] === name.values["ending"];
}

/**
 * A greeting that says how long the speaker can talk (conversation-length.md#conversation-length: `alazuxen.`,
 * `Alazun-ask`; `uwexun.`, `speaker-passing`): the name it greets with, a bare citation, and the stance vowel's
 * label after it, the whole turn. The reader hosts the name on the frame and leaves the claim empty. A departure
 * (`bid: departure`, the same speaker's later bid: `Azozon-minutes` leaving soon, `-ask` about to leave, `-passing`
 * leaving now) keeps its form's label, one label per form (glosses.md#round-trip): the goodbye that makes it a departure
 * is the conversation's, and the line reads as one again in it.
 */
function talkLengthGreeting(frame: MeaningFrame, slots: FrameSlots): boolean {
  const name = frame.hosted;
  const length = TALK_LENGTH[frame.values["stanceVowel"] ?? ""];
  if (!length || (name?.kind !== "speaker" && (name?.kind !== "thing" || !name.named)) || name.values?.["citation"] !== "bare") return false;
  const { claim } = slots.view;
  if (Object.keys(claim.roles).length || claim.verb || claim.predicate.length || claim.details.length) return false;
  const departure = (k: string): boolean => k === "bid" && frame.values[k] === "departure" && frame.values["stanceVowel"] !== "a";
  if (frame.party || frame.content || frame.inner?.length || frame.details?.length || Object.keys(frame.values).some((k) => k !== "ending" && k !== "stanceVowel" && !departure(k))) return false;
  slots.opening.push(`${roleTerm(name, ROLE.subject, undefined, slots.tables)}-${length}`);
  return true;
}

/** The `call` family: a call, an opening `/y/` word before the act words. */
export function callFrame(frame: MeaningFrame, _index: number, slots: FrameSlots): boolean {
  if (frame.key !== "edge:vocative") return false;
  slots.opening.push(callGloss(frame, slots.tables));
  return true;
}

/**
 * The `attitude` family: a free-standing tone mark at the start, which colors the whole sentence
 * (tone-marks.md#showing-your-tone), a reaction, an opening `/y/` word before the act words, or a stance word on an
 * ordinary root (tone-marks.md#speech-manner), placed as MAY is (frames-stance.ts).
 */
export function attitudeFrame(frame: MeaningFrame, index: number, slots: FrameSlots): boolean {
  if (frame.key === "slot:stance") return stanceFrame(frame, index, slots);
  const tone = toneOf(frame);
  if (tone) {
    if (tone.scope !== "rest" || slots.sentenceMark) throw noRule("a sentence tone mark that is not one free-standing mark");
    slots.sentenceMark = tone.mark;
    return true;
  }
  if (frame.key !== "edge:interjection") return false;
  slots.opening.push(interjectionGloss(frame, slots.tables));
  return true;
}
