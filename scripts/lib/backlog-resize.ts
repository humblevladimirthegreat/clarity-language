/**
 * `npm run backlog -- resize <id> <n> --reason TEXT [--after STORY]` (`backlog.md#frontmatter-fields`): the one way to
 * change a story's `size` once its file is on `main`. It changes the file's `size` line alone, commits the file alone,
 * and records the change in the store (`resize`, a record's `sizes`). For the story whose run the checkout holds (its
 * branch is `run/<id>`) it commits on that branch and records the phase; for any other it commits on `main`
 * (`commitFiles`). A refusal writes nothing.
 */
import { readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { loadBacklog } from "./backlog.ts";
import type { Who } from "./backlog-record.ts";
import { phasesRan } from "./backlog-sizes.ts";
import { stateOf, storeFor } from "./backlog-store-for.ts";
import { type Checkout, mainCheckout, type MainCheckout } from "./checkouts.ts";
import type { GitRun } from "./git-run.ts";
import { type CommitResult, commitFiles } from "./main-commit.ts";
import { writeAtomic } from "./write-atomic.ts";
import { phaseName, runBranch, storyFile, storyId } from "./plan-paths.ts";

/** What `resize` asks for: the story, its new size, why, and the finished story whose run the change follows. */
export type ResizeRequest = { id: string; size: number; reason: string; after: string | null };
/** The git that commits, the clock the backlog is read at, and the wait between busy retries. */
export type ResizeDeps = { git: GitRun; now: () => Date; pause?: (ms: number) => void };
/** What `resize` did: the commit and whether it was on the story's own run branch, or why it did nothing. */
export type ResizeResult = { ok: true; commit: string; own: boolean; from: number | null } | { ok: false; reason: string };

/** The `size` line of a story file's frontmatter, as `storyFileText` writes it. */
const SIZE_LINE = /^ {2}"size": (?:null|\d+)(,?)$/m;

/** The main checkout of the clone `root` is in, from git's common folder. */
function mainOf(root: Checkout, git: GitRun): MainCheckout {
  const r = git(root, "rev-parse", "--path-format=absolute", "--git-common-dir");
  if (!r.ok || !r.out) throw new Error(`git cannot say which clone ${root} is in: ${r.out}`);
  return mainCheckout(dirname(r.out.trim()));
}

/**
 * Writes `text` at `rel` in the run worktree `root` and commits that file alone on its branch with `message`. The
 * worktree is the story's own run's, which its phase owner commits in, so no other writer holds its index.
 */
function commitOnRun(git: GitRun, root: Checkout, rel: string, text: string, message: string): CommitResult {
  const before = readFileSync(join(root, rel), "utf8");
  writeAtomic(join(root, rel), text);
  const commit = git(root, "commit", "--only", "--quiet", "-m", message, "--", rel);
  if (!commit.ok) {
    writeAtomic(join(root, rel), before);
    return { ok: false, reason: `git commit failed (${commit.reason}): ${commit.out}` };
  }
  const head = git(root, "rev-parse", "HEAD");
  if (!head.ok) return { ok: false, reason: `committed, but git rev-parse HEAD failed (${head.reason}): ${head.out}` };
  return { ok: true, commit: head.out.trim() };
}

/**
 * Changes story `req.id`'s `size` to `req.size` as `by`. Refused, with nothing written, for a size below 1 or not
 * whole, an empty reason, a story missing or done, a story under way (planned, running or finishing, in the cloud or
 * claimed by a session build) unless the checkout is its own run's, a story whose file `main` does not have, an
 * `--after` story that is missing, and a size the file already holds.
 */
export function resize(root: Checkout, req: ResizeRequest, by: Who, deps: ResizeDeps): ResizeResult {
  if (!Number.isInteger(req.size) || req.size < 1) return { ok: false, reason: `a size is a whole number from 1, not ${req.size}` };
  const reason = req.reason.trim();
  if (!reason) return { ok: false, reason: "a resize needs a reason (--reason)" };
  const backlog = loadBacklog(root, deps.now(), deps.git);
  const story = backlog.stories.find((s) => s.id === req.id);
  if (!story) return { ok: false, reason: `no story \`${req.id}\`` };
  if (story.status === "done") return { ok: false, reason: `story ${req.id} is done: its size is the record of its run` };
  const id = storyId(req.id);
  const branch = deps.git(root, "branch", "--show-current");
  const own = branch.ok && branch.out.trim() === runBranch(id);
  const record = storeFor(root, { git: deps.git }).story(id);
  if (!own) {
    if (story.status !== "todo") return { ok: false, reason: `story ${id} is ${story.status}: only its own run resizes it, from its run worktree` };
    if (record?.cloud) return { ok: false, reason: `story ${id} is in the cloud: it is resized once it is back` };
    if (record?.sessionBuild) return { ok: false, reason: `story ${id} is claimed by a session build: only that build resizes it` };
  }
  const rel = relative(root, storyFile(root, id)).replace(/\\/g, "/");
  if (!deps.git(root, "cat-file", "-e", `main:${rel}`).ok) return { ok: false, reason: `story ${id}'s file is not on main yet: set its size in the file` };
  if (story.size === req.size) return { ok: false, reason: `story ${id} is size ${req.size} already` };
  let after = null;
  if (req.after !== null) {
    const done = backlog.stories.find((s) => s.id === req.after);
    if (!done) return { ok: false, reason: `no story \`${req.after}\` for --after` };
    after = { id: done.id, size: done.size, phases: phasesRan(stateOf(root, done.id, deps.git)) };
  }
  const text = readFileSync(join(own ? root : mainOf(root, deps.git), rel), "utf8");
  if ((text.match(new RegExp(SIZE_LINE.source, "gm")) ?? []).length !== 1) return { ok: false, reason: `${rel} has no one \`"size"\` line to change` };
  const written = text.replace(SIZE_LINE, (_line, comma: string) => `  "size": ${req.size}${comma}`);
  const from = story.size;
  const message = `${id}: size ${from ?? "none"} to ${req.size} (${reason})`;
  const commit = own ? commitOnRun(deps.git, root, rel, written, message) : commitFiles(deps.git, mainOf(root, deps.git), { writes: [{ path: rel, text: written }], message, ...(deps.pause ? { pause: deps.pause } : {}) });
  if (!commit.ok) return { ok: false, reason: `the commit of ${rel} failed, so the file is unchanged: ${commit.reason}` };
  const phase = own && record && "phase" in record.life && record.life.phase ? phaseName(record.life.phase) : null;
  const applied = storeFor(root, { git: deps.git }).apply({ kind: "resize", id, from, to: req.size, reason, after, phase }, by);
  if (!applied.ok) throw new Error(`committed ${commit.commit.slice(0, 12)}, but the store refused the resize: ${applied.refusal}`);
  return { ok: true, commit: commit.commit, own, from };
}
