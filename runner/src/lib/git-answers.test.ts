import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { recordingText, sceneHash, staleRecordings } from "./git-scene.ts";

describe("git recordings", () => {
  it("are each recorded from their scene file as it stands", () => {
    assert.deepEqual(staleRecordings(), []);
  });

  it("are named stale when a scene file changed since its recording, has none, or is gone", () => {
    const dir = mkdtempSync(join(tmpdir(), "git-answers-"));
    try {
      const scenes = join(dir, "scenes");
      const answers = join(dir, "answers");
      mkdirSync(scenes);
      mkdirSync(answers);
      const recording = (text: string): string => recordingText({ git: "git version 2.0.0", sceneHash: sceneHash(text), scenes: {} });
      for (const m of ["same", "edited", "unrecorded"]) writeFileSync(join(scenes, `${m}.ts`), `// ${m}\n`);
      writeFileSync(join(answers, "same.json"), recording("// same\n"));
      writeFileSync(join(answers, "edited.json"), recording("// edited before\n"));
      writeFileSync(join(answers, "gone.json"), recording("// gone\n"));
      assert.deepEqual(staleRecordings(scenes, answers).sort(), [
        "edited: its scene file changed since it was recorded; run npm --prefix runner run record-git -- edited",
        `gone: a recording with no scene file; delete ${join(answers, "gone.json")}`,
        "unrecorded: its scenes have no recording; run npm --prefix runner run record-git -- unrecorded",
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
