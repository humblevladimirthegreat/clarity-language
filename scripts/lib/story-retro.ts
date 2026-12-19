/**
 * A story's retro report for the runner UI's Story pane: its tips file as the retro wrote it, read from the commit that
 * added it, and how the file in the checkout stands now (`npm run optimize` trims each sketch it applies and deletes
 * the file once only its header is left). A tips file in the checkout that no commit added yet is shown as it is.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { GitRun } from "./git-run.ts";
import { latestTips, TIPS_DIR } from "../optimize.ts";

/** Where the shown text came from: `same`, the file as committed; `trimmed`, the checkout's copy has changed since; `deleted`, it is gone; `uncommitted`, no commit added it yet. */
export type RetroNow = "same" | "trimmed" | "deleted" | "uncommitted";

/** A story's retro: the tips file's repo path, its text, the commit that added it (null when none did), and `now`. */
export type StoryRetro = { path: string; body: string; commit: string | null; now: RetroNow };

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The last history read, by checkout and its HEAD: the Story pane asks again with each poll, and HEAD moves far less often. */
let lastLog: { root: string; head: string; out: string } | null = null;

/** What `git log` gives on the tips files each commit added, newest first, read again only when HEAD moved. */
function addedLog(root: string, git: GitRun): string {
  const head = git(root, "rev-parse", "HEAD");
  if (!head.ok) throw new Error(`git rev-parse HEAD failed: ${head.out}`);
  if (lastLog?.root === root && lastLog.head === head.out) return lastLog.out;
  const got = git(root, "log", "--diff-filter=A", "--format=%x00%H", "--name-only", "--", TIPS_DIR);
  if (!got.ok) throw new Error(`git log of ${TIPS_DIR} failed: ${got.out}`);
  lastLog = { root, head: head.out, out: got.out };
  return got.out;
}

/** The latest commit that added a tips file of retro `id`, and that file's path, or null. */
function addedTips(root: string, id: string, git: GitRun): { commit: string; path: string } | null {
  const name = new RegExp(`^${escape(TIPS_DIR)}/tips-from_${escape(id)}(?:-\\d+)?\\.md$`);
  for (const entry of addedLog(root, git).split("\0").slice(1)) {
    const [commit, ...files] = entry.split("\n").map((line) => line.trim()).filter((line) => line !== "");
    const path = files.find((file) => name.test(file));
    if (commit && path) return { commit, path };
  }
  return null;
}

/** Story `id`'s retro, or null when it has none. */
export function storyRetro(root: string, id: string, git: GitRun): StoryRetro | null {
  const liveFile = latestTips(root, id);
  const live = liveFile === null ? null : { path: liveFile.slice(root.length + 1), body: readFileSync(liveFile, "utf8") };
  const added = addedTips(root, id, git);
  if (added === null || (live !== null && live.path !== added.path)) return live && { ...live, commit: null, now: "uncommitted" };
  const shown = git(root, "show", `${added.commit}:${added.path}`);
  if (!shown.ok) throw new Error(`git show ${added.commit}:${added.path} failed: ${shown.out}`);
  const now: RetroNow = !existsSync(join(root, added.path)) ? "deleted" : live?.body.trim() === shown.out ? "same" : "trimmed";
  return { path: added.path, body: shown.out, commit: added.commit, now };
}
