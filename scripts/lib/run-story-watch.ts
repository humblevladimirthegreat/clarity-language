// The watcher of a story run in the cloud: `npm run run-story -- --watch <id>` polls `run/<id>` on `origin`, copies
// each new tip's record file into the backlog's store, and lands the story once the copied lifecycle says `finishing`
// with the retro recorded. The cloud session keeps the story's record in a file on its branch and commits it with each
// push, so the store's copy is as fresh as the last push: the watcher reads that file at the tip (`readBranchFile`,
// `recordOfBranchFile`) and sends it as one `cloud-copied` command, which takes the lifecycle whole and remembers the
// tip. A tip the store holds already is not read again, so a watcher started a second time copies nothing twice. The
// session's log lines that are new at a tip go to the watcher's own log. The landing is `landStory` of
// `run-story-land.ts`, the code `npm run run-story -- <id> --land` lands once with; then it pushes `main` and deletes
// the branch on `origin`, and the watcher runs the plain optimize launcher on the retro's tips (`optimizeLanded` of
// `run-story-optimize.ts`), which the cloud session left to it. A stop on the branch, a tip whose record file cannot be read, or a failed landing is written
// into the story's `cloud` part and exits 3. Neither ever pulls or rebases `main`. The watcher of a held launch first
// checks once a minute, locally, whether the launch may fire now, and fires it with the launch's own `fireStory`.
// While it runs, its pid is in the story's pid file (`writeWatcherPid`); at each poll, a watcher whose pid file names
// another live watcher has been replaced and ends (`replacedBy`). Everything outside this file comes in
// through `WatchDeps`, so tests need no network. A watcher whose store call finds the store at another version than
// its code has nothing in flight, so it starts itself again as a fresh process, once (`restartDecision` of
// `run-story-restart.ts`), which the runner UI's server does too.
import { spawn } from "node:child_process";
import { loadBacklog } from "./backlog.ts";
import { blockers } from "./backlog-blockers.ts";
import type { Command } from "./backlog-commands.ts";
import type { Cloud, CloudHeld, StoryRecord } from "./backlog-record.ts";
import { storeFor } from "./backlog-store-for.ts";
import { formatPhase, runBranch, storyId } from "./plan-paths.ts";
import type { Life } from "./run-queue-life.ts";
import { remoteTip } from "./run-queue-procs.ts";
import { cloudOf, isHeld } from "./run-story-cloud.ts";
import { copyTip, landStory, recordStop, type WatchDeps } from "./run-story-land.ts";
import { optimizeLanded } from "./run-story-optimize.ts";
import { fireStory, launchBlock, startWatcher } from "./run-story-launch.ts";
import { removeWatcherPid, replacedBy, writeWatcherPid } from "./run-story-record.ts";
import { restartDecision, STORE_RESTART_ENV, takeRestartMark } from "./run-story-restart.ts";
import type { Checkout } from "./checkouts.ts";

/** How often the watcher looks at `run/<id>` on `origin`: every 5 minutes. */
export const WATCH_POLL_MS = 5 * 60 * 1000;

/** How often the watcher of a held record checks, locally, whether the launch may fire: every minute. */
export const HELD_POLL_MS = 60 * 1000;

/** How long after the fire the watcher waits for the session's first push of `run/<id>`: 30 minutes. */
const FIRST_PUSH_MS = 30 * 60 * 1000;

/**
 * Starts story `id`'s watcher again as `startWatcher` does, the fresh process told of `mark`; its pid, or null. The
 * watcher's default restart (`WatchDeps.restart`); `spawnFn` stands in for the real spawn in tests.
 */
export function restartWatcher(root: Checkout, id: string, mark: string, spawnFn: typeof spawn = spawn): number | null {
  return startWatcher(root, id, ((command: string, args: readonly string[], options: object) =>
    spawnFn(command, args, { ...options, env: { ...process.env, [STORE_RESTART_ENV]: mark } })) as typeof spawn);
}

/** Sends `command` to the store of `root` as the watcher: null once applied, else the refusal. Throws what the store throws. */
function send(root: Checkout, command: Command): string | null {
  const result = storeFor(root).apply(command, "watcher");
  return result.ok ? null : result.refusal;
}

/** What the watcher counts as keeping a copied record from landing: a stop, or a park, with its reason and time. */
type Wait = { reason: string; at: string; parked: boolean };

/**
 * What keeps the copied `record` from landing, read from its blockers (`blockers`), or null: its stop first, which reads
 * as stopped, else its open park on the story, which reads as parked, its reason naming the open decisions.
 * A hold does not count: a story in the cloud is not held. The copied record carries no epic, so no epic's park counts.
 */
function waitOf(record: StoryRecord): Wait | null {
  const found = blockers(record, null);
  for (const b of found) if (b.kind === "stopped") return { reason: b.stop.reason, at: b.stop.at, parked: false };
  for (const b of found) {
    if (b.kind !== "parked") continue;
    const open = b.park.decisions.filter((d) => d.answer === undefined).map((d) => d.n);
    const phase = b.park.phase !== undefined ? ` in phase ${formatPhase(b.park.phase)}` : "";
    return { reason: `parked by ${b.park.by}${phase}, decisions open: ${open.length > 0 ? open.join(", ") : "none"}`, at: b.park.at, parked: true };
  }
  return null;
}

/** Whether a copied lifecycle is ready to land: `finishing`, with the retro recorded in `spent`. */
function landable(life: Life): boolean {
  return life.status === "finishing" && (life.spent ?? []).some((e) => e.step === "retro");
}

/** The copied lifecycle's status, phase and counted stop (null for none, or one older than the fire), for the log. */
function seenLine(id: string, tip: string, life: Life, counted: Wait | null): string {
  const stop = counted ? `, ${counted.parked ? "parked" : "stop"}: ${counted.reason}` : "";
  const named = "phase" in life ? life.phase : undefined;
  const phase = named === undefined ? "-" : formatPhase(named);
  return `watch: ${id} ${runBranch(id)} at ${tip.slice(0, 12)}: status ${life.status}, phase ${phase}${stop}`;
}

/** Whether the held launch's `by` or `why` differ from the slot checks' answer now. */
function heldChanged(held: CloudHeld, now: { why: string; by: string[] }): boolean {
  return held.why !== now.why || held.by.join("\n") !== now.by.join("\n");
}

/**
 * The held part of the watcher: every `heldPollMs`, while story `id`'s launch is held (its record's `cloud.held`, not
 * the lifecycle's hold), checks locally, with no fetch, whether the launch may fire now (`launchBlock`, the story's
 * own held launch not counted as already in the cloud). Still held back by the slot checks, it rewrites `by` and `why`
 * when they changed (`cloud-launched`) and logs the change. Refused for another reason, it writes the reason into
 * `cloud.stop`: exit 3. Clear, it fires once with the stored ceiling (`fireStory`, which fills the session and drops
 * `held`); a failed fire is written into `cloud.stop`, never retried: exit 3. A story no longer in the cloud (a
 * `--cancel`) ends it with 0. Returns the exit code, or null once the story fired and the branch watch goes on.
 */
async function fireWhenClear(root: Checkout, id: string, deps: WatchDeps): Promise<number | null> {
  deps.log(`watch: ${id} held; checking every ${Math.round(deps.heldPollMs / 1000)}s whether it may fire`);
  for (;; await deps.pause(deps.heldPollMs)) {
    const other = replacedBy(root, id, deps.pid);
    if (other !== null) {
      deps.log(`watch: ${id} its pid file names watcher ${other}, which is alive; this one, pid ${deps.pid}, ends`);
      return 0;
    }
    const cloud = cloudOf(root, id);
    if (!cloud) {
      deps.log(`watch: ${id} has no cloud entry in the store any more (cancelled); the watcher ends`);
      return 0;
    }
    const held = cloud.held;
    if (held === undefined) return null;
    if (!isHeld(cloud)) {
      deps.log(`watch: ${id} held record STOPPED: ${cloud.stop}; npm run run-story -- ${id} --cloud --again launches it afresh`);
      return 3;
    }
    const block = launchBlock(root, loadBacklog(root, new Date()), id, { ownHeld: true }, deps.git);
    if (block !== null && "hold" in block) {
      if (heldChanged(held, block.hold)) {
        const refusal = send(root, { kind: "cloud-launched", id, held: { ...held, by: block.hold.by, why: block.hold.why } });
        if (refusal === null) deps.log(`watch: ${id} still held, now for ${block.hold.by.join(", ")} (${block.hold.why})`);
        else deps.log(`watch: ${id} still held; what it waits for was not rewritten: ${refusal}`);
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
 * The watcher of story `id`: writes its pid into the story's pid file, and removes it when it ends. A held launch it
 * fires first (`fireWhenClear`, which may end the watcher). Then every `pollMs` it runs
 * `git ls-remote origin refs/heads/run/<id>`. With no branch yet it waits, up to `FIRST_PUSH_MS` after the fire: past
 * that with no branch ever seen, the session refused the story without pushing, which it writes into `cloud.stop`:
 * exit 3. A tip the store does not hold yet it copies (`copyTip`), and logs the session's new log lines and what the
 * copied lifecycle says. A stop or a park recorded after the session was fired (an older one is the lost session's,
 * which `--again` resumes) is written into `cloud.stop` and logged with the session URL: exit 3. So is a tip that
 * cannot be copied. `finishing` with the retro recorded lands the story (`landStory`), and a landing that exits 0
 * having pushed `main` is followed by the optimize (`optimizeLanded`), whose outcome leaves the exit as it is. For a
 * story that is not in the cloud it exits 2, and once the story is no longer there (a landing by hand), 0.
 *
 * A store call that finds the store at another version than this code ends it too (`restartDecision`): it starts
 * itself again as a fresh process and exits 0, or, when it is itself the fresh process of that error, logs both
 * versions and exits 1. Any other error is thrown on.
 */
export async function watchStory(root: Checkout, id: string, deps: WatchDeps): Promise<number> {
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
async function watch(root: Checkout, id: string, deps: WatchDeps): Promise<number> {
  const start = cloudOf(root, id);
  if (!start) {
    deps.log(`watch: ${id} has no cloud entry in the store`);
    return 2;
  }
  writeWatcherPid(root, id, deps.pid);
  try {
    if (start.held !== undefined) {
      const code = await fireWhenClear(root, id, deps);
      if (code !== null) return code;
    }
    return await watchBranch(root, id, deps);
  } finally {
    removeWatcherPid(root, id, deps.pid);
  }
}

/** The branch part of the watcher: the polls of `run/<id>`, each new tip's copy, and what the copied lifecycle asks for. */
async function watchBranch(root: Checkout, id: string, deps: WatchDeps): Promise<number> {
  const url = cloudOf(root, id)?.url ?? null;
  deps.log(`watch: ${id} watching ${runBranch(id)} on origin every ${Math.round(deps.pollMs / 1000)}s, session ${url}`);
  // The tip this watcher last looked into: its lifecycle is weighed once, however often the polls see it.
  let weighed: string | null = null;
  let pushed = false;
  let waiting = false;
  for (;; await deps.pause(deps.pollMs)) {
    const other = replacedBy(root, id, deps.pid);
    if (other !== null) {
      deps.log(`watch: ${id} its pid file names watcher ${other}, which is alive; this one, pid ${deps.pid}, ends`);
      return 0;
    }
    const cloud: Cloud | null = cloudOf(root, id);
    if (!cloud) {
      deps.log(`watch: ${id} has no cloud entry in the store any more; the watcher ends`);
      return 0;
    }
    let tip: string | null;
    try {
      tip = remoteTip(root, `refs/heads/${runBranch(id)}`, deps.gitRaw);
    } catch (e) { // fallback: a failed ls-remote is logged and polled again, so a network blip does not end the watcher
      deps.log(`watch: ${id} ${(e as Error).message}`);
      continue;
    }
    if (tip === null) {
      if (!pushed && cloud.fired !== null && deps.now().getTime() - Date.parse(cloud.fired) > FIRST_PUSH_MS) {
        const reason = `no ${runBranch(id)} on origin ${FIRST_PUSH_MS / 60_000} minutes after the fire at ${cloud.fired}: the session pushed nothing`;
        recordStop(root, id, reason);
        deps.log(`watch: ${id} STOPPED: ${reason}; session ${cloud.url}`);
        return 3;
      }
      if (!waiting) deps.log(`watch: ${id} no ${runBranch(id)} on origin yet; waiting`);
      waiting = true;
      continue;
    }
    pushed = true;
    if (tip === weighed) continue;
    let record: StoryRecord | null;
    if (tip === cloud.tip) record = storeFor(root).story(storyId(id));
    else {
      // The store does not hold this tip: copy it. A watcher started again meets the tip it copied last, and reads nothing.
      const copy = copyTip(root, id, deps);
      if ("retry" in copy) {
        deps.log(`watch: ${id} ${copy.retry}`);
        continue;
      }
      if ("stop" in copy) {
        recordStop(root, id, copy.stop);
        deps.log(`watch: ${id} STOPPED: ${copy.stop}; session ${cloud.url}`);
        return 3;
      }
      for (const line of copy.lines) deps.log(`watch: ${id} cloud: ${line}`);
      tip = copy.tip;
      record = copy.record;
    }
    if (!record) continue;
    weighed = tip;
    const life = record.life;
    // A stop older than the fire is the lost session's, which `--again` resumes: it does not count.
    const recorded = waitOf(record);
    const wait = recorded && !(cloud.fired !== null && recorded.at < cloud.fired) ? recorded : null;
    deps.log(seenLine(id, tip, life, wait));
    if (wait) {
      const reason = `${wait.parked ? "parked" : "stopped"} on ${runBranch(id)}: ${wait.reason}`;
      recordStop(root, id, reason);
      deps.log(`watch: ${id} ${wait.parked ? "PARKED" : "STOPPED"}: ${wait.reason}; session ${cloud.url}; answer it, then npm run run-story -- ${id} --cloud --again`);
      return 3;
    }
    // A cloud run lands only with its retro recorded, whatever the local `skipRetro` says. Once the landing has
    // pushed main, which put the retro's tips file there, the watcher runs the plain launcher (`optimizeLanded`).
    if (!recorded && landable(life)) {
      const code = await landStory(root, id, deps);
      if (code === 0 && (deps.push ?? true)) await optimizeLanded(root, id, deps);
      return code;
    }
  }
}
