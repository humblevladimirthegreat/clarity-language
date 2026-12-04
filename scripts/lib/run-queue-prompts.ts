/**
 * The one-message prompts `npm run run-queue` gives its agents (docs/meta/procedures/run-queue.md). Each names the
 * agent's checkout and the JSON result file it must write last; the agent files under .claude/agents/ hold the rest.
 */
import type { QueueEntry, QueueSettings } from "./run-queue-state.ts";

export type PlanAsk =
  | { mode: "plan"; maxPhases: number; fresh: boolean }
  | { mode: "revise"; maxPhases: number; fresh: boolean; issues: string[] }
  | { mode: "split"; maxPhases: number; fresh: false; issues: string[] };

export type PlannerPromptArgs = {
  queueFile: string;
  entry: Pick<QueueEntry, "id" | "brief">;
  /** The entry planned before this one, whose reports and costs the planner learns from. */
  previous: string | null;
  settings: Pick<QueueSettings, "standingRequest" | "phaseCost"> & { target: number };
  ask: PlanAsk;
  cwd: string;
  result: string;
};

export function plannerPrompt(a: PlannerPromptArgs): string {
  const plan = `docs/proposals/ready/${a.entry.id}.md`;
  const budget = a.ask.fresh
    ? `The window has less than one phase of room now, so plan for a fresh window: at most ${a.ask.maxPhases} phases. The queue will stop before running it.`
    : `Budget: at most ${a.ask.maxPhases} phases (each forecast at ${a.settings.phaseCost} points of the 7-day window, filling it to ${a.settings.target}%).`;
  const task =
    a.ask.mode === "plan"
      ? `Plan queue entry \`${a.entry.id}\` as the queue's planner: write \`${plan}\` and commit it alone.`
      : a.ask.mode === "revise"
        ? `Revise your plan \`${plan}\` for queue entry \`${a.entry.id}\`, as the plan reviewer asks, and commit the change alone. The reviewer's issues:\n${a.ask.issues.map((i) => `- ${i}`).join("\n")}`
        : `Split your plan \`${plan}\` for queue entry \`${a.entry.id}\` so that it fits the window: keep the first part in the plan and hand back the rest as the remainder. Commit the change alone. Why:\n${a.ask.issues.map((i) => `- ${i}`).join("\n")}`;
  return [
    task,
    `Your checkout is \`${a.cwd}\` (branch \`run/${a.entry.id}\`); the queue file is \`${a.queueFile}\`.`,
    `Entry brief: ${a.entry.brief}`,
    `Standing request (${a.settings.standingRequest.date}): ${a.settings.standingRequest.text}`,
    budget,
    a.previous ? `The entry before this one was \`${a.previous}\`: read its phase reports \`tmp/state/full-runs/${a.previous}-phase-*.md\` and its lines of \`npm run usage-window -- --deltas\`.` : "No entry ran before this one.",
    `Write your result to \`${a.result}\` as your last act.`,
  ].join("\n\n");
}

export type ReviewPromptArgs = {
  entry: Pick<QueueEntry, "id" | "brief">;
  maxPhases: number;
  cwd: string;
  result: string;
  /** Two plans to compare (a planner trial), or one to review. */
  plans: [string] | [string, string];
};

export function reviewPrompt(a: ReviewPromptArgs): string {
  const what =
    a.plans.length === 2
      ? `Compare two plans for queue entry \`${a.entry.id}\`, written from the same commit by two planners: plan A is \`${a.plans[0]}\`, plan B is \`${a.plans[1]}\`. Pick the one to run, then review it.`
      : `Review the plan \`${a.plans[0]}\` for queue entry \`${a.entry.id}\`.`;
  return [
    what,
    `Checkout: \`${a.cwd}\`. Entry brief: ${a.entry.brief}`,
    `The plan may have at most ${a.maxPhases} phases.`,
    `Write your result to \`${a.result}\` as your last act.`,
  ].join("\n\n");
}

export function mergerPrompt(id: string, cwd: string, result: string): string {
  return [
    `Rebase the branch \`run/${id}\` onto \`main\` in the run checkout \`${cwd}\`, which a plain \`git rebase main\` could not do without conflicts.`,
    `Write your result to \`${result}\` as your last act.`,
  ].join("\n\n");
}

export function runReviewerPrompt(id: string, sessions: string[], inefficient: string[]): string {
  return [
    `Review the full run of \`${id}.md\`, which \`npm run run-queue\` ran in place of a runner session.`,
    `Session ids (planners, plan reviewers, phase executors, merger): ${sessions.join(", ")}`,
    `Inefficient lines of the phase reports:\n${inefficient.map((l, i) => `${i + 1}. ${l}`).join("\n")}`,
  ].join("\n\n");
}
