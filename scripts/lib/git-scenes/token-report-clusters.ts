/** The git scenes of `token-report-clusters.ts` (`git-scene.ts`): a file's text at the commit a session's call made. */
import { rmSync } from "node:fs";
import { join } from "node:path";

import { defineScenes, type SceneSetup } from "../git-scene.ts";
import { gitTextAt, type GrowthSession } from "../token-report-clusters.ts";
import type { Analysis, ToolCallRow } from "../token-report-parse.ts";

export const ROOT = "/repo";
export const call = (ctx: number, name: string, input: ToolCallRow["input"], error?: true): ToolCallRow => ({ ctx, name, input, ...(error ? { error } : {}) }) as ToolCallRow;
export const bash = (ctx: number, command: string) => call(ctx, "Bash", { command });
export const commit = (ctx: number, message: string) => bash(ctx, `git add scripts && git commit -m "${message}"`);
export const analysis = (session: string, ctx0: number, calls: ToolCallRow[], sub = false, start = "2026-12-10T10:00:00Z") =>
  ({ session, sub, start, ctx0, toolCalls: calls }) as unknown as Analysis;
export const owner = (calls: ToolCallRow[], ctx0 = 8000): GrowthSession => ({ story: null, phase: "s1", analysis: analysis("s1", ctx0, calls) });

/** A phase: reads its story, sizes its clusters, then C1 (a.ts read and edited), C2 (two lines of b.ts, all of c.ts), then the handoff. */
export const PHASE = [
  call(10000, "Read", { file_path: "docs/backlog/stories/story.md" }),
  bash(12000, "npm run -s outline -- --cluster scripts/a.ts scripts/b.ts"),
  call(15000, "Read", { file_path: `${ROOT}/.claude/worktrees/story/scripts/a.ts` }),
  call(20000, "Edit", { file_path: `${ROOT}/.claude/worktrees/story/scripts/a.ts` }),
  commit(30000, "story C1: the a module"),
  call(32000, "Read", { file_path: "scripts/b.ts", offset: 1, limit: 2 }),
  bash(35000, "cat scripts/c.ts tmp/logs/test-last.log"),
  commit(50000, "story C2: b and c"),
  call(52000, "Write", { file_path: "docs/plans/active/story.md" }),
  commit(55000, "story: handoff"),
];

/** Commits `files` dated `date` (the author date; the setup's rebase makes it the committer date too). */
function datedCommit({ git, write }: SceneSetup, files: Record<string, string>, date: string, message: string): void {
  write(files);
  git("add", "-A");
  git("commit", "-q", `--date=${date}`, "-m", message);
}

/** The run's thrown error's message, or its value; a throw that is no `Error` is thrown again. */
function caught<T>(f: () => T): T | string {
  try {
    return f();
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    return error.message;
  }
}

export const SCENES = defineScenes("token-report-clusters", {
  /**
   * The phase's C1 and C2 commits, on the session's day (the first commit, of the recorder's date, is out of `--since`); C2's blob
   * of `scripts/b.ts` is deleted from the store, so git cannot read it; `scripts/c.ts` is edited since.
   */
  commits: {
    repo: { files: { "scripts/c.ts": "c at start\n" } },
    setup: (s) => {
      datedCommit(s, { "scripts/a.ts": "a at C1" }, "2026-12-10T10:30:00Z", "story C1: the a module");
      datedCommit(s, { "scripts/b.ts": "b at C2", "scripts/c.ts": "c at C2\n" }, "2026-12-10T11:00:00Z", "story C2: b and c");
      s.git("rebase", "-q", "--root", "--committer-date-is-author-date");
      const blob = s.git("rev-parse", "HEAD:scripts/b.ts");
      rmSync(join(s.root, ".git/objects", blob.slice(0, 2), blob.slice(2)));
      s.write({ "scripts/a.ts": "a now", "scripts/c.ts": "c now\n" });
    },
    run: ({ root, gitRaw }) => {
      const textAt = gitTextAt(root, [owner(PHASE)], gitRaw);
      return {
        a: [textAt("scripts/a.ts", PHASE[4]!), textAt("scripts/a.ts", PHASE[4]!)],
        gone: textAt("scripts/gone.ts", PHASE[7]!),
        c: textAt("scripts/c.ts", PHASE[0]!),
        b: caught(() => textAt("scripts/b.ts", PHASE[7]!)),
      };
    },
  },
  /** A folder that is no repo. */
  noRepo: {
    repo: null,
    run: ({ root, gitRaw }) => caught(() => gitTextAt(root, [], gitRaw)),
  },
});
