import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import type { SavedCandidates } from "./audit.js";
import { BuildRefusal, buildQueue, buildSearched, differenceVerdict, estimateBuilds, readBuildCosts, recordBuildCost, runStructuralBuilds, STRUCTURAL_BUILD_PRIOR_USD, STRUCTURAL_CANDIDATE, structuralOracle, type Scorer, type Shell } from "./build-run.js";
import type { Terms } from "./cost.js";
import type { OracleReport } from "./oracle.js";
import { OverCapError, SPENDING_CAP_USD } from "./spending.js";

const terms = (exceptions: number): Terms => ({ exceptions, rules: 1, inventory: 1, speaker: 1, listener: 0, singability: 0 }) as Terms;
const score: Scorer = () => ({ before: terms(2), after: terms(1), verdict: { verdict: "improvement", term: "exceptions", by: -1 }, robust: true });
const rec = (id: string) => ({ id, pass: "slots" as const, family: "knowing", rank: "improvement" as const, text: `move ${id}`, before: terms(2), after: terms(1), candidate: { name: id, trade: { s: { j: "x" } } } });
const saved: SavedCandidates = {
  ranking: ["a", "b", "c", "d"].map(rec),
  structural: [{ id: "structural-1", item: { family: "knowing", title: "merge", move: "merge two paradigms", why: "fewer rows", lowers: ["rules"] } }],
};
const dir = () => mkdtempSync(join(tmpdir(), "build-run-"));

describe("build-run", () => {
  it("takes the top N of the saved audit, three searched by default, and refuses a structural call with no N", () => {
    assert.deepEqual(buildQueue(saved, { structural: false }).map((i) => i.id), ["a", "b", "c"]);
    assert.deepEqual(buildQueue(saved, { structural: false, n: 1 }).map((i) => [i.id, i.kind, i.route]), [["a", "searched", "audit, slots pass: improvement"]]);
    assert.equal(buildQueue(saved, { structural: true, n: 5 })[0]!.kind, "structural");
    assert.throws(() => buildQueue(saved, { structural: true }), BuildRefusal);
    assert.throws(() => buildQueue(undefined, { structural: false }), /no audit has saved/);
    assert.throws(() => buildQueue({ ...saved, structural: [] }, { structural: true, n: 1 }), /no structural proposal/);
  });

  it("estimates from the prior until a build records its cost, then from the mean", () => {
    const path = join(dir(), "costs.json");
    assert.equal(estimateBuilds(2, readBuildCosts(path)).usd, 2 * STRUCTURAL_BUILD_PRIOR_USD);
    recordBuildCost({ id: "x", usd: 4, at: "2026-12-20" }, path);
    recordBuildCost({ id: "y", usd: 6, at: "2026-12-20" }, path);
    assert.equal(estimateBuilds(3, readBuildCosts(path)).usd, 15);
  });

  it("gives each engine-diff difference its verdict, a declared one apart from the failures", () => {
    assert.equal(differenceVerdict("parse: reject to accept"), "gained");
    assert.equal(differenceVerdict("parse: accept to reject"), "lost");
    assert.equal(differenceVerdict("read: added"), "gained");
    assert.equal(differenceVerdict("parse: gloss changed"), "changed");
    const log = "parse: gloss changed | ka ba | accept a -> accept b\nparse: reject to accept | ka zo | reject x -> accept y\n";
    const declared = structuralOracle(log, { name: "c", declare: [{ verdict: "changed", text: "ka ba" }], rows: { add: [{ file: "f", row: { accept: ["ka zo"] } as never }] } });
    assert.deepEqual([declared.passes, declared.declared, declared.counts.changed, declared.counts.gained], [true, 2, 1, 1]);
    const undeclared = structuralOracle(log, { name: "c" }, { code: 1, out: "oracle: c fails" });
    assert.equal(undeclared.passes, false);
    assert.equal(undeclared.failures.length, 2 + 2);
  });

  it("builds a searched move in process, with the oracle's counts and the scorer's terms", async () => {
    const report: OracleReport = { candidate: "a", skipped: 1, splits: [], judged: [{ source: "parse", text: "t", respelled: "u", verdict: "same", expected: "e", got: "e", declared: false }] };
    const r = await buildSearched(buildQueue(saved, { structural: false, n: 1 })[0]!, { judge: async () => report, score, now: () => new Date(0) });
    assert.deepEqual([r.kind, r.oracle.passes, r.oracle.counts.same, r.oracle.skipped, r.robust], ["searched", true, 1, 1, true]);
  });

  it("guards the structural estimate before any worker, and records each build's real cost", async () => {
    const root = dir();
    const costsPath = join(root, "costs.json");
    const wt = join(root, "wt");
    let workers = 0;
    const shell: Shell = (cwd, command, args) => {
      if (command === "git") return { code: 0, out: args[0] === "rev-parse" ? "unit/build-structural-1\n" : "" };
      assert.notEqual(args[0], "commit");
      mkdirSync(join(cwd, "tmp/logs"), { recursive: true });
      writeFileSync(join(cwd, "tmp/logs/engine-diff.txt"), "");
      return { code: 0, out: "0 differences" };
    };
    const worker = async (cwd: string) => {
      workers += 1;
      mkdirSync(join(cwd, "tmp/out/design-search"), { recursive: true });
      writeFileSync(join(cwd, STRUCTURAL_CANDIDATE), JSON.stringify({ name: "structural-1" }));
      return { cost: 3.5 };
    };
    const items = buildQueue(saved, { structural: true, n: 1 });
    const many = Array.from({ length: Math.ceil(SPENDING_CAP_USD / STRUCTURAL_BUILD_PRIOR_USD) + 1 }, () => items[0]!);
    await assert.rejects(runStructuralBuilds(many, { worktree: () => wt, worker, shell, score, overCap: false, log: () => {}, costsPath }), OverCapError);
    assert.equal(workers, 0);
    const [r] = await runStructuralBuilds(items, { worktree: () => wt, worker, shell, score, overCap: false, log: () => {}, costsPath });
    assert.deepEqual([workers, r!.oracle.passes, r!.worktree!.branch, r!.cost!.spentUsd], [1, true, "unit/build-structural-1", 3.5]);
    assert.deepEqual(readBuildCosts(costsPath).map((c) => c.usd), [3.5]);
  });
});
