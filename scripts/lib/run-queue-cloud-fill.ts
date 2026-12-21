// The runner's cloud fill (docs/meta/procedures/queues.md#slots, cloud-runs.md#the-launch): at each poll that reads
// `parallel` and whenever a story ends, before its local slots, the local runner launches ready cloud-safe stories
// (`cloudPick`) while fewer than `cloudCap` are in the cloud, with the launch's own code (`runnerLaunch`). It never
// holds a launch and never retries a fire: a story the launch's slot checks keep back is passed over and asked again at
// the next poll; one refused for its story is passed over until its file's text changes; a missing `.env` key, a
// refused push or a failed fire stops the runner's cloud launches until `cloudCap` is set again (`cloudCapSetSeq`).
import { existsSync, readFileSync } from "node:fs";

import { assertNever } from "../../src/assert.ts";
import type { QueueRun } from "../run-queue.ts";
import { type Backlog, loadBacklog, type Story } from "./backlog.ts";
import { cloudPick } from "./backlog-queue.ts";
import type { Checkout } from "./checkouts.ts";
import { storyFile } from "./plan-paths.ts";
import { cloudIds } from "./run-story-cloud.ts";
import type { RunnerOutcome } from "./run-story-launch.ts";
import { cloudCapSetSeq } from "./runner-settings-store.ts";
import { startHold } from "./runner-stops.ts";

/** Why the runner's cloud launches stopped, and the `cloudCapSetSeq` read then (the lock's `cloud-stop` line). */
export type CloudStop = { seq: number; why: string };

/** The runner's cloud launches (`Deps.cloud`): the launch itself, and what the lock is told of them. */
export type CloudFillDeps = {
  /** Launches story `id` as the runner does (`runnerLaunch`), with `ceiling` as its `--ceiling`, its lines in `log`. */
  launch(id: string, ceiling: number, log: (line: string) => void): Promise<RunnerOutcome>;
  /** Told each story the runner fired into the cloud (the lock's `cloud-launched` line). */
  launched(id: string): void;
  /** Told why the runner's cloud launches stopped, or null once they start again (the lock's `cloud-stop` line). */
  stop(stop: CloudStop | null): void;
  /** The stop the lock held when this process took it, which a reload's child carries from its launcher's; null for none. */
  carried: CloudStop | null;
};

/** The reason the cloud fill passes over a story whose launch it refused, until the story's file changes. */
export const CLOUD_REFUSED = "cloud: its launch was refused, until its story file changes";

/** The reason the cloud fill passes over a story whose launch is in flight. */
export const CLOUD_IN_FLIGHT = "cloud: its launch is in flight";

/** The reason the cloud fill passes over, until its next poll, a story the launch's slot checks kept back. */
export const CLOUD_KEPT_BACK = "cloud: the launch's slot checks keep it back until the next poll";

/**
 * The stories in the cloud as the runner counts them against `cloudCap` (cloud-runs.md): each open story whose record
 * in `backlog`'s store has a `cloud` part, a held launch's and a launch's by hand included. A done story's record left
 * behind counts for nothing, as for the slot checks (`underWayNow`).
 */
export function cloudCounted(backlog: Backlog): string[] {
  const ids = new Set(cloudIds(backlog));
  return backlog.stories.filter((s) => s.status !== "done" && ids.has(s.id)).map((s) => s.id);
}

/** Story `id`'s file's text under `root`, or null when there is none (a story removed since). */
function storyText(root: Checkout, id: string): string | null {
  const file = storyFile(root, id);
  return existsSync(file) ? readFileSync(file, "utf8") : null;
}

/**
 * Whether the run holds every new start now, so the cloud fill starts none either: a `stories` limit at or below the
 * stories busy (a signal reads it as 0), a pending reload, a raised store version, a stop in a slot ending the run, a
 * passed `stopAt` or a fired `stopAfter` (`startHold`). `parallel` holds nothing, since a story in the cloud takes no
 * local room; and since its watcher merges it, it neither lowers `stories` nor counts as busy against it.
 */
function startsHeld(run: QueueRun): boolean {
  const limits = run.refreshLimits();
  const busy = run.busy.map((s) => s.id);
  if (run.stopping || (limits.stories !== null && limits.stories <= busy.length) || limits.reload || run.storeRaised()) return true;
  return startHold(limits, { now: run.deps.now(), underWay: busy, fired: run.fired }).hold !== null;
}

/** The error a launch threw, unless it is a bug's (a TypeError, ReferenceError or RangeError), which is thrown again. */
function launchError(e: unknown): string {
  if (e instanceof TypeError || e instanceof ReferenceError || e instanceof RangeError || !(e instanceof Error)) throw e;
  return e.message;
}

/** The cloud fill of one runner process: what it launched, refused and in flight, its stop, and its step (`step`). */
export class CloudFill {
  /** The stories this process fired into the cloud, in the order of their first launch; the lock names a reload's too. */
  readonly launched: string[] = [];
  /**
   * The stories whose launch is in flight: counted in the cloud against `cloudCap`, and as under way for the slot
   * checks of every pick (`QueueRun.pickContext`), until their launch comes back.
   */
  readonly inFlight = new Set<string>();
  /** Each story whose launch was refused for it, by id: its file's text then, so it is passed over until that changes. */
  private readonly refused = new Map<string, string | null>();
  /** Each story the launch's slot checks kept back, with their reason, as logged: each is logged once. */
  private readonly keptBack = new Set<string>();
  /** Why the runner's cloud launches stopped, with the `cloudCapSetSeq` read then; null while they run. */
  stop: CloudStop | null;
  /** The step under way, so that steps run one after another and two polls never launch one story twice. */
  private running: Promise<void> = Promise.resolve();

  /** `deps` left out (a cloud run's, a landing's), the runner fills no cloud; a reload's child starts from its lock's stop. */
  constructor(readonly deps: CloudFillDeps | undefined) {
    this.stop = deps?.carried ?? null;
  }

  /**
   * Fills the cloud for `run` (`fill`) once the step under way, if any, has ended. The local runner's alone: a cloud
   * run's (`RunMode.idles` false) fills none.
   */
  step(run: QueueRun): Promise<void> {
    const next = this.running.then(() => this.fill(run));
    // fallback: the caller gets the step's error; the next step waits only for this one to end.
    this.running = next.then(undefined, () => undefined);
    return next;
  }

  /**
   * While `cloudCap` is above the stories in the cloud (`cloudCounted`, with the launches in flight) and the run holds
   * no new start (`startsHeld`), launches the story `cloudPick` gives with the run's ceiling, until none is left to
   * launch. A stop stands until a settings event that sets `cloudCap` comes after it, whatever its value.
   */
  private async fill(run: QueueRun): Promise<void> {
    const deps = this.deps;
    if (deps === undefined || !run.mode.idles) return;
    const { root } = run.deps;
    const log = (line: string): void => run.deps.log(line);
    if (this.stop !== null) {
      if (cloudCapSetSeq(root) <= this.stop.seq) return;
      log(`run-queue: cloud: cloudCap set again; the runner's cloud launches start again (they stopped: ${this.stop.why})`);
      this.stop = null;
      deps.stop(null);
    }
    /** The stories the launch's slot checks kept back at this step: asked again at the next. */
    const keptNow = new Set<string>();
    const passOver = (s: Story): string | null => {
      if (this.inFlight.has(s.id)) return CLOUD_IN_FLIGHT;
      if (keptNow.has(s.id)) return CLOUD_KEPT_BACK;
      if (!this.refused.has(s.id)) return null;
      if (this.refused.get(s.id) === storyText(root, s.id)) return CLOUD_REFUSED;
      this.refused.delete(s.id);
      return null;
    };
    for (;;) {
      const cap = run.settings.cloudCap;
      if (cap <= 0 || startsHeld(run)) return;
      const backlog = loadBacklog(root, run.deps.now());
      const count = new Set([...cloudCounted(backlog), ...this.inFlight]).size;
      if (count >= cap) return;
      const pick = cloudPick(backlog, run.pickContext(backlog), passOver);
      if (pick.kind !== "start") return;
      const id = pick.story.id;
      let outcome: RunnerOutcome;
      this.inFlight.add(id);
      try {
        outcome = await deps.launch(id, run.limits.ceiling, log);
      } catch (e) { // fallback: a launch that throws (a store refusal) stops the runner's cloud launches, logged, as a failed fire does; its local slots run on
        outcome = { kind: "stopped", why: `the launch of ${id} failed: ${launchError(e)}`, code: 1 };
      } finally {
        this.inFlight.delete(id);
      }
      switch (outcome.kind) {
        case "fired":
          if (!this.launched.includes(id)) this.launched.push(id);
          deps.launched(id);
          log(`run-queue: cloud: launched ${id} into the cloud, ${count + 1} of cloudCap ${cap}`);
          break;
        case "passed": {
          keptNow.add(id);
          const key = `${id} ${outcome.why}`;
          if (!this.keptBack.has(key)) log(`run-queue: cloud: ${id} passed over for now: ${outcome.why} (beside ${outcome.by.join(", ")})`);
          this.keptBack.add(key);
          break;
        }
        case "refused":
          this.refused.set(id, storyText(root, id));
          log(`run-queue: cloud: ${id} not launched: ${outcome.why}; passed over until its story file changes`);
          break;
        case "stopped":
          this.stop = { seq: cloudCapSetSeq(root), why: outcome.why };
          deps.stop(this.stop);
          log(`run-queue: cloud: the runner's cloud launches stop: ${outcome.why}; they start again once cloudCap is set again`);
          return;
        default:
          assertNever(outcome, "runner launch outcome");
      }
    }
  }
}
