/**
 * The refill writer (`standing-epics.md#refill`): on demand, adds standing epic `<epic>`'s refill story as a lone story with
 * `standing` naming the epic, and commits that file alone with `refill <id>: written for <epic>`. The file holds no
 * status and no priority, and the writer sends the store nothing, so the story reads as `todo` with no priority. The
 * story's body names the epic and copies its **Design authority:** line, so it meets a lone story's Definition of Ready
 * once someone gives it a priority; the runner writes its plan from the epic's `## Refill` section when it starts.
 * `npm run backlog -- refill <epic>` and the runner UI's **New refill** button call it.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { join, relative } from "node:path";

import { loadBacklog } from "./backlog.ts";
import { type StoryFile, writeStoryFile } from "./backlog-files.ts";
import { REFILL_COMMIT_PREFIX, refillFileFront, refillId, refillRefusal, refillUnits } from "./backlog-standing.ts";
import { epicFile } from "./plan-paths.ts";

/** Commits the file at `rel` (relative to `root`) alone with `message`; throws when git refuses. The shape of `CommitStory` in `scripts/runner-ui.ts`. */
export type CommitRefill = (root: string, rel: string, message: string) => void;

/** What `writeRefill` takes beyond the epic: the date of the id (the backlog's today by default), who asked, and the commit. */
export type RefillOptions = { today?: string; via?: string; commit?: CommitRefill };

/** The story `writeRefill` wrote and committed, its file relative to the root; or why it wrote none. */
export type RefillResult = { ok: true; id: string; file: string } | { ok: false; reason: string };

const md = (name: string): string => (name.endsWith(".md") ? name : `${name}.md`);

/**
 * The default commit: `git add -- <rel>`, then `git commit -m <message> -- <rel>`, which commits that new file alone.
 * When the commit fails, the file leaves the index again, so the caller's delete leaves no staged file behind.
 */
export const gitCommitRefill: CommitRefill = (root, rel, message) => {
  execFileSync("git", ["add", "--", rel], { cwd: root, stdio: "pipe" });
  try {
    execFileSync("git", ["commit", "-m", message, "--", rel], { cwd: root, stdio: "pipe" });
  } catch (e) {
    try {
      execFileSync("git", ["rm", "--cached", "-q", "--ignore-unmatch", "--", rel], { cwd: root, stdio: "pipe" });
    } catch {
      // The commit's error is the one to report.
    }
    throw e;
  }
};

/** The body of standing epic `epic`'s refill story: one sentence, then the epic's **Design authority:** line when it has one. */
function refillBody(epic: string, epicText: string): string {
  const authority = epicText.match(/^\*\*Design authority:\*\*.*$/m)?.[0];
  const sentence = `A refill of standing epic \`${epic}\`: the runner writes its plan from the epic's \`## Refill\` section when the story starts.`;
  return `${[sentence, ...(authority ? [authority] : [])].join("\n\n")}\n`;
}

/**
 * Writes standing epic `epic`'s refill story and commits it alone (`refill <id>: written for <epic>`, with ` (<via>)`
 * when `via` is given). Refuses as `refillRefusal` does; when the commit throws, deletes the file and returns the error.
 */
export function writeRefill(root: string, epic: string, opts: RefillOptions = {}): RefillResult {
  const name = md(epic);
  const backlog = loadBacklog(root);
  const refusal = refillRefusal(backlog, name);
  if (refusal !== null) return { ok: false, reason: refusal };
  const id = refillId(name.slice(0, -3), opts.today ?? backlog.today, [...backlog.stories.map((s) => s.id), ...backlog.unparsed]);
  const epicText = readFileSync(epicFile(root, name)!, "utf8");
  const file: StoryFile = { ...refillFileFront(name, refillUnits(name, epicText)), id, body: refillBody(name, epicText), done: false };
  const rel = relative(root, writeStoryFile(root, file)).replace(/\\/g, "/");
  const message = `${REFILL_COMMIT_PREFIX}${id}: written for ${name}${opts.via ? ` (${opts.via})` : ""}`;
  try {
    (opts.commit ?? gitCommitRefill)(root, rel, message);
  } catch (e) {
    rmSync(join(root, rel), { force: true });
    return { ok: false, reason: `the commit of ${rel} failed: ${(e as Error).message.trim()}` };
  }
  return { ok: true, id, file: rel };
}
