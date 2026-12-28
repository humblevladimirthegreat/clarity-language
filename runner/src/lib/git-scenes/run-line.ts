/**
 * The git scenes of `run-line.ts` (`git-scene.ts`): a session line's exit fields read from a repo whose second commit
 * adds two lines of code; with no start head, and with a start head git does not know.
 */
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { endFields } from "../run-line.ts";

/** `endFields` of a session from 00:00:00 to 00:01:30 in `cwd` with heads `headStart..HEAD`, on runner `run`, and the git calls it made. */
function sessionEnd(cwd: string, run: GitRun, headStart: string | null): { fields: Record<string, unknown>; calls: string[] } {
  const calls: string[] = [];
  const git: GitRun = (dir, ...args) => (calls.push(args.join(" ")), run(dir, ...args));
  // No project folder holds the session, and no heavy-run log is in it.
  const projects = mkdtempSync(join(tmpdir(), "run-line-projects-"));
  const start = new Date("2026-01-01T00:00:00Z");
  const end = new Date("2026-01-01T00:01:30Z");
  const fields = endFields({ cwd, session: "00000000-0000-4000-8000-000000000000", start, end, headStart, headEnd: "HEAD", mainRoot: projects, projects, git });
  return { fields, calls };
}

export const SCENES = defineScenes("run-line", {
  /** The session's commit `work` read from `HEAD~1`; no start head; and a start head `nosuch` that names no commit. */
  session: {
    repo: { files: { "README.md": "start\n" }, message: "start" },
    setup: ({ commit }) => commit({ "src/a.ts": "export const a = 1;\nexport const b = 2;\n" }, "work"),
    run: ({ root, git }) => ({ work: sessionEnd(root, git, "HEAD~1"), noStart: sessionEnd(root, git, null), unknown: sessionEnd(root, git, "nosuch") }),
  },
});
