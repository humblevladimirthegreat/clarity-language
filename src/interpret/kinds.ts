/**
 * Statement kinds: what sort of statement a reading makes, for tools that sort sentences by job (a spec's
 * requirements, tasks and facts). Reads only the reading's own frames, their keys and values, never the parse tree
 * (interpreter.md#reader-rules). Browser-safe: no Node APIs.
 */
import { isActFrameKey } from "../parse/scope.js";
import type { Series } from "../parse/types.js";
import { memberJob } from "../forms/set-jobs.js";
import { SERIES } from "../grammar/jobs.generated.js";
import type { Frame, Reading } from "./types.js";

/** The kinds `statementKind` gives, `other` when no row fits. */
export type StatementKind = "question" | "norm" | "task" | "requirement" | "decision" | "wish" | "scenario" | "fact" | "other";

/** What a row looks at: the reading's act words (`edge:force`, `reading:bareQuestion`) in text order, and every frame on the clause. */
export type KindInput = { forces: readonly Frame[]; frames: readonly Frame[] };

export type KindRow = {
  kind: Exclude<StatementKind, "other">;
  /** When the row holds; `earlier` is every kind an earlier row gave. */
  fits: (input: KindInput, earlier: readonly StatementKind[]) => boolean;
  anchors: readonly string[];
  why: string;
};

/** A frame that makes a plain statement no fact: the act may, is planned, is tried, or is only supposed. */
export type NotStatedRow = { key: string; when?: (frame: Frame) => boolean; anchors: readonly string[]; why: string };

const SAY = "wordFamily:say";
const CHANNEL = "overlay:evidential:stance";
const NOTIONAL = "overlay:notional:stance";
const REHEARSE = "NOTIONAL-rehearse";

/** The first act word's series (`a` statement, `e` question, `o` command, `u` prohibition): the act you really make. */
const firstAct = (input: KindInput): Series | undefined => {
  const series = input.forces[0]?.values["series"];
  return series === undefined ? undefined : memberJob("parser.JOIN_SERIES", series);
};
const has = (input: KindInput, key: string): boolean => input.frames.some((frame) => frame.key === key);
/** A command (`o`) or a prohibition (`u`) as the act you really make. */
const directed = (input: KindInput): boolean => firstAct(input) === SERIES.rankMore || firstAct(input) === SERIES.not;
const isNorm = (input: KindInput): boolean =>
  input.forces.length === 2 && directed(input) && input.forces[1]!.values["series"] === SERIES.and;

export const NOT_STATED: readonly NotStatedRow[] = [
  {
    key: "overlay:may:stance",
    anchors: ["knowing.md#may"],
    why: "MAY claims neither that the act happens nor why.",
  },
  {
    key: "overlay:plan:stance",
    anchors: ["intention.md#plan"],
    why: "A plan is about a later act and makes no claim that it happens.",
  },
  {
    key: "overlay:attempt:adverb",
    anchors: ["try.md#trying"],
    why: "Trying makes no claim that the act happens.",
  },
  {
    key: NOTIONAL,
    when: (frame) => frame.values["gloss"] !== REHEARSE,
    anchors: ["notional.md#follow-up-endings-notional"],
    why: "NOTIONAL frames a scene and makes no claim that it happens; only the rehearsal (`theyul`) has a kind of its own.",
  },
] as const;

/** The not-stated row that holds a frame, if one does. */
export function notStated(frame: Frame): NotStatedRow | undefined {
  return NOT_STATED.find((row) => row.key === frame.key && (!row.when || row.when(frame)));
}

/**
 * The kind rows, in the order their kinds are given: the act word first (question, norm, task), then the say word
 * (requirement), the decision or want, the rehearsal (scenario), and fact last.
 */
export const KIND_ROWS: readonly KindRow[] = [
  {
    kind: "question",
    fits: (input) => firstAct(input) === SERIES.orExactlyOne,
    anchors: ["questions.md#question", "more-turn-words.md#stacked-acts"],
    why: "`yel` asks, a yes/no or a fill-in question; of two act words the first is the act you really make.",
  },
  {
    kind: "norm",
    fits: isNorm,
    anchors: ["more-turn-words.md#stacked-acts"],
    why: "`yol yal` gives an order and `yul yal` a prohibition, each sounding like a statement of fact: a standing rule (`yor yal`, a rule for now, too).",
  },
  {
    kind: "task",
    fits: (input) => directed(input) && !isNorm(input),
    anchors: ["speech-moves.md#act-word-order", "more-turn-words.md#stacked-acts"],
    why: "`yol` is a command or instruction, `yul` a prohibition; of two act words the first is the act you really make.",
  },
  {
    kind: "requirement",
    fits: (input) => has(input, SAY) && !directed(input),
    anchors: ["permission-consent.md#say-words"],
    why: "A say word says who has a say over an act and what they say, whatever its answer or part; under a command or prohibition word, which covers it, it states no say.",
  },
  {
    kind: "decision",
    fits: (input) => has(input, "overlay:decision:stance"),
    anchors: ["want-and-decide.md#decision-revisability"],
    why: "DECISION says the speaker has made a choice.",
  },
  {
    kind: "wish",
    fits: (input) => has(input, "overlay:want:stance"),
    anchors: ["want-and-decide.md#want"],
    why: "WANT says the speaker wants the act.",
  },
  {
    kind: "scenario",
    fits: (input) => input.frames.some((frame) => frame.key === NOTIONAL && frame.values["gloss"] === REHEARSE),
    anchors: ["notional.md#follow-up-endings-notional"],
    why: "`theyul` rehearses a possible scene to prepare for action.",
  },
  {
    kind: "fact",
    fits: (input, earlier) => {
      const act = firstAct(input);
      if (act !== undefined && act !== SERIES.and) return false;
      if (input.frames.some((frame) => notStated(frame))) return false;
      return has(input, CHANNEL) || earlier.length === 0;
    },
    anchors: ["evidentiality.md#evidentiality", "speech-moves.md#speech-act-statement-question-command"],
    why: "A statement with a channel says how you know it; a plain statement with no channel is a fact too.",
  },
] as const;

const inputOf = (reading: Reading): KindInput => ({ forces: reading.frames.filter((frame) => isActFrameKey(frame.key)), frames: reading.frames });

/** Whether the reading is a command or a prohibition, stacked or not: it states nothing, a say word in it included. */
export const isDirected = (reading: Reading): boolean => directed(inputOf(reading));

/** Whether the reading holds a say word, one that a command or prohibition word covers included. */
export const holdsSay = (reading: Reading): boolean => has(inputOf(reading), SAY);

/**
 * Every kind the reading's frames give, in `KIND_ROWS` order; `["other"]` when no row fits. A question with a say word
 * gives two kinds (`yel … hwovol`: question, then requirement); a command or prohibition with one gives its own alone.
 */
export function statementKind(reading: Reading): StatementKind[] {
  const input = inputOf(reading);
  const kinds: StatementKind[] = [];
  for (const row of KIND_ROWS) if (row.fits(input, kinds)) kinds.push(row.kind);
  return kinds.length > 0 ? kinds : ["other"];
}
