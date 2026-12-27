/** A rehearsal as the lines a person reads before they approve a plan (docs/meta/plan-executor.md#rehearsal). Browser-safe: no Node APIs. */
import { assertNever } from "../assert.js";
import { siteName, type ResultAhead, type Ruling } from "../generic-ui/foresee.js";
import { formatClock } from "./clock.js";
import { callsWith, type MostCalls, type StateId } from "./machine.js";
import { setsIn, type Rehearsal, type StepRow, type WaitRow } from "./rehearse.js";

export const list = (words: readonly string[], last = "and"): string => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} ${last} ${words.at(-1)}`);
export const count = (n: number, what: string): string => `${n} ${what}${n === 1 ? "" : "s"}`;
export const quoted = (words: string): string => `«${words}»`;

function rulingText(ruling: Ruling): string {
  switch (ruling.kind) {
    case "allowed":
      return "allowed";
    case "silent":
      return `allowed if you approve${ruling.unchecked === undefined ? "" : ` (no rule could be checked: ${ruling.unchecked})`}`;
    case "banned":
      return `banned by ${list(ruling.rules.map(quoted))}`;
    default:
      return assertNever(ruling, "ruling");
  }
}

/** Which of a step's results can be looked up once it is done. */
function resultLines(results: readonly ResultAhead[]): string[] {
  if (!results.length) return ["result can't be checked: its description says none"];
  const line = ({ by }: ResultAhead): string => (!by ? "result can't be checked: no query looks it up" : by.allowed ? "result can be checked" : `result could be checked if ${by.name} of ${by.application} were allowed`);
  const lines = new Set(results.map(line));
  return lines.size === 1 ? [...lines] : results.map((r) => `${line(r)} (${r.result})`);
}

/** The most calls of a plan, with a count for each member of a set. */
export function mostText(bound: MostCalls, sets: Rehearsal["sets"]): string {
  const most = (m: MostCalls): string => {
    const parts = (m.perMember ?? []).map(({ set, most: inner }) => {
      const now = sets.get(set)!;
      return `${most(inner)} for each of ${quoted(now.meta.words)} (${now.unlisted ? "how many isn't known now" : `${now.members.length} now`})`;
    });
    return [...(m.calls || !parts.length ? [count(m.calls, "call")] : []), ...parts].join(", and ");
  };
  return most(bound);
}

/** The rehearsal's lines: the steps in order, the waits, the questions, then the most calls. */
export function formatRehearsal({ machine, sentences, steps, waits, zone, questions, sets, lookups }: Rehearsal): string[] {
  const numbers = new Map(steps.map((s) => [s.at, s.number]));
  const within = (at: StateId, sentence: string): boolean => at === sentence || at.startsWith(`${sentence}/`);
  const nameOf = (at: StateId): string => {
    const step = numbers.get(at);
    if (step !== undefined) return `step ${step}`;
    return `the ${waits.some((w) => within(at, w.meta.sentence)) ? "wait" : "question"} in sentence ${sentences.findIndex((s) => within(at, s)) + 1}`;
  };
  const thing = (row: StepRow, sites: readonly Parameters<typeof siteName>[0][]): string => list(sites.map((s) => (s !== "place" && row.meta.roles[s] ? quoted(row.meta.roles[s]) : siteName(s))));

  function stepLines(row: StepRow): string[] {
    const { ahead, meta } = row;
    switch (ahead.kind) {
      case "call": {
        const values = Object.entries(ahead.with).map(([param, value]) => `${param}: ${value}`);
        const unread = (ahead.unreadRules ?? []).map((r) => `a rule could not be read, and may ban this: ${quoted(r.text)} (${r.why.join("; ")})`);
        return [`${ahead.application} ${ahead.name}${values.length ? ` (${values.join(", ")})` : ""}`, rulingText(ahead.ruling), ...resultLines(ahead.results), ...unread];
      }
      case "keeps":
        return [quoted(meta.words), "a step not to take, so it calls nothing"];
      case "later":
        return [quoted(meta.words), `not known until it runs: ${thing(row, ahead.sites)} waits for ${list(ahead.until.map(nameOf), "or")}`];
      case "nothing":
        return [quoted(meta.words), `can't be done as things are now: nothing is found for ${thing(row, ahead.sites)}`];
      case "unfound":
        return [quoted(meta.words), `not known until it runs: ${ahead.why}`];
      case "unfit":
        return [quoted(meta.words), `can't be done: ${ahead.why.join("; ")}`];
      case "tied":
        return [quoted(meta.words), `will ask which application: ${ahead.why}`];
      case "which":
        return [quoted(meta.words), `will ask which one: ${ahead.why} (${ahead.candidates.join(", ")})`];
      default:
        return assertNever(ahead, "step ahead");
    }
  }

  const underOf = ({ members, conditions, backupFor }: StepRow): string[] => [
    ...(members.length ? [`for ${members.join(", ")}`] : []),
    ...(backupFor.length ? [`only when ${list(backupFor.map((tried) => list(tried.map(nameOf), "or")))} can't be done`] : []),
    ...conditions.map((c) => `${c.sense === "only-if" ? "only if" : c.sense} ${quoted(c.words)}`),
  ];

  function waitLine({ meta, members, from, after, ends }: WaitRow): string {
    const clock = (at: number | undefined): string => (at === undefined ? "" : `: ${formatClock(at, zone)}${at > from ? "" : after ? ", past by then" : ", already past"}`);
    const until = `aits until ${quoted(meta.until)}${clock(ends.until)}${meta.by === undefined ? "" : `, and gives up at ${quoted(meta.by)}${clock(ends.by)}`}.`;
    const counted = after === undefined ? "" : ` This is counted from ${formatClock(from, zone)}, when ${nameOf(after)} ends at the latest.`;
    return `${members.length ? `For ${members.join(", ")}, w` : "W"}${until}${counted}`;
  }

  const bound = machine.meta.most;
  const sure = setsIn(bound).every((set) => sets.get(set)!.sure);
  const asks = [
    ...questions.map((q) => quoted(q.words)),
    ...new Set(steps.flatMap((s) => (s.ahead.kind === "tied" ? [`which application for step ${s.number}`] : s.ahead.kind === "which" ? [`which one for step ${s.number}`] : []))),
  ];
  const unknown = steps.some((s) => s.ahead.kind === "later" || s.ahead.kind === "unfound");

  return [
    ...steps.flatMap((row) => {
      const [first, ...rest] = [...stepLines(row)];
      const n = String(row.number).padStart(3);
      return [`${n}  ${first}`, ...[...underOf(row), ...rest].map((l) => `${" ".repeat(n.length)}    ${l}`)];
    }),
    ...(lookups.length ? [`Looked up with your permission: ${list(lookups.map((l) => `${l.application} ${l.tool}`))}.`] : []),
    ...waits.map(waitLine),
    asks.length ? `Will be asked: ${asks.join("; ")}.` : unknown ? "Nothing is sure to be asked; a step that isn't known yet may ask." : "Nothing will be asked.",
    `At most ${sure ? count(callsWith(bound, (set) => sets.get(set)!.members.length), "call") : mostText(bound, sets)}.`,
  ];
}
