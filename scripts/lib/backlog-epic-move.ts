/**
 * The store's checkout step from version 4 (`backlog-store.md#moving-the-files`): every epic in the old folders
 * `docs/backlog/epics/ready/` and `docs/backlog/epics/refining/` moves to `docs/backlog/epics/<name>.md`, in one commit
 * on `main` whose subject is `EPIC_MOVE_SUBJECT`. Its **Status:** keyword is set from the folder it was in, so the move
 * changes no epic's readiness from what the folder said. A tree with no epic in an old folder gets no commit.
 */
import { existsSync, readdirSync, readFileSync, rmdirSync } from "node:fs";
import { join } from "node:path";

import { EPIC_MOVE_SUBJECT } from "./backlog-files.ts";
import type { MainCheckout } from "./checkouts.ts";
import type { EpicStatus } from "./epic-status.ts";
import { commitFiles } from "./main-commit.ts";
import { EPICS_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR } from "./plan-paths.ts";
import type { GitRun } from "./run-queue-procs.ts";

/** Each old epic folder and the keyword its epics had by being there. */
const OLD_FOLDERS: readonly { dir: string; status: EpicStatus }[] = [
  { dir: EPICS_READY_DIR, status: "READY" },
  { dir: EPICS_REFINING_DIR, status: "REFINING" },
];

/** What `moveEpics` did: the epic files it moved, by name with `.md`, and its commit, null when it moved none. */
export type EpicMove = { moved: string[]; commit: string | null };

/**
 * Epic text `text` with `status` as its **Status:** keyword: the keyword replaced when the line opens with `READY` or
 * `REFINING`, put in front of the line's words when it opens with another, and a line `**Status:** <status>` added
 * under the title when there is none.
 */
export function withStatus(text: string, status: EpicStatus): string {
  const m = /^\*\*Status:\*\*(.*)$/m.exec(text);
  if (m) {
    const words = m[1]!.trim();
    const keyword = /^(READY|REFINING)(?![A-Za-z-])/.exec(words);
    const rest = keyword ? words.slice(keyword[0].length) : words === "" ? "" : `, ${words}`;
    return `${text.slice(0, m.index)}**Status:** ${status}${rest}${text.slice(m.index + m[0].length)}`;
  }
  const title = /^# .*\n/m.exec(text);
  if (!title) return `**Status:** ${status}\n\n${text}`;
  const end = title.index + title[0].length;
  return `${text.slice(0, end)}\n**Status:** ${status}\n${text.slice(end)}`;
}

/** The epic files in the old folders of the checkout at `root`: each by name, its path from the root, and its keyword. */
function oldEpics(root: string): { name: string; rel: string; status: EpicStatus }[] {
  const out: { name: string; rel: string; status: EpicStatus }[] = [];
  for (const { dir, status } of OLD_FOLDERS) {
    const abs = join(root, dir);
    if (!existsSync(abs)) continue;
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith(".md")) out.push({ name: entry.name, rel: `${dir}/${entry.name}`, status });
    }
  }
  return out.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
}

/** Removes each old epic folder that is now empty on disk. */
function removeEmptyFolders(root: string): void {
  for (const { dir } of OLD_FOLDERS) {
    const abs = join(root, dir);
    if (existsSync(abs) && readdirSync(abs).length === 0) rmdirSync(abs);
  }
}

/**
 * Moves every epic out of the old folders of the main checkout `root` into the one folder, in one commit on `main`,
 * and removes the old folders once empty. Throws, changing nothing, when `root` is not on `main`, when a path it would
 * write or delete has a change git has not committed, when an epic is in both old folders, or when the one folder
 * already holds an epic of that name with other text; and when the commit fails, the paths put back as they were.
 */
export function moveEpics(git: GitRun, root: MainCheckout): EpicMove {
  const old = oldEpics(root);
  if (old.length === 0) {
    removeEmptyFolders(root);
    return { moved: [], commit: null };
  }
  const branch = git(root, "symbolic-ref", "--short", "-q", "HEAD");
  if (!branch.ok || branch.out.trim() !== "main") throw new Error(`the epics move only on main, and ${root} is on ${branch.ok ? branch.out.trim() || "no branch" : "no branch"}`);

  const twice = old.filter((e, i) => old.findIndex((o) => o.name === e.name) !== i).map((e) => e.name);
  if (twice.length) throw new Error(`epic ${twice.join(", ")} is in both ${EPICS_READY_DIR} and ${EPICS_REFINING_DIR}: delete one`);
  const writes: { path: string; text: string }[] = [];
  const deletes: string[] = [];
  for (const epic of old) {
    const path = `${EPICS_DIR}/${epic.name}`;
    const text = withStatus(readFileSync(join(root, epic.rel), "utf8"), epic.status);
    deletes.push(epic.rel);
    if (!existsSync(join(root, path))) writes.push({ path, text });
    else if (readFileSync(join(root, path), "utf8") !== text) throw new Error(`epic ${epic.name} is in both ${EPICS_DIR} and ${epic.rel}, with other text: keep one`);
  }

  const touched = [...writes.map((w) => w.path), ...deletes];
  const status = git(root, "status", "--porcelain", "-z", "--untracked-files=all", "--", ...touched);
  if (!status.ok) throw new Error(`git status failed (${status.reason}): ${status.out}`);
  // The runner's git trims its output, so the first entry may have lost the space of its two-letter status.
  const dirty = status.out.split("\0").map((entry) => entry.replace(/^[ MTADRCU?!]{1,2} /, "")).filter((path) => path !== "");
  if (dirty.length) throw new Error(`the epics are not moved while ${dirty.join(", ")} ${dirty.length === 1 ? "has a change" : "have changes"} git has not committed: commit or discard ${dirty.length === 1 ? "it" : "them"}`);

  const committed = commitFiles(git, root, { writes, deletes, message: EPIC_MOVE_SUBJECT });
  if (!committed.ok) throw new Error(`the commit of the epics' move failed, every path put back: ${committed.reason}`);
  removeEmptyFolders(root);
  return { moved: old.map((e) => e.name), commit: committed.commit };
}
