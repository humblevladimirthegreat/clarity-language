/**
 * A run's record (docs/meta/plan-executor.md#record): lines, each added when it happens and never changed, and where a
 * run is by them. The position is in no line: it is worked out by taking the lines through the plan's machine, which is
 * what the driver does with each line it writes, so a run and its record can't disagree. Browser-safe: no Node APIs.
 */
import { assertNever, invariant } from "../assert.js";
import { sentenceWords } from "../generic-ui/described.js";
import type { ResultFound } from "../generic-ui/foresee.js";
import type { CallMade } from "../generic-ui/host.js";
import { readText } from "../interpret/read.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { planMachine, statesIn, type PlanMachine, type StateId, type StateIn, type Undone } from "./machine.js";
import { noWayAt } from "./no-way.js";
import { readPlanText } from "./read-gloss.js";
import type { PlanSentence } from "./read-plan.js";
import { startPlan, type Position, type Way } from "./xstate.js";

/** What a question to the person is about: *which one?*, *may I?*, a blank of the plan's own question, a result that turned out otherwise, or a call with no answer. */
export type Asks = "which" | "may" | "blank" | "contradicted" | "lost";

/**
 * The first line: the plan's Ageben, the code a person approved it by, for this run alone, and their time zone. `goal` is
 * what the plan was made for, in Ageben, which the run then looks for at its end. `setup` is what whoever started the run
 * needs to go on with it, such as the application.
 */
export type StartLine = { kind: "run"; plan: string; goal?: string; approval?: string; zone: string; setup?: Readonly<Record<string, string>> };

/** Where a run is once its plan is over and nobody has looked for its goal yet. The machine has no such state: a plan's text says no goal. */
export const GOAL = "goal";

/** Whether a goal is so, by what the applications say. */
export type GoalSo = "yes" | "no" | "cannot-tell";

/** One line. `at` is the state of the machine the run was in. */
export type RecordLine =
  | StartLine
  /** The things that words of the plan turned out to be, each by the key of its term (`termKeys`, read-plan.ts), for the steps after. */
  | { kind: "found"; at: StateId; things: Record<string, unknown> }
  /** A call about to be made: the line is there before the call is. `query`: it only answers. */
  | { kind: "call"; at: StateId; call: Omit<CallMade, "text">; query?: true }
  /** What the call before came to: what the tool said, with a query's `values`, or why it refused. `lost`: no answer came, so the act may still have happened. */
  | { kind: "answer"; at: StateId; ok: boolean; text?: string; values?: readonly unknown[]; lost?: true }
  /** What one result of a step's call came to. `gloss` states a result that was seen, in morph gloss. */
  | { kind: "result"; at: StateId; result: string; found: ResultFound["found"]; why?: string; gloss?: string }
  | { kind: "question"; at: StateId; asks: Asks; english: string; gloss?: string; choices: string[] }
  /** The person's answer to the question before, in their words. */
  | { kind: "reply"; at: StateId; text: string }
  /** A wait has begun: when its time comes, and its deadline. */
  | { kind: "wait"; at: StateId; until?: string; by?: string }
  /** The state was left: a step done or not, a condition's verdict, a set's members, or a question's answers by their tags. `things` are the members by their place, or the answers by their tag. */
  | { kind: "went"; at: StateId; way: Way; why?: string; members?: string[]; answers?: Record<string, string>; things?: Record<string, unknown> }
  /** Whether the goal is so, once the plan is over. */
  | { kind: "goal"; at: typeof GOAL; so: GoalSo }
  /** The run was ended before the plan's end. */
  | { kind: "ended"; at: StateId; why: string };

export type LineOf<K extends RecordLine["kind"]> = Extract<RecordLine, { kind: K }>;

const KINDS: ReadonlySet<unknown> = new Set<RecordLine["kind"]>(["run", "found", "call", "answer", "result", "question", "reply", "wait", "went", "goal", "ended"]);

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
  /** The lines of each state the run is in, since it came to it: what is known of a step, a wait or a question that is not over. */
  open: ReadonlyMap<StateId, readonly RecordLine[]>;
  /** The things found so far, by the keys of their terms, and those that a set or a question was left with. */
  found: ReadonlyMap<string, unknown>;
  things: ReadonlyMap<StateId, Readonly<Record<string, unknown>>>;
  /** How many calls were made that do something, and how many of their results turned out how. */
  acts: number;
  notConfirmed: number;
  contradicted: number;
  members: ReadonlyMap<StateId, readonly string[]>;
  reasons: ReadonlyMap<StateId, Reason>;
  /** The conditions that were not so. */
  noes: ReadonlySet<StateId>;
  goal?: GoalSo;
  /** What the goal of the first line says. */
  aim?: Reading;
  ended?: { at: StateId; why: string };
};

/** A run that has only started; throws when the text is no plan, which nobody starts a record with. */
export function startOf(start: StartLine, tables: ClassifyTables): RunState {
  const read = readPlanText(start.plan, tables);
  invariant("sentences" in read, () => `the record's text is no plan: ${JSON.stringify(read)}`);
  const machine = planMachine(read.sentences, "plan");
  return { start, sentences: read.sentences, machine, states: statesIn(machine.states), position: startPlan(machine), open: new Map(), found: new Map(), things: new Map(), acts: 0, notConfirmed: 0, contradicted: 0, members: new Map(), reasons: new Map(), noes: new Set(), ...(start.goal === undefined ? {} : { aim: readText(start.goal, tables)[0]! }) };
}

/** Whether all that is left is to look for the goal. */
export const seeksGoal = ({ start, position, goal, ended }: RunState): boolean => !ended && !!position.end && start.goal !== undefined && goal === undefined;

/** Whether nothing more can happen: the plan's end is reached and its goal looked for, or the run was ended before that. */
export const isOver = (state: RunState): boolean => !!state.ended || (!!state.position.end && !seeksGoal(state));

/** The lines that the look for a goal has. */
const OF_GOAL: ReadonlySet<RecordLine["kind"]> = new Set(["found", "call", "answer", "goal"]);

/** The members that the sets around a state are at, outermost first. */
export const membersAt = ({ states, members, position }: RunState, at: StateId): string[] => states.get(at)!.sets.map((set) => members.get(set)![position.memberAt(set)]!);

/** Where a run is once `line` has happened. */
export function takeIn(state: RunState, line: RecordLine): RunState {
  invariant(!isOver(state), () => `a line after the run's end: ${writeLine(line)}`);
  if (line.kind === "run") throw new Error("a record starts once");
  const { at } = line;
  invariant(at === GOAL ? seeksGoal(state) && OF_GOAL.has(line.kind) : state.position.waiting.includes(at), () => `a line for ${at}, where the run is not: ${writeLine(line)}`);
  const now = { ...state, open: new Map([...state.open, [at, [...(state.open.get(at) ?? []), line]]]) };
  switch (line.kind) {
    case "found":
      return { ...now, found: new Map([...state.found, ...Object.entries(line.things)]) };
    case "call":
      return line.query ? now : { ...now, acts: state.acts + 1 };
    case "answer":
    case "question":
    case "reply":
    case "wait":
      return now;
    case "result":
      return line.found === "seen" ? now : line.found === "contradicted" ? { ...now, contradicted: state.contradicted + 1 } : { ...now, notConfirmed: state.notConfirmed + 1 };
    case "went": {
      const { way, why, members, things } = line;
      const position = state.position.next({ way, at, ...(members ? { size: members.length } : {}) });
      return {
        ...now,
        position,
        // A state that is left, and one that a refusal beside it ended, starts anew when the run comes to it again.
        open: new Map([...state.open].filter(([id]) => id !== at && position.waiting.includes(id))),
        ...(members ? { members: new Map([...state.members, [at, members]]) } : {}),
        ...(things ? { things: new Map([...state.things, [at, things]]) } : {}),
        ...(way === "no" ? { noes: new Set([...state.noes, at]) } : {}),
        ...(why === undefined ? {} : { reasons: new Map([...state.reasons, [at, { why, members: membersAt(state, at) }]]) }),
      };
    }
    case "goal":
      return { ...now, goal: line.so };
    case "ended":
      return { ...now, ended: { at, why: line.why } };
    default:
      return assertNever(line, "record line");
  }
}

/** The plan's words for a state that a run waits in. */
export function wordsAt({ states }: Pick<RunState, "states">, at: StateId): string {
  const meta = states.get(at)?.state.meta;
  invariant(meta, () => `the state ${at} stands for nothing in the text`);
  return meta.kind === "wait" ? meta.until : meta.words;
}

/** The question of a state that nobody has answered yet. */
export function openQuestion(lines: readonly RecordLine[]): LineOf<"question"> | undefined {
  const last = lines.findLast((l) => l.kind === "question" || l.kind === "reply");
  return last?.kind === "question" ? last : undefined;
}

/** The last of a state's calls that fits, where it is among the lines, and its answer: unset when nobody knows what came of it. */
export function lastCall(lines: readonly RecordLine[], fits: (call: LineOf<"call">) => boolean): { line: LineOf<"call">; from: number; answer?: LineOf<"answer"> } | undefined {
  const from = lines.findLastIndex((l) => l.kind === "call" && fits(l));
  if (from < 0) return undefined;
  const next = lines.slice(from + 1).find((l) => l.kind === "call" || l.kind === "answer");
  return { line: lines[from] as LineOf<"call">, from, ...(next?.kind === "answer" && !next.lost ? { answer: next } : {}) };
}

/** How often a call was made since the person last had it made again. */
export function triesOf(lines: readonly RecordLine[], fits: (call: LineOf<"call">) => boolean): number {
  let tries = 0;
  let asks: Asks | undefined;
  for (const l of lines) {
    if (l.kind === "question") asks = l.asks;
    else if (l.kind === "reply" && asks === "lost") tries = 0;
    else if (l.kind === "call" && fits(l)) tries++;
  }
  return tries;
}

/** A wait's times, in milliseconds since the epoch, once it has begun. */
export function waitTimes(lines: readonly RecordLine[]): { until?: number; by?: number } | undefined {
  const line = lines.find((l) => l.kind === "wait");
  return line && { ...(line.until === undefined ? {} : { until: Date.parse(line.until) }), ...(line.by === undefined ? {} : { by: Date.parse(line.by) }) };
}

/** Whether a question holds up the whole run, and not its own step alone: nobody knows what an act came to. */
export const stopsAll = ({ asks }: Pick<LineOf<"question">, "asks">): boolean => asks === "contradicted" || asks === "lost";

/**
 * What a run that stopped before its end waits for: the questions nobody has answered, the one to answer next first, and
 * each wait with the time it is over at the latest; `event` when it may be over sooner.
 */
export function restOf({ position, open }: RunState): { questions: LineOf<"question">[]; waits: { at: StateId; ends: number; event: boolean }[] } {
  const at = position.waiting.map((id) => [id, open.get(id) ?? []] as const);
  const questions = at.flatMap(([, lines]) => openQuestion(lines) ?? []);
  return {
    questions: [...questions.filter(stopsAll), ...questions.filter((q) => !stopsAll(q))],
    waits: at.flatMap(([id, lines]) => {
      const times = waitTimes(lines);
      return times ? [{ at: id, ends: Math.min(times.until ?? Infinity, times.by ?? Infinity), event: times.until === undefined }] : [];
    }),
  };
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

/** What became of the goal. `noWay`: each condition that was not so and that the plan has no other way for, where the goal isn't known to be so. */
export type GoalEnd = { text: string; so: GoalSo; noWay: { number: number; words: string }[] };

export type RunEnd = { end: "done" | "not-done" | "ended"; undone: LeftUndone[]; acts: number; notConfirmed: number; contradicted: number; goal?: GoalEnd };

/** How a run ended, or undefined while it goes on. A plan that was done and whose goal is not so is not done, and neither is one that nobody can tell the goal of and that had no way to go. */
export function endOf(state: RunState): RunEnd | undefined {
  const { start, sentences, states, position, reasons, ended, acts, notConfirmed, contradicted } = state;
  if (!isOver(state)) return undefined;
  const noWay = state.goal === undefined || state.goal === "yes" ? [] : noWayAt(state);
  const goal: GoalEnd | undefined = state.goal && { text: start.goal!, so: state.goal, noWay };
  const isMissed = goal?.so === "no" || noWay.length > 0;
  const end = ended ? "ended" : isMissed ? "not-done" : position.end!;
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
  return { end, undone: [...undone, ...left].sort((a, b) => a.number - b.number), acts, notConfirmed, contradicted, ...(goal ? { goal } : {}) };
}
