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
  it("keeps each log's readings in force, less the ones a later turn withdraws", () => {
    const cases: [turns: string[], inForce: string[]][] = [
      // A grant is withdrawn by the same source's opposite answer.
      [["zazozon vowurol hwuvam.", "zazozon vowurol hwuvum."], ["a: zazozon vowurol hwuvum."]],
      [["zazozon vowurol hwuval.", "b: zazozon vowurol hwuvul."], ["b: zazozon vowurol hwuvul."]],
      [["zazozon vowurol hwuvam blalazun.", "b: zazozon vowurol hwuvum blalazun."], ["b: zazozon vowurol hwuvum blalazun."]],
      // A grant is withdrawn by the same say under no longer, not by say over phase or paused.
      [["zazozon vowurol hwuvam.", "zazozon huvum vowurol hwuvam."], ["a: zazozon huvum vowurol hwuvam."]],
      [["zazozon vowurol hwuvam.", "zazozon huvul vowurol hwuvam."], ["a: zazozon huvul vowurol hwuvam."]],
      [["zazozon vowurol hwuvam.", "zazozon vowurol hwuvam huvum."], ["a: zazozon vowurol hwuvam.", "a: zazozon vowurol hwuvam huvum."]],
      [["zazozon vowurol hwuvam.", "zazozon huvur vowurol hwuvam."], ["a: zazozon vowurol hwuvam.", "a: zazozon huvur vowurol hwuvam."]],
      // A grant from another source is not withdrawn.
      [["zazozon vowurol hwuvam.", "b: zazozon vowurol hwuvum."], ["a: zazozon vowurol hwuvam.", "b: zazozon vowurol hwuvum."]],
      [["zazozon vowurol hwuvam.", "b: zazozon huvum vowurol hwuvam."], ["a: zazozon vowurol hwuvam.", "b: zazozon huvum vowurol hwuvam."]],
      [["zazozon vowurol hwuvam blalazun.", "zazozon vowurol hwuvum blahelan."], ["a: zazozon vowurol hwuvam blalazun.", "a: zazozon vowurol hwuvum blahelan."]],
      [["zazozon vowurol hwuval.", "zazozon vowurol hwuvum."], ["a: zazozon vowurol hwuval.", "a: zazozon vowurol hwuvum."]],
      [["zazozon vowurol hwuvar.", "zazozon vowurol hwuvul."], ["a: zazozon vowurol hwuvar.", "a: zazozon vowurol hwuvul."]],
      // A grant of another act is not withdrawn.
      [["zazozon vowurol hwuvam.", "zazozon vezuvel hwuvum."], ["a: zazozon vowurol hwuvam.", "a: zazozon vezuvel hwuvum."]],
      [["zazozon vowurol hwuvam.", "zalazun vowurol hwuvum."], ["a: zazozon vowurol hwuvam.", "a: zalazun vowurol hwuvum."]],
      // A command with a first-mention noun is withdrawn by a don't or no longer of the same act, not of another noun.
      [["yol vohel dubogal.", "yul vohel dubogal."], ["a: yul vohel dubogal."]],
      [["yol vohel dubogal.", "yol huvum vohel dubogal."], ["a: yol huvum vohel dubogal."]],
      [["yol vohel dubogal.", "yul vohel dugedel."], ["a: yol vohel dubogal.", "a: yul vohel dugedel."]],
      [["yol vohel dubogal.", "yul vohel."], ["a: yol vohel dubogal.", "a: yul vohel."]],
      // A say before an *if* or a *before* is about the whole thought: only a say with the same condition withdraws it.
      [["hwuvol zazozon vowurol thohem blarl zalazun dumewel vewal.", "huvum hwuvol zazozon vowurol thohem blarl zalazun dumewel vewal."], ["a: huvum hwuvol zazozon vowurol thohem blarl zalazun dumewel vewal."]],
      [["hwuvol zazozon vowurol thohem blarl zohel gowobam.", "hwuvul zazozon vowurol thohem blarl zohel gowobam."], ["a: hwuvul zazozon vowurol thohem blarl zohel gowobam."]],
      [["hwuvol zazozon vowurol thohem blarl zohel gowobam.", "huvum hwuvol zazozon vowurol thohem blarl zohel gowobam gul."], ["a: hwuvol zazozon vowurol thohem blarl zohel gowobam.", "a: huvum hwuvol zazozon vowurol thohem blarl zohel gowobam gul."]],
      [["hwuvol zazozon vowurol thohem blarl zohel gowobam.", "hwuvul zazozon vowurol."], ["a: hwuvol zazozon vowurol thohem blarl zohel gowobam.", "a: hwuvul zazozon vowurol."]],
      [["hwuvol zazozon dumewel velobal thohem blarl zohel gowobam.", "huvum hwuvol zazozon danal velobal thohem blarl zohel gowobam."], ["a: hwuvol zazozon dumewel velobal thohem blarl zohel gowobam.", "a: huvum hwuvol zazozon danal velobal thohem blarl zohel gowobam."]],
      [["hwuvol zazozon dumewel velobal habam blarl zohel gowobam.", "huvum hwuvol zazozon dumewel velobal habam blarl zohel gowobam."], ["a: huvum hwuvol zazozon dumewel velobal habam blarl zohel gowobam."]],
      // A noun under a say word is part of the act, as in a command.
      [["zazozon dumewel vewal hwuvum.", "zazozon dumewel vewal hwuvam."], ["a: zazozon dumewel vewal hwuvam."]],
      // A command is withdrawn by a later don't of the same act, not of another act.
      [["yol vowurol.", "yul vowurol."], ["a: yul vowurol."]],
      [["yol vowurol.", "yul vezuvel."], ["a: yol vowurol.", "a: yul vezuvel."]],
      [["yol vowurol.", "yol vowurol."], ["a: yol vowurol.", "a: yol vowurol."]],
      // Decided by agent: only the speaker who gave the order takes it back.
      [["yol vowurol.", "b: yul vowurol."], ["a: yol vowurol.", "b: yul vowurol."]],
      // Of two act words the first is the act; the second, whichever it is, takes no part (more-turn-words.md#stacked-acts).
      [["yol yal vohel dohel.", "yul yal vohel dohel."], ["a: yul yal vohel dohel."]],
      [["yol yal vohel dohel.", "yul vohel dohel."], ["a: yul vohel dohel."]],
      [["yol vohel dohel.", "yul yal vohel dohel."], ["a: yul yal vohel dohel."]],
      [["yul yal vohel dohel.", "yol vohel dohel."], ["a: yol vohel dohel."]],
      [["yol yel vohel dohel.", "yul vohel dohel."], ["a: yul vohel dohel."]],
      [["yol yul vowurol.", "yul yol vowurol."], ["a: yul yol vowurol."]],
      [["yol yal vowurol.", "yol huvum vowurol."], ["a: yol huvum vowurol."]],
      [["yol vowurol.", "yol yal huvum vowurol."], ["a: yol yal huvum vowurol."]],
      [["yol yal vohel dohel.", "yul yal vohel dugedel."], ["a: yol yal vohel dohel.", "a: yul yal vohel dugedel."]],
      // A doubled act word is the same act (more-turn-words.md#doubled-act).
      [["yol vowurol.", "yul yul vowurol."], ["a: yul yul vowurol."]],
      [["yol yol vowurol.", "yul vowurol."], ["a: yul vowurol."]],
      // A first word that asks or states commands nothing: it withdraws nothing, and nothing withdraws it.
      [["yul vowurol.", "yel yol vowurol."], ["a: yul vowurol.", "a: yel yol vowurol."]],
      [["yol vowurol.", "yal yul vowurol."], ["a: yol vowurol.", "a: yal yul vowurol."]],
      [["yal yol vowurol.", "yal huvum vowurol."], ["a: yal yol vowurol.", "a: yal huvum vowurol."]],
      // Another speaker's don't is a new move, stacked or not.
      [["yol vohel dohel.", "b: yul yal vohel dohel."], ["a: yol vohel dohel.", "b: yul yal vohel dohel."]],
      // A command is withdrawn by the same command under no longer. Decided by agent: the reader orders the force edge
      // over `huvum`, so a command's no longer sits under its force frame.
      [["yol vowurol.", "yol huvum vowurol."], ["a: yol huvum vowurol."]],
      [["yol vowurol.", "yol huvum vezuvel."], ["a: yol vowurol.", "a: yol huvum vezuvel."]],
      [["yol vowurol.", "yol huvur vowurol."], ["a: yol vowurol.", "a: yol huvur vowurol."]],
      // A withdrawal is withdrawn in turn.
      [["yol vowurol.", "yul vowurol.", "yol vowurol."], ["a: yol vowurol."]],
    ];
    assert.deepEqual(
      cases.map(([turns]) => [turns, standing(...turns)]),
      cases,
    );
  });

  it("a withdrawal is withdrawn in turn, and still withdraws what came before it", () => {
    const log = buildLog(["zazozon vowurol hwuvam.", "zazozon vowurol hwuvum.", "zazozon vowurol hwuvam."].map((text, at) => ({ speaker: "a", at, text })), tables);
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
      [["yol vowurol hual."], true, { inForce: ["yol vowurol hual."], withdrawn: [], unplaced: [] }],
      // A standing order is withdrawn by a later don't of the same act. Decided by agent: the occasions ride, so a
      // don't without them withdraws the order (open decision 1, option (a)).
      [["yol vowurol hual.", "yul vowurol."], true, { inForce: ["yul vowurol."], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      [["yol vowurol herulal hal.", "yul vowurol."], true, { inForce: ["yul vowurol."], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      [["yol vowurol hual thohem blarl zazozon vehohel.", "yul vowurol."], true, { inForce: ["yul vowurol."], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      [["yol vowurol herom blarl zazozon vehohel.", "yul vowurol."], true, { inForce: ["yul vowurol."], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      // A standing order is withdrawn by the same order under no longer. A withdrawal under no longer is itself a
      // target nothing withdraws, as for a say word.
      [["yol vowurol hual.", "yol huvum vowurol hual."], true, { inForce: ["yol huvum vowurol hual."], withdrawn: [[0, 1, "noLonger"]], unplaced: ["yol huvum vowurol hual."] }],
      [["yol vowurol hual.", "yol huvum vezuvel hual."], true, { inForce: ["yol vowurol hual.", "yol huvum vezuvel hual."], withdrawn: [], unplaced: ["yol huvum vezuvel hual."] }],
      // A standing order with a first-mention noun is placed, and withdrawn by a don't or no longer of the same act.
      [["yol vohel dubogal hual."], true, { inForce: ["yol vohel dubogal hual."], withdrawn: [], unplaced: [] }],
      [["yol vohel dubogal hual.", "yul vohel dubogal."], true, { inForce: ["yul vohel dubogal."], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      [["yol vohel dubogal hual.", "yol huvum vohel dubogal."], true, { inForce: ["yol huvum vohel dubogal."], withdrawn: [[0, 1, "noLonger"]], unplaced: ["yol huvum vohel dubogal."] }],
      [["yol vohel dubogal hual.", "yul vohel dugedel."], true, { inForce: ["yol vohel dubogal hual.", "yul vohel dugedel."], withdrawn: [], unplaced: [] }],
      // A standing order of another act is not withdrawn.
      [["yol vowurol hual.", "yul vezuvel."], true, { inForce: ["yol vowurol hual.", "yul vezuvel."], withdrawn: [], unplaced: [] }],
      [["yol vowurol herulal hal.", "yul vezuvel."], true, { inForce: ["yol vowurol herulal hal.", "yul vezuvel."], withdrawn: [], unplaced: [] }],
      // Without riders, the same logs are unplaced and nothing is withdrawn.
      [["yol vowurol hual.", "yul vowurol."], false, { inForce: ["yol vowurol hual.", "yul vowurol."], withdrawn: [], unplaced: ["yol vowurol hual."] }],
      [["yol vowurol hual.", "yol huvum vowurol hual."], false, { inForce: ["yol vowurol hual.", "yol huvum vowurol hual."], withdrawn: [], unplaced: ["yol vowurol hual.", "yol huvum vowurol hual."] }],
      [["yol vowurol herulal hal.", "yul vowurol."], false, { inForce: ["yol vowurol herulal hal.", "yul vowurol."], withdrawn: [], unplaced: ["yol vowurol herulal hal."] }],
      // A command with two act words is placed; one whose first word asks or states is not, nor is a say word under one.
      [["yol yal vowurol.", "yul yul vowurol."], false, { inForce: ["yul yul vowurol."], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      [["yel yol vowurol.", "yal yul vowurol."], false, { inForce: ["yel yol vowurol.", "yal yul vowurol."], withdrawn: [], unplaced: ["yel yol vowurol.", "yal yul vowurol."] }],
      [["yul yal zazozon vowurol hwuval."], false, { inForce: ["yul yal zazozon vowurol hwuval."], withdrawn: [], unplaced: ["yul yal zazozon vowurol hwuval."] }],
      // A standing order with two act words is withdrawn as one with one is.
      [["yol yal vowurol hual.", "yul yal vowurol."], true, { inForce: ["yul yal vowurol."], withdrawn: [[0, 1, "opposite"]], unplaced: [] }],
      // A reading with other frames is in force and listed as unplaced.
      [["yalazun yol vowurol.", "yalazun yul vowurol."], false, { inForce: ["yalazun yol vowurol.", "yalazun yul vowurol."], withdrawn: [], unplaced: ["yalazun yol vowurol.", "yalazun yul vowurol."] }],
    ];
    assert.deepEqual(
      cases.map(([turns, withRiders]) => [turns, withRiders, report(turns, withRiders ? { riders } : {})]),
      cases,
    );
  });
});
