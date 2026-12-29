/**
 * Another runner on the machine (`otherRunners`, runner/src/lib/machine-runners.ts) in words, as `--status` and the
 * runner UI's page show it. The page bundles this file, so it imports no Node module and touches no DOM.
 */

/** What a runner is at: each story in its slots with its stage word, and with none, why. */
export type RunnerFacts = { stories: { id: string; stage: string }[]; idle: string | null };

/**
 * Another runner on the machine: its project, its main checkout as it names it, its host when that is another container
 * than this one, when it started (an ISO time), and what it is at. One whose file does not read has the file as its
 * `root` and says so in `idle`.
 */
export type MachineRunner = RunnerFacts & { project: string; root: string; host: string | null; started: string | null };

/**
 * `acme (/home/u/acme), running since <started>: at login-form (P2), search (retro)`; with no story under way, why
 * (`parallel 0 starts no story`); ` on host <name>` follows the folder of one in another container. `started` is the
 * runner's start as its view writes a time.
 */
export function machineRunnerText({ project, root, host, stories, idle }: MachineRunner, started: string | null): string {
  const where = `${project} (${root})${host === null ? "" : ` on host ${host}`}${started === null ? "" : `, running since ${started}`}`;
  return `${where}: ${stories.length ? `at ${stories.map((s) => `${s.id} (${s.stage})`).join(", ")}` : (idle ?? "no story under way")}`;
}
