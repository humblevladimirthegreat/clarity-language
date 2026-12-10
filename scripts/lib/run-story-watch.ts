// The watcher of a story run in the cloud (run-story-in-cloud.md, section 4): `npm run run-story -- --watch <id>` polls
// `run/<id>` on `origin` and lands the story once the branch says `finishing` with the retro recorded. The landing is
// `landStory` of `run-story-land.ts`, the code `npm run run-story -- <id> --land` lands once with: it adds the run
// worktree from `origin/run/<id>`, rewrites the branch there so that none of its commits touches the story's file or
// its state file (the cloud commits them on the branch, a local run never does), and calls the runner's own `merge`
// on the story as the branch holds it: its retro and optimize are recorded, so `merge` skips them, rebases, verifies,
// merges under the merge lock and sets the story `done` on `main`. Then it pushes `main` and deletes the branch on
// `origin`. A stop on the branch or a failed landing is written into the story's cloud record and exits 3. Neither
// ever pulls or rebases `main`. The watcher of a held record (cloud-launch-hold.md#spec, point 2) first checks once a
// minute, locally, whether the launch may fire now, and fires it with the launch's own `fireStory`. Everything outside
// this file comes in through `WatchDeps`, so tests need no network. A watcher whose store call finds the store at
// another version than its code has nothing in flight, so it starts itself again as a fresh process, once
// (`restartDecision` of `run-story-restart.ts`), which the runner UI's server does too.
import { spawn } from "node:child_process";
import { loadBacklog, type StoryState, type StoryStatus } from "./backlog.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { remoteTip } from "./run-queue-procs.ts";
import { type Branch, landStory, readBranch, recordStop, type WatchDeps } from "./run-story-land.ts";
import { fireStory, launchBlock, startWatcher } from "./run-story-launch.ts";
import { type CloudRecord, isHeld, readCloudRecord, writeCloudRecord } from "./run-story-record.ts";
import { restartDecision, STORE_RESTART_ENV, takeRestartMark } from "./run-story-restart.ts";
import { nextEndStep } from "./story-stage.ts";

/** How often the watcher looks at `run/<id>` on `origin`: every 5 minutes. */
export const WATCH_POLL_MS = 5 * 60 * 1000;

/** How often the watcher of a held record checks, locally, whether the launch may fire: every minute. */
export const HELD_POLL_MS = 60 * 1000;

/** How long after the fire the watcher waits for the session's first push of `run/<id>`: 30 minutes. */
const FIRST_PUSH_MS = 30 * 60 * 1000;

/** Starts story `id`'s watcher again as `startWatcher` does, the fresh process told of `mark`; its pid, or null. */
function restartWatcher(root: string, id: string, mark: string): number | null {
  return startWatcher(root, id, ((command: string, args: readonly string[], options: object) =>
    spawn(command, args, { ...options, env: { ...process.env, [STORE_RESTART_ENV]: mark } })) as typeof spawn);
}

/** Whether the branch is ready to land: `finishing`, with the retro recorded in `spent`. */
function landable(b: Branch): boolean {
  return b.spec.status === "finishing" && (b.state.spent ?? []).some((e) => e.step === "retro");
}

/** The branch's status, phase and counted stop (null for none, or one older than the fire), for the log. */
function seenLine(id: string, b: Branch, counted: StoryState["stop"] | null): string {
  const stop = counted ? `, ${counted.parked ? "parked" : "stop"}: ${counted.reason}` : "";
  return `watch: ${id} run/${id} at ${b.tip.slice(0, 12)}: status ${b.spec.status}, phase ${b.state.phase ?? "-"}${stop}`;
}

/** Whether the held record's `by` or `why` differ from the slot checks' answer now. */
function heldChanged(held: NonNullable<CloudRecord["held"]>, now: { why: string; by: string[] }): boolean {
  return held.why !== now.why || held.by.join("\n") !== now.by.join("\n");
}

/**
 * The held part of the watcher (`cloud-launch-hold.md#spec`, point 2): every `heldPollMs`, while story `id`'s cloud
 * record is held (the cloud record's `held`, not the state file's), checks locally, with no fetch, whether the launch
 * may fire now (`launchBlock`, the story's own held record not counted as already in the cloud). Still held back by
 * the slot checks, it rewrites `by` and `why` when they changed and logs the change. Refused for another reason, it
 * writes the reason into the record's `stop`: exit 3. Clear, it fires once with the stored ceiling (`fireStory`, which
 * fills the record and drops `held`); a failed fire is written into `stop`, never retried: exit 3. A record gone (a
 * `--cancel`) ends it with 0. Returns the exit code, or null once the story fired and the branch watch goes on.
 */
async function fireWhenClear(root: string, id: string, deps: WatchDeps): Promise<number | null> {
  deps.log(`watch: ${id} held; checking every ${Math.round(deps.heldPollMs / 1000)}s whether it may fire`);
  for (;; await deps.pause(deps.heldPollMs)) {
    const record = readCloudRecord(root, id);
    if (!record) {
      deps.log(`watch: ${id} has no cloud record any more (cancelled); the watcher ends`);
      return 0;
    }
    const held = record.held;
    if (held === undefined) return null;
    if (!isHeld(record)) {
      deps.log(`watch: ${id} held record STOPPED: ${record.stop}; npm run run-story -- ${id} --cloud --again launches it afresh`);
      return 3;
    }
    const block = launchBlock(root, loadBacklog(root), id, { ownHeld: true });
    if (block !== null && "hold" in block) {
      if (heldChanged(held, block.hold)) {
        writeCloudRecord(root, id, { ...record, held: { ...held, by: block.hold.by, why: block.hold.why } });
        deps.log(`watch: ${id} still held, now for ${block.hold.by.join(", ")} (${block.hold.why})`);
      }
      continue;
    }
    if (block !== null) {
      recordStop(root, id, block.refuse);
      deps.log(`watch: ${id} held record STOPPED, not fired: ${block.refuse}`);
      return 3;
    }
    const fired = await fireStory(root, id, held.ceiling, deps);
    if (!fired.ok) {
      const reason = `the fire failed: ${fired.why}`;
      recordStop(root, id, reason);
      deps.log(`watch: ${id} held record STOPPED: ${reason}; never retried`);
      return 3;
    }
    deps.log(`watch: ${id} no longer held: fired, session ${fired.url}`);
    return null;
  }
}

/**
 * The watcher of story `id` (`run-story-in-cloud.md#4-land-automatically-the-watcher`): sets the cloud record's
 * `watcher` to its pid. A held record it fires first (`fireWhenClear`, which may end the watcher). Then every `pollMs`
 * it runs `git ls-remote origin refs/heads/run/<id>`. With no branch yet it waits, up to `FIRST_PUSH_MS` after the fire:
 * past that with no branch ever seen, the session refused the story without pushing, which it writes into the record's
 * `stop`: exit 3. On a new tip it fetches the branch,
 * writes what it read into the record's `seen` and logs it. A stop or a park recorded after the session was fired (an
 * older one is the lost session's, which `--again` resumes) is written into the record and logged with the session
 * URL: exit 3. `finishing` with the retro recorded lands the story (`landStory`). With no cloud record it exits 2, and
 * once its record is gone (a landing by hand), 0.
 *
 * A store call that finds the store at another version than this code ends it too (`restartDecision`): it starts
 * itself again as a fresh process and exits 0, or, when it is itself the fresh process of that error, logs both
 * versions and exits 1. Any other error is thrown on.
 */
export async function watchStory(root: string, id: string, deps: WatchDeps): Promise<number> {
  const restartedFor = deps.restartedFor === undefined ? takeRestartMark() : deps.restartedFor;
  try {
    return await watch(root, id, deps);
  } catch (e) {
    const decision = restartDecision(e, restartedFor, `watch: ${id}`);
    if (decision === null) throw e;
    deps.log(decision.line);
    if (!decision.restart) return 1;
    const pid = (deps.restart ?? restartWatcher)(root, id, decision.mark);
    deps.log(pid === null ? `watch: ${id} no fresh watcher started; this one ends` : `watch: ${id} fresh watcher started, pid ${pid}; this one ends`);
    return pid === null ? 1 : 0;
  }
}

/** The watcher's own work, which {@link watchStory} describes; throws what a store call throws. */
async function watch(root: string, id: string, deps: WatchDeps): Promise<number> {
  const start = readCloudRecord(root, id);
  if (!start) {
    deps.log(`watch: ${id} has no cloud record`);
    return 2;
  }
  writeCloudRecord(root, id, { ...start, watcher: deps.pid });
  if (start.held !== undefined) {
    const code = await fireWhenClear(root, id, deps);
    if (code !== null) return code;
  }
  const url = readCloudRecord(root, id)?.url ?? start.url;
  deps.log(`watch: ${id} watching run/${id} on origin every ${Math.round(deps.pollMs / 1000)}s, session ${url}`);
  let last: string | null = null;
  let waiting = false;
  for (;; await deps.pause(deps.pollMs)) {
    const record = readCloudRecord(root, id);
    if (!record) {
      deps.log(`watch: ${id} has no cloud record any more; the watcher ends`);
      return 0;
    }
    let tip: string | null;
    try {
      tip = remoteTip(root, `refs/heads/run/${id}`, deps.gitRaw);
    } catch (e) {
      deps.log(`watch: ${id} ${(e as Error).message}`);
      continue;
    }
    if (tip === null) {
      if (last === null && record.fired !== null && deps.now().getTime() - Date.parse(record.fired) > FIRST_PUSH_MS) {
        const reason = `no run/${id} on origin ${FIRST_PUSH_MS / 60_000} minutes after the fire at ${record.fired}: the session pushed nothing`;
        recordStop(root, id, reason);
        deps.log(`watch: ${id} STOPPED: ${reason}; session ${record.url}`);
        return 3;
      }
      if (!waiting) deps.log(`watch: ${id} no run/${id} on origin yet; waiting`);
      waiting = true;
      continue;
    }
    if (tip === last) continue;
    const branch = readBranch(root, id, deps);
    if (typeof branch === "string") {
      deps.log(`watch: ${id} ${branch}`);
      continue;
    }
    if ("stop" in branch) {
      recordStop(root, id, branch.stop);
      deps.log(`watch: ${id} STOPPED: ${branch.stop}; session ${record.url}`);
      return 3;
    }
    last = tip;
    const status: StoryStatus = branch.spec.status;
    // A stop older than the fire is the lost session's, which `--again` resumes: it does not count, nor show in `seen`.
    const recorded = branch.state.stop ?? null;
    const stop = recorded && !(record.fired !== null && recorded.at < record.fired) ? recorded : null;
    // The end step a `finishing` branch is at; the local `skipRetro` says nothing about a cloud run, which lands only
    // with its retro recorded.
    const step = status === "finishing" ? nextEndStep(branch.spec.kind === REFILL_KIND, branch.state.spent ?? [], false) : null;
    const seen = { tip: branch.tip, status, step, phase: branch.state.phase ?? null, stop: stop?.reason ?? null, at: deps.now().toISOString() };
    writeCloudRecord(root, id, { ...record, seen });
    deps.log(seenLine(id, branch, stop));
    if (stop) {
      const reason = `${stop.parked ? "parked" : "stopped"} on run/${id}: ${stop.reason}`;
      recordStop(root, id, reason);
      deps.log(`watch: ${id} ${stop.parked ? "PARKED" : "STOPPED"}: ${stop.reason}; session ${record.url}; answer it, then npm run run-story -- ${id} --cloud --again`);
      return 3;
    }
    if (!recorded && landable(branch)) return landStory(root, id, deps);
  }
}
