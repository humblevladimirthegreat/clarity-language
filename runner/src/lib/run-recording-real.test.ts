/** The recordings of real runs (runner/docs/run-recordings.md#real-runs): each replays, and holds nothing private. */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REAL_RUNS } from "./run-recording-real.ts";
import { readRecordingFile, RECORDINGS_DIR } from "./run-recording-schema.ts";
import { differenceLine, replayRun } from "./run-replay.ts";

const real = readdirSync(join(RECORDINGS_DIR, "real")).filter((f) => f.endsWith(".jsonl")).map((f) => join("real", f));

describe("recorded runs: the real ones", () => {
  for (const file of real) {
    it(`replays ${file}`, async () => {
      const difference = await replayRun(readRecordingFile(file));
      assert.equal(difference === null ? null : `${differenceLine(file, difference)}; if the runner was meant to change, record it again with npm run record-runs -- --real`, null);
    });
  }

  it("has a recording of each real run and no other, which says what it leaves out", () => {
    assert.deepEqual(real.sort(), Object.keys(REAL_RUNS).map((name) => `real/${name}.jsonl`).sort());
    for (const file of real) {
      const { header } = readRecordingFile(file);
      assert.deepEqual([`real/${header.name}.jsonl`, header.from, (header.left_out ?? []).length > 0], [file, "store", true], file);
    }
  });

  for (const file of real) {
    it(`holds no prompt, transcript, code or personal detail in ${file}`, () => {
      const text = readFileSync(join(RECORDINGS_DIR, file), "utf8");
      const PRIVATE: Record<string, RegExp> = {
        "a commit or session id": /\b[0-9a-f]{12,}\b|\b[0-9a-f]{8}-[0-9a-f]{4}-/,
        "an email address or a login": /[\w.+-]+@[\w-]+\.\w+/,
        "a folder of this machine": /\/(?:home|workspaces|Users|root|tmp\/ab)\b/,
        "a link": /https?:/,
        "a cost": /"usd":(?!0\b|\{\})/,
        "a prompt or a transcript": /"(?:prompt|transcript|messages|resume)":"/,
        "code": /\b(?:import|export|function|const) \w+|=>/,
      };
      for (const [what, pattern] of Object.entries(PRIVATE)) assert.equal(pattern.exec(text)?.[0] ?? null, null, what);
      // Each story and each free text is the world's: none of the real story's own name, nor a story but the made-up ones.
      for (const { story } of Object.values(REAL_RUNS)) assert.ok(!text.includes(story), story);
      const names = [...text.matchAll(/"(?:id|story)":"([^"]+)"/g)].map((m) => m[1]!).filter((name) => !/^(?:alpha|opt-refill-2026-12-05|opt-\d+|alpha-epic\.md|opt\.md)$/.test(name));
      assert.deepEqual(names, []);
      const long = readRecordingFile(file).lines.flatMap((l) => ("command" in l && !Array.isArray(l.command) ? [l.command["reason"], l.command["text"]] : [])).filter((t) => typeof t === "string" && t !== "made up" && t !== "(a)" && !t.startsWith("main moved past "));
      assert.deepEqual(long, []);
    });
  }
});
