/**
 * The one-message prompts `npm run run-queue` gives its agents (docs/meta/procedures/queues.md). Each names the
 * agent's worktree and the JSON result file it must write last; the agent files under .claude/agents/ hold the rest.
 * A phase owner's prompt is `conduct.ts`'s (`buildPrompt`).
 */
import { runBranch, STORIES_DIR } from "./plan-paths.ts";

export function mergerPrompt(id: string, cwd: string, result: string): string {
  return [
    `Rebase the branch \`${runBranch(id)}\` onto \`main\` in the run worktree \`${cwd}\`, which a plain \`git rebase main\` could not do without conflicts.`,
    `Write your result to \`${result}\` as your last act.`,
  ].join("\n\n");
}

/** The run merger's one fix of the full verify that failed after the merge's rebase onto main (`queues.md#the-merge`). */
export function verifyFixPrompt(id: string, cwd: string, result: string): string {
  return [
    `The full \`npm run verify\` failed in the run worktree \`${cwd}\` after \`${runBranch(id)}\` was rebased onto \`main\` at its merge: fix what the rebase brought in, as your definition's *Fixing the verify* says.`,
    "Its new errors are in `tmp/logs/verify-last.log` (`npm run verify -- --last` prints them again).",
    `Write your result to \`${result}\` as your last act.`,
  ].join("\n\n");
}

/**
 * `spent`: the story's cost line (`storySpentLine`), each step's dollars. `pack`: the retro pack's
 * path (`retroPack` of run-queue-phases.ts), named in place of the session list; null, when the pack failed, for the
 * session ids. `fableOverride`: the runner's setting for the run, named so Fable spend is not read as a surprise.
 */
export function retroPrompt(id: string, sessions: string[], inefficient: string[], spent: string, pack: string | null, fableOverride: boolean): string {
  return [
    `Write the retro of the run of \`${id}.md\`, which \`npm run run-queue\` ran phase by phase, one phase owner a phase.`,
    pack === null ? `Session ids (phase owners, merger): ${sessions.join(", ")}` : `Measurement and ledger triage: ${pack}; read it first`,
    `Each step's cost: ${spent}`,
    fableOverride
      ? "The runner's `fableOverride` setting was on: the phase owners, their `opus` subagents and the checker defaults ran on `fable`, so read their spend at Fable prices."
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
