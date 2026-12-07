import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { inForce, inForceReport, WITHDRAWALS } from "./in-force.js";
import { buildLog, type LogEntry } from "./log.js";
import type { Reading } from "./types.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

const saysOrOrders = (reading: Reading): boolean => reading.frames.some((f) => f.key === "wordFamily:say" || f.key === "edge:force");

/** The turns' texts in force, picking say-framed and act-word readings. Each turn is `speaker: text`, or text by `a`. */
function standing(...turns: string[]): string[] {
  const log = buildLog(
    turns.map((t, at) => {
      const [, speaker = "a", text = t] = /^(?:(\w+): )?(.*)$/.exec(t) ?? [];
      return { speaker, at, text };
    }),
    tables,
  );
  assert.deepEqual(log.rejected, []);
  const textOf = new Map<Reading, string>(log.entries.flatMap((e: LogEntry) => e.readings.map((r) => [r, `${e.speaker}: ${e.text}`] as const)));
  return inForce(log, saysOrOrders).map((r) => textOf.get(r)!);
}

describe("in force", () => {
  it("a grant is withdrawn by the same source's opposite answer", () => {
    assert.deepEqual(standing("zazozon vowurol hwuvam.", "zazozon vowurol hwuvum."), ["a: zazozon vowurol hwuvum."]);
    assert.deepEqual(standing("zazozon vowurol hwuval.", "b: zazozon vowurol hwuvul."), ["b: zazozon vowurol hwuvul."]);
    assert.deepEqual(standing("zazozon vowurol hwuvam blalazun.", "b: zazozon vowurol hwuvum blalazun."), ["b: zazozon vowurol hwuvum blalazun."]);
  });

  it("a grant is withdrawn by the same say under no longer, not by say over phase or paused", () => {
    assert.deepEqual(standing("zazozon vowurol hwuvam.", "zazozon huvum vowurol hwuvam."), ["a: zazozon huvum vowurol hwuvam."]);
    assert.deepEqual(standing("zazozon vowurol hwuvam.", "zazozon huvul vowurol hwuvam."), ["a: zazozon huvul vowurol hwuvam."]);
    assert.deepEqual(standing("zazozon vowurol hwuvam.", "zazozon vowurol hwuvam huvum."), ["a: zazozon vowurol hwuvam.", "a: zazozon vowurol hwuvam huvum."]);
    assert.deepEqual(standing("zazozon vowurol hwuvam.", "zazozon huvur vowurol hwuvam."), ["a: zazozon vowurol hwuvam.", "a: zazozon huvur vowurol hwuvam."]);
  });

  it("a grant from another source is not withdrawn", () => {
    assert.deepEqual(standing("zazozon vowurol hwuvam.", "b: zazozon vowurol hwuvum."), ["a: zazozon vowurol hwuvam.", "b: zazozon vowurol hwuvum."]);
    assert.deepEqual(standing("zazozon vowurol hwuvam.", "b: zazozon huvum vowurol hwuvam."), ["a: zazozon vowurol hwuvam.", "b: zazozon huvum vowurol hwuvam."]);
    assert.deepEqual(standing("zazozon vowurol hwuvam blalazun.", "zazozon vowurol hwuvum blahelan."), ["a: zazozon vowurol hwuvam blalazun.", "a: zazozon vowurol hwuvum blahelan."]);
    assert.deepEqual(standing("zazozon vowurol hwuval.", "zazozon vowurol hwuvum."), ["a: zazozon vowurol hwuval.", "a: zazozon vowurol hwuvum."]);
    assert.deepEqual(standing("zazozon vowurol hwuvar.", "zazozon vowurol hwuvul."), ["a: zazozon vowurol hwuvar.", "a: zazozon vowurol hwuvul."]);
  });

  it("a grant of another act is not withdrawn", () => {
    assert.deepEqual(standing("zazozon vowurol hwuvam.", "zazozon vezuvel hwuvum."), ["a: zazozon vowurol hwuvam.", "a: zazozon vezuvel hwuvum."]);
    assert.deepEqual(standing("zazozon vowurol hwuvam.", "zalazun vowurol hwuvum."), ["a: zazozon vowurol hwuvam.", "a: zalazun vowurol hwuvum."]);
  });

  it("a command is withdrawn by a later don't of the same act, not of another act", () => {
    assert.deepEqual(standing("yol vowurol.", "yul vowurol."), ["a: yul vowurol."]);
    assert.deepEqual(standing("yol vowurol.", "yul vezuvel."), ["a: yol vowurol.", "a: yul vezuvel."]);
    assert.deepEqual(standing("yol vowurol.", "yol vowurol."), ["a: yol vowurol.", "a: yol vowurol."]);
    // Decided by agent: only the speaker who gave the order takes it back.
    assert.deepEqual(standing("yol vowurol.", "b: yul vowurol."), ["a: yol vowurol.", "b: yul vowurol."]);
  });

  it("a withdrawal is withdrawn in turn, and still withdraws what came before it", () => {
    const log = buildLog(["zazozon vowurol hwuvam.", "zazozon vowurol hwuvum.", "zazozon vowurol hwuvam."].map((text, at) => ({ speaker: "a", at, text })), tables);
    const report = inForceReport(log, saysOrOrders);
    assert.deepEqual(report.inForce, [log.entries[2]!.readings[0]]);
    assert.deepEqual(report.withdrawn.map((w) => [w.turn, w.byTurn, w.form]), [[0, 1, "opposite"], [1, 2, "opposite"]]);
    assert.deepEqual(standing("yol vowurol.", "yul vowurol.", "yol vowurol."), ["a: yol vowurol."]);
  });

  it("a reading with other frames is in force and listed as unplaced", () => {
    const log = buildLog(["yalazun yol vowurol.", "yalazun yul vowurol."].map((text, at) => ({ speaker: "a", at, text })), tables);
    const report = inForceReport(log, saysOrOrders);
    assert.equal(report.inForce.length, 2);
    assert.equal(report.unplaced.length, 2);
  });

  it("every row cites an anchor", () => {
    for (const row of WITHDRAWALS) assert.ok(row.anchors.length > 0 && row.anchors.every((a) => /^[a-z-]+\.md#[a-z-]+$/.test(a)), row.key);
  });
});
