// When the runner reloads after a story (`queues.md#starting-stopping-resuming`): the runner's own code, as the closure
// of relative imports from `scripts/run-queue.ts`, the reason a flagged story gives to reload on its new code, the
// reload a merge forces when it raises the backlog store's version above the runner's own, and the code change a story
// without the flag skips instead: a code change alone never reloads the runner.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import type { QueueRun } from "../run-queue.ts";
import type { Who } from "./backlog-record.ts";
import { storeFor } from "./backlog-store-for.ts";
import { importsOf } from "./deps.ts";
import { changedFiles } from "./run-queue-procs.ts";
import type { GitRun } from "./git-run.ts";
import { readRequired } from "../../src/fs-required.ts";

/**
 * The runner's code: `entry` and every file it reaches through relative imports (`./`, `../`), a `.js` specifier read
 * as the `.ts` file beside it when that exists. Paths are relative to `root`, with `/`, sorted. Packages and `node:`
 * modules are left out, and so are targets that do not exist. The launcher block at the end of `main()` reads the same
 * files, but a merge that changes it still reloads only the child (`queues.md#starting-stopping-resuming`).
 */
export function runnerCode(root: string, entry = "scripts/run-queue.ts"): string[] {
  const seen = new Set<string>();
  const todo = [resolve(root, entry)];
  while (todo.length) {
    const file = todo.pop()!;
    if (seen.has(file) || !existsSync(file)) continue;
    seen.add(file);
    for (const { spec } of importsOf(file, readFileSync(file, "utf8"))) {
      if (!spec.startsWith("./") && !spec.startsWith("../")) continue;
      let target = join(dirname(file), spec);
      if (target.endsWith(".js") && existsSync(`${target.slice(0, -3)}.ts`)) target = `${target.slice(0, -3)}.ts`;
      if (!seen.has(target)) todo.push(target);
    }
  }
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
export const STORE_VERSION_FILE = "scripts/lib/backlog-store-version.json";

/** The store version in the version file's `text` (`{ "version": N }`), or null when it holds no whole number above 0. */
export function storeVersionOf(text: string): number | null {
  try {
    const version = (JSON.parse(text) as { version?: unknown } | null)?.version;
    return typeof version === "number" && Number.isInteger(version) && version > 0 ? version : null;
    // fallback: a text that is not JSON holds no version; the merge's reloadCheck logs it as unread
  } catch {
    return null;
  }
}

/** The store version this process started on, read once when the module loads; null when its file holds no version. A file that does not read throws. */
export const OWN_STORE_VERSION: number | null = storeVersionOf(readRequired(join(import.meta.dirname, "backlog-store-version.json")));

/**
 * Whether a store reload is owed: `main` in `root` (its `HEAD`) holds a store version above the one this process
 * loaded, as after a merge that raised it. That reload waits for the stories under way to finish and merge
 * (`QueueRun.reloadSlots`), since the reloaded runner upgrades the store only with no story under way
 * (`prepareStore`). False when either version cannot be read.
 */
export function storeRaised(root: string, git: GitRun): boolean {
  if (OWN_STORE_VERSION === null) return false;
  const shown = git(root, "show", `HEAD:${STORE_VERSION_FILE}`);
  const version = shown.ok ? storeVersionOf(shown.out) : null;
  return version !== null && version > OWN_STORE_VERSION;
}

/** The store versions a merge is judged by: the one this runner loaded (`own`) and the one in the merged `main` (`merged`). */
export type StoreVersions = { own: number; merged: number };

/**
 * Whether a merged story reloads the runner, and why. Two things reload it: the story's `"reload": true` (`flag`),
 * and a merged `main` whose store version is above the runner's own (`store.merged > store.own`), whatever the flag
 * says. A code change alone never does, at any `parallel`, and neither does an equal or a lower store version, or no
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

/** The log line for a code change `id` merged that did not reload the runner (`reloadDecision`). */
export function skipLine(id: string, files: string[]): string {
  return `run-queue: ${id} changed the runner's code (${nameFiles(files)}); no reload without the story's reload flag, so the runner goes on with its launch code until a reload (--reload or the runner UI)`;
}

/** The stale-code note `--status` and the runner UI show: the first merge `by` that skipped a reload, and the files so far. */
export function staleLine(by: string, files: string[]): string {
  return `runner code changed since launch (by ${by}: ${nameFiles(files)}); reload to pick it up`;
}

/**
 * Records a reload owed on story `id`'s record (`reload-owed`, with the reason) when the story just merged asks the runner to reload on its new code
 * (`queues.md#starting-stopping-resuming`): its `"reload": true` only. A merge commit whose diff touches the runner's code
 * does not reload by itself, at any `parallel`: it is logged and noted in the lock as stale code. Read right after the
 * merge, before `fold-run-state` moves `HEAD`; a diff it cannot read leaves the flag's reason without the files.
 *
 * A merge that leaves `main` with a backlog store version above the one this process loaded reloads the runner too,
 * whatever the story's flag says, so no new story starts on code older than the store; the stories under way finish
 * and merge first (`storeRaised`). The version is read from the merge commit; one that cannot be read is logged and
 * reloads nothing.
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
  const { reason, skipped } = reloadDecision(tr.get(id).spec.reload === true, files, tr.runnerFiles, mergedStoreVersions(tr, id, head.ok ? sha : ""));
  if (skipped.length) {
    tr.deps.log(skipLine(id, skipped));
    tr.deps.staleCode(id, skipped);
  }
  if (reason === null) return;
  // The record holds the reload until a runner starts on the new code, so a merge in another process owes it too.
  tr.apply({ kind: "reload-owed", id, why: reason, at: tr.deps.now().toISOString() });
}

/**
 * The reloads merges owe the runner, read from the records of the store at `root`: each story whose record holds one,
 * with its reason, the earliest owed first.
 */
export function owedReloads(root: string): { id: string; reason: string }[] {
  const owed: { id: string; reason: string; at: string }[] = [];
  for (const [id, record] of Object.entries(storeFor(root).all().stories)) {
    const reload = record.life.status === "finishing" || record.life.status === "done" ? record.life.reloadOwed : undefined;
    if (reload) owed.push({ id, reason: reload.why, at: reload.at });
  }
  return owed.sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id)).map(({ id, reason }) => ({ id, reason }));
}

/** The reload a merge owes the runner (`owedReloads`): the earliest owed, and null when no record holds one. */
export function owedReload(root: string): { id: string; reason: string } | null {
  return owedReloads(root)[0] ?? null;
}

/**
 * Clears every reload the records of the store at `root` hold, as `by`, since a runner just started is on the
 * checkout's code; returns the ids of the stories that owed one.
 */
export function clearOwedReloads(root: string, by: Who): string[] {
  const ids = owedReloads(root).map((o) => o.id);
  for (const id of ids) {
    const result = storeFor(root).apply({ kind: "reloaded", id }, by);
    if (!result.ok) throw new Error(`${id}: the reload it owed was not cleared: ${result.refusal}`);
  }
  return ids;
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
  if (OWN_STORE_VERSION === null) return unread(`this runner loaded no version from ${STORE_VERSION_FILE}`);
  if (!sha) return unread("no merge commit");
  const shown = tr.deps.git(tr.deps.root, "show", `${sha}:${STORE_VERSION_FILE}`);
  if (!shown.ok) return unread(`git show ${sha}:${STORE_VERSION_FILE} failed: ${shown.out.trim()}`);
  const merged = storeVersionOf(shown.out);
  if (merged === null) return unread(`${STORE_VERSION_FILE} in ${sha} holds no version`);
  return { own: OWN_STORE_VERSION, merged };
}
