/**
 * The runner UI page's cloud helpers, with no DOM: what a story in the cloud shows on its card (its backlog row's stage
 * is `live-stories.ts`'s), and the wording and request of the buttons that launch, rerun or cancel it. `cards.ts` draws what these return; the tests
 * import this module directly. A cloud record's `held` is the launch's hold (a launch waiting on the slot checks), not
 * the `held` of the story's record, which only an older runner wrote. The cloud's head (its count against `cloudCap`
 * and why the runner's cloud launches stopped) is worded here too, for the page and `--status` alike.
 */

import type { CloudState, CloudView } from "../lib/runner-api.ts";
import { type Stage, storyStage } from "../lib/story-stage.ts";
import type { PostAction } from "./post-action.ts";
import { when } from "./times.ts";
import { type CardRow, heldRow, stopRow } from "./card-row.ts";

// ---- The API's shapes ----

/** A story in the cloud (`/api/status`'s `cloud`), and a backlog story's cloud run: the API's (runner/src/lib/runner-api.ts). */
export type { CloudState, CloudView };

/** What the cloud buttons read of a backlog story. */
export type CloudStory = { id: string; cloudReady: boolean; cloudSafe: boolean; cloud: CloudState; cloudBlock: string | null };

// ---- The cloud card ----

/**
 * The record's stop that counts, or null when it has none: the one stop the card, the backlog and `cloudLines`
 * (`--status`) read. A stop counts only when it is not older than `fired`, and that is the record's own `stop`: the
 * watcher writes a branch's stop into it only after checking it against `fired`, a failed fire or landing writes it
 * after the fire, and a fire (`--again`) drops it. The branch's stop as last read (`seen.stop`) holds no time, so after
 * **Run again in cloud** it can be the old session's stop, which no longer counts; it is never read as a stop here.
 */
export function effectiveStop(record: Pick<CloudView, "fired" | "seen" | "stop">): string | null {
  return record.stop ?? null;
}

/** True when the record waits for its launch's hold to lift: `held` set and no stop (the record's `isHeld`). */
export function isHeldView(record: CloudView): boolean {
  return record.held !== undefined && effectiveStop(record) === null;
}

/**
 * A cloud story's stage, as `storyStage` gives a local one: from its park, its stop that counts (`effectiveStop`; none
 * when it reads `parked …` beside a park), its launch's hold (held for the stories
 * it waits on, with the reason) and its branch's status, end step and phase as the watcher last read them (`starting`
 * before the first read).
 */
export function cloudStep(record: CloudView): Stage {
  const stop = effectiveStop(record);
  const parkedWord = stop !== null && stop.startsWith("parked ");
  const park = record.park ?? null;
  return storyStage({
    status: record.seen?.status ?? null,
    step: record.seen?.step ?? null,
    phase: record.seen?.phase ?? null,
    rest: false,
    // A `parked …` stop gives way to the park, which says the same.
    stop: stop === null || (park && parkedWord) ? null : { reason: stop },
    park,
    held: record.held ? { by: record.held.by.join(", "), paths: [record.held.why] } : null,
    idle: false,
    running: true,
    cloud: true,
  });
}

/**
 * The rows of a cloud card after its `status` row (the badge, which the page draws first): `launched by the runner`
 * when the runner launched it (`byRunner`), any stop, what a held record
 * waits for and since when, its session (none before it fires), when it was fired, and its watcher. The branch's
 * status is the badge's title and its phase the badge's word (`cloudStep`), so no row repeats either.
 */
export function cloudRows(record: CloudView & { byRunner?: boolean }): CardRow[] {
  const stop = effectiveStop(record);
  const rows: CardRow[] = [];
  if (record.byRunner) rows.push(["by", { text: "launched by the runner" }]);
  if (stop !== null) rows.push(stopRow(stop));
  if (record.held) {
    rows.push(heldRow(record.held.by, record.held.why));
    rows.push(["since", { text: when(record.held.since) }]);
  }
  if (record.url !== null) rows.push(["session", { text: record.url, link: true }]);
  if (record.fired !== null) rows.push(["fired", { text: when(record.fired) }]);
  rows.push(["watcher", record.watching ? { text: "watching", tone: "running" } : { text: "not watching", tone: "warn" }]);
  return rows;
}

/**
 * The button a cloud card's head carries: **Cancel** for a held record with no stop, the backlog's **Run again in
 * cloud** for a stopped one, none for a run under way.
 */
export function cloudCardAction(record: CloudView): "cancel" | "again" | null {
  if (isHeldView(record)) return "cancel";
  return effectiveStop(record) !== null ? "again" : null;
}

// ---- The cloud buttons ----

/** A cloud button: it confirms first, then posts `cloud` or `cancel` with the story's id. */
export type CloudAction = PostAction<"cloud" | "cancel", { id: string; again?: boolean }> & { confirm: string };

/** **Cancel** for a held cloud run: it posts `cancel` with the story's id. */
export function cancelAction(id: string): CloudAction {
  return {
    text: "Cancel",
    title: `Cancel ${id}'s held cloud run before it fires`,
    confirm: `Cancel ${id}'s held cloud run?`,
    path: "cancel",
    body: { id },
  };
}

/**
 * The story a launch would wait for, from the slot check's reason (`same epic as X`, `after path to X`, `after path
 * from X`, `refill X under way`), as `X merges`, or `the stories under way merge` when the reason names none.
 */
export function holdTarget(cloudBlock: string): string {
  const named = /(?:as|to|from) (\S+)$/.exec(cloudBlock) ?? /^refill (\S+) under way$/.exec(cloudBlock);
  return named?.[1] ? `${named[1]} merges` : "the stories under way merge";
}

/**
 * The cloud button a backlog story carries: **Cancel** for a held launch; **Run in cloud** for a cloud-safe story with
 * no cloud record that is ready but for its priority (`cloudReady`), **Run again in cloud** for a cloud-safe one whose
 * cloud run stopped; none while it runs there, when something else blocks it, or when it is not marked cloud-safe. A
 * launch the slot checks would hold (`cloudBlock`) asks whether to hold the story until the story it waits for merges.
 */
export function cloudAction(story: CloudStory): CloudAction | null {
  if (story.cloud === "held") return cancelAction(story.id);
  const again = story.cloud === "stopped";
  if (!story.cloudSafe || story.cloud === "running" || (story.cloud === null && !story.cloudReady)) return null;
  const run = again ? "run it again" : "run it";
  const confirm =
    story.cloudBlock !== null
      ? `Hold ${story.id} and ${run} in the cloud once ${holdTarget(story.cloudBlock)}?`
      : again
        ? `Run ${story.id} again in the cloud?`
        : `Run ${story.id} in the cloud?`;
  return {
    text: again ? "Run again in cloud" : "Run in cloud",
    title: again ? `Run ${story.id} again in a cloud session` : `Run ${story.id} in a cloud session`,
    confirm,
    path: "cloud",
    body: { id: story.id, again },
  };
}

// ---- The cloud's head ----

/** What the cloud's head reads of the status: whether each story in the cloud is the runner's launch, the count, the cap and the stop. */
export type CloudHeadStatus = { cloud: readonly { byRunner: boolean }[]; cloudCount: number; cloudCap: number; cloudStop: string | null };

/**
 * The cloud's head lines, in `--status`'s words, or null while `cloudCap` is 0, no story in the cloud is the runner's
 * launch and its cloud launches have not stopped, so the cloud shows as it did before `cloudCap`: `count` against
 * `cloudCap` (`cloudCountLine`: `cloud: 3 stories of cloudCap 2, full`), and `stop`, why the runner's cloud launches
 * stopped (`cloudStopLine`), null while they have not.
 */
export function cloudHead(status: CloudHeadStatus): { count: string; stop: string | null } | null {
  const capped = status.cloudCap > 0 || status.cloudStop !== null || status.cloud.some((c) => c.byRunner);
  if (!capped) return null;
  return { count: cloudCountLine(status.cloudCount, status.cloudCap), stop: status.cloudStop === null ? null : cloudStopLine(status.cloudStop) };
}

/**
 * The cloud's count against `cloudCap`, as `--status` and `next --explain` print it: every story in the cloud, held
 * launches and launches by hand included (`cloud: 2 stories of cloudCap 3`), with `, full` once they number `cap` or
 * more, so the runner launches no more, then `, launched by the runner: <id>, …` for `launched` when it names any.
 */
export function cloudCountLine(count: number, cap: number, launched: readonly string[] = []): string {
  const full = count >= cap ? ", full" : "";
  const by = launched.length ? `, launched by the runner: ${launched.join(", ")}` : "";
  return `cloud: ${count} ${count === 1 ? "story" : "stories"} of cloudCap ${cap}${full}${by}`;
}

/** Why the runner's cloud launches stopped, as `--status` and `next --explain` print it while the runner runs. */
export function cloudStopLine(why: string): string {
  return `cloud: the runner's launches stopped: ${why}; set cloudCap to start them again`;
}
