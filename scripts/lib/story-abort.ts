/**
 * Aborting a story under way (`npm run backlog -- abort`, stops.md#cutting-a-story): an abort lands nothing. It tags
 * the run branch's tip `aborted/<id>/<date>`, then removes the run worktree (its uncommitted work thrown away), the
 * branch, the handoff and the run state, and sends the store's `aborted`, which puts the story back to `todo`; what
 * is left of the story then (`requeue`, `remove`, `turn-down`, `to-idea`) is the caller's (`finishAbort` in
 * `scripts/backlog.ts`). An abort a live runner must carry out, or one with `--retro`, waits as a mark on the story's
 * record (`abort`, `backlog-record.ts`).
 */
import { existsSync, readdirSync, readFileSync, rmdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { foldRunState } from "../fold-run-state.ts";
import type { Command } from "./backlog-commands.ts";
import { ABORT_THENS, type AbortMark, type AbortThen, type Who } from "./backlog-record.ts";
import { storeFor } from "./backlog-store-for.ts";
import { type Checkout, mainCheckout } from "./checkouts.ts";
import { readTracked } from "./git-files.ts";
import type { GitRun } from "./git-run.ts";
import { commitFiles } from "./main-commit.ts";
import { IDEAS_DIR, PLANS_ACTIVE_DIR, RUN_STATE_DIR, runBranch, STORIES_DIR, storyId } from "./plan-paths.ts";
import { worktreePath } from "./run-queue-procs.ts";

export { ABORT_THENS, type AbortMark, type AbortThen };

/** Sends `command` to the store of the checkout at `root` as `by`; a refusal throws its line. */
function send(root: Checkout, command: Command, by: Who, git: GitRun): void {
  const result = storeFor(root, { git }).apply(command, by);
  if (!result.ok) throw new Error(result.refusal);
}

/** Story `id`'s abort waiting for the runner, or null when it has none. */
export function readAbort(root: Checkout, id: string, git?: GitRun): AbortMark | null {
  return storeFor(root, { git }).story(storyId(id))?.abort ?? null;
}

/** Records story `id`'s abort for the runner to carry out, replacing one there, as `by`. */
export function writeAbort(root: Checkout, id: string, mark: AbortMark, by: Who, git?: GitRun): void {
  const result = storeFor(root, { git }).apply({ kind: "abort-set", id, mark }, by);
  if (!result.ok) throw new Error(result.refusal);
}

/** The tag an abort on day `day` (`YYYY-MM-DD`) gives story `id`'s branch tip: `aborted/<id>/<day>`, then `-2`, `-3` … for a later abort that day. */
function freeTag(root: Checkout, id: string, day: string, git: GitRun): string {
  const base = `aborted/${id}/${day}`;
  for (let n = 1; ; n++) {
    const tag = n === 1 ? base : `${base}-${n}`;
    if (!git(root, "rev-parse", "--verify", "--quiet", `refs/tags/${tag}`).ok) return tag;
  }
}

/** Deletes `dir` and the folders under it when they hold no file. */
function rmEmptyDirs(dir: string): void {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return;
  for (const name of readdirSync(dir)) rmEmptyDirs(join(dir, name));
  if (readdirSync(dir).length === 0) rmdirSync(dir);
}

const firstLine = (text: string): string => text.trim().split("\n")[0] ?? "";

/**
 * Removes story `id`'s run, as `mark.by`, at `now`: tags `run/<id>`'s tip (`freeTag`), folds the run worktree's run
 * state into the checkout's, removes the worktree with `--force` and deletes the branch with `-D`, both since the tag
 * keeps the commits; commits the deletion of the handoff and the run state where `main` has them; and sends `aborted`.
 * Each step that finds nothing to do is skipped. A step git refuses throws, naming what is done already. Gives a line
 * for each step.
 */
export function abortRun(root: Checkout, id: string, mark: AbortMark, git: GitRun, now: () => Date): string[] {
  const out: string[] = [];
  const branch = runBranch(id);
  const hasBranch = git(root, "rev-parse", "--verify", "--quiet", `refs/heads/${branch}`).ok;
  if (hasBranch) {
    const tag = freeTag(root, id, now().toISOString().slice(0, 10), git);
    const r = git(root, "tag", tag, `refs/heads/${branch}`);
    if (!r.ok) throw new Error(`could not tag ${branch}'s tip ${tag}, so nothing is removed: ${firstLine(r.out)}`);
    out.push(`  tagged ${branch}'s tip ${tag}`);
  }
  const dir = worktreePath(id, root);
  const at = relative(root, dir).replace(/\\/g, "/");
  if (existsSync(dir)) {
    if (existsSync(join(dir, "tmp", "state"))) {
      try {
        out.push(`  ${foldRunState(dir, join(root, tmpRel("state")))}`);
      } catch (e) {
        throw new Error(`${out.length ? `${out.join("; ").trim()}, but ` : ""}its run state did not fold (${(e as Error).message}): fold it with \`npm run fold-run-state -- ${at}\`, then abort again`);
      }
    }
    const r = git(root, "worktree", "remove", "--force", dir);
    if (!r.ok) throw new Error(`${out.length ? `${out.join("; ").trim()}, but ` : ""}git worktree remove --force refused: ${firstLine(r.out)}`);
    out.push(`  removed worktree ${at}, its uncommitted work with it`);
  }
  if (hasBranch) {
    const r = git(root, "branch", "-D", branch);
    if (!r.ok) throw new Error(`${out.join("; ").trim()}, but git branch -D refused: ${firstLine(r.out)}`);
    out.push(`  deleted branch ${branch}`);
  }
  const handoff = `${PLANS_ACTIVE_DIR}/${id}.md`;
  const runStateDir = `${RUN_STATE_DIR}/${id}`;
  const listed = readTracked(root, git, runStateDir);
  if (!listed.ok) throw new Error(`${out.length ? `${out.join("; ").trim()}, but ` : ""}git ls-files of ${runStateDir} failed: ${firstLine(listed.out)}`);
  const runState = listed.paths;
  const deletes = [...(existsSync(join(root, handoff)) ? [handoff] : []), ...runState];
  if (deletes.length) {
    const parts = [...(deletes.includes(handoff) ? ["its handoff"] : []), ...(runState.length ? ["its run state"] : [])];
    const r = commitFiles(git, mainCheckout(root), { writes: [], deletes, message: `${id}: aborted (${mark.reason}), ${parts.join(" and ")} deleted` });
    if (!r.ok) throw new Error(`${out.join("; ").trim()}, but the commit deleting ${deletes.join(", ")} failed: ${r.reason}`);
    // Git deletes files, not folders: the run state's folder, left empty, goes too.
    if (runState.length) rmEmptyDirs(join(root, RUN_STATE_DIR, id));
    out.push(`  committed ${r.commit.slice(0, 12)}: deleted ${[...(deletes.includes(handoff) ? [handoff] : []), ...(runState.length ? [`${RUN_STATE_DIR}/${id}/`] : [])].join(", ")}`);
  }
  send(root, { kind: "aborted", id }, mark.by, git);
  return out;
}

/** Where story `id`'s idea goes when an abort cuts it back: `docs/backlog/ideas/<id>.md`. */
export const ideaPath = (id: string): string => `${IDEAS_DIR}/${id}.md`;

/** The `## ` sections of `body`, each its title and its text, and the text before the first. */
function sections(body: string): { opening: string; parts: { title: string; text: string }[] } {
  const [opening = "", ...rest] = body.split(/^## /m);
  return {
    opening: opening.trim(),
    parts: rest.map((chunk) => {
      const nl = chunk.indexOf("\n");
      return { title: (nl < 0 ? chunk : chunk.slice(0, nl)).trim(), text: nl < 0 ? "" : chunk.slice(nl + 1).trim() };
    }),
  };
}

/**
 * Story `id`'s file text cut back to an idea (`ideas.md#what-an-idea-holds`), on day `day` for `reason`: a title from
 * the id, a **Status:** line naming the abort, the story's opening as its **Problem**, its other sections as its
 * **Sketch** (each a `###`), and its **Open decisions** as its **Open questions**.
 */
export function ideaText(storyText: string, id: string, reason: string, day: string): string {
  const body = storyText.replace(/^---\n[\s\S]*?\n---\n/, "");
  const { opening, parts } = sections(body);
  const title = id.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());
  const decisions = parts.find((p) => p.title === "Open decisions");
  const sketch = parts.filter((p) => p !== decisions).map((p) => `### ${p.title}\n\n${p.text}`);
  return [
    `# ${title}`,
    `**Status:** IDEA (${day}). Cut back from story \`${id}\`, aborted: ${reason}.`,
    "## Problem",
    opening || "As the sketch below says.",
    "## Sketch",
    ...(sketch.length ? sketch : ["None recorded."]),
    "## Open questions",
    decisions?.text || "None recorded.",
  ].join("\n\n") + "\n";
}

/**
 * Cuts story `id` back to an idea, as `by`: one commit on `main` that writes `ideaPath(id)` (`ideaText`) and deletes
 * the story file, then its record removed from the store. Refuses an idea file there already, having written nothing.
 */
export function storyToIdea(root: Checkout, id: string, reason: string, by: Who, git: GitRun, now: () => Date): string[] {
  const path = ideaPath(id);
  if (existsSync(join(root, path))) throw new Error(`${path} exists already`);
  const from = `${STORIES_DIR}/${id}.md`;
  const text = ideaText(readFileSync(join(root, from), "utf8"), id, reason, now().toISOString().slice(0, 10));
  const r = commitFiles(git, mainCheckout(root), { writes: [{ path, text }], deletes: [from], message: `${id}: aborted and cut back to an idea (${reason})` });
  if (!r.ok) throw new Error(`the commit moving ${from} to ${path} failed: ${r.reason}`);
  send(root, { kind: "removed", subject: { kind: "story", id } }, by, git);
  return [`  committed ${r.commit.slice(0, 12)}: ${from} → ${path}, cut back to an idea`];
}
