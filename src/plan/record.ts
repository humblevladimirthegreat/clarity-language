/**
 * A run's record (docs/meta/plan-executor.md#record): lines, each added when it happens and never changed, and where a
 * run is by them. The position is in no line: it is worked out by taking the lines through the plan's machine, which is
 * what the driver does with each line it writes, so a run and its record can't disagree. Browser-safe: no Node APIs.
 */
import { assertNever, invariant } from "../assert.js";
import { sentenceWords } from "../generic-ui/described.js";
import type { ResultFound } from "../generic-ui/foresee.js";
import type { CallMade } from "../generic-ui/host.js";
import type { ClassifyTables } from "../parse/classify.js";
import { planMachine, statesIn, type PlanMachine, type StateId, type StateIn, type Undone } from "./machine.js";
import { readPlanText } from "./read-gloss.js";
import type { PlanSentence } from "./read-plan.js";
import { startPlan, type Position, type Way } from "./xstate.js";

/** What a question to the person is about: *which one?*, *may I?*, a blank of the plan's own question, or a result that turned out otherwise. */
export type Asks = "which" | "may" | "blank" | "contradicted";

/** The first line: the plan's Ageben, and the code a person approved it by, for this run alone. */
export type StartLine = { kind: "run"; plan: string; approval?: string };

/** One line. `at` is the state of the machine the run was in. */
export type RecordLine =
  | StartLine
  /** A call about to be made: the line is there before the call is. `query`: it only answers. */
  | { kind: "call"; at: StateId; call: Omit<CallMade, "text">; query?: true }
  /** What the call before came to: what the tool said, or why it refused. */
  | { kind: "answer"; at: StateId; ok: boolean; text?: string }
  /** What one result of a step's call came to. `gloss` states a result that was seen, in morph gloss. */
  | { kind: "result"; at: StateId; result: string; found: ResultFound["found"]; why?: string; gloss?: string }
  | { kind: "question"; at: StateId; asks: Asks; english: string; gloss?: string; choices: string[] }
  /** The person's answer to the question before, in their words. */
  | { kind: "reply"; at: StateId; text: string }
  /** The state was left: a step done or not, a condition's verdict, a set's members, or a question's answers by their tags. */
  | { kind: "went"; at: StateId; way: Way; why?: string; members?: string[]; answers?: Record<string, string> }
  /** The run was ended before the plan's end. */
  | { kind: "ended"; at: StateId; why: string };

const KINDS: ReadonlySet<unknown> = new Set<RecordLine["kind"]>(["run", "call", "answer", "result", "question", "reply", "went", "ended"]);

/** A line as the record's file holds it. */
export const writeLine = (line: RecordLine): string => JSON.stringify(line);

/** The lines of a record's file; throws on one that is no line of a record. */
export function readLines(text: string): RecordLine[] {
  return text.split("\n").flatMap((l, i) => {
    if (!l.trim()) return [];
    const line = JSON.parse(l) as RecordLine;
    invariant(KINDS.has(line.kind), () => `line ${i + 1} is no line of a run's record: ${l}`);
    return [line];
  });
}

/** Why a state was left as it was, and the members of the sets around it that it was for, outermost first. */
type Reason = { why: string; members: string[] };

/** Where a run is. */
export type RunState = {
  start: StartLine;
  sentences: readonly PlanSentence[];
  machine: PlanMachine;
  states: ReadonlyMap<StateId, StateIn>;
  position: Position;
  /** Something has happened since the start. */
  begun: boolean;
  /** How many calls were made that do something, and how many of their results turned out how. */
  acts: number;
  notConfirmed: number;
  contradicted: number;
  members: ReadonlyMap<StateId, readonly string[]>;
  reasons: ReadonlyMap<StateId, Reason>;
  ended?: { at: StateId; why: string };
};

/** A run that has only started; throws when the text is no plan, which nobody starts a record with. */
export function startOf(start: StartLine, tables: ClassifyTables): RunState {
  const read = readPlanText(start.plan, tables);
  invariant("sentences" in read, () => `the record's text is no plan: ${JSON.stringify(read)}`);
  const machine = planMachine(read.sentences, "plan");
  return { start, sentences: read.sentences, machine, states: statesIn(machine.states), position: startPlan(machine), begun: false, acts: 0, notConfirmed: 0, contradicted: 0, members: new Map(), reasons: new Map() };
}

/** Whether nothing more can happen: the plan's end is reached, or the run was ended before it. */
export const isOver = ({ position, ended }: RunState): boolean => !!ended || !!position.end;

/** The members that the sets around a state are at, outermost first. */
export const membersAt = ({ states, members, position }: RunState, at: StateId): string[] => states.get(at)!.sets.map((set) => members.get(set)![position.memberAt(set)]!);

/** Where a run is once `line` has happened. */
export function takeIn(state: RunState, line: RecordLine): RunState {
  invariant(!isOver(state), () => `a line after the run's end: ${writeLine(line)}`);
  const now = { ...state, begun: true };
  switch (line.kind) {
    case "run":
      throw new Error("a record starts once");
    case "call":
      return line.query ? now : { ...now, acts: state.acts + 1 };
    case "answer":
    case "question":
    case "reply":
      return now;
    case "result":
      return line.found === "seen" ? now : line.found === "contradicted" ? { ...now, contradicted: state.contradicted + 1 } : { ...now, notConfirmed: state.notConfirmed + 1 };
    case "went": {
      const { at, way, why, members } = line;
      return {
        ...now,
        position: state.position.next({ way, at, ...(members ? { size: members.length } : {}) }),
        ...(members ? { members: new Map([...state.members, [at, members]]) } : {}),
        ...(why === undefined ? {} : { reasons: new Map([...state.reasons, [at, { why, members: membersAt(state, at) }]]) }),
      };
    }
    case "ended":
      return { ...now, ended: { at: line.at, why: line.why } };
    default:
      return assertNever(line, "record line");
  }
}

/** Where a run is by its record: the lines taken through the machine, which calls nothing. */
export function readRecord([start, ...lines]: readonly RecordLine[], tables: ClassifyTables): RunState {
  invariant(start?.kind === "run", "a record starts with the plan's text");
  return lines.reduce(takeIn, startOf(start, tables));
}

/**
 * A sentence of the plan that was left undone, or partly so: its place from 1, its words, and why. `part` is the step,
 * condition or set it is for, when that is not the whole sentence; `after` the place of the sentence whose failing stopped it.
 */
export type LeftUndone = { number: number; words: string; why: Undone["why"] | "ended"; part?: string; members?: string[]; reason?: string; after?: number };

export type RunEnd = { end: "done" | "not-done" | "ended"; undone: LeftUndone[]; acts: number; notConfirmed: number; contradicted: number };

/** How a run ended, or undefined while it goes on. */
export function endOf(state: RunState): RunEnd | undefined {
  const { sentences, states, position, reasons, ended, acts, notConfirmed, contradicted } = state;
  const end = ended ? "ended" : position.end;
  if (!end) return undefined;
  const place = new Map(sentences.map((s, i) => [s.id, i]));
  const wordsOf = (i: number): string => sentenceWords(sentences[i]!.reading);
  const undone = position.undone.map(({ sentence, why, at }): LeftUndone => {
    const i = place.get(sentence)!;
    const words = wordsOf(i);
    if (why === "stopped") return { number: i + 1, words, why, after: place.get(at)! + 1 };
    const part = states.get(at)!.state.meta;
    // A step's words have its act word too, so it is the whole sentence when it has every word of it.
    const has = part && "words" in part ? new Set(part.words.split(" ")) : undefined;
    const reason = reasons.get(at);
    return {
      number: i + 1,
      words,
      why,
      ...(part && "words" in part && !words.split(" ").every((w) => has!.has(w)) ? { part: part.words } : {}),
      ...(reason ? { reason: reason.why, ...(reason.members.length ? { members: reason.members } : {}) } : {}),
    };
  });
  // The sentences come one after another, so those from the one the run was in were never finished.
  const from = ended ? place.get(states.get(ended.at)!.state.meta!.sentence)! : sentences.length;
  const left = sentences.slice(from).flatMap((_, k): LeftUndone[] => (undone.some((u) => u.number === from + k + 1) ? [] : [{ number: from + k + 1, words: wordsOf(from + k), why: "ended", ...(k ? {} : { reason: ended!.why }) }]));
  return { end, undone: [...undone, ...left].sort((a, b) => a.number - b.number), acts, notConfirmed, contradicted };
}
