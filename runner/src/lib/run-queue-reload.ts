// When the runner reloads after a story (`queues.md#reload`): the runner's own code, as the closure
// of relative imports from `runner/src/run-queue.ts`, the reload a flagged story asks for in the settings on its merge,
// the reload a merge forces when it raises the backlog store's version above the runner's own, and the code change a
// story without the flag skips instead: a code change alone reloads the runner only with the standing key `autoReload`
// on, which `QueueRun` reads against the files changed on `main` since launch (`changedSinceLaunch`).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import ts from "typescript";

import type { QueueRun } from "../run-queue.ts";
import { INSTALLED, PIN_FILES, RUNNER_DIR } from "./checkout-root.ts";
import { storyFlagReason } from "./runner-settings-commands.ts";
import { sendSettings } from "./runner-settings-store.ts";
import { ADDED_SETTINGS_FILE, PROJECT_SETTINGS_FILE } from "./project-settings.ts";
import { changedFiles } from "./run-queue-procs.ts";
import type { GitRun } from "./git-run.ts";
import { readRequired } from "./fs-required.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/**
 * The runner's code: `entry` and every file it reaches through relative imports (`./`, `../`), a `.js` specifier read
 * as the `.ts` file beside it when that exists. Paths are relative to `root`, with `/`, sorted. Packages and `node:`
 * modules are left out, and so are targets that do not exist. The launcher block at the end of `main()` reads the same
 * files, but a merge that changes it still reloads only the child (`queues.md#reload`). The project's settings, which
 * the runner reads once at its start, count as its code.
 */
export function runnerCode(root: string, entry = `${RUNNER_DIR}/src/run-queue.ts`): string[] {
  // An installed runner's code is not the project's: what changes it is the pin.
  if (INSTALLED) return [PROJECT_SETTINGS_FILE, ADDED_SETTINGS_FILE, ...PIN_FILES].filter((file) => existsSync(join(root, file))).sort();
  const seen = new Set<string>();
  const todo = [resolve(root, entry)];
  while (todo.length) {
    const file = todo.pop()!;
    if (seen.has(file) || !existsSync(file)) continue;
    seen.add(file);
    for (const { fileName: spec } of ts.preProcessFile(readFileSync(file, "utf8"), true, true).importedFiles) {
      if (!spec.startsWith("./") && !spec.startsWith("../")) continue;
      let target = join(dirname(file), spec);
      if (target.endsWith(".js") && existsSync(`${target.slice(0, -3)}.ts`)) target = `${target.slice(0, -3)}.ts`;
      if (!seen.has(target)) todo.push(target);
    }
  }
  for (const file of [PROJECT_SETTINGS_FILE, ADDED_SETTINGS_FILE]) if (existsSync(join(root, file))) seen.add(join(root, file));
  return [...seen].map((f) => relative(root, f).replace(/\\/g, "/")).sort();
}

/** How many changed runner files a reason names before it counts the rest. */
const NAMED_FILES = 5;

/** Names `files` for a reason, a skip line or the stale-code note: the first five, then `, and N more`. */
function nameFiles(files: string[]): string {
  const more = files.length > NAMED_FILES ? `, and ${files.length - NAMED_FILES} more` : "";
  return `${files.slice(0, NAMED_FILES).join(", ")}${more}`;
}

/** The backlog store's version file, relative to the repo root with `/`: the path `git show` reads it by in a merge commit. */
export const STORE_VERSION_FILE = "runner/src/lib/backlog-store-version.json";

/** The store version in the version file's `text` (`{ "version": N }`), or null when it holds no whole number above 0. */
export function storeVersionOf(text: string): number | null {
  try {
    const version = (JSON.parse(text) as { version?: unknown } | null)?.version;
    return typeof version === "number" && Number.isInteger(version) && version > 0 ? version : null;
    // fallback: a text that is not JSON holds no version; `storeRaised` and the merge's `mergedStoreVersions` log it as unread
  } catch {
    return null;
  }
}

/** The store version this process started on, read once when the module loads; null when its file holds no version. A file that does not read throws. */
export const OWN_STORE_VERSION: number | null = storeVersionOf(readRequired(join(import.meta.dirname, "backlog-store-version.json")));

/**
 * Whether a store reload is owed: `main` in `root` (its `HEAD`) holds a store version above the one this process
 * loaded, as after a merge that raised it. That reload waits for the stories under way to finish and merge
 * (`QueueRun.storeRaised`), since the reloaded runner upgrades the store only with no story under way
 * (`prepareStore`). False when either version cannot be read: when `main`'s cannot, `unread` gets why first
 * (`git show HEAD:<file> failed: <out>`, or `<file> on main holds no version`); when this process's own cannot, nothing
 * does, since `mergedStoreVersions` logs that at each merge.
 */
export function storeRaised(root: string, git: GitRun, unread: (why: string) => void): boolean {
  // An installed runner's version is no file of `main`: only a changed pin brings another.
  if (INSTALLED || OWN_STORE_VERSION === null) return false;
  const shown = git(root, "show", `HEAD:${STORE_VERSION_FILE}`);
  if (!shown.ok) {
    unread(`git show HEAD:${STORE_VERSION_FILE} failed: ${shown.out.trim()}`);
    return false;
  }
  const version = storeVersionOf(shown.out);
  if (version === null) {
    unread(`${STORE_VERSION_FILE} on ${MAIN_BRANCH} holds no version`);
    return false;
  }
  return version > OWN_STORE_VERSION;
}

/** The store versions a merge is judged by: the one this runner loaded (`own`) and the one in the merged `main` (`merged`). */
export type StoreVersions = { own: number; merged: number };

/**
 * Whether a merged story reloads the runner, and why. Two things reload it: the story's `"reload": true` (`flag`),
 * and a merged `main` whose store version is above the runner's own (`store.merged > store.own`), whatever the flag
 * says. A code change alone never does here, at any `parallel` (`autoReload` is `QueueRun.codeChanged`'s), and neither does an equal or a lower store version, or no
 * `store` at all. On a reload, `reason` is `story flag`, `store version N above the runner's M`, or both joined by
 * `; `, plus `; the merge changed <files>` when the merge's `changed` files include any of the runner's `code`
 * (sorted, five named and the rest counted), and `skipped` is empty. With no reload, `reason` is null and `skipped`
 * is the runner files the merge changed, sorted, which the runner logs and notes as stale in its lock.
 */
export function reloadDecision(flag: boolean, changed: string[], code: ReadonlySet<string>, store: StoreVersions | null = null): { reason: string | null; skipped: string[] } {
  const hit = changed.filter((f) => code.has(f)).sort();
  const why: string[] = [];
  if (flag) why.push("story flag");
  if (store && store.merged > store.own) why.push(`store version ${store.merged} above the runner's ${store.own}`);
  if (!why.length) return { reason: null, skipped: hit };
  if (hit.length) why.push(`the merge changed ${nameFiles(hit)}`);
  return { reason: why.join("; "), skipped: [] };
}

/**
 * The files changed on `main` in `root` since this call, which the runner makes at launch: a reader that compares the
 * commit `HEAD` held then with the one it holds now, whatever landed between (a run's merge, a session's), with
 * uncommitted edits left out. The diff is read again only once `HEAD` moves. A `HEAD` or a diff that does not read
 * counts as no change, logged once for each reason.
 */
export function changedSinceLaunch(root: string, git: GitRun, gitRaw: GitRun, log: (line: string) => void): () => string[] {
  const logged = new Set<string>();
  const unread = (why: string): null => {
    if (!logged.has(why)) log(`run-queue: the code changed on ${MAIN_BRANCH} since launch is unread (${why}); no automatic reload for it`);
    logged.add(why);
    return null;
  };
  const headNow = (): string | null => {
    const head = git(root, "rev-parse", "HEAD");
    return head.ok && head.out.trim() ? head.out.trim() : unread(`git rev-parse HEAD failed: ${head.out.trim()}`);
  };
  const launch = headNow();
  let last: { head: string | null; files: string[] } = { head: launch, files: [] };
  return () => {
    if (launch === null) return [];
    const head = headNow();
    if (head === null) return [];
    if (head !== last.head) {
      try {
        last = { head, files: changedFiles(root, [launch, head], gitRaw) };
        // fallback: an unread diff is logged and reloads nothing; the Reload button and --reload still do
      } catch (e) {
        unread((e as Error).message);
        last = { head, files: [] };
      }
    }
    return last.files;
  };
}

/** Why the runner reloads by itself with `autoReload` on: the runner `files` changed on `main` since launch. */
export function autoReloadLine(files: string[]): string {
  return `autoReload is on and the runner's code changed on ${MAIN_BRANCH} since launch (${nameFiles(files)})`;
}

/** When a reload that only `autoReload` asks for comes (`QueueRun.autoReloadDue`), as the skip line and the stale-code note say it. */
const AUTO_WHEN = "before its next story, or at a phase with no other story running";

/** The log line for a code change `id` merged that asked for no reload (`reloadDecision`); with `auto` (`autoReload` on), the runner reloads all the same. */
export function skipLine(id: string, files: string[], auto = false): string {
  if (auto) return `run-queue: ${id} changed the runner's code (${nameFiles(files)}); autoReload is on, so the runner reloads ${AUTO_WHEN}`;
  return `run-queue: ${id} changed the runner's code (${nameFiles(files)}); no reload without the story's reload flag, so the runner goes on with its launch code until a reload (--reload or the runner UI)`;
}

/** The stale-code note `--status` and the runner UI show: the first merge `by` that skipped a reload, and the files so far; with `auto` (`autoReload` on), that the runner reloads by itself. */
export function staleLine(by: string, files: string[], auto = false): string {
  return `runner code changed since launch (by ${by}: ${nameFiles(files)}); ${auto ? `autoReload picks it up ${AUTO_WHEN}` : "reload to pick it up"}`;
}

/**
 * Asks for a reload in the settings when the story just merged asks the runner to reload on its new code
 * (`queues.md#reload`): its `"reload": true` only, sent by the process that merged it (`tr.writer`:
 * the runner, the cloud watcher or a `--session` landing) with the reason `story flag: <id>`. The store holds no settings
 * before the runner's first launch, so there is no runner to reload then: the refusal is logged. A merge commit whose
 * diff touches the runner's code asks for no reload here, at any `parallel`: it is logged and noted in the lock as
 * stale code, and with `autoReload` on the runner reloads on it at its next read of the settings (`QueueRun.codeChanged`). Read right after the merge, before `fold-run-state` moves `HEAD`; a diff it cannot read leaves the
 * flag's reason without the files.
 *
 * A merge that leaves `main` with a backlog store version above the one this process loaded reloads the runner too,
 * whatever the story's flag says, so no new story starts on code older than the store; no setting says so, since the
 * runner reads it from `main` (`QueueRun.storeRaised`), and the stories under way finish and merge first. The version
 * is read from the merge commit, for the log line; one that cannot be read is logged.
 */
export function reloadCheck(tr: QueueRun, id: string): void {
  const { root } = tr.deps;
  const head = tr.deps.git(root, "rev-parse", "HEAD");
  const sha = head.out.trim();
  let files: string[] = [];
  try {
    if (!head.ok || !sha) throw new Error(head.out.trim() || "no merge commit");
    files = changedFiles(root, [`${sha}^1`, sha], tr.deps.gitRaw);
    // fallback: an unread merge diff is logged and leaves out only the stale-code note
  } catch (e) {
    tr.deps.log(`run-queue: ${id} merge diff unread (${(e as Error).message}); no stale-code note for this merge`);
  }
  const flag = tr.get(id).spec.reload === true;
  const { reason, skipped } = reloadDecision(flag, files, tr.runnerFiles, mergedStoreVersions(tr, id, head.ok ? sha : ""));
  if (skipped.length) {
    tr.deps.log(skipLine(id, skipped, tr.settings.autoReload));
    tr.deps.staleCode(id, skipped);
  }
  if (reason === null) return;
  tr.deps.log(`run-queue: ${id} asks the runner to reload: ${reason}`);
  if (!flag) return;
  const sent = sendSettings(root, { kind: "settings-reload", on: true, reason: storyFlagReason(id) }, tr.writer);
  if (!sent.ok) tr.deps.log(`run-queue: ${id}'s reload flag set no reload: ${sent.refusal}`);
}

/**
 * The store version this process loaded and the one in merge commit `sha`, for `reloadDecision`; null when either
 * cannot be read, which is logged and reloads nothing.
 */
function mergedStoreVersions(tr: QueueRun, id: string, sha: string): StoreVersions | null {
  const unread = (why: string): null => {
    tr.deps.log(`run-queue: ${id} store version unread (${why}); no reload for a raised store version after this merge`);
    return null;
  };
  if (INSTALLED) return null; // as in `storeRaised`
  if (OWN_STORE_VERSION === null) return unread(`this runner loaded no version from ${STORE_VERSION_FILE}`);
  if (!sha) return unread("no merge commit");
  const shown = tr.deps.git(tr.deps.root, "show", `${sha}:${STORE_VERSION_FILE}`);
  if (!shown.ok) return unread(`git show ${sha}:${STORE_VERSION_FILE} failed: ${shown.out.trim()}`);
  const merged = storeVersionOf(shown.out);
  if (merged === null) return unread(`${STORE_VERSION_FILE} in ${sha} holds no version`);
  return { own: OWN_STORE_VERSION, merged };
}
