/**
 * The questions that `story-runner init` leaves in a new project's settings, each a text that starts with `QUESTION` in
 * the place of its answer. Settings with one left are refused, the question named (`parseProjectSettings`). No CLI.
 */

/** How a setting starts that nobody has answered yet. */
export const QUESTION = "ANSWER: ";

/** A setting that holds its question still, by its path (`checks.full.command`). */
export type OpenQuestion = { path: string; question: string };

/** Every question left in `raw`, at whatever depth. */
export function openQuestions(raw: unknown, path = ""): OpenQuestion[] {
  if (typeof raw === "string") return raw.startsWith(QUESTION) ? [{ path, question: raw.slice(QUESTION.length) }] : [];
  if (typeof raw !== "object" || raw === null) return [];
  return Object.entries(raw).flatMap(([key, value]) => openQuestions(value, path === "" ? key : `${path}.${key}`));
}

/** The settings that `init` writes for a project: what it can tell is filled in, and what only its user knows is a question. */
export function firstSettings(project: { name: string; mainBranch: string; npmLock: boolean }): Record<string, unknown> {
  return {
    version: 1,
    name: project.name,
    mainBranch: project.mainBranch,
    push: `${QUESTION}true to push ${project.mainBranch} to origin after each story merged, or false where a push deploys`,
    checks: {
      setup: project.npmLock
        ? { command: ["npm", "ci"], inputs: ["package-lock.json"], installs: "node_modules" }
        : `${QUESTION}what a new worktree needs before the check runs there, such as its packages: {"command": ["npm", "ci"], "inputs": ["package-lock.json"], "installs": "node_modules"}; delete this line when it needs nothing`,
      full: { command: `${QUESTION}the command that checks the whole project and exits 0 when all is well, one argument a string: ["make", "check"]` },
    },
  };
}
