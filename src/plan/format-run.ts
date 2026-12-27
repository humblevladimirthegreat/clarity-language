/** What a run does as the lines a person reads, while it goes on and at its end (docs/meta/plan-executor.md#command). Browser-safe: no Node APIs. */
import { assertNever } from "../assert.js";
import { count, list, quoted } from "./format-rehearsal.js";
import type { Put } from "./driver.js";
import { formatClock } from "./clock.js";
import type { StateId } from "./machine.js";
import { restOf, stopsAll, wordsAt, type GoalEnd, type LeftUndone, type RecordLine, type RunEnd, type RunState } from "./record.js";

/** How a wait was left. */
const WAIT_ENDS = { until: "its time has come", happened: "it has happened", by: "its time was up" } as const;

/** An application's own text on one line, with no character that could move the cursor over what the person is asked. */
const plain = (text: string): string => text.replace(/[\p{Cc}\p{Zl}\p{Zp}\p{Bidi_Control}\s]+/gu, " ").trim();

/**
 * The lines for a line of the record. A lookup's own call has none, nor has a question, which the person is asked, nor
 * what the end says. `words` gives the plan's words for a state, and `zone` is the person's.
 */
export function formatRunLine(line: RecordLine, words: (at: StateId) => string, zone: string): string[] {
  switch (line.kind) {
    case "run":
      return [line.approval === undefined ? "Not approved: asks before each call that no rule allows." : `Approved by the code ${line.approval}.`];
    case "call": {
      if (line.query) return [];
      const { application, name, args, unreadRules = [] } = line.call;
      const given = Object.entries(args).map(([param, value]) => `${param}: ${value}`);
      return [`${application} ${name}${given.length ? ` (${plain(given.join(", "))})` : ""}`, ...unreadRules.map((r) => `  a rule could not be read, and may ban this: ${quoted(r.text)} (${r.why.join("; ")})`)];
    }
    case "result":
      return [`  ${line.found}: ${plain(line.result)}${line.why === undefined ? "" : ` (${plain(line.why)})`}`];
    case "went": {
      const { at, way, why, members, answers } = line;
      if (way === "done") return [];
      if (way === "until" || way === "happened" || way === "by") return [`${quoted(words(at))}: ${WAIT_ENDS[way]}`];
      const said = members ? list(members) || "none" : answers ? list(Object.values(answers)) : `${way === "cannot-tell" ? "nobody can tell" : way}${why === undefined ? "" : `: ${why}`}`;
      return [`${quoted(words(at))}: ${plain(said)}`];
    }
    case "wait": {
      const { at, until, by } = line;
      const times = [...(until === undefined ? [] : [`until ${formatClock(Date.parse(until), zone)}`]), ...(by === undefined ? [] : [`${until === undefined ? "until it happens, " : ""}at the latest ${formatClock(Date.parse(by), zone)}`])];
      return [`${quoted(words(at))}: waits ${times.join(", ")}`];
    }
    case "answer":
      return line.lost ? [`  no answer, so it may still have happened: ${plain(line.text ?? "")}`] : [];
    case "found":
    case "goal":
    case "question":
    case "reply":
    case "ended":
      return [];
    default:
      return assertNever(line, "record line");
  }
}

const numbered = (choices: readonly string[]): string[] => choices.map((c, i) => `  ${i + 1}  ${plain(c)}`);

/** A question to the person, in English and in `ageben` when it has one, its choices by their numbers. `again`: the last reply answered nothing. */
export const formatPut = ({ english, choices }: Put, ageben: string | undefined, again: boolean): string[] => [
  ...(again ? ["That is no answer to this:"] : []),
  plain(english),
  ...(ageben === undefined ? [] : [`  ${quoted(plain(ageben))}`]),
  ...numbered(choices),
  choices.length ? "A number, or a reply in Ageben:" : "A reply in Ageben:",
];

function whyUndone({ why, part, members, reason, after }: LeftUndone): string {
  const because = reason === undefined ? "" : `: ${plain(reason)}`;
  const which = [...(part === undefined ? [] : [quoted(part)]), ...(members ? [`for ${plain(list(members))}`] : [])].join(" ");
  const of = which && ` (${which})`;
  switch (why) {
    case "refused":
      return `refused${of}${because}`;
    case "cannot-tell":
      return `nobody can tell whether to do it${of}${because}`;
    case "deadline":
      return `its time was up${of}${because}`;
    case "stopped":
      return `not begun, since sentence ${after} was not done`;
    case "ended":
      return reason === undefined ? "not begun, since the run was ended" : `the run was ended here${of}${because}`;
    default:
      return assertNever(why, "reason a sentence was left undone");
  }
}

/** The question that an answer given beforehand goes to, and the answer. */
export const formatAnswer = ({ english, choices }: Pick<Put, "english" | "choices">, answer: string): string[] => [plain(english), ...numbered(choices), `Your answer: ${plain(answer)}`];

/**
 * What a run that is not over waits for: each question nobody has answered, and each wait, as `is`; and in `next` what the
 * person can do about it, by `resume`, the command that goes on with the run. `still`: this program could do nothing.
 */
export function formatRest(state: RunState, resume: string, still = false): { is: string[]; next: string[] } {
  const { questions, waits } = restOf(state);
  const { zone } = state.start;
  // While the run is stopped for the person, no time takes it further.
  const open = questions.some(stopsAll) ? [] : waits;
  const [times, events] = [open.filter((w) => !w.event), open.filter((w) => w.event)];
  const idle = [...(times.length ? ["it is too early"] : []), ...(events.length ? ["what it waits for has not happened"] : []), ...(questions.length ? ["nobody has answered"] : [])];
  return {
    is: [
      still ? `Nothing was done: ${list(idle)}.` : "The run is not over.",
      ...questions.flatMap((q) => [`  it waits for an answer: ${plain(q.english)}`, ...numbered(q.choices).map((c) => `  ${c}`)]),
      ...waits.map(({ at, ends, event }) => `  it waits${event ? ", at the latest" : ""} until ${formatClock(ends, zone)}: ${quoted(wordsAt(state, at))}`),
    ],
    next: [
      ...(questions.length ? [`To answer${questions.length > 1 ? " the first question" : ""}, with a number or in Ageben: ${resume} --answer "…"`] : []),
      ...(times.length ? [`To go on, from ${formatClock(Math.min(...times.map((w) => w.ends)), zone)}: ${resume}`] : []),
      ...(events.length ? [`To see whether ${events.length > 1 ? "one of them" : "it"} has happened, at any time: ${resume}`] : []),
    ],
  };
}

const ENDS = { done: "Done", "not-done": "Not done", ended: "Ended early" } as const;

const GOAL_IS = { yes: "The goal is so", no: "The goal is not so", "cannot-tell": "Nobody can tell whether the goal is so" } as const;

const formatGoal = ({ text, so, noWay }: GoalEnd): string[] => [
  `${GOAL_IS[so]}: ${quoted(plain(text))}`,
  ...noWay.map(({ number, words }) => `  sentence ${number}: ${quoted(words)} was not so, and the plan has no other way`),
];

/** How a run ended: whether the goal is so, each sentence left undone with why, and what its results came to. */
export const formatEnd = ({ end, undone, acts, notConfirmed, contradicted, goal }: RunEnd): string[] => [
  `${ENDS[end]}, with ${count(acts, "call")} that act${acts === 1 ? "s" : ""}.`,
  ...(goal ? formatGoal(goal) : []),
  ...undone.map((u) => `  sentence ${u.number} ${quoted(u.words)}: ${whyUndone(u)}`),
  `Results not confirmed: ${notConfirmed}.${contradicted ? ` Contradicted: ${contradicted}.` : ""}`,
];
