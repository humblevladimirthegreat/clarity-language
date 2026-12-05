/**
 * The one-message prompts `npm run run-queue` gives its agents (docs/meta/procedures/queues.md). Each names the
 * agent's worktree and the JSON result file it must write last; the agent files under .claude/agents/ hold the rest.
 */
import { PLANS_READY_DIR, PROPOSALS_DRAFT_DIR, PROPOSALS_ACCEPTED_DIR } from "./plan-paths.ts";
import { proposalName, type QueueSettings, type Ticket } from "./run-queue-state.ts";
import { UNIT_CAP_ENV } from "./unit-cap.ts";

export type PlanAsk =
  | { mode: "plan"; maxPhases: number; fresh: boolean }
  /** `resumed`: the launch goes on with the session that wrote the plan, which already holds the ticket and its rules. */
  | { mode: "revise"; maxPhases: number; fresh: boolean; issues: string[]; resumed?: boolean }
  | { mode: "trim"; maxPhases: number; fresh: false; issues: string[] };

export type PlannerPromptArgs = {
  queueFile: string;
  ticket: Pick<Ticket, "id" | "proposal" | "part">;
  /** The ticket planned before this one, whose reports and costs the planner learns from. */
  previous: string | null;
  settings: Pick<QueueSettings, "standingRequest" | "phasePrice"> & { ceiling: number };
  /** This machine's unit cap (scripts/lib/unit-cap.ts). */
  unitCap: number;
  ask: PlanAsk;
  cwd: string;
  result: string;
};

/** The ticket in one line: its proposal file and the part to plan. */
function ticketLine(t: Pick<Ticket, "proposal" | "part">): string {
  const file = `${PROPOSALS_ACCEPTED_DIR}/${proposalName(t.proposal)}`;
  return t.part ? `Proposal \`${file}\`, the part to plan: ${t.part}` : `Proposal \`${file}\`, the whole of it.`;
}

/** The unit cap in one line, for the planner and the plan checker. */
function unitCapLine(cap: number): string {
  return `Unit cap: a phase's wave may hold at most ${cap} units, the machine's \`${UNIT_CAP_ENV}\`; its tail does not count.`;
}

/** The checker's issues as a list, one per line. */
function issueList(issues: string[]): string {
  return issues.map((i) => `- ${i}`).join("\n");
}

export function plannerPrompt(a: PlannerPromptArgs): string {
  const plan = `${PLANS_READY_DIR}/${a.ticket.id}.md`;
  const proposal = proposalName(a.ticket.proposal);
  // The session that wrote the plan has read the rest already; it needs the issues and the new result file.
  if (a.ask.mode === "revise" && a.ask.resumed)
    return [
      `The plan checker, a separate agent, read your plan \`${plan}\` and asks for a revision. Revise it as the Revise rule of your agent file says, and commit the change alone. Your budget, the unit cap and the carryover and blocked rules stand as given above. The checker's issues:\n${issueList(a.ask.issues)}`,
      `Write your result to \`${a.result}\` as your last act, a new file: \`{ "outcome": "planned", "carryover": … }\` (the carryover as it now stands) or the \`blocked\` result.`,
    ].join("\n\n");
  const budget = a.ask.fresh
    ? `The window has less than one phase of room now, so plan for a fresh window: at most ${a.ask.maxPhases} phases. The queue will stop before running it.`
    : `Budget: at most ${a.ask.maxPhases} phases (each forecast at ${a.settings.phasePrice} points of the 7-day window, filling it to the ${a.settings.ceiling}% ceiling).`;
  const task =
    a.ask.mode === "plan"
      ? `Plan ticket \`${a.ticket.id}\` as the queue's planner: read the proposal and the part below, write \`${plan}\` and commit it alone.`
      : a.ask.mode === "revise"
        ? `Revise your plan \`${plan}\` for ticket \`${a.ticket.id}\`, as the plan checker asks, and commit the change alone. The checker's issues:\n${issueList(a.ask.issues)}`
        : `Trim your plan \`${plan}\` for ticket \`${a.ticket.id}\` so that it fits the window: keep the first part in the plan and hand back the rest as a carryover ticket. Commit the change alone. Why:\n${issueList(a.ask.issues)}`;
  return [
    task,
    `Your worktree is \`${a.cwd}\` (branch \`run/${a.ticket.id}\`); the queue file is \`${a.queueFile}\`.`,
    `Ticket: ${ticketLine(a.ticket)}`,
    `Standing request (${a.settings.standingRequest.date}): ${a.settings.standingRequest.text}`,
    budget,
    unitCapLine(a.unitCap),
    `What does not fit the budget comes back as a carryover ticket for the same proposal: \`"carryover": { "id": "<next plan file name>", "part": "<the part of \`${proposal}\` left to plan>" }\`, or \`null\` when the plan covers the whole ticket.`,
    `A decision the user must settle: write it into the proposal's **Open decisions** in \`${PROPOSALS_ACCEPTED_DIR}/\`, leave the file uncommitted and in place, and report \`{ "outcome": "blocked", "blocking": "<the decision>" }\`. The queue moves the proposal to \`${PROPOSALS_DRAFT_DIR}/\` on \`main\`.`,
    a.previous ? `The ticket before this one was \`${a.previous}\`: read its phase reports \`tmp/state/full-runs/${a.previous}-phase-*.md\` and its lines of \`npm run usage-window -- --deltas\`.` : "No ticket ran before this one.",
    `Write your result to \`${a.result}\` as your last act: \`{ "outcome": "planned", "carryover": … }\` or the \`blocked\` result above.`,
  ].join("\n\n");
}

export type CheckPromptArgs = {
  ticket: Pick<Ticket, "id" | "proposal" | "part">;
  maxPhases: number;
  unitCap: number;
  cwd: string;
  result: string;
  /** Two plans to compare (a planner trial), or one to check. */
  plans: [string] | [string, string];
};

export function checkPrompt(a: CheckPromptArgs): string {
  const what =
    a.plans.length === 2
      ? `Compare two plans for ticket \`${a.ticket.id}\`, written from the same commit by two planners, each already passed by its own plan check: plan A is \`${a.plans[0]}\`, plan B is \`${a.plans[1]}\`. Pick the one to run.`
      : `Check the plan \`${a.plans[0]}\` for ticket \`${a.ticket.id}\`.`;
  return [
    what,
    `Worktree: \`${a.cwd}\`. Ticket: ${ticketLine(a.ticket)} What the plan leaves out must be in its carryover ticket.`,
    `The plan may have at most ${a.maxPhases} phases.`,
    unitCapLine(a.unitCap),
    `Write your result to \`${a.result}\` as your last act.`,
  ].join("\n\n");
}

export function mergerPrompt(id: string, cwd: string, result: string): string {
  return [
    `Rebase the branch \`run/${id}\` onto \`main\` in the run worktree \`${cwd}\`, which a plain \`git rebase main\` could not do without conflicts.`,
    `Write your result to \`${result}\` as your last act.`,
  ].join("\n\n");
}

/** `spent`: the ticket's usage line (`ticketSpentLine`), each step's share of the window, planning's included. */
export function retroPrompt(id: string, sessions: string[], inefficient: string[], spent: string): string {
  return [
    `Write the retro of the run of \`${id}.md\`, which \`npm run run-queue\` ran in place of a runner session, planning included.`,
    `Session ids (planners, plan checkers, conductors, merger): ${sessions.join(", ")}`,
    `Each step's share of the 7-day window: ${spent}`,
    `Inefficient lines of the phase reports:\n${inefficient.map((l, i) => `${i + 1}. ${l}`).join("\n")}`,
  ].join("\n\n");
}
