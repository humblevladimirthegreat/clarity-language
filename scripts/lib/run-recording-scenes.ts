/**
 * The scenes `npm run record-runs` records from the test world (docs/meta/run-recordings.md#scenes), by name, which is
 * the recording's file name.
 */
import { world, type World, type WorldOptions } from "./run-queue-world.ts";
import { type Recorder, record, runToIdle } from "./run-recorder.ts";
import type { RunRecording } from "./run-recording-schema.ts";

/** A scene: what it shows, its stories, and what happens. With no `play` the runner runs until it idles. */
export type RunScene = { shows: string; ids?: string[]; opts?: WorldOptions; set?: (w: World) => void; play?: (r: Recorder) => Promise<unknown> };

export const RUN_SCENES: Record<string, RunScene> = {
  "two-phases": { shows: "A story runs two phases, its retro, its merge and its optimize, and the runner then idles until a signal stops it." },
};

/** Records scene `name`. */
export async function recordScene(name: string): Promise<RunRecording> {
  const scene = RUN_SCENES[name];
  if (!scene) throw new Error(`no scene "${name}" in scripts/lib/run-recording-scenes.ts`);
  const w = world(scene.ids ?? ["alpha"], scene.opts);
  w.usage = [10];
  scene.set?.(w);
  return await record(w, name, scene.shows, async (r) => void (await (scene.play ?? runToIdle)(r)));
}
