import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { before, describe, it } from "node:test";

import { call } from "../../../src/interpret/solve-clingo.js";
import type { CallResult } from "../models/adapters/claude-cli.js";
import { auditLines, compareSaved, exceptionRecommendations, rankRecommendations, readCandidates, recommendationId, runAudit, slotRecommendations, type AuditReport, type Recommendation } from "./audit.js";
import { writeBuild, type BuildRecord } from "./build-record.js";
import type { Cost, Terms } from "./cost.js";
import type { CountedException, ExceptionsResult } from "./exceptions.js";
import type { Found, MovesResult, Ranked } from "./moves.js";
import { proposalLine } from "./structural.js";

// Start the Clingo solver once, as the shard's setup (docs/meta/testing.md#test-hooks), not in the first audit.
before(() => call("a.", 1, []));

const ranked = (t: Partial<Ranked>): Ranked => ({ exceptions: 10, rules: 10, inventory: 10, speaker: 100, ...t });
const terms = (t: Partial<Terms>): Terms => ({ exceptions: 10, rules: 10, inventory: 10, speaker: 100, listener: 0, singability: 0, ...t });
const rec = (id: string, rank: Recommendation["rank"], after: Partial<Ranked>): Recommendation => ({ id, pass: "slots", family: "knowing", rank, text: id, before: ranked({}), after: ranked(after) });
const found = (move: string): Found => ({ move, kind: "swap", name: `cell swap: ${move}`, candidate: { name: move }, before: ranked({}), after: ranked({ exceptions: 9 }) });
const moves = (family: string, f: Partial<MovesResult>): MovesResult => ({ families: [family], base: ranked({}), improvements: [], trades: [], notRobust: [], blocked: [], fills: [], refused: [], notes: [], ...f });
const exception = (key: string, closed?: CountedException["closed"]): CountedException => ({ family: "knowing", kind: "listed", key, what: `listed ${key}`, ...(closed ? { closed } : {}) });

const report = (r: Partial<AuditReport>): AuditReport => ({
  agreement: "backtest: 4 of 5 measurable entries agree; left out: 1 aims, 2 not encodable",
  note: "rates",
  audited: ["knowing"],
  skipped: [],
  ranking: [],
  costs: [{ name: "knowing", searchable: true, terms: terms({ exceptions: 3 }) } as Cost, { name: "hooks", searchable: true, terms: terms({ exceptions: 5 }) } as Cost],
  holes: [],
  holesBelow: 0,
  gaps: [],
  gapNotes: [],
  kept: [],
  unchanged: [],
  refused: { slots: 0, exceptions: 0 },
  ...r,
});

describe("design-search audit", () => {
  it("gives each recommendation an id from its pass and key, the same each time", () => {
    const id = recommendationId("slots", "swap(a,b,c)");
    assert.match(id, /^slots-[0-9a-f]{8}$/);
    assert.equal(recommendationId("slots", "swap(a,b,c)"), id);
    assert.notEqual(recommendationId("holes", "swap(a,b,c)"), id);
  });

  it("ranks improvements by the highest term each lowers and by how much, then trades, moves not robust and blocked", () => {
    const list = [rec("d", "blocked", { exceptions: 8 }), rec("c", "trade", { exceptions: 11, speaker: 90 }), rec("b2", "improvement", { rules: 9 }), rec("a", "not robust", { exceptions: 9 }), rec("b1", "improvement", { exceptions: 9 }), rec("b0", "improvement", { exceptions: 8 }), rec("t", "trade", { exceptions: 11, inventory: 9 })];
    assert.deepEqual(
      rankRecommendations(list).map((r) => r.id),
      ["b0", "b1", "b2", "t", "c", "a", "d"],
    );
  });

  it("lists a move two families find once, and a blocked exception change as blocked", () => {
    const slots = slotRecommendations([moves("knowing", { improvements: [found("m1")], blocked: [{ ...found("m2"), why: ["pin: x"] }] }), moves("hooks", { improvements: [found("m1")] })]);
    assert.deepEqual(
      slots.map((r) => [r.family, r.rank]),
      [["knowing", "improvement"], ["knowing", "blocked"]],
    );
    const change = (blocked?: string[]): ExceptionsResult["changes"][number] => ({ exception: exception("k"), change: "allow", text: "remove it", before: terms({}), after: terms({ exceptions: 9 }), ...(blocked ? { blocked } : {}) });
    const r: ExceptionsResult = { changes: [change(), { ...change(["closed cell"]), change: "move" }], kept: [], refused: [], unchanged: [] };
    assert.deepEqual(
      exceptionRecommendations(r).map((x) => [x.rank, x.pass]),
      [["improvement", "exceptions"], ["blocked", "exceptions"]],
    );
  });

  it("compares a run with the last run that recommended otherwise, so a repeat run marks the same", () => {
    const first = compareSaved(undefined, "all", ["a", "b"]);
    assert.equal(first.against, undefined);
    const again = compareSaved(first.next, "all", ["b", "a"]);
    assert.equal(again.against, undefined);
    const changed = compareSaved(again.next, "all", ["a", "c"]);
    assert.deepEqual(changed.against, ["a", "b"]);
    const repeat = compareSaved(changed.next, "all", ["a", "c"]);
    assert.deepEqual(repeat.against, ["a", "b"]);
    assert.equal(compareSaved(repeat.next, "knowing", ["a"]).against, undefined);
  });

  it("opens with the backtest's agreement, marks what is new, ranks the families by each learner term, and names what it skipped", () => {
    const lines = auditLines(
      report({
        ranking: [rec("slots-00000001", "improvement", { exceptions: 9 }), rec("slots-00000002", "improvement", { rules: 9 })],
        against: ["slots-00000001"],
        skipped: [{ family: "joins", why: "no job suffix" }],
        kept: [exception("k", { row: "r", decision: "D-1" })],
        structural: [{ id: "structural-00000003", item: { family: "knowing", title: "merge", move: "merge two", why: "fewer rows", lowers: ["rules"] } }],
      }),
    );
    assert.match(lines[0]!, /^backtest: 4 of 5/);
    assert.ok(lines.includes("  slots-00000001 knowing: slots-00000001; exceptions -1"));
    assert.ok(lines.includes("  new slots-00000002 knowing: slots-00000002; rules -1"));
    assert.ok(lines.includes("  exceptions: hooks 5, knowing 3"));
    assert.ok(lines.includes("  kept k: row r is closed by D-1; it costs 1 exception"));
    assert.ok(lines.some((l) => l.startsWith("  structural-00000003 unverified structural move on knowing")));
    assert.deepEqual(lines.slice(-2), ["not searchable:", "  joins: no job suffix"]);
  });

  it("audits a family twice to the same report, asking a model only with --structural", async () => {
    const dir = mkdtempSync(join(tmpdir(), "audit-"));
    const savePath = join(dir, "audit.json");
    const candidatesPath = join(dir, "candidates.json");
    const buildsDir = join(dir, "builds");
    const state = mkdtempSync(join(tmpdir(), "audit-state-"));
    const first = auditLines(await runAudit({ families: ["knowing"], savePath, state, candidatesPath, buildsDir }));
    const second = auditLines(await runAudit({ families: ["knowing"], savePath, state, candidatesPath, buildsDir }));
    assert.deepEqual(second, first);
    assert.match(first[0]!, /^backtest: /);
    assert.ok(first.some((l) => /^ {2}exceptions-[0-9a-f]{8} knowing: allow /.test(l)));
    assert.ok(!first.some((l) => l.startsWith("structural:")));
    assert.deepEqual(Object.keys(JSON.parse(readFileSync(savePath, "utf8")).scopes), ["knowing"]);
    const recorded = JSON.parse(readFileSync(new URL("./structural-reply.json", import.meta.url), "utf8")) as CallResult;
    let calls = 0;
    const paid = await runAudit({ families: ["knowing"], savePath, state, candidatesPath, buildsDir, structural: { call: async () => (calls++, recorded), overCap: false, log: () => {} } });
    assert.equal(calls, 1);
    assert.ok(auditLines(paid).some((l) => / unverified structural move on knowing/.test(l)));
    const proposal = paid.structural![0]!.id;
    assert.equal(readCandidates(candidatesPath)!.structural[0]!.id, proposal);
    assert.ok(readCandidates(candidatesPath)!.ranking.every((x) => x.rank !== "blocked" && x.candidate));
    writeBuild({ id: proposal, oracle: { passes: true } } as BuildRecord, buildsDir);
    const built = await runAudit({ families: ["knowing"], savePath, state, candidatesPath, buildsDir, structural: { call: async () => recorded, overCap: false, log: () => {} } });
    assert.ok(auditLines(built).some((l) => l === `  ${proposal} ${proposalLine(built.structural![0]!.item, true)}`));
    await runAudit({ families: ["knowing"], savePath, state, candidatesPath, buildsDir });
    assert.equal(readCandidates(candidatesPath)!.structural[0]!.id, proposal, "an unpaid run keeps the last structural proposals");
  });
});
