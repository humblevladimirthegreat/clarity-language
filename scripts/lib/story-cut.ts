/**
 * A cut of a story under way (`npm run backlog -- cut`, queues.md#cutting-a-story): a mark the runner reads before
 * each phase. Its next fresh phase runs as the story's final phase (`conduct --final --cut`), whose owner lands the
 * branch at a landable cut and moves the rest into a new story, as at the phase cap (conducting.md#cap-cut). The mark
 * is a file in the main checkout's `tmp/state/queues/cut/`, not a field of the store, so a runner on older code passes
 * it over unread. The runner writes the phase it cut at into the mark; a later phase, which the cut phase handed off to
 * without reaching a landable cut, stops the story. The mark goes once the cut phase reports `DONE`.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";

import { tmpRel } from "../../src/tmp-paths.ts";
import { whoSchema } from "./backlog-record.ts";

/** What is done with the work a cut leaves: `story`, a new story that takes it, split as at the phase cap. */
export const CUT_RESTS = ["story"] as const;
export type CutRest = (typeof CUT_RESTS)[number];

const cutMarkSchema = z.strictObject({
  reason: z.string().trim().min(1),
  rest: z.enum(CUT_RESTS),
  by: whoSchema,
  at: z.iso.datetime(),
  /** The phase the runner cut the story at, once it launched it. */
  phase: z.string().min(1).optional(),
});
export type CutMark = z.infer<typeof cutMarkSchema>;

/** The file of story `id`'s cut mark in the checkout at `root`. */
export function cutFile(root: string, id: string): string {
  return join(root, tmpRel("state", "queues", "cut", `${id}.json`));
}

/** Story `id`'s cut mark, or null when it has none. Throws, naming the file, on one that does not read. */
export function readCut(root: string, id: string): CutMark | null {
  const file = cutFile(root, id);
  if (!existsSync(file)) return null;
  const parsed = cutMarkSchema.safeParse(JSON.parse(readFileSync(file, "utf8")));
  if (!parsed.success) throw new Error(`the cut mark ${file} does not read: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
  return parsed.data;
}

/** Writes story `id`'s cut mark, replacing one there. */
export function writeCut(root: string, id: string, mark: CutMark): void {
  const file = cutFile(root, id);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(cutMarkSchema.parse(mark))}\n`);
}

/** Removes story `id`'s cut mark; true when there was one. */
export function clearCut(root: string, id: string): boolean {
  const file = cutFile(root, id);
  if (!existsSync(file)) return false;
  rmSync(file);
  return true;
}
