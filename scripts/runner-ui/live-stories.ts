/**
 * The runner UI page's stories under way, with no DOM: each story the local runner's slots hold, each story under way
 * in the cloud and each story a session build has claimed, with where it is and its stage, as its card shows it.
 * The backlog's status cells, its `under way` badges and the epic summaries read them; `backlog-panel.ts` and `cards.ts` draw what they give;
 * the tests import this module directly.
 */

import { type RunStep, slotStage, type Stage } from "../lib/story-stage.ts";
import { type CloudState, cloudStep, type CloudView, effectiveStop } from "./cloud-view.ts";
import { SESSION_BADGE, sessionBuildStage, type SessionBuildFacts, type SessionBuildView } from "./session-build-view.ts";

// ---- The shapes read ----

/** A slot story's stop as the runner's status gives it: its reason. */
export type LiveStop = { reason: string };

/** A slot story's hold as the runner's status gives it: the story it waits for and the paths they share. */
export type LiveHold = { by: string; paths: readonly string[] };

/** What a stage reads of a story's park: its decisions, each answered or not, and when the last was (`lifted`). */
export type LivePark = { decisions: readonly { answer?: unknown }[]; lifted?: string | undefined };

/** What `liveStories` reads of a slot story: the facts its stage reads. */
export type LiveSlot = {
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
};

/** What `liveStories` reads of the runner's status: its slots, its cloud records and its claims, each claim with its story's facts. */
export type LiveSource = {
  running: boolean;
  stories: LiveSlot[];
  cloud: CloudView[];
  sessionBuilds?: (SessionBuildView & { story: SessionBuildFacts | null })[] | undefined;
};

// ---- The stories under way ----

/** Where a story under way is: in one of the local runner's slots, in the cloud, or claimed by a session build. */
export type LiveWhere = "slot" | "cloud" | "session";

/** A story under way: its id, where it is, and its stage, the one its card's badge shows. */
export type LiveStory = { id: string; where: LiveWhere; stage: Stage };

/**
 * Every story under way: the local runner's slots, then each story in the cloud with no stop that counts
 * (`effectiveStop`) and no hold, then each claimed story, each with the stage its card shows (`slotStage`,
 * `cloudStep`, `sessionBuildStage`). A cloud story runs whether or not the local runner does, and so does a claimed one, so each
 * reads **under way** in the backlog either way; a held cloud launch has not fired, so it does not.
 */
export function liveStories(status: LiveSource | null): LiveStory[] {
  const slots = status?.running ? status.stories : [];
  const local = slots.map((s): LiveStory => ({ id: s.id, where: "slot", stage: slotStage(s, false, true) }));
  const cloud = (status?.cloud ?? []).filter((r) => effectiveStop(r) === null && !r.held).map((r): LiveStory => ({ id: r.id, where: "cloud", stage: cloudStep(r) }));
  const builds = (status?.sessionBuilds ?? []).map((v): LiveStory => ({ id: v.id, where: SESSION_BADGE, stage: sessionBuildStage(v, v.story) }));
  return [...local, ...cloud, ...builds];
}

/**
 * Where a backlog row's story is, as the badge after its stage or status reads: `cloud` for a story under way in the
 * cloud, `session` for a claimed one, `cloud, held` for a held cloud launch; null for any other, a slot story included.
 */
export function backlogWhere(live: Pick<LiveStory, "where"> | null, cloud: CloudState): string | null {
  if (live) return live.where === "slot" ? null : live.where;
  return cloud === "held" ? "cloud, held" : null;
}
