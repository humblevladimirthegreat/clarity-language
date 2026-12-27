/** What the planner found as the lines a person reads (docs/meta/plan-planner.md#command). Browser-safe: no Node APIs. */
import { assertNever } from "../assert.js";
import { show, valueKey } from "../generic-ui/values.js";
import { count, list, quoted } from "./format-rehearsal.js";
import type { Ordered } from "./order.js";
import type { Planned, Reason, Unwritten, Way } from "./planner.js";
import type { Unmet } from "./search.js";
import { doerName, isTrack } from "./specific.js";
import type { Telling } from "./telling.js";

type Found = Extract<Planned, { kind: "searched" }>;

/** The most lines of one kind that are shown. */
const MOST_LINES = 12;
const shortened = (lines: readonly string[], most = MOST_LINES): string[] => (lines.length > most ? [...lines.slice(0, most), `  and ${lines.length - most} more`] : [...lines]);
const goalText = ({ goal, telling }: Found): string => list(goal.map(telling.fact));

/** The order of the steps by their numbers: *1, then 2 and 3 in either order, then 4*. */
function orderText(ordered: Ordered): string {
  let n = 0;
  const text = (one: Ordered, inner: boolean): string => {
    if (one.kind === "step") return String(++n);
    const parts = one.members.map((m) => text(m, true));
    const row = one.kind === "order" ? parts.join(", then ") : `${list(parts)} in either order`;
    return inner && one.kind === "order" ? `(${row})` : row;
  };
  return text(ordered, false);
}

const reasonText = (reason: Reason, { plan }: Way, { fact, line }: Telling): string =>
  "goal" in reason ? `for the goal: ${fact(reason.goal)}.` : `for step ${reason.step + 1}: ${line(reason.need, plan.steps[reason.step]!.step.step.things)}`;

/** The ways that are level, a line each: the calls of each in the order they were found to work in. */
function levelLines({ found, telling, way }: Found): string[] {
  if (found.kind !== "plans" || found.plans.length < 2) return [];
  const calls = (plan: (typeof found.plans)[number]): string => plan.map((s) => telling.step(s).replace(/\.$/, "")).join("; ");
  return [`${found.plans.length} ways are level, and nothing says which is best. ${way ? `Above is way ${way.number}; ` : ""}--way N gives another:`, ...shortened(found.plans.map((plan, i) => `  ${i + 1}  ${calls(plan)}`), 2 * MOST_LINES)];
}

function wayLines(way: Way, { telling }: Found): string[] {
  const { plan, reasons, plan: { rehearsal } } = way;
  return [
    plan.text,
    "",
    ...plan.steps.flatMap(({ step }, i) => [`${String(i + 1).padStart(3)}  ${telling.step(step)}`, ...reasons[i]!.map((r) => `       ${reasonText(r, way, telling)}`)]),
    ...(plan.steps.length > 1 ? [`Order: ${orderText(plan.ordered)}.`] : []),
    `At most ${count(rehearsal.machine.meta.most.calls, "call")}.`,
  ];
}

function unwrittenText({ number, why }: Unwritten, telling: Telling): string {
  if (why.kind === "alike") return `  way ${number}: nothing tells ${telling.thing(why.thing)} from ${list(why.others.map((v) => `${show(v)} (${valueKey(v)})`))}, so no plan can say which it means`;
  return `  way ${number}: its text would not come back as the plan${why.step ? `, at «${telling.step(why.step)}»` : ""}: ${why.why}`;
}

/** Each need, with whose it is. */
const unmetLines = (unmet: readonly Unmet[], { fact, line }: Telling): string[] =>
  shortened([...new Set(unmet.map(({ wanted, for: by }) => `  ${by ? line(by.need, by.step.step.things) : fact(wanted!)}`))]);

/** The planner's answer: the plan with why each step is there, or what stands in the way. */
export function formatPlanned(planned: Found): string[] {
  const { found, telling, way, unwritten, limit } = planned;
  const failed = unwritten.map((u) => unwrittenText(u, telling));
  switch (found.kind) {
    case "plans":
      if (!found.plans[0]!.length) return [`The goal holds already, so there is nothing to do: ${goalText(planned)}.`];
      if (!way) return ["No plan: there is a way to the goal, and no text can say it.", ...shortened(failed), ...levelLines(planned)];
      return [...wayLines(way, planned), ...(failed.length ? ["Left out:", ...shortened(failed)] : []), ...levelLines(planned)];
    case "none": {
      const head = found.within === undefined ? "No plan of any length reaches the goal" : `No plan of ${count(found.within, "call")} or fewer reaches the goal`;
      const own = found.unmet.every((u) => !u.for);
      return [
        `${head}: ${goalText(planned)}.`,
        ...(own ? ["No tool brings this about:"] : ["These needs stay unmet:"]),
        ...unmetLines(found.unmet, telling),
        ...(found.within === undefined ? [] : [`A longer plan may: --limit takes more calls than ${limit}.`]),
      ];
    }
    case "banned":
      return [`No plan: every way to the goal takes a step that a rule bans. ${goalText(planned)}.`, ...shortened([...new Set(found.bans.map(({ step, ban }) => `  ${telling.step(step)} Banned by ${quoted(ban)}`))])];
    case "untold":
      return [`No plan: nobody can tell whether the goal can be reached. ${goalText(planned)}.`, "It could be, if these were known to hold:", ...unmetLines(found.unmet, telling)];
    default:
      return assertNever(found, "answer of a search");
  }
}

/** Which tools were looked at, what each was for, and what turned the others away. */
export function formatWhy({ found, telling, tools }: Found): string[] {
  const facts = (wanted: readonly Parameters<Telling["fact"]>[0][]): string[] => shortened([...new Set(wanted.map((w) => `    ${telling.fact(w)}`))], 6);
  const turned = new Map(found.turned.map((e) => [`${e.step.tool.name} ${e.need.label}`, e]));
  return [
    `Looked at ${found.looked.size} of ${count(tools.length, "tool")}${found.looked.size ? ", each for what it can bring about:" : "."}`,
    ...[...found.looked].flatMap(([tool, wanted]) => [`  ${tool.name}`, ...facts(wanted)]),
    ...(turned.size ? ["Turned away, each for a need that nothing meets:", ...shortened([...turned.values()].map(({ step, need }) => `  ${step.tool.name}: ${telling.line(need, step.step.things)}`))] : []),
    ...(found.outdone.length ? ["Left to a more specific tool or method:", ...shortened(found.outdone.map(({ step, by }) => `  ${isTrack(step) ? telling.line(step.method.entry, step.things) : telling.step(step)} ${list([...new Set(by.map(doerName))], "or")} does the same, and takes less`))] : []),
  ];
}
