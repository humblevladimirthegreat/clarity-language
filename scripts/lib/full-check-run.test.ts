import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { CHECKS, runOnly, runTrade } from "../full-check.ts";
import { blameCases, blameLines } from "./full-check-blame.ts";
import type { Passes } from "../../.runner/node_modules/story-runner/src/exports/passes.ts";
import { passesAfter, readPasses } from "./full-check-passes.ts";
import { type CheckResult, failuresOf, type FullCheck, type Ran, resultLine, RESULTS_REL, runChecks, type Tree, withResult, writeResults } from "./full-check-run.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/full-check.ts";

const MAIN = "a".repeat(40);
const CODE = { head: MAIN, main: MAIN, differs: [] };
const ended = (code: number | null, out: string, signal: NodeJS.Signals | null = null): Ran => ({ code, signal, stdout: out, out });
/** A checkout whose every command ends as `ran`. */
const at: Tree["at"] = () => assert.fail("no check here asks for another checkout");
const treeOf = (ran: Ran): Tree => ({ root: "/none", at, npm: async () => ran });
/** A check that reads each line `bad X` of its command's output as a failure. */
const check = (name: string): FullCheck => ({
  name,
  finds: "",
  runs: name,
  run: async (tree) => {
    const ran = await tree.npm([name]);
    return { failures: failuresOf(ran, /^done$/m, () => [...ran.out.matchAll(/^bad (.*)$/gm)].map(([line, one]) => ({ case: one!, text: line }))) };
  },
});
/** Runs one check a command's end, with a clock that gives each check 90 s; `memory` says which get it. */
async function run(ends: Record<string, Ran>, memory: (name: string) => boolean = () => true): Promise<CheckResult[]> {
  let now = 0;
  const deps = { memory: async (name: string) => memory(name), now: () => (now += 90_000), code: () => CODE };
  return runChecks(Object.keys(ends).map(check), ({ name }) => treeOf(ends[name]!), deps, () => {});
}
const result = (name: string, verdict: CheckResult["verdict"], more: Partial<CheckResult> = {}): CheckResult => ({ name, verdict, seconds: 1, at: "2026-12-25T10:00:00.000Z", failures: [], code: CODE, ...more });

describe("full-check: a run", () => {
  it("carries on past a check that fails or does not finish, and says how each ended", async () => {
    const results = await run({ bad: ended(1, "bad x\nbad y\ndone\n"), crash: ended(134, "bad x\nFATAL ERROR: heap\n    at frame\n"), killed: ended(null, "", "SIGKILL"), memory: ended(69, "gave up\n"), good: ended(0, "done\n") });
    assert.deepEqual(results.map(resultLine), [
      "bad: failed, 2 failure(s) (2 min)",
      "crash: not run (2 min); it exited 134; its last line: FATAL ERROR: heap",
      "killed: not run (2 min); it was killed by SIGKILL and printed nothing",
      "memory: not run (2 min); it gave up waiting for memory",
      "good: passed (2 min)",
    ]);
  });

  it("reports as not run a check that never got its memory, one that stopped short with exit 1, and one whose exit and output disagree", async () => {
    const results = await run({ waits: ended(0, "done\n"), short: ended(1, "bad x\n"), silent: ended(1, "done\n") }, (name) => name !== "waits");
    assert.deepEqual(results.map(({ verdict, note }) => [verdict, note]), [
      ["not run", "the machine did not have the memory it needs"],
      ["not run", "it exited 1; its last line: bad x"],
      ["not run", "it exited 1, but its output names 0 failure(s)"],
    ]);
  });

  it("puts a check run alone in place of its last result, in the table's order", () => {
    const kept = [result("a", "passed"), result("b", "not run"), result("c", "failed")];
    assert.deepEqual(withResult(kept, result("b", "passed"), ["a", "b", "c"]).map(({ name, verdict }) => `${name} ${verdict}`), ["a passed", "b passed", "c failed"]);
  });
});

describe("full-check --only", () => {
  it("asks for the file alone, exits by the verdict, and leaves the kept results as they were", async (t) => {
    t.mock.method(console, "log", () => {});
    const root = mkdtempSync(join(tmpdir(), "full-check-only-"));
    try {
      writeResults(root, [result("read-records", "failed")]);
      const kept = readFileSync(join(root, RESULTS_REL), "utf8");
      const asked: unknown[] = [];
      const only = (failures: CheckResult["failures"]) =>
        runOnly("a.ts", { root, at, npm: async () => ended(0, "") }, { memory: async () => true, now: () => 0, code: () => CODE }, async (_tree, cases, _list, file) => (asked.push([cases, file]), { failures }));
      assert.deepEqual([await only([]), await only([{ case: "x", text: "x" }])], [0, 1]);
      assert.deepEqual(asked, [[undefined, "a.ts"], [undefined, "a.ts"]]);
      assert.equal(readFileSync(join(root, RESULTS_REL), "utf8"), kept);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("full-check --trade", () => {
  it("makes the named trade alone, and exits by the verdict", async (t) => {
    t.mock.method(console, "log", () => {});
    const made: unknown[] = [];
    const trade = (failures: CheckResult["failures"]) =>
      runTrade("endings", { root: "/r", at, npm: async () => ended(0, "") }, { memory: async () => true, now: () => 0, code: () => CODE }, async (_tree, cases, _scratch, trades) => (made.push([cases, trades!.map(({ name }) => name)]), { failures }));
    assert.deepEqual([await trade([]), await trade([{ case: "x", text: "x" }])], [0, 1]);
    assert.deepEqual(made, [[undefined, ["endings"]], [undefined, ["endings"]]]);
  });
});

describe("full-check --save-passes", () => {
  const before: Passes = { a: { commit: "old", date: "2026-12-01" }, b: { commit: "old", date: "2026-12-01" }, c: { commit: "old", date: "2026-12-01" } };
  const names = ["a", "b", "c"];

  it("records what passed, and leaves the pass of a check that failed, crashed or got no memory as it was", async () => {
    const [a, b, c] = await run({ a: ended(0, "done\n"), b: ended(134, "FATAL ERROR: heap\n"), c: ended(0, "done\n") }, (name) => name !== "c");
    assert.deepEqual(passesAfter(before, [a!, b!, c!], () => [], names), { passes: { ...before, a: { commit: MAIN, date: "1970-01-01" } }, saved: ["a"] });
    assert.deepEqual(passesAfter(before, [result("a", "failed")], () => [], names), { passes: before, saved: [] });
  });

  it("gives each check of the command an entry in its order, null for one that never passed, and drops a check it no longer has", () => {
    const after = passesAfter({ gone: null, b: null }, [result("c", "passed")], () => [], names);
    assert.equal(JSON.stringify(after), JSON.stringify({ passes: { a: null, b: null, c: { commit: MAIN, date: "2026-12-25" } }, saved: ["c"] }));
  });

  it("keeps an entry in the repo's file for each check of the command, so that one with no pass shows", () => {
    assert.deepEqual(Object.keys(readPasses(REPO_ROOT)), CHECKS.map(({ name }) => name));
  });

  it("refuses a tree whose code differs from the commit of main, when the check ran or now, and takes one that differs in its plans", () => {
    const { code, fork } = replay(SCENES, "codeChanged").result;
    assert.deepEqual({ main: code.main, differs: code.differs }, { main: fork, differs: ["src/a.ts", "src/b.ts", "src/d.ts"] });
    assert.deepEqual(passesAfter(before, [result("a", "passed", { code })], () => [], names), { refused: `a ran on code that is not ${fork.slice(0, 12)}'s, the commit of main it would record: src/a.ts, src/b.ts, src/d.ts` });
    assert.deepEqual(passesAfter(before, [result("a", "passed")], () => code.differs, names), { refused: `this checkout's code is not ${MAIN.slice(0, 12)}'s, the commit of main a would record: src/a.ts, src/b.ts, src/d.ts` });
    const plans = replay(SCENES, "plansOnly").result;
    assert.deepEqual({ main: plans.code.main, differs: plans.code.differs }, { main: plans.fork, differs: [] });
  });
});

describe("full-check --blame", () => {
  /** Commits `0` (the last pass) to `6`, and the commit each case first fails on. */
  const commits = ["0", "1", "2", "3", "4", "5", "6"];
  const since: Record<string, number> = { early: 2, late: 5, twin: 5, always: 0, luck: 99 };
  const search = async () => {
    const tried: string[] = [];
    const found = await blameCases(Object.keys(since), commits, async (commit, cases) => {
      tried.push(`${commit}: ${cases.join(" ")}`);
      return new Set(cases.filter((one) => Number(commit) >= since[one]!));
    });
    return { tried, found };
  };

  it("names the first merge each case fails on, and says which failed at the last pass too and which do not fail again", async () => {
    const { tried, found } = await search();
    assert.deepEqual(found, { broke: [{ commit: "2", cases: ["early"] }, { commit: "5", cases: ["late", "twin"] }], old: ["always"], gone: ["luck"] });
    // Only the cases still open are tried, and each half of the range once.
    assert.deepEqual(tried, ["6: early late twin always luck", "0: early late twin always", "3: early late twin", "1: early", "2: early", "4: late twin", "5: late twin"]);
    assert.deepEqual(blameLines("laws", found, "0", (commit) => `c${commit} subject`), [
      "laws: 1 case(s) first fail at c2 subject",
      "  early",
      "laws: 2 case(s) first fail at c5 subject",
      "  late",
      "  twin",
      "laws: 1 case(s) not new: they fail at the last pass too, c0 subject, so the check or the case was added since",
      "  always",
      "laws: 1 case(s) do not fail again on the commit of the last run",
      "  luck",
    ]);
  });

  it("calls every case that fails again not new when no commit came after the pass", async () => {
    assert.deepEqual(await blameCases(["x"], ["0"], async () => new Set(["x"])), { broke: [], old: ["x"], gone: [] });
  });

  it("goes over the merges and commits main took, not the commits of a merged branch, and refuses a commit without the pass", () => {
    assert.deepEqual(replay(SCENES, "merges").result, { subjects: ["start", "s: merge run/s", "main: direct"], elsewhere: undefined });
  });
});
