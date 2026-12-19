/**
 * The runner UI's stop controls on the server's side (`queues.md#cutting-a-story`): the `pause`, `cut` and `abort`
 * writes, which run the code of `npm run backlog -- pause | unpause | cut | abort` as the writer `ui`, and the marks
 * `/api/status` gives each slot story for them: its cut and its handoff's **Landable cut:** line.
 */
import { existsSync, readFileSync } from "node:fs";

import { assertNever } from "../../src/assert.ts";
import { stopControl, type StopControlArgs } from "../backlog.ts";
import { type Checkout, runCheckout } from "./checkouts.ts";
import type { GitRun } from "./git-run.ts";
import { landableCut } from "./handoff-check.ts";
import { planFile, storyFile } from "./plan-paths.ts";
import { worktreePath } from "./run-queue-procs.ts";
import type { ActionBody, CutView, ReplyBody, StatusSlot } from "./runner-api.ts";
import type { RunnerSlot, RunnerStatus } from "./runner-status.ts";
import { readCut } from "./story-cut.ts";

/** A stop control's write: `pause` (`{ id, on, now? }`), `cut` (`{ id, reason?, now?, rest?, clear? }`) or `abort` (`{ id, reason, then?, force?, retro? }`). */
export type StopRequest = { action: "pause"; body: ActionBody<"pause"> } | { action: "cut"; body: ActionBody<"cut"> } | { action: "abort"; body: ActionBody<"abort"> };

/** The command line a stop control's write stands for, with the defaults the command line gives. */
export function stopArgs(request: StopRequest): StopControlArgs {
  switch (request.action) {
    case "pause":
      return { command: "pause", id: request.body.id, on: request.body.on, now: request.body.now === true };
    case "cut": {
      const { id, reason, now, rest, clear } = request.body;
      return { command: "cut", id, reason: clear ? null : reason!.trim(), rest: rest ?? "story", clear: clear === true, now: now === true };
    }
    case "abort": {
      const { id, reason, then, force, retro } = request.body;
      return { command: "abort", id, reason, then: then ?? "requeue", force: force === true, retro: retro === true };
    }
    default:
      return assertNever(request, "stop control");
  }
}

/**
 * The answer to a stop control's write, run as `ui` (`stopControl`): 200 with the command's lines, 404 for no story of
 * that id, 409 with the command's refusal.
 */
export function stopAnswer(root: Checkout, request: StopRequest, git: GitRun, now: () => Date): { status: number; body: ReplyBody } {
  const { id } = request.body;
  if (!existsSync(storyFile(root, id))) return { status: 404, body: { ok: false, message: `no story named ${JSON.stringify(id)}` } };
  try {
    return { status: 200, body: { ok: true, message: `runner-ui: ${stopControl(root, stopArgs(request), "ui", git, now).join("\n")}` } };
  } catch (e) { // fallback: a page showing a user what it lacks: a refused stop control answers 409 with the command's reason
    return { status: 409, body: { ok: false, message: `runner-ui: ${(e as Error).message}` } };
  }
}

/** The value of story `id`'s **Landable cut:** line in its run worktree's handoff, null with no worktree, no handoff or no such line. */
export function landableOf(root: Checkout, id: string): string | null {
  try {
    const handoff = planFile(runCheckout(worktreePath(id, root)), id);
    return handoff === null ? null : landableCut(readFileSync(handoff, "utf8"));
  } catch (e) {
    // fallback: optional data: the run's last phase may remove the handoff between the look and the read
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return null;
  }
}

/** A slot story with the marks the stop controls show: its cut (`readCut`) and its handoff's **Landable cut:** line (`landableOf`). */
export function withStopMarks(root: Checkout, slot: RunnerSlot): StatusSlot {
  const cut: CutView | null = readCut(root, slot.id);
  return { ...slot, cut, landable: landableOf(root, slot.id) };
}

/** The runner's status with each story's stop marks (`withStopMarks`): its slots, its idle stories, and the stories in the cloud and claimed. */
export function stopMarked(root: Checkout, status: RunnerStatus) {
  const marked = (slot: RunnerSlot): StatusSlot => withStopMarks(root, slot);
  const story = <V extends { story: RunnerSlot | null }>(v: V): Omit<V, "story"> & { story: StatusSlot | null } => ({ ...v, story: v.story && marked(v.story) });
  return { ...status, stories: status.stories.map(marked), idle: status.idle.map(marked), cloud: status.cloud.map(story), sessionBuilds: status.sessionBuilds.map(story) };
}
