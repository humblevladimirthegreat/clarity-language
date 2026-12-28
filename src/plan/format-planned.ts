/** What the planner found as the lines a person reads (docs/meta/plan-planner.md#command). Browser-safe: no Node APIs. */
import { assertNever } from "../assert.js";
import { FORBIDDEN, NOT_ALLOWED } from "../generic-ui/verdicts.js";
import { show, valueKey } from "../generic-ui/values.js";
import { count, list, mostText, quoted } from "./format-rehearsal.js";
import type { Each } from "./each.js";
import { lookText } from "./held-goal.js";
import type { Ordered } from "./order.js";
import type { Planned, Unwritten, Way } from "./planner.js";
import type { Reason } from "./reasons.js";
import { wantedKey, type Wanted } from "./relevance.js";
import type { Held, Unmet } from "./search.js";
import { doerName, isTrack } from "./specific.js";
import type { Telling } from "./telling.js";
import type { How, Open } from "./unknowns.js";
import { NAMED, type AskedFirst } from "./write-plan.js";

type Found = Extract<Planned, { kind: "searched" }>;

/** The most lines of one kind that are shown. */
const MOST_LINES = 12;
const shortened = (lines: readonly string[], most = MOST_LINES): string[] => (lines.length > most ? [...lines.slice(0, most), `  and ${lines.length - most} more`] : [...lines]);
const goalText = ({ goal, telling }: Found): string => list(goal.map(telling.fact));

const BETWEEN = { order: ", then ", backup: ", or else ", thenNot: ", then not " } as const;
/** The order of the steps by their numbers: *1, then 2 and 3 in either order, then (4, or else 5), then not 6*. */
function orderText(ordered: Ordered): string {
  let n = 0;
  const text = (one: Ordered, inner: boolean): string => {
    if (one.kind === "step") return String(++n);
    const parts = one.members.map((m) => text(m, true));
    const row = one.kind === "anyOrder" ? `${list(parts)} in either order` : parts.join(BETWEEN[one.kind]);
    return inner && (one.kind === "order" || one.kind === "backup") ? `(${row})` : row;
  };
  return text(ordered, false);
}

/** Why a step is there for an instruction. */
function instructionText({ instruction, step, does }: Extract<Reason, { instruction: number }>, { instructions }: Found): string {
  const text = quoted(instructions[instruction]!.text);
  switch (does) {
    case "asks":
      return `for ${text}, which comes true at step ${step + 1}.`;
    case "maybe":
      return `for ${text}, which may come true at step ${step + 1}: only the run can tell, so it counts as if it does.`;
    case "forbids":
      return `for step ${step + 1}, which ${text} forbids until this is done.`;
    default:
      return assertNever(does, "part of an instruction");
  }
}

const reasonText = (reason: Reason, { plan }: Way, planned: Found, { fact, line }: Telling = planned.telling): string =>
  "instruction" in reason ? instructionText(reason, planned) : "method" in reason ? `for the method ${reason.method.method.entry.label}.` : "goal" in reason ? `for the goal: ${fact(reason.goal)}.` : `for step ${reason.step + 1}: ${line(reason.need, plan.steps[reason.step]!.step.step.things)}`;

/** The ways that are level, a line each: the calls of each in the order they were found to work in. */
function levelLines({ found, telling, way }: Found): string[] {
  if (found.kind !== "plans" || found.plans.length < 2) return [];
  const calls = (plan: (typeof found.plans)[number]): string => plan.map((s) => telling.step(s).replace(/\.$/, "")).join("; ");
  return [`${found.plans.length} ways are level, and nothing says which is best. ${way ? `Above is way ${way.number}; ` : ""}--way N gives another:`, ...shortened(found.plans.map((plan, i) => `  ${i + 1}  ${calls(plan)}`), 2 * MOST_LINES)];
}

/** A step in English, with its conditions, or what it is when it is a backup or a step not to take. */
export const stepLine = ({ step, at, more, if: given = [] }: Way["plan"]["steps"][number], telling: Telling): string =>
  `${at === "backup" ? (more ? "And then: " : "If that can't be done: ") : at === "not" ? "Not after that: " : given.length ? `If ${list(given.map(telling.fact))}: ` : ""}${telling.step(step)}`;

/** The question that a plan asks first, in English. The run looks up what it `finds`, and asks the person only when that gives no one thing. */
export const askedLine = ({ asks, at, answer, finds }: AskedFirst, { fact, thing }: Telling): string => `${finds ? `It looks up ${thing(finds)}` : "It asks you"}: ${fact({ ...asks, of: asks.of.map((v, i) => (i === at ? answer : v)) }).replace(NAMED, "which one")}?`;

const DOES: Record<How, string> = {
  anyway: "the plan works either way",
  looks: "it looks before each step that this decides",
  tries: "it tries, and does something else where that is refused",
  asks: "it asks you which one it is",
};
/** What isn't known, said without a word on whether it is so, with how it came to be in doubt. */
function doubtText(fact: Wanted, { unsure, telling }: Pick<Found, "unsure" | "telling">): string {
  const said = unsure.find((u) => wantedKey({ ...u.fact, so: true }) === wantedKey({ ...fact, so: true }));
  return `whether ${telling.fact({ ...fact, so: true })}${said ? (said.how === "may" ? ", which only may be so" : ", which was only heard or worked out") : ""}`;
}
/** What isn't known, each with what the plan does about it. */
const openLines = (open: readonly Open[], full: boolean, planned: Found): string[] => [
  "What isn't known:",
  ...open.map(({ fact, how }) => `  ${doubtText(fact, planned)}: ${DOES[how]}`),
  ...(full ? [] : ["Where that leaves no way to the goal, it takes no step that rests on it, and the goal is not reached."]),
];

/** The methods that a plan follows, each with its steps. */
const methodLines = ({ plan: { followed } }: Way, { line }: Telling): string[] =>
  followed.map(({ track, at }) => `${at.length > 1 ? "Steps" : "Step"} ${list(at.map((i) => String(i + 1)))} ${at.length > 1 ? "follow" : "follows"} ${track.method.entry.label}: ${line(track.method.entry, track.things)}`);

/** Each method that would bring something wanted about and can't be used. */
const leftOutLines = ({ found: { leftOut }, telling }: Found): string[] =>
  leftOut.length ? ["Methods that can't be used:", ...shortened(leftOut.map((one) => `  ${one.method.label}: ${"why" in one ? `${one.why}.` : telling.line(one.ended.need, one.ended.step.step.things)}`))] : [];

/** What is in the set that a step is for, as far as anybody knows before the run, and what the plan does with none. */
function eachLines({ holding, now }: Each): string[] {
  const look = lookText(holding);
  const none = "nothing is done for it, and the goal holds";
  if ("why" in now) return [`What ${look} gives is not known: ${now.why.replace(/\.$/, "")}. ${now.why.startsWith(NOT_ALLOWED) ? "The run needs a rule that allows it." : "The run asks again."}`, `If it gives none, ${none}.`];
  const { members } = now;
  return [members.length ? `${look} gives ${members.length} now: ${list(shortened(members.map(show)).map((s) => s.trim()))}. The run looks again.` : `${look} gives none now. The run looks again.`, `If it gives none then, ${none}.`];
}

function wayLines(way: Way, planned: Found): string[] {
  const { telling } = planned;
  const { plan, reasons, plan: { rehearsal } } = way;
  return [
    plan.text,
    "",
    ...(plan.asked ? [`     ${askedLine(plan.asked, telling)}`] : []),
    ...plan.steps.flatMap((one, i) => [`${String(i + 1).padStart(3)}  ${stepLine(one, telling)}`, ...reasons[i]!.map((r) => `       ${reasonText(r, way, planned)}`)]),
    ...(plan.steps.length > 1 ? [`Order: ${orderText(plan.ordered)}.`] : []),
    ...methodLines(way, telling),
    `At most ${mostText(rehearsal.machine.meta.most, rehearsal.sets)}.`,
    ...(planned.each ? eachLines(planned.each) : []),
  ];
}

function unwrittenText({ number, why }: Unwritten, telling: Telling): string {
  if (why.kind === "alike") return `  way ${number}: nothing tells ${telling.thing(why.thing)} from ${list(why.others.map((v) => `${show(v)} (${valueKey(v)})`))}, so no plan can say which it means`;
  return `  way ${number}: its text would not come back as the plan${why.step ? `, at «${telling.step(why.step)}»` : ""}: ${why.why}`;
}

/** Each need, with whose it is. */
const unmetLines = (unmet: readonly Unmet[], { fact, line }: Telling): string[] =>
  shortened([...new Set(unmet.map(({ wanted, for: by }) => `  ${by ? line(by.need, by.step.step.things) : fact(wanted!)}`))]);

/** What an instruction asks for at a step of a way that would break it, and what is against that. */
function heldLines({ of, step, bars, or, ends }: Held, { telling, instructions }: Found): string[] {
  const text = quoted(instructions[of]!.text);
  if (bars) return [`  ${telling.step(step)} Forbidden there by ${text}`];
  if (or) return [`  ${telling.step(step)} Or else: ${telling.step(or)} ${text} comes true at one of them alone, and nothing tells which it was`];
  const why = !ends ? "which can't be done along with it" : ends.bans.length ? "which a rule bans:" : ends.unmet.length ? "which has a need that stays unmet:" : "which no tool here does";
  return [`  ${telling.step(step)} ${text} asks for an act with it, ${why}`, ...[...new Set(ends?.bans.map(({ step: act, ban }) => `    ${telling.step(act)} Banned by ${quoted(ban)}`))], ...unmetLines(ends?.unmet ?? [], telling).map((l) => `  ${l}`)];
}

/** What is said of the standing instructions beside the steps: none is passed over in silence. */
function standingLines({ others: { unread, logged, idle }, way, instructions }: Found): string[] {
  const all = (head: string, lines: readonly string[]): string[] => (lines.length ? [head, ...[...new Set(lines)].map((l) => `  ${l}`)] : []);
  return [
    ...all("Standing instructions that can't be read, so a plan may break them:", unread.map(({ text, why }) => `${quoted(text)}: ${why}`)),
    ...all("Standing instructions that nothing here can make come true:", idle.map(({ text }) => quoted(text))),
    ...all("Not set off by a step that is only there for another instruction:", (way?.spared ?? []).map(({ of, act }) => `${quoted(instructions[of]!.text)}, by step ${act + 1}`)),
    ...all("The record of a run does already what these ask for:", logged.map(quoted)),
  ];
}

/** The planner's answer: the plan with why each step is there, or what stands in the way, the methods that can't be used too, and what is to be said of the standing instructions. */
export const formatPlanned = (planned: Found): string[] => [...answerLines(planned), ...(planned.way ? [] : leftOutLines(planned)), ...standingLines(planned)];

function answerLines(planned: Found): string[] {
  const { found, telling, way, unwritten, limit } = planned;
  const failed = unwritten.map((u) => unwrittenText(u, telling));
  switch (found.kind) {
    case "plans":
      if (!found.plans[0]!.length) return [`The goal holds already, so there is nothing to do: ${goalText(planned)}.`];
      if (!way) return ["No plan: there is a way to the goal, and no text can say it.", ...shortened(failed), ...levelLines(planned)];
      return [...wayLines(way, planned), ...(failed.length ? ["Left out:", ...shortened(failed)] : []), ...levelLines(planned)];
    case "forked": {
      const { open, full } = found.forked;
      if (!way) return ["No plan: there is a way to the goal that deals with what isn't known, and no text can say it.", ...shortened(failed), ...openLines(open, full, planned)];
      return [...wayLines(way, planned), ...openLines(open, full, planned)];
    }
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
    case "held":
      return [
        `No plan: every way to the goal would break a standing instruction. ${goalText(planned)}.`,
        ...shortened(found.by.flatMap((held) => heldLines(held, planned))),
        ...(found.bans.length ? ["It would also take a step that a rule bans:", ...shortened([...new Set(found.bans.map(({ step, ban }) => `  ${telling.step(step)} Banned by ${quoted(ban)}`))])] : []),
        ...(found.unmet.length ? ["These would have to be known to hold too:", ...unmetLines(found.unmet, telling)] : []),
        ...(found.within === undefined ? [] : [`A longer plan may keep it: --limit takes more calls than ${limit}.`]),
      ];
    case "untold":
      return [`No plan: nobody can tell whether the goal can be reached. ${goalText(planned)}.`, "It could be, if these were known to hold:", ...unmetLines(found.unmet, telling), ...(found.behind.length ? ["What isn't known, and nothing here finds out:", ...shortened([...new Set(found.behind.map((w) => `  ${doubtText(w, planned)}`))])] : []), ...untoldLines(planned)];
    default:
      return assertNever(found, "answer of a search");
  }
}

/** Each query that might have told what isn't known, and why it gave no answer; one that a rule bans is not the person's to be asked about. */
function untoldLines({ untold }: Found): string[] {
  const open = untold.filter(({ why }) => !why.startsWith(FORBIDDEN));
  if (!open.length) return [];
  const lines = open.map(({ application, name, inputs, why }) => `  ${application} ${name} (${inputs.map(show).join(", ")}): ${why}`);
  const hint = open.some(({ why }) => why.startsWith(NOT_ALLOWED)) ? ["A rule that allows one, in the file of --policy, lets it be asked."] : [];
  return ["These queries gave no answer:", ...shortened([...new Set(lines)]), ...hint];
}

/** Which tools were looked at, what each was for, and what turned the others away. */
export function formatWhy(planned: Found): string[] {
  const { found, telling, tools, way } = planned;
  const facts = (wanted: readonly Parameters<Telling["fact"]>[0][]): string[] => shortened([...new Set(wanted.map((w) => `    ${telling.fact(w)}`))], 6);
  const turned = new Map(found.turned.map((e) => [`${e.step.tool.name} ${e.need.label}`, e]));
  return [
    `Looked at ${found.looked.size} of ${count(tools.length, "tool")}${found.looked.size ? ", each for what it can bring about:" : "."}`,
    ...[...found.looked].flatMap(([tool, wanted]) => [`  ${tool.name}`, ...(wanted.length ? facts(wanted) : ["    what a standing instruction asks for"])]),
    ...(turned.size ? ["Turned away, each for a need that nothing meets:", ...shortened([...turned.values()].map(({ step, need }) => `  ${step.tool.name}: ${telling.line(need, step.step.things)}`))] : []),
    ...(found.outdone.length ? ["Left to a more specific tool or method:", ...shortened(found.outdone.map(({ step, by }) => `  ${isTrack(step) ? telling.line(step.method.entry, step.things) : telling.step(step)} ${list([...new Set(by.map(doerName))], "or")} does the same, and takes less`))] : []),
    ...(way ? leftOutLines(planned) : []),
  ];
}
