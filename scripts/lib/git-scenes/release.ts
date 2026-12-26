/**
 * The git scenes of `npm run release` (`git-scene.ts`): a clone of a bare origin, released, by how old the passes of the
 * full check are that the commit holds (`fullCheckLine`).
 */
import { release } from "../../release.ts";
import { PASSES_REL } from "../full-check-passes.ts";
import { defineScenes, must, type SceneContext } from "../git-scene.ts";

/** The day each scene releases on. */
const NOW = new Date(2026, 11, 20, 12, 0);
/** A repo whose oldest pass is of `date`, with the workflow a release needs. */
const repo = (date: string) => ({
  files: { ".github/workflows/release.yml": "on: push\n", [PASSES_REL]: `${JSON.stringify({ "check-a": { commit: "c", date: "2026-12-19" }, "check-b": { commit: "c", date } })}\n` },
  message: "start",
});

/** What a release given `argv` prints, warns of and exits with, and the tags origin holds after it. */
function released({ root, git, origin }: SceneContext, ...argv: string[]) {
  const said: string[] = [];
  const warned: string[] = [];
  const code = release(argv, { root, run: git, now: NOW, say: (line) => said.push(line), warn: (line) => warned.push(line) });
  return { code, said, warned, tags: must(git(origin!, "tag", "--list")) };
}

export const SCENES = defineScenes("release", {
  /** A dry run on a commit whose oldest pass is 9 days old. */
  dryRun: { repo: repo("2026-12-11"), origin: true, run: (c) => released(c, "--dry-run") },
  /** A release of a commit whose oldest pass is past the limit. */
  overdue: { repo: repo("2026-12-05"), origin: true, run: (c) => released(c) },
});
