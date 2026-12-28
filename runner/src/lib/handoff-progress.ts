/**
 * A story's progress by its handoff: how many of its Definition of Done items the latest handoff in its run worktree
 * lists under *Done items that hold*. The runner's status reads it for each story under way.
 */

import { existsSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { parseStoryText } from "./backlog.ts";
import { doneItems, h2Sections, handoffIssues, namedIds, refillDone } from "./handoff-check.ts";
import { findEpic, epicFile, planFile, STORIES_DIR } from "./plan-paths.ts";
import type { RunCheckout } from "./checkouts.ts";

/** How many of a story's Definition of Done items a handoff lists as holding, of how many. */
export type DoneProgress = { hold: number; total: number };

/**
 * The Definition of Done items of story text `storyText` (a refill's read through `withRefillDone` first) that the
 * handoff `handoffText` names under *Done items that hold*, a part (`D1a`) counting for its item; null when the story
 * has no items.
 */
export function doneProgress(handoffText: string, storyText: string): DoneProgress | null {
  const items = doneItems(storyText);
  if (!items.length) return null;
  const held = namedIds(h2Sections(handoffText).get("Done items that hold") ?? []);
  return { hold: items.filter((item) => held.has(item.id)).length, total: items.length };
}

/**
 * Story `id`'s progress in the checkout `cwd`, its run worktree: `doneProgress` of its handoff against its story file.
 * Null before the first phase writes the handoff, after the last phase removes it, with no story file there, or when
 * either file cannot be read.
 */
export function handoffProgress(cwd: RunCheckout, id: string): DoneProgress | null {
  try {
    const handoff = existsSync(cwd) ? planFile(cwd, id) : null;
    const story = join(cwd, STORIES_DIR, `${id}.md`);
    if (handoff === null || !existsSync(story)) return null;
    return doneProgress(readFileSync(handoff, "utf8"), withRefillDone(cwd, id, readFileSync(story, "utf8")));
  } catch (e) {
    // The run's last phase may remove the handoff or the story between the look and the read.
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return null;
  }
}

/**
 * Story `id`'s text `text`, and for a refill story (a string `standing` front field) its standing epic's
 * `### Definition of Done` bullets under `## Refill` as the story's `## Definition of Done`, with `{story}` read as
 * `id`, so the handoff check sees the epic's Done items as the story's. A missing epic or list leaves the text as it is.
 */
export function withRefillDone(cwd: RunCheckout, id: string, text: string): string {
  let standing: unknown;
  try {
    standing = parseStoryText(text).front["standing"];
    // fallback: optional data: a text with no frontmatter (a bare story file the CLI is given) has no standing epic
  } catch {
    return text;
  }
  const file = typeof standing === "string" ? findEpic(cwd, epicFile(standing)) : null;
  if (file === null) return text;
  const items = refillDone(readFileSync(file, "utf8"), id);
  return items.length ? `${text.trimEnd()}\n\n## Definition of Done\n\n${items.join("\n")}\n` : text;
}

/**
 * `handoff-check`'s CLI issues: the handoff at `handoffPath` against the story at `storyPath`, read as the runner
 * reads it, with a refill story's standing epic Done list added (`withRefillDone`); the story id is the file name
 * without `.md`.
 */
export function cliIssues(cwd: string, handoffPath: string, storyPath: string): string[] {
  const story = resolve(cwd, storyPath);
  const id = basename(story, ".md");
  const text = withRefillDone(cwd as RunCheckout, id, readFileSync(story, "utf8"));
  return handoffIssues(cwd, readFileSync(resolve(cwd, handoffPath), "utf8"), text);
}
