/**
 * The runner UI page's story marks, with no DOM: the badges a story carries on its backlog row and its slot card that
 * come from its front matter rather than its run. `page.ts` draws what these return; the tests import this module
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
 * The `no retro` mark for a story whose front matter sets `"skipRetro": true`, so the runner skips its retro and
 * optimize; null for a story without the flag, or one already `done`.
 */
export function noRetroMark(story: { skipRetro?: boolean; status: string | null }): StoryMark | null {
  if (story.skipRetro !== true || story.status === "done") return null;
  return { text: "no retro", title: "Skips its retro and optimize" };
}
