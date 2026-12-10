/**
 * The one-message prompts `npm run run-queue` gives its agents (docs/meta/procedures/queues.md). Each names the
 * agent's worktree and the JSON result file it must write last; the agent files under .claude/agents/ hold the rest.
 */
import type { Story } from "./backlog.ts";
import { formatPoints, type ModelFamily } from "./calculated-points.ts";
import { EPICS_READY_DIR, PLANS_READY_DIR, STORIES_DIR } from "./plan-paths.ts";
import { UNIT_CAP_ENV } from "./unit-cap.ts";

/**
 * `room`: the calculated points the plan's forecast may take, under the ceiling with the planning price taken off.
 * `fresh`: the window had less than one phase of room, so `room` is a fresh window's.
 */
export type PlanAsk =
  | { mode: "plan"; room: number; fresh: boolean }
  /** `resumed`: the launch goes on with the session that wrote the plan, which already holds the story and its rules. */
  | { mode: "revise"; room: number; fresh: boolean; issues: string[]; resumed?: boolean }
  | { mode: "trim"; room: number; fresh: false; issues: string[] };

/**
 * The prices the runner forecasts a plan with now, in calculated points: one unit by the model its agent line names
 * (`runsOn` the model it runs on, `fable` for `opus` while `fableOverride` is on), and one phase's conductor.
 */
export type PlanPrices = {
  units: { model: ModelFamily; runsOn: ModelFamily; points: number }[];
  conductor: { model: ModelFamily; points: number };
};

/** What a prompt needs of a story: its id and its epic (null for a lone story). */
export type PromptStory = Pick<Story, "id" | "epic">;

export type PlannerPromptArgs = {
  story: PromptStory;
  /** The story run before this one, whose reports and costs the planner learns from. */
  previous: string | null;
  settings: { ceiling: number };
  prices: PlanPrices;
  /** This machine's unit cap (scripts/lib/unit-cap.ts). */
  unitCap: number;
  ask: PlanAsk;
  cwd: string;
  result: string;
  /**
   * The stories under way in other slots that started before this one, whose plans' footprints this plan should keep
   * off: `plan` is each plan's path in its run worktree, `footprint` the union of its units' **May edit** entries.
   * Empty or absent when none is; only the fresh `plan` mode reads it.
   */
  others?: { id: string; plan: string; footprint: string[] }[] | undefined;
};

const md = (name: string): string => (name.endsWith(".md") ? name : `${name}.md`);

/** The story file of `id`, repo-relative. */
const storyPath = (id: string): string => `${STORIES_DIR}/${id}.md`;

/** The story in one line: its file, and its epic's or that its body is the whole spec. */
function storyLine(s: PromptStory): string {
  return s.epic === null
    ? `Story \`${storyPath(s.id)}\`, a lone story: its body is the whole spec.`
    : `Story \`${storyPath(s.id)}\`, of the epic \`${EPICS_READY_DIR}/${md(s.epic)}\`: the story's body is the part to plan, the epic its design.`;
}

/**
 * Where a decision the user must settle goes: the result file's `decisions`, never the epic or the story; the runner
 * parks the epic, or the lone story, on them in the backlog's store.
 */
function blockedLine(s: PromptStory): string {
  const parks = s.epic === null ? "the story, which keeps it from being ready" : `the epic \`${md(s.epic)}\`, which keeps every story of the epic from being ready`;
  return `A decision the user must settle: edit no epic and no story, and report \`{ "outcome": "blocked", "decisions": [{ "text": "<the decision, in Markdown, with its options>", "recommendation": "<the option you recommend, or null>", "confidence": "high" | "medium" | "low" | null }, …] }\`, one entry per decision, in the order to settle them. The runner parks ${parks}, in the backlog's store until the user answers each decision.`;
}

/** The unit cap in one line, for the planner: it bounds a phase's wave and the research units of one round. */
function unitCapLine(cap: number): string {
  return `Unit cap: a phase's wave may hold at most ${cap} units, the machine's \`${UNIT_CAP_ENV}\`; its tail does not count. The same cap bounds the research units you start at once.`;
}

/** The stories under way in other slots, for a fresh plan: keep off their footprints and the hub list, or report the overlap. */
function otherSlotLine(others: NonNullable<PlannerPromptArgs["others"]>): string {
  const plans = others.map((o) => `Story \`${o.id}\` is under way in another slot, with its plan at \`${o.plan}\` and its footprint ${o.footprint.map((p) => `\`${p}\``).join(", ")}.`);
  const until = others.length === 1 ? `\`${others[0]!.id}\` merges` : "the first story under way whose plan they touch merges";
  return `${plans.join(" ")} Keep this plan's **May edit** lines off those paths and off the hub list (in \`scripts/lib/run-queue-slots.ts\`) where the story allows it. When the story cannot be done without them, add \`"overlaps": true, "paths": [<the paths it needs>]\` to the result: the runner then holds the plan until ${until}.`;
}

/** The prices in one line, for the planner: each model's unit price, the conductor's, and how a phase is forecast. */
function priceLine(p: PlanPrices): string {
  const units = p.units.map((u) => `${u.model} ${formatPoints(u.points)}${u.runsOn === u.model ? "" : ` (runs on ${u.runsOn})`}`).join(", ");
  return `The runner prices one unit by the model its agent line names: ${units}; one phase's conductor, on ${p.conductor.model}, at ${formatPoints(p.conductor.points)}. A phase forecasts at its conductor plus its units, plus a quarter, and the plan's phases together must fit the room.`;
}

/** The plan check's issues as a list, one per line. */
function issueList(issues: string[]): string {
  return issues.map((i) => `- ${i}`).join("\n");
}

export function plannerPrompt(a: PlannerPromptArgs): string {
  const plan = `${PLANS_READY_DIR}/${a.story.id}.md`;
  // The session that wrote the plan has read the rest already; it needs the issues and the new result file.
  if (a.ask.mode === "revise" && a.ask.resumed)
    return [
      `The queue's plan check, a script (\`npm run -s plan-check -- ${plan}\`), found issues in your plan \`${plan}\`. Revise it as the Revise rule of your agent file says, and commit the change alone. Your budget, the unit cap and the carryover and blocked rules stand as given above. The issues:\n${issueList(a.ask.issues)}`,
      `Write your result to \`${a.result}\` as your last act, a new file: \`{ "outcome": "planned", "carryover": …, "small": … }\` (both as they now stand) or the \`blocked\` result with its \`decisions\`, editing no epic and no story.`,
    ].join("\n\n");
  const budget = a.ask.fresh
    ? `The window has less than one phase of room now, so plan for a fresh window: a room of ${formatPoints(a.ask.room)}, the ${a.settings.ceiling}% ceiling of the 7-day window less the planning price. The runner will stop before running it. ${priceLine(a.prices)}`
    : `Budget: a room of ${formatPoints(a.ask.room)} in calculated points, what is left under the ${a.settings.ceiling}% ceiling of the 7-day window once the current reading, what the other stories under way still forecast and the planning price are taken off. ${priceLine(a.prices)}`;
  const task =
    a.ask.mode === "plan"
      ? `Plan story \`${a.story.id}\` as the runner's planner: read the story and its spec below, write \`${plan}\` and commit it alone.`
      : a.ask.mode === "revise"
        ? `Revise your plan \`${plan}\` for story \`${a.story.id}\`, which the queue's plan check, a script (\`npm run -s plan-check -- ${plan}\`), found issues in, and commit the change alone. The issues:\n${issueList(a.ask.issues)}`
        : `Trim your plan \`${plan}\` for story \`${a.story.id}\` so that it fits the window: keep the first part in the plan and hand back the rest as a carryover story. Commit the change alone. Why:\n${issueList(a.ask.issues)}`;
  return [
    task,
    `Your worktree is \`${a.cwd}\` (branch \`run/${a.story.id}\`).`,
    storyLine(a.story),
    budget,
    unitCapLine(a.unitCap),
    ...(a.ask.mode === "plan" && a.others?.length ? [otherSlotLine(a.others)] : []),
    `What does not fit the budget comes back as a carryover story: \`"carryover": { "id": "<the new story's id, a plan file name>", "part": "<what is left of story \`${a.story.id}\`>" }\`, which the runner writes as a story file; \`null\` when the plan covers the whole story.`,
    blockedLine(a.story),
    a.previous ? `The story before this one was \`${a.previous}\`: read its phase reports \`tmp/state/full-runs/${a.previous}-phase-*.md\` and its lines of \`npm run usage-window -- --deltas\`.` : "No story ran before this one.",
    `A small story, one whose whole spec is a single phase of units with no order between them, gets a one-phase plan and \`"small": true\` in the result: the runner then starts that phase at once, with no plan budget check.`,
    `Write your result to \`${a.result}\` as your last act: \`{ "outcome": "planned", "carryover": …, "small": true | false }\` or the \`blocked\` result above, with its \`decisions\`.`,
  ].join("\n\n");
}

export function mergerPrompt(id: string, cwd: string, result: string): string {
  return [
    `Rebase the branch \`run/${id}\` onto \`main\` in the run worktree \`${cwd}\`, which a plain \`git rebase main\` could not do without conflicts.`,
    `Write your result to \`${result}\` as your last act.`,
  ].join("\n\n");
}

/**
 * `spent`: the story's cost line (`storySpentLine`), each step's dollars, planning's included. `pack`: the retro pack's
 * path (`retroPack` of run-queue-phases.ts), named in place of the session list; null, when the pack failed, for the
 * session ids. `fableOverride`: the runner's setting for the run, named so Fable spend is not read as a surprise.
 */
export function retroPrompt(id: string, sessions: string[], inefficient: string[], spent: string, pack: string | null, fableOverride: boolean): string {
  return [
    `Write the retro of the run of \`${id}.md\`, which \`npm run run-queue\` ran in place of a runner session, planning included.`,
    pack === null ? `Session ids (planners, conductors, merger): ${sessions.join(", ")}` : `Measurement and ledger triage: ${pack}; read it first`,
    `Each step's cost: ${spent}`,
    fableOverride
      ? "The runner's `fableOverride` setting was on: the conductors, their `opus` units and the checker defaults ran on `fable`, so read their spend at Fable prices."
      : "The runner's `fableOverride` setting was off.",
    `Inefficient lines of the phase reports:\n${inefficient.map((l, i) => `${i + 1}. ${l}`).join("\n")}`,
  ].join("\n\n");
}

/** The auditor's prompt: the standing epic, the refill story, and the ids of the stories the refill added (`standing-epics.md#auditor`). */
export function auditorPrompt(epic: string, refill: string, added: string[], cwd: string): string {
  return [
    `Audit the stories that the refill \`${refill}\` of the standing epic \`${epic}\` added, as \`npm run run-queue\`'s auditor, in the run worktree \`${cwd}\`.`,
    `The stories, under \`${STORIES_DIR}/\`: ${added.map((id) => `\`${id}\``).join(", ")}`,
  ].join("\n\n");
}
