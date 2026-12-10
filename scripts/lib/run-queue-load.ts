/**
 * Reading a story's run from its two files. Kept apart from `run-queue-life.ts`, which holds the rules and imports
 * nothing of `backlog.ts` at run time, so that `backlog.ts` can reach the store seam without a load-time cycle.
 */
import { existsSync, readFileSync } from "node:fs";
import { relative } from "node:path";
import { type Story, readStory } from "./backlog.ts";
import { storyFile, storyStateFile } from "./plan-paths.ts";
import { type RunResult, parseRun } from "./run-queue-life.ts";

/** Story `id`'s run in the checkout at `root`: its story file and its state file (none reads as `{}`), parsed together. */
export function loadRun(root: string, id: string): RunResult {
  let story: Story;
  try {
    story = readStory(root, id);
  } catch (e) {
    return { ok: false, problem: { file: relative(root, storyFile(root, id)), issues: [(e as Error).message] } };
  }
  const file = storyStateFile(root, id);
  let state: unknown = {};
  if (existsSync(file)) {
    try {
      state = JSON.parse(readFileSync(file, "utf8"));
    } catch (e) {
      return { ok: false, problem: { file: relative(root, file), issues: [`not JSON: ${(e as Error).message}`] } };
    }
  }
  if (typeof state !== "object" || state === null || Array.isArray(state)) return { ok: false, problem: { file: relative(root, file), issues: ["(root): not a JSON object"] } };
  const { status, ...spec } = story;
  return parseRun(root, id, { id, spec, life: { ...state, status } });
}
