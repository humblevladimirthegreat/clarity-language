/**
 * The one-message prompts `npm run run-queue` gives its agents (docs/meta/procedures/queues.md). Each names the
 * agent's worktree and the JSON result file it must write last; the agent files under .claude/agents/ hold the rest.
 * A phase owner's prompt is `conduct.ts`'s (`buildPrompt`).
 */
import { runBranch, STORIES_DIR } from "./plan-paths.ts";
import { type ModelOverrides, modelOverridesText } from "./run-queue-settings.ts";
import { MAIN_BRANCH } from "./this-project.ts";

export function mergerPrompt(id: string, cwd: string, result: string): string {
  return [
    `Rebase the branch \`${runBranch(id)}\` onto \`${MAIN_BRANCH}\` in the run worktree \`${cwd}\`, which a plain \`git rebase ${MAIN_BRANCH}\` could not do without conflicts.`,
    `Write your result to \`${result}\` as your last act.`,
  ].join("\n\n");
}

/** The check that failed at the merge, for its fix's prompt: its command line, when it ran, its log and the result it may have written (both from the worktree), and the project's narrower checks as command lines, null for one it has not. */
export type FailedCheck = { what: string; at: string; log: string; result: string; quick: string | null; rerun: string | null };

/** The run merger's one fix of a check that failed at the merge (`queues.md#the-merge`). */
export function checkFixPrompt(id: string, cwd: string, result: string, check: FailedCheck): string {
  const narrower = [check.quick, check.rerun].filter((command) => command !== null).map((command) => `\`${command}\``);
  return [
    `\`${runBranch(id)}\` is rebased onto \`${MAIN_BRANCH}\` in the run worktree \`${cwd}\`, and \`${check.what}\` then failed ${check.at}: fix, once, what \`${MAIN_BRANCH}\`'s changes met in this branch's work (a type check \`${MAIN_BRANCH}\` turned on, a function it renamed, a section it moved), or what the branch's own work left. This replaces the rebase your definition describes.`,
    `- Read what failed in \`${check.log}\`, and in \`${check.result}\` when the check wrote its errors there, and fix each on the run branch with the smallest change that keeps both sides' intent.`,
    narrower.length
      ? `- Check each with ${narrower.join(" or ")}; do not run \`${check.what}\`, which the queue runs after you.`
      : `- Do not run \`${check.what}\`, which the queue runs after you.`,
    `- Commit your fixes with a message that starts \`${id}:\` and names the check, then the attribution line.`,
    "- When a fix would mean choosing between two rules, readings or teachings, or changing what the story built, change nothing and report `stopped`.",
    `Your last act writes \`${result}\`: \`{ "outcome": "fixed" }\`, or \`{ "outcome": "stopped", "note": "the error, and the choice it needs" }\`.`,
  ].join("\n\n");
}

/**
 * `spent`: the story's cost line (`storySpentLine`), each step's dollars. `pack`: the retro pack's
 * path (`retroPack` of run-queue-phases.ts), named in place of the session list; null, when the pack failed, for the
 * session ids. `modelOverrides`: the runner's map for the run (`overridesOf`), named so spend on a model the map moved
 * to is not read as a surprise.
 * `sizes`: when the story ran far from its size, the `resize-candidates` lines and phase 1's *Resized* line
 * (`reportResized`), for the retro's resize step (`queues.md#retro-and-optimize`); null, and the prompt says to resize
 * nothing, when it did not.
 */
export function retroPrompt(id: string, sessions: string[], inefficient: string[], sameFix: string[], spent: string, pack: string | null, modelOverrides: ModelOverrides, sizes: RetroResize | null): string {
  return [
    `Write the retro of the run of \`${id}.md\`, which \`npm run run-queue\` ran phase by phase, one phase owner a phase.`,
    pack === null ? `Session ids (phase owners, merger): ${sessions.join(", ")}` : `Measurement and ledger triage: ${pack}; read it first`,
    `Each step's cost: ${spent}`,
    Object.keys(modelOverrides).length
      ? `The runner's \`modelOverrides\` setting was \`${modelOverridesText(modelOverrides)}\`: the phase owners on the default tier, their subagents and the checker defaults ran each alias on the left as the one on the right, so read their spend at the prices of the model they ran on.`
      : "The runner's `modelOverrides` setting was empty: every model ran as it resolved.",
    `Inefficient lines of the phase reports:\n${inefficient.map((l, i) => `${i + 1}. ${l}`).join("\n")}`,
    `Same fix again lines of the phase reports, the root-cause ideas their owners wrote:\n${sameFix.map((l, i) => `${i + 1}. ${l}`).join("\n")}`,
    sizes === null
      ? "The story did not run far from its size: resize no story."
      : [
          `The story ran far from its size: resize the open stories that do the same kind of work (your resize step). \`npm run backlog -- resize-candidates ${id}\` printed:`,
          ...sizes.candidates,
          `Add \`--all\` for the open stories outside its epic. Phase 1's Resized line: ${sizes.resized}`,
        ].join("\n"),
  ].join("\n\n");
}

/** The retro prompt's resize step: the `resize-candidates` lines of a story that ran far from its size, and phase 1's *Resized* line. */
export type RetroResize = { candidates: readonly string[]; resized: string };

/** The auditor's prompt: the standing epic, the refill story, and the ids of the stories the refill added (`standing-epics.md#auditor`). */
export function auditorPrompt(epic: string, refill: string, added: string[], cwd: string): string {
  return [
    `Audit the stories that the refill \`${refill}\` of the standing epic \`${epic}\` added, as \`npm run run-queue\`'s auditor, in the run worktree \`${cwd}\`.`,
    `The stories, under \`${STORIES_DIR}/\`: ${added.map((id) => `\`${id}\``).join(", ")}`,
  ].join("\n\n");
}
