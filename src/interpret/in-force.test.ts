import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { inForce, inForceReport, WITHDRAWALS, type InForceOptions, type Riders } from "./in-force.js";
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

  it("a command with a first-mention noun is withdrawn by a don't or no longer of the same act, not of another noun", () => {
    assert.deepEqual(standing("yol vohel dubogal.", "yul vohel dubogal."), ["a: yul vohel dubogal."]);
    assert.deepEqual(standing("yol vohel dubogal.", "yol huvum vohel dubogal."), ["a: yol huvum vohel dubogal."]);
    assert.deepEqual(standing("yol vohel dubogal.", "yul vohel dugedel."), ["a: yol vohel dubogal.", "a: yul vohel dugedel."]);
    assert.deepEqual(standing("yol vohel dubogal.", "yul vohel."), ["a: yol vohel dubogal.", "a: yul vohel."]);
  });

  it("a command is withdrawn by a later don't of the same act, not of another act", () => {
    assert.deepEqual(standing("yol vowurol.", "yul vowurol."), ["a: yul vowurol."]);
    assert.deepEqual(standing("yol vowurol.", "yul vezuvel."), ["a: yol vowurol.", "a: yul vezuvel."]);
    assert.deepEqual(standing("yol vowurol.", "yol vowurol."), ["a: yol vowurol.", "a: yol vowurol."]);
    // Decided by agent: only the speaker who gave the order takes it back.
    assert.deepEqual(standing("yol vowurol.", "b: yul vowurol."), ["a: yol vowurol.", "b: yul vowurol."]);
  });

  it("a command is withdrawn by the same command under no longer, the force edge over the phase", () => {
    // Decided by agent: the reader orders the force edge over `huvum`, so a command's no longer sits under its force frame.
    assert.deepEqual(standing("yol vowurol.", "yol huvum vowurol."), ["a: yol huvum vowurol."]);
    assert.deepEqual(standing("yol vowurol.", "yol huvum vezuvel."), ["a: yol vowurol.", "a: yol huvum vezuvel."]);
    assert.deepEqual(standing("yol vowurol.", "yol huvur vowurol."), ["a: yol vowurol.", "a: yol huvur vowurol."]);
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

describe("in force, with riders", () => {
  /** The test's riders: the restrictor frame (its occasions ride with it), the `/th/` hinge frame, and the time-hinge detail. */
  const riders: Riders = {
    frame: (f) => f.key === "lexReading:restrictor" || f.key === "overlay:clause_hinge:th",
    detail: (d) => d.key === "overlay:clause_hinge:*:while",
  };

  /** The report on the turns, each said by `a`, as `[turn, byTurn, form]` withdrawals and texts in force and unplaced. */
  function report(turns: string[], options: InForceOptions) {
    const log = buildLog(turns.map((text, at) => ({ speaker: "a", at, text })), tables);
    assert.deepEqual(log.rejected, []);
    const textOf = new Map<Reading, string>(log.entries.flatMap((e: LogEntry) => e.readings.map((r) => [r, e.text] as const)));
    const r = inForceReport(log, saysOrOrders, options);
    return {
      inForce: r.inForce.map((x) => textOf.get(x)!),
      withdrawn: r.withdrawn.map((w) => [w.turn, w.byTurn, w.form]),
      unplaced: r.unplaced.map((x) => textOf.get(x)!),
    };
  }

  it("a standing order is in force and placed", () => {
    assert.deepEqual(report(["yol vowurol hual."], { riders }), { inForce: ["yol vowurol hual."], withdrawn: [], unplaced: [] });
  });

  it("a standing order is withdrawn by a later don't of the same act", () => {
    assert.deepEqual(report(["yol vowurol hual.", "yul vowurol."], { riders }), { inForce: ["yul vowurol."], withdrawn: [[0, 1, "opposite"]], unplaced: [] });
    // Decided by agent: the occasions ride, so a don't without them withdraws the order (open decision 1, option (a)).
    assert.deepEqual(report(["yol vowurol herulal hal.", "yul vowurol."], { riders }).withdrawn, [[0, 1, "opposite"]]);
    assert.deepEqual(report(["yol vowurol hual thohem blarl zazozon vehohel.", "yul vowurol."], { riders }).withdrawn, [[0, 1, "opposite"]]);
    assert.deepEqual(report(["yol vowurol herom blarl zazozon vehohel.", "yul vowurol."], { riders }).withdrawn, [[0, 1, "opposite"]]);
  });

  it("a standing order is withdrawn by the same order under no longer", () => {
    assert.deepEqual(report(["yol vowurol hual.", "yol huvum vowurol hual."], { riders }), {
      inForce: ["yol huvum vowurol hual."],
      withdrawn: [[0, 1, "noLonger"]],
      // A withdrawal under no longer is itself a target nothing withdraws, as for a say word.
      unplaced: ["yol huvum vowurol hual."],
    });
    assert.deepEqual(report(["yol vowurol hual.", "yol huvum vezuvel hual."], { riders }).withdrawn, []);
  });

  it("a standing order with a first-mention noun is placed, and withdrawn by a don't or no longer of the same act", () => {
    assert.deepEqual(report(["yol vohel dubogal hual."], { riders }), { inForce: ["yol vohel dubogal hual."], withdrawn: [], unplaced: [] });
    assert.deepEqual(report(["yol vohel dubogal hual.", "yul vohel dubogal."], { riders }), {
      inForce: ["yul vohel dubogal."],
      withdrawn: [[0, 1, "opposite"]],
      unplaced: [],
    });
    assert.deepEqual(report(["yol vohel dubogal hual.", "yol huvum vohel dubogal."], { riders }).withdrawn, [[0, 1, "noLonger"]]);
    assert.deepEqual(report(["yol vohel dubogal hual.", "yul vohel dugedel."], { riders }).withdrawn, []);
  });

  it("a standing order of another act is not withdrawn", () => {
    assert.deepEqual(report(["yol vowurol hual.", "yul vezuvel."], { riders }), { inForce: ["yol vowurol hual.", "yul vezuvel."], withdrawn: [], unplaced: [] });
    assert.deepEqual(report(["yol vowurol herulal hal.", "yul vezuvel."], { riders }).withdrawn, []);
  });

  it("without riders, the same logs are unplaced and nothing is withdrawn", () => {
    assert.deepEqual(report(["yol vowurol hual.", "yul vowurol."], {}), { inForce: ["yol vowurol hual.", "yul vowurol."], withdrawn: [], unplaced: ["yol vowurol hual."] });
    assert.deepEqual(report(["yol vowurol hual.", "yol huvum vowurol hual."], {}), {
      inForce: ["yol vowurol hual.", "yol huvum vowurol hual."],
      withdrawn: [],
      unplaced: ["yol vowurol hual.", "yol huvum vowurol hual."],
    });
    assert.deepEqual(report(["yol vowurol herulal hal.", "yul vowurol."], {}).unplaced, ["yol vowurol herulal hal."]);
  });
});
