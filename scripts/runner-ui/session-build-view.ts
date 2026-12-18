/**
 * The runner UI page's **Session** helpers, with no DOM: what a story a session build has claimed shows on its
 * card, the **Release** button a stale or stopped claim carries, and the **Build in session** button a ready backlog story
 * carries. `cards.ts` and `backlog-panel.ts` draw what these return; the tests import this module directly. The wording follows `claimLines`
 * (`run-queue --status`'s Session block, scripts/lib/run-story-claim.ts), which the page cannot import (it reads the disk),
 * but for how long ago its activity was, which reads as every card's times do (`elapsed`).
 */

import type { SessionBuildView } from "../lib/runner-api.ts";
import { phaseWord, type Stage } from "../lib/story-stage.ts";
import { elapsed, when } from "./times.ts";
import type { PostAction } from "./post-action.ts";
import { type CardRow, stopRow } from "./card-row.ts";

/** A claimed story (`/api/status`'s `session`): the API's (scripts/lib/runner-api.ts). */
export type { SessionBuildView };

// ---- The Session card ----

/**
 * A claim's activity: `active 4m ago` (`elapsed`, as a card's stage age) or `no activity seen`, then `, stale` past
 * the threshold.
 */
export function sessionBuildActivity(view: Pick<SessionBuildView, "active" | "stale">, now: Date): string {
  const ago = view.active === null ? null : elapsed(view.active, now);
  return `${ago === null ? "no activity seen" : `active ${ago} ago`}${view.stale ? ", stale" : ""}`;
}

/** What a Session stage reads of the claimed story's file and the store, null when its file is not in the backlog. */
export type SessionBuildFacts = { status: string | null; phase: string | null; park?: { lifted?: string | undefined } | null | undefined };

/**
 * A claimed story's stage, in the words and tones a slot's stage uses (`storyStage`), by the first that holds: a story
 * whose file the status could not read, `cannot read <id>.md` (red), its title naming the file; a claim its session stopped, or the doctor's `stop`, `stopped` (red); a park not yet lifted `awaiting decisions` (pink), each `at` the
 * phase the store holds, when it holds one; a landing under way `landing` (green); a stale claim `building, stale`
 * (orange); else `building` (green). The claim leaves the story file's status as it was, so the stage comes from the
 * claim, and the title gives the file's status as a slot's does, then the landing step and the doctor's stop.
 */
export function sessionBuildStage(view: Pick<SessionBuildView, "id" | "stale" | "stopped" | "stop" | "landing">, story: SessionBuildFacts | null): Stage {
  const extra = [view.landing !== undefined && `landing: ${view.landing}`, view.stop !== undefined && `stop: ${view.stop}`].filter(Boolean);
  // A claimed story is open, so its file is the stories folder's (`STORIES_DIR`, which the page cannot import).
  if (story === null) return { word: `cannot read ${view.id}.md`, tone: "bad", title: [`the status could not read docs/backlog/stories/${view.id}.md`, ...extra].join("; ") };
  const title = [`status: ${story.status ?? "none"}`, ...extra].join("; ");
  const at = story.phase ? ` at ${phaseWord(story.phase)}` : "";
  if (view.stopped !== undefined || view.stop !== undefined) return { word: `stopped${at}`, tone: "bad", title };
  if (story.park && story.park.lifted === undefined) return { word: `awaiting decisions${at}`, tone: "park", title };
  if (view.landing !== undefined) return { word: "landing", tone: "ok", title };
  if (view.stale) return { word: "building, stale", tone: "warn", title };
  return { word: "building", tone: "ok", title };
}

/**
 * The rows of a Session card: its sessions, when it was claimed, its activity (amber once stale), its branch's tip
 * (`branch missing` in amber with none), then `forced` (the stories it was forced beside, and why), `stopped` and
 * `landing` when set, and the doctor's `stop` last; `stopped` and `stop` in red, as a slot's and a cloud card's stop.
 */
export function sessionBuildRows(view: SessionBuildView, now: Date): CardRow[] {
  const rows: CardRow[] = [
    ["sessions", { text: view.sessions.join(", ") }],
    ["claimed", { text: when(view.claimed) }],
    ["activity", view.stale ? { text: sessionBuildActivity(view, now), tone: "warn" } : view.active === null ? { text: sessionBuildActivity(view, now), tone: "muted" } : { text: sessionBuildActivity(view, now), tone: "running" }],
    ["branch", view.tip === null ? { text: "branch missing", tone: "warn" } : { text: view.tip }],
  ];
  if (view.forced) rows.push(["forced", { text: `beside ${view.forced.by.join(", ")} (${view.forced.why})`, tone: "warn" }]);
  if (view.stopped !== undefined) rows.push(["stopped", { text: when(view.stopped), tone: "bad" }]);
  if (view.landing !== undefined) rows.push(["landing", { text: view.landing }]);
  if (view.stop !== undefined) rows.push(stopRow(view.stop));
  return rows;
}

// ---- The buttons ----

/** **Release**: it confirms first, then posts `release` with the story's id. */
export type ReleaseAction = PostAction<"release", { id: string }> & { confirm: string };

/**
 * **Release** for a stale or stopped claim (`stopped` set), none for a live one: it posts `release` with the story's
 * id, which runs `run-story <id> --session --release`: the build's spent is recorded and the claim dropped, and the story
 * waits at its phase for the runner, or goes back to `todo` when its branch holds no commits.
 */
export function releaseAction(view: Pick<SessionBuildView, "id" | "stale" | "stopped">): ReleaseAction | null {
  if (!view.stale && view.stopped === undefined) return null;
  return {
    text: "Release",
    title: `Drop ${view.id}'s claim, so the runner carries it on from its handoff`,
    confirm: `Release ${view.id}'s claim and hand it to the runner?`,
    path: "release",
    body: { id: view.id },
  };
}

/** The badge a session build's card carries in a slot's label's place, and its story after its backlog status. */
export const SESSION_BADGE = "session";

/** The label of the button that copies `buildInSessionPrompt` to the clipboard. */
export const BUILD_IN_SESSION = "Build in session";

/** The prompt **Build in session** copies, for a new editor session to build story `id`. */
export function buildInSessionPrompt(id: string): string {
  return `Build story \`${id}\` in session`;
}

/** What **Build in session** reads of a backlog story. */
export type SessionBuildStory = { id: string; cloudReady: boolean; cloud: string | null };

/**
 * Whether a backlog story's row carries **Build in session**: ready (`cloudReady`, ready but for its priority or its epic's),
 * not in the cloud, and not claimed already (`claimed`, the ids of `/api/status`'s `session`).
 */
export function buildInSessionShown(story: SessionBuildStory, claimed: readonly string[]): boolean {
  return story.cloudReady && story.cloud === null && !claimed.includes(story.id);
}
