import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { inForce, inForceReport, WITHDRAWALS, type InForceOptions, type Riders } from "./in-force.js";
import { buildLog, type LogEntry } from "./log.js";
import type { Reading } from "./types.js";
import { ab } from "../ageben-marks.js";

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
  it("keeps each log's readings in force, less the ones a later turn withdraws", () => {
    const cases: [turns: string[], inForce: string[]][] = [
      // A grant is withdrawn by the same source's opposite answer.
      [[ab("zazozon vowurol hwuvam."), ab("zazozon vowurol hwuvum.")], [ab("a: zazozon vowurol hwuvum.")]],
      [[ab("zazozon vowurol hwuval."), ab("b: zazozon vowurol hwuvul.")], [ab("b: zazozon vowurol hwuvul.")]],
      [[ab("zazozon vowurol hwuvam blalazun."), ab("b: zazozon vowurol hwuvum blalazun.")], [ab("b: zazozon vowurol hwuvum blalazun.")]],
      // A grant is withdrawn by the same say under no longer, not by say over phase or paused.
      [[ab("zazozon vowurol hwuvam."), ab("zazozon huvum vowurol hwuvam.")], [ab("a: zazozon huvum vowurol hwuvam.")]],
      [[ab("zazozon vowurol hwuvam."), ab("zazozon huvul vowurol hwuvam.")], [ab("a: zazozon huvul vowurol hwuvam.")]],
      [[ab("zazozon vowurol hwuvam."), ab("zazozon vowurol hwuvam huvum.")], [ab("a: zazozon vowurol hwuvam."), ab("a: zazozon vowurol hwuvam huvum.")]],
      [[ab("zazozon vowurol hwuvam."), ab("zazozon huvur vowurol hwuvam.")], [ab("a: zazozon vowurol hwuvam."), ab("a: zazozon huvur vowurol hwuvam.")]],
      // A grant from another source is not withdrawn.
      [[ab("zazozon vowurol hwuvam."), ab("b: zazozon vowurol hwuvum.")], [ab("a: zazozon vowurol hwuvam."), ab("b: zazozon vowurol hwuvum.")]],
      [[ab("zazozon vowurol hwuvam."), ab("b: zazozon huvum vowurol hwuvam.")], [ab("a: zazozon vowurol hwuvam."), ab("b: zazozon huvum vowurol hwuvam.")]],
      [[ab("zazozon vowurol hwuvam blalazun."), ab("zazozon vowurol hwuvum blahelan.")], [ab("a: zazozon vowurol hwuvam blalazun."), ab("a: zazozon vowurol hwuvum blahelan.")]],
      [[ab("zazozon vowurol hwuval."), ab("zazozon vowurol hwuvum.")], [ab("a: zazozon vowurol hwuval."), ab("a: zazozon vowurol hwuvum.")]],
      [[ab("zazozon vowurol hwuvar."), ab("zazozon vowurol hwuvul.")], [ab("a: zazozon vowurol hwuvar."), ab("a: zazozon vowurol hwuvul.")]],
      // A grant of another act is not withdrawn.
      [[ab("zazozon vowurol hwuvam."), ab("zazozon vezuvel hwuvum.")], [ab("a: zazozon vowurol hwuvam."), ab("a: zazozon vezuvel hwuvum.")]],
      [[ab("zazozon vowurol hwuvam."), ab("zalazun vowurol hwuvum.")], [ab("a: zazozon vowurol hwuvam."), ab("a: zalazun vowurol hwuvum.")]],
      // A command with a first-mention noun is withdrawn by a don't or no longer of the same act, not of another noun.
      [[ab("yol vohel dubogal."), ab("yul vohel dubogal.")], [ab("a: yul vohel dubogal.")]],
      [[ab("yol vohel dubogal."), ab("yol huvum vohel dubogal.")], [ab("a: yol huvum vohel dubogal.")]],
      [[ab("yol vohel dubogal."), ab("yul vohel dugedel.")], [ab("a: yol vohel dubogal."), ab("a: yul vohel dugedel.")]],
      [[ab("yol vohel dubogal."), ab("yul vohel.")], [ab("a: yol vohel dubogal."), ab("a: yul vohel.")]],
      // A say before an *if* or a *before* is about the whole thought: only a say with the same condition withdraws it.
      [[ab("hwuvol zazozon vowurol thohem blarl zalazun dumewel vewal."), ab("huvum hwuvol zazozon vowurol thohem blarl zalazun dumewel vewal.")], [ab("a: huvum hwuvol zazozon vowurol thohem blarl zalazun dumewel vewal.")]],
      [[ab("hwuvol zazozon vowurol thohem blarl zohel gowobam."), ab("hwuvul zazozon vowurol thohem blarl zohel gowobam.")], [ab("a: hwuvul zazozon vowurol thohem blarl zohel gowobam.")]],
      [[ab("hwuvol zazozon vowurol thohem blarl zohel gowobam."), ab("huvum hwuvol zazozon vowurol thohem blarl zohel gowobam gul.")], [ab("a: hwuvol zazozon vowurol thohem blarl zohel gowobam."), ab("a: huvum hwuvol zazozon vowurol thohem blarl zohel gowobam gul.")]],
      [[ab("hwuvol zazozon vowurol thohem blarl zohel gowobam."), ab("hwuvul zazozon vowurol.")], [ab("a: hwuvol zazozon vowurol thohem blarl zohel gowobam."), ab("a: hwuvul zazozon vowurol.")]],
      [[ab("hwuvol zazozon dumewel velobal thohem blarl zohel gowobam."), ab("huvum hwuvol zazozon danal velobal thohem blarl zohel gowobam.")], [ab("a: hwuvol zazozon dumewel velobal thohem blarl zohel gowobam."), ab("a: huvum hwuvol zazozon danal velobal thohem blarl zohel gowobam.")]],
      [[ab("hwuvol zazozon dumewel velobal habam blarl zohel gowobam."), ab("huvum hwuvol zazozon dumewel velobal habam blarl zohel gowobam.")], [ab("a: huvum hwuvol zazozon dumewel velobal habam blarl zohel gowobam.")]],
      // A noun under a say word is part of the act, as in a command.
      [[ab("zazozon dumewel vewal hwuvum."), ab("zazozon dumewel vewal hwuvam.")], [ab("a: zazozon dumewel vewal hwuvam.")]],
      // A command is withdrawn by a later don't of the same act, not of another act.
      [[ab("yol vowurol."), ab("yul vowurol.")], [ab("a: yul vowurol.")]],
      [[ab("yol vowurol."), ab("yul vezuvel.")], [ab("a: yol vowurol."), ab("a: yul vezuvel.")]],
      [[ab("yol vowurol."), ab("yol vowurol.")], [ab("a: yol vowurol."), ab("a: yol vowurol.")]],
      // Decided by agent: only the speaker who gave the order takes it back.
      [[ab("yol vowurol."), ab("b: yul vowurol.")], [ab("a: yol vowurol."), ab("b: yul vowurol.")]],
      // Of two act words the first is the act; the second, whichever it is, takes no part (more-turn-words.md#stacked-acts).
      [[ab("yol yal vohel dohel."), ab("yul yal vohel dohel.")], [ab("a: yul yal vohel dohel.")]],
      [[ab("yol yal vohel dohel."), ab("yul vohel dohel.")], [ab("a: yul vohel dohel.")]],
      [[ab("yol vohel dohel."), ab("yul yal vohel dohel.")], [ab("a: yul yal vohel dohel.")]],
      [[ab("yul yal vohel dohel."), ab("yol vohel dohel.")], [ab("a: yol vohel dohel.")]],
      [[ab("yol yel vohel dohel."), ab("yul vohel dohel.")], [ab("a: yul vohel dohel.")]],
      [[ab("yol yul vowurol."), ab("yul yol vowurol.")], [ab("a: yul yol vowurol.")]],
      [[ab("yol yal vowurol."), ab("yol huvum vowurol.")], [ab("a: yol huvum vowurol.")]],
      [[ab("yol vowurol."), ab("yol yal huvum vowurol.")], [ab("a: yol yal huvum vowurol.")]],
      [[ab("yol yal vohel dohel."), ab("yul yal vohel dugedel.")], [ab("a: yol yal vohel dohel."), ab("a: yul yal vohel dugedel.")]],
      // A doubled act word is the same act (more-turn-words.md#doubled-act).
      [[ab("yol vowurol."), ab("yul yul vowurol.")], [ab("a: yul yul vowurol.")]],
      [[ab("yol yol vowurol."), ab("yul vowurol.")], [ab("a: yul vowurol.")]],
      // A first word that asks or states commands nothing: it withdraws nothing, and nothing withdraws it.
      [[ab("yul vowurol."), ab("yel yol vowurol.")], [ab("a: yul vowurol."), ab("a: yel yol vowurol.")]],
      [[ab("yol vowurol."), ab("yal yul vowurol.")], [ab("a: yol vowurol."), ab("a: yal yul vowurol.")]],
      [[ab("yal yol vowurol."), ab("yal huvum vowurol.")], [ab("a: yal yol vowurol."), ab("a: yal huvum vowurol.")]],
      // Another speaker's don't is a new move, stacked or not.
      [[ab("yol vohel dohel."), ab("b: yul yal vohel dohel.")], [ab("a: yol vohel dohel."), ab("b: yul yal vohel dohel.")]],
      // A command is withdrawn by the same command under no longer. Decided by agent: the reader orders the force edge
      // over `huvum`, so a command's no longer sits under its force frame.
      [[ab("yol vowurol."), ab("yol huvum vowurol.")], [ab("a: yol huvum vowurol.")]],
      [[ab("yol vowurol."), ab("yol huvum vezuvel.")], [ab("a: yol vowurol."), ab("a: yol huvum vezuvel.")]],
      [[ab("yol vowurol."), ab("yol huvur vowurol.")], [ab("a: yol vowurol."), ab("a: yol huvur vowurol.")]],
      // A withdrawal is withdrawn in turn.
      [[ab("yol vowurol."), ab("yul vowurol."), ab("yol vowurol.")], [ab("a: yol vowurol.")]],
    ];
    assert.deepEqual(
      cases.map(([turns]) => [turns, standing(...turns)]),
      cases,
    );
  });

  it("a withdrawal is withdrawn in turn, and still withdraws what came before it", () => {
    const log = buildLog([ab("zazozon vowurol hwuvam."), ab("zazozon vowurol hwuvum."), ab("zazozon vowurol hwuvam.")].map((text, at) => ({ speaker: "a", at, text })), tables);
    const report = inForceReport(log, saysOrOrders);
    assert.deepEqual(report.inForce, [log.entries[2]!.readings[0]]);
    assert.deepEqual(report.withdrawn.map((w) => [w.turn, w.byTurn, w.form]), [[0, 1, "opposite"], [1, 2, "opposite"]]);
  });

  it("every row cites an anchor", () => {
    for (const row of WITHDRAWALS) assert.ok(row.anchors.length > 0 && row.anchors.every((a) => /^[a-z-]+\.md#[a-z-]+$/.test(a)), row.key);
  });
});

describe("in force, with riders", () => {
  /** The test's riders: the restrictor frame (its occasions ride with it), the `/th/` hinge frame, and the time-hinge detail. */
  const riders: Riders = {
    frame: (f) => f.key === "lexReading:restrictor" || f.key === "overlay:clause_hinge:stance",
    detail: (d) => d.key === "overlay:clause_hinge:*:while",
  };

  type Report = { inForce: string[]; withdrawn: (string | number)[][]; unplaced: string[] };
  /** The report on the turns, each said by `a`, as `[turn, byTurn, form]` withdrawals and texts in force and unplaced. */
  function report(turns: string[], options: InForceOptions): Report {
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

  it("places each standing order, and withdraws it by the same act's don't or no longer", () => {
    const cases: [turns: string[], withRiders: boolean, report: Report][] = [
      // A standing order is in force and placed.
      [[ab("yol vowurol hual.")], true, { inForce: [ab("yol vowurol hual.")], withdrawn: [], unplaced: [] }],
      // A standing order is withdrawn by a later don't of the same act. Decided by agent: the occasions ride, so a
      // don't without them withdraws the order (open decision 1, option (a)).
      [[ab("yol vowurol hual."), ab("yul vowurol.")], true, { inForce: [ab("yul vowurol.")], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      [[ab("yol vowurol herulal hal."), ab("yul vowurol.")], true, { inForce: [ab("yul vowurol.")], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      [[ab("yol vowurol hual thohem blarl zazozon vehohel."), ab("yul vowurol.")], true, { inForce: [ab("yul vowurol.")], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      [[ab("yol vowurol herom blarl zazozon vehohel."), ab("yul vowurol.")], true, { inForce: [ab("yul vowurol.")], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      // A standing order is withdrawn by the same order under no longer. A withdrawal under no longer is itself a
      // target nothing withdraws, as for a say word.
      [[ab("yol vowurol hual."), ab("yol huvum vowurol hual.")], true, { inForce: [ab("yol huvum vowurol hual.")], withdrawn: [[0, 1, "noLonger"]], unplaced: [ab("yol huvum vowurol hual.")] }],
      [[ab("yol vowurol hual."), ab("yol huvum vezuvel hual.")], true, { inForce: [ab("yol vowurol hual."), ab("yol huvum vezuvel hual.")], withdrawn: [], unplaced: [ab("yol huvum vezuvel hual.")] }],
      // A standing order with a first-mention noun is placed, and withdrawn by a don't or no longer of the same act.
      [[ab("yol vohel dubogal hual.")], true, { inForce: [ab("yol vohel dubogal hual.")], withdrawn: [], unplaced: [] }],
      [[ab("yol vohel dubogal hual."), ab("yul vohel dubogal.")], true, { inForce: [ab("yul vohel dubogal.")], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      [[ab("yol vohel dubogal hual."), ab("yol huvum vohel dubogal.")], true, { inForce: [ab("yol huvum vohel dubogal.")], withdrawn: [[0, 1, "noLonger"]], unplaced: [ab("yol huvum vohel dubogal.")] }],
      [[ab("yol vohel dubogal hual."), ab("yul vohel dugedel.")], true, { inForce: [ab("yol vohel dubogal hual."), ab("yul vohel dugedel.")], withdrawn: [], unplaced: [] }],
      // A standing order of another act is not withdrawn.
      [[ab("yol vowurol hual."), ab("yul vezuvel.")], true, { inForce: [ab("yol vowurol hual."), ab("yul vezuvel.")], withdrawn: [], unplaced: [] }],
      [[ab("yol vowurol herulal hal."), ab("yul vezuvel.")], true, { inForce: [ab("yol vowurol herulal hal."), ab("yul vezuvel.")], withdrawn: [], unplaced: [] }],
      // Without riders, the same logs are unplaced and nothing is withdrawn.
      [[ab("yol vowurol hual."), ab("yul vowurol.")], false, { inForce: [ab("yol vowurol hual."), ab("yul vowurol.")], withdrawn: [], unplaced: [ab("yol vowurol hual.")] }],
      [[ab("yol vowurol hual."), ab("yol huvum vowurol hual.")], false, { inForce: [ab("yol vowurol hual."), ab("yol huvum vowurol hual.")], withdrawn: [], unplaced: [ab("yol vowurol hual."), ab("yol huvum vowurol hual.")] }],
      [[ab("yol vowurol herulal hal."), ab("yul vowurol.")], false, { inForce: [ab("yol vowurol herulal hal."), ab("yul vowurol.")], withdrawn: [], unplaced: [ab("yol vowurol herulal hal.")] }],
      // A command with two act words is placed; one whose first word asks or states is not, nor is a say word under one.
      [[ab("yol yal vowurol."), ab("yul yul vowurol.")], false, { inForce: [ab("yul yul vowurol.")], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      [[ab("yel yol vowurol."), ab("yal yul vowurol.")], false, { inForce: [ab("yel yol vowurol."), ab("yal yul vowurol.")], withdrawn: [], unplaced: [ab("yel yol vowurol."), ab("yal yul vowurol.")] }],
      [[ab("yul yal zazozon vowurol hwuval.")], false, { inForce: [ab("yul yal zazozon vowurol hwuval.")], withdrawn: [], unplaced: [ab("yul yal zazozon vowurol hwuval.")] }],
      // A standing order with two act words is withdrawn as one with one is.
      [[ab("yol yal vowurol hual."), ab("yul yal vowurol.")], true, { inForce: [ab("yul yal vowurol.")], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      // A reading with other frames is in force and listed as unplaced.
      [[ab("yalazun yol vowurol."), ab("yalazun yul vowurol.")], false, { inForce: [ab("yalazun yol vowurol."), ab("yalazun yul vowurol.")], withdrawn: [], unplaced: [ab("yalazun yol vowurol."), ab("yalazun yul vowurol.")] }],
    ];
    assert.deepEqual(
      cases.map(([turns, withRiders]) => [turns, withRiders, report(turns, withRiders ? { riders } : {})]),
      cases,
    );
  });
});
