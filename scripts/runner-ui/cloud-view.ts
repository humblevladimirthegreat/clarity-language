/**
 * The runner UI page's cloud helpers, with no DOM: what a story in the cloud shows on its card and its backlog row, and
 * the wording and request of the buttons that launch, rerun or cancel it. `page.ts` draws what these return; the tests
 * import this module directly. A cloud record's `held` is the launch's hold (a launch waiting on the slot checks), not
 * the `held` of the story's record (a story waiting on footprints), which the page shows on its `off slot` cards.
 */

import { type EndStep, type RunStep, type Stage, storyStage } from "../lib/story-stage.ts";

// ---- The API's shapes ----

/**
 * A story's cloud record, with whether its watcher is alive; `seen` is what the watcher last read from its branch
 * (`step` is the end step a `finishing` story goes on at). A
 * held record (`held` set) has not fired yet: `session`, `url` and `fired` are null until its watcher fires it.
 * `park` is the story's park in the store, when the record carries it.
 */
export type CloudView = {
  id: string;
  session: string | null;
  url: string | null;
  fired: string | null;
  watcher: number | null;
  watching: boolean;
  seen?: { tip: string; status: string; phase: string | null; stop: string | null; step?: EndStep | null | undefined; at: string } | undefined;
  stop?: string | undefined;
  held?: { by: string[]; why: string; since: string; ceiling: number | null } | undefined;
  park?: LivePark | null | undefined;
};

/** What the page's stage reads of a story's park: its decisions, each answered or not. */
export type LivePark = { decisions: readonly { answer?: unknown }[] };

/** A story's cloud run as the backlog view shows it: under way, stopped on its branch, held, a record that is not usable, or none. */
export type CloudState = "running" | "stopped" | "held" | "unusable" | null;

/** What the cloud buttons read of a backlog story. */
export type CloudStory = { id: string; cloudReady: boolean; cloudSafe: boolean; cloud: CloudState; cloudBlock: string | null };

/** What `liveStories` reads of the runner's status. */
export type LiveSource = {
  running: boolean;
  stories: {
    id: string;
    status: string | null;
    step: RunStep | null;
    phase: string | null;
    size?: number | null | undefined;
    cap?: number | null | undefined;
    rest: boolean;
    stop: LiveStop | null;
    held: LiveHold | null;
    /** The park the story waits on, its own or its epic's. */
    park?: LivePark | null | undefined;
  }[];
  cloud: CloudView[];
};

// ---- Times ----

/** A time as the page shows it, in the reader's locale; `none` for null, and the text itself when it does not parse. */
export function when(iso: string | number | null): string {
  if (iso === null) return "none";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? String(iso) : date.toLocaleString();
}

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

/** One value on a cloud card: its text, the class it shows in, and whether it is a session link. */
export type CloudValue = { text: string; tone?: "muted" | "warn" | "running"; link?: true };

/**
 * The rows of a cloud card after its `status` row (the badge, which the page draws first): any stop, what a held record
 * waits for and since when, its session (none before it fires), when it was fired, and its watcher. The branch's
 * status is the badge's title and its phase the badge's word (`cloudStep`), so no row repeats either.
 */
export function cloudRows(record: CloudView): [string, CloudValue][] {
  const stop = effectiveStop(record);
  const rows: [string, CloudValue][] = [];
  if (stop !== null) rows.push(["stop", { text: stop, tone: "warn" }]);
  if (record.held) {
    rows.push(["held for", { text: `${record.held.by.join(", ")} (${record.held.why})`, tone: "warn" }]);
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

// ---- The backlog row ----

/** A slot story's stop as the runner's status gives it: its reason. */
export type LiveStop = { reason: string };

/** A slot story's hold as the runner's status gives it: the story it waits for and the paths they share. */
export type LiveHold = { by: string; paths: readonly string[] };

/**
 * A story under way as the backlog shows it: in a local slot, with its slot's stop and hold, or in the cloud with
 * `status`, `step` and `phase` as its branch last read (and no `stop` or `held`: a cloud story under way has neither).
 * `step` is the end step a `finishing` story goes on at, and `size` and `cap` a local story's forecast in phases and the phase cap, when known. `park` is
 * the park it waits on: a slot's (its own or its epic's), or a cloud record's.
 */
export type LiveStory = {
  id: string;
  status: string | null;
  step: RunStep | null;
  phase: string | null;
  size?: number | null | undefined;
  cap?: number | null | undefined;
  rest: boolean;
  stop: LiveStop | null;
  held: LiveHold | null;
  park?: LivePark | null | undefined;
  cloud: boolean;
};

/**
 * Every story under way: the local runner's slots, then each story in the cloud with no stop that counts
 * (`effectiveStop`) and no hold. A cloud story runs whether or not the local runner does, so it reads **under way** in
 * the backlog either way; a held one has not fired, so it does not.
 */
export function liveStories(status: LiveSource | null): LiveStory[] {
  const slots = status?.running ? status.stories : [];
  const local = slots.map((s) => ({ id: s.id, status: s.status, step: s.step, phase: s.phase, size: s.size, cap: s.cap, rest: s.rest, stop: s.stop, held: s.held, park: s.park ?? null, cloud: false }));
  const cloud = (status?.cloud ?? [])
    .filter((r) => effectiveStop(r) === null && !r.held)
    .map((r) => ({
      id: r.id,
      status: r.seen?.status ?? null,
      step: r.seen?.step ?? null,
      phase: r.seen?.phase ?? null,
      rest: false,
      stop: null,
      held: null,
      park: r.park ?? null,
      cloud: true,
    }));
  return [...local, ...cloud];
}

/**
 * Where a backlog row's story is, in brackets after its stage or status: `cloud record unusable` for a story whose
 * cloud record does not parse or fails its schema, `in cloud` for a story under way in the cloud, `in cloud, held` for
 * a held cloud launch; null for any other.
 */
export function backlogWhere(live: LiveStory | null, cloud: CloudState): string | null {
  if (cloud === "unusable") return "cloud record unusable";
  if (live?.cloud) return "in cloud";
  return !live && cloud === "held" ? "in cloud, held" : null;
}

// ---- The cloud buttons ----

/** A cloud button: its text, title, the question it confirms first, and the control action it posts with its body. */
export type CloudAction = {
  text: string;
  title: string;
  confirm: string;
  path: "cloud" | "cancel";
  body: { id: string; again?: boolean };
};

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
 * A record that is not usable gets what no record gets, as the launch reads it as none.
 */
export function cloudAction(story: CloudStory): CloudAction | null {
  if (story.cloud === "held") return cancelAction(story.id);
  const again = story.cloud === "stopped";
  if (!story.cloudSafe || story.cloud === "running" || ((story.cloud === null || story.cloud === "unusable") && !story.cloudReady)) return null;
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
