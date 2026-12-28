/**
 * A finished story's size against its run, for its retro (`queues.md#retro-and-optimize`): whether it ran far from its
 * size (`planning.md#phases`), which the retro gate reads, and the `resize-candidates` lines the runner names in the
 * retro's prompt. The runner's retro step and a session build's landing both read it.
 */
import { loadBacklog } from "./backlog.ts";
import { candidatesLines, firstEstimate, ranFar, storeSizeReader } from "./backlog-sizes.ts";
import type { Checkout } from "./checkouts.ts";

/** Whether the story ran far from its size, and, when it did, the lines `resize-candidates <id>` prints; else none. */
export type RetroSizes = { ranFar: boolean; candidates: string[] };

/** Story `id`'s size against its run, read from the backlog and the store of the main checkout `root`; throws for a story the backlog lacks. */
export function retroSizes(root: Checkout, id: string, now: Date): RetroSizes {
  const backlog = loadBacklog(root, now);
  const story = backlog.stories.find((s) => s.id === id);
  if (!story) throw new Error(`retroSizes: no story \`${id}\` in the backlog of ${root}`);
  const read = storeSizeReader(root);
  const facts = read(story.id);
  const far = ranFar(firstEstimate(story.size, facts.sizes), facts.ran);
  return { ranFar: far, candidates: far ? candidatesLines(backlog, id, false, read) : [] };
}
