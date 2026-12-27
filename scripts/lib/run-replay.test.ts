import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { type Act, jsonSchemaText, readRecordingFile, RECORDINGS_DIR } from "./run-recording-schema.ts";
import { RUN_SCENES } from "./run-recording-scenes.ts";
import { differenceLine, replayRun } from "./run-replay.ts";

const filesOf = (folder: string): string[] => readdirSync(join(RECORDINGS_DIR, folder)).filter((f) => f.endsWith(".jsonl")).map((f) => join(folder, f));
const scenes = filesOf("scenes");
const real = filesOf("real");
const FIX = "if the runner was meant to change, record it again with npm run record-runs";

describe("recorded runs: the scenes", () => {
  for (const file of scenes) {
    it(`replays ${file}`, async () => {
      const difference = await replayRun(readRecordingFile(file));
      assert.equal(difference === null ? null : `${differenceLine(file, difference)}; ${FIX}`, null);
    });
  }

  it("names the first act that differs, what the recording has there and what the runner did", async () => {
    const recording = readRecordingFile("scenes/two-phases.jsonl");
    const at = recording.lines.findIndex((l) => "act" in l && l.act === "git" && l.args[0] === "rm");
    const recorded = recording.lines[at] as Act;
    recording.lines[at] = { act: "exit", code: 7 };
    assert.deepEqual(await replayRun(recording), { line: at + 1, recorded: { act: "exit", code: 7 }, did: recorded });
  });

  it("names an act the runner never takes, with nothing done in its place", async () => {
    const recording = readRecordingFile("scenes/two-phases.jsonl");
    recording.lines.push({ act: "exit", code: 0 });
    assert.deepEqual(await replayRun(recording), { line: recording.lines.length, recorded: { act: "exit", code: 0 }, did: null });
  });

  it("holds a fixed runner to the lines a fault gives in place of today's", async () => {
    const recording = readRecordingFile("scenes/two-phases.jsonl");
    const last = recording.lines.pop() as Act;
    recording.lines.push({ fault: "made up", today: 1, should: [{ act: "exit", code: 9 }] }, last);
    assert.equal(await replayRun(recording), null);
    assert.deepEqual(await replayRun(recording, { fixed: true }), { line: recording.lines.length - 1, recorded: { act: "exit", code: 9 }, did: last });
  });

  it("differs from what a fixed runner should do just where a scene marks a fault", async () => {
    const marked = scenes.map((file) => [file, readRecordingFile(file)] as const).filter(([, recording]) => recording.lines.some((l) => "fault" in l));
    assert.ok(marked.length > 0);
    for (const [file, recording] of marked) {
      const line = recording.lines.findIndex((l) => "fault" in l) + 1;
      assert.equal((await replayRun(recording, { fixed: true }))?.line, line, file);
    }
  });

  it("has a recording of each scene and no other, each under its own name, and the schema as JSON Schema", () => {
    assert.deepEqual(scenes.sort(), Object.keys(RUN_SCENES).map((name) => `scenes/${name}.jsonl`).sort());
    for (const file of scenes) assert.equal(`scenes/${readRecordingFile(file).header.name}.jsonl`, file);
    assert.equal(readFileSync(join(RECORDINGS_DIR, "schema.json"), "utf8"), jsonSchemaText());
  });

  it("names no TypeScript file in any recording", () => {
    for (const file of [...scenes, ...real]) assert.deepEqual(readFileSync(join(RECORDINGS_DIR, file), "utf8").match(/[\w./-]+\.(?:ts|mjs|js|tsx)\b/g), null, file);
  });
});
