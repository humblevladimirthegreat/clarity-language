/**
 * The runner UI page's story menu, with no DOM: the flags a backlog story's menu sets and clears, and the epics it can
 * move to. `story-menu.ts` draws what these return; the tests import this module directly.
 */
import type { BacklogStoryView, StoryFlag } from "../lib/runner-api.ts";
import type { PostAction } from "./post-action.ts";

/** What each flag's button says, and what the flag does when set. */
const FLAGS: readonly { flag: StoryFlag; text: string; does: string }[] = [
  { flag: "global", text: "Global", does: "runs alone: it starts only while parallel is 1, with nothing else under way" },
  { flag: "reload", text: "Reload after", does: "reloads the runner on its new code once it merges" },
  { flag: "cloud", text: "Cloud-safe", does: "may run in a cloud session" },
];

/** A flag's write: the story-flag body that sets it, or clears it while it is set. */
export type FlagAction = PostAction<"story-flag", { id: string; flag: StoryFlag; on: boolean }> & { on: boolean };

/** Whether story `story` has flag `flag` set, as the backlog view gives it (the `cloud` flag is its `cloudSafe`). */
function flagOn(story: Pick<BacklogStoryView, "global" | "reload" | "cloudSafe">, flag: StoryFlag): boolean {
  return flag === "cloud" ? story.cloudSafe : story[flag];
}

/** Story `story`'s flag buttons, each pressed while its flag is set: a press commits the story file with the other value. */
export function flagActions(story: Pick<BacklogStoryView, "id" | "global" | "reload" | "cloudSafe">): FlagAction[] {
  return FLAGS.map(({ flag, text, does }) => {
    const on = flagOn(story, flag);
    const title = on ? `${story.id} ${does}; press to clear its ${flag} flag and commit its file` : `Set ${story.id}'s ${flag} flag, so it ${does}, and commit its file`;
    return { text, title, path: "story-flag", body: { id: story.id, flag, on: !on }, on };
  });
}

/** Where a story can move: an epic by its file name, or `null` for a lone story. */
export type MoveTarget = { epic: string | null; label: string };

/**
 * The places story `story`, now in epic `from` (null for a lone story), can move to: a lone story unless it is one,
 * then each of `epics` but its own. None for a story the runner has taken up (any status but `todo`), one under way in
 * a slot, in the cloud or claimed by a session build (`elsewhere`), or a standing epic's refill story (`refill`).
 */
export function moveTargets(story: Pick<BacklogStoryView, "status" | "cloud">, from: string | null, epics: readonly string[], opts: { elsewhere: boolean; refill: boolean }): MoveTarget[] {
  if (story.status !== "todo" || story.cloud !== null || opts.elsewhere || opts.refill) return [];
  const lone: MoveTarget[] = from === null ? [] : [{ epic: null, label: "lone story" }];
  return [...lone, ...epics.filter((epic) => epic !== from).map((epic) => ({ epic, label: epic }))];
}
