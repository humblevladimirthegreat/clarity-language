/**
 * The runner UI page's story marks, with no DOM: the badges a story carries on its backlog row and its slot card that
 * come from its front matter rather than its run. `cards.ts` draws what these return; the tests import this module
 * directly.
 */

/** A mark's badge text and the title it shows on hover. */
export type StoryMark = { text: string; title: string };

/**
 * The `reload` mark for a story whose front matter sets `"reload": true`, so the runner reloads on its new code after
 * the story merges; null for a story without the flag, or one already `done`.
 */
export function reloadMark(story: { reload: boolean; status: string | null }): StoryMark | null {
  if (!story.reload || story.status === "done") return null;
  return { text: "reload", title: "Reloads the runner after it merges" };
}

/**
 * The `global` mark for a story whose front matter sets `"global": true`, so the runner starts it only while `parallel`
 * is 1 and starts no other story beside it; null for a story without the flag, or one already `done`.
 */
export function globalMark(story: { global: boolean; status: string | null }): StoryMark | null {
  if (!story.global || story.status === "done") return null;
  return { text: "global", title: "Runs alone: starts only while parallel is 1, with nothing else under way" };
}

/**
 * The `areas` mark for a story that names the areas of the repo it changes, its own or its epic's, so the runner
 * prefers to start it beside stories whose areas differ (`queues.md#slots`); null for a story with none, a global one
 * (its `global` mark says it holds every area), or one already `done`.
 */
export function areasMark(story: { areas: readonly string[]; global: boolean; status: string | null }): StoryMark | null {
  if (!story.areas.length || story.global || story.status === "done") return null;
  return { text: story.areas.join(" · "), title: `Areas of the repo it changes: ${story.areas.join(", ")}; the runner prefers a story whose areas are free` };
}

/** A story's marks in the order its badges show: `reload`, then `global`, then its areas. */
export function storyMarkList(story: { reload: boolean; global: boolean; areas: readonly string[]; status: string | null }): StoryMark[] {
  return [reloadMark(story), globalMark(story), areasMark(story)].filter((m): m is StoryMark => m !== null);
}

/**
 * Whether story `id`'s **Stop after** button shows as pressed: while the settings file's `stopAfter` names it (null
 * settings, a missing or refused file, press nothing).
 */
export function stopAfterPressed(id: string, settings: Record<string, unknown> | null): boolean {
  return settings?.["stopAfter"] === id;
}

/**
 * The body a press of story `id`'s **Stop after** button posts to `/api/control/stop-after`: `on` true marks it (moving
 * the mark off any other story), and a press of the pressed button, `on` false, clears it.
 */
export function stopAfterBody(id: string, pressed: boolean): { name: string; on: boolean } {
  return { name: id, on: !pressed };
}

/**
 * Whether story `id`'s **Next** button shows as pressed: while the settings file's `forceNext` names it (null settings,
 * a missing or refused file, press nothing). A press posts `stopAfterBody`'s shape to `/api/control/force-next`.
 */
export function forceNextPressed(id: string, settings: Record<string, unknown> | null): boolean {
  return settings?.["forceNext"] === id;
}
