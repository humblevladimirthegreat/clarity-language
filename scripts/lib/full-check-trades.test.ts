import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { NotRun, type Ran, type Tree } from "./full-check-run.ts";
import { formTrades, retieFailures, reviewCount, type Scratch, staleSections, tradeGaps, traded, type Trade, TRADES, uncompared } from "./full-check-trades.ts";

const root = mkdtempSync(join(tmpdir(), "full-check-trades-"));
after(() => rmSync(root, { recursive: true, force: true }));

/** What the retie prints once it wrote, with the steps it left. */
const wrote = (...left: string[]) => ["a.test.ts:3  review  `one`  (why)", "b.md:4  review  `two`  (why)", "The respelled files are written. Left to run, in order, each once what stopped it is fixed:", ...left.map((step) => `  ${step}`), "Then npm run build."].join("\n");
const STAMPS = ["npm run grammar-rows -- --render --write  (first read each section)", "npm run grammar-rows -- --check  (first have a reader compare)"];

describe("full-check form-trades: what a trade's commands print", () => {
  it("trades two members' spellings by their jobs, in each form table it names", () => {
    for (const { file, jobs } of TRADES) {
      const source = readFileSync(join(REPO_ROOT, file), "utf8");
      const once = traded(source, jobs);
      assert.notEqual(once, source);
      assert.equal(traded(once, jobs), source);
    }
    assert.equal(traded('{ job: "a", form: "x" }, { job: "b", form: "yy" }', ["b", "a"]), '{ job: "a", form: "yy" }, { job: "b", form: "x" }');
    assert.throws(() => traded('{ job: "a", form: "x" }', ["a", "b"]), /its member b in 0 places/);
  });

  it("takes a blocking line and a step that failed as the retie's failures, and not the two steps that wait for stamps", () => {
    assert.deepEqual(retieFailures(wrote(...STAMPS)), []);
    assert.deepEqual(retieFailures(wrote("npm run page-readers -- --write", ...STAMPS)).map((one) => one.case), ["retie-docs: npm run page-readers -- --write"]);
    assert.deepEqual(retieFailures("docs/x.md:7  blocking  `one`  (taken)\nNot written: 1 blocking").map((one) => one.case), ["retie-docs: docs/x.md: `one`  (taken)"]);
  });

  it("reads the sections and the claims to stamp, and counts the lines to review", () => {
    assert.deepEqual(staleSections("x\nconfirm (2): npm run grammar-rows -- --confirm a.md#b c.md#d\ny"), ["a.md#b", "c.md#d"]);
    assert.deepEqual(staleSections("grammar-rows --render: 3 block(s)"), []);
    const lines = ['  group:g: "These words…" is not compared as it stands', '  a.md#b: "One: two.…" is not compared as it stands', '  a.md#b: the stamp of "One.…" is of what is no longer there', "  a.md#c [cite] is wrong"];
    assert.deepEqual(uncompared(lines.join("\n")), ["group:g", "a.md#b"]);
    assert.deepEqual(reviewCount(wrote()), { all: 2, tests: 1 });
  });

  it("leaves out what a trade lists as its own, and fails on a listed one that a whole build did not show", () => {
    const trade: Trade = { name: "t", file: "", jobs: ["a", "b"], own: [{ case: "test | one", why: "" }, { case: "test | gone", why: "" }] };
    const failures = ["test | one", "test | two"].map((id) => ({ case: id, text: id }));
    const idle = "t: listed as the trade's own, but it does not fail: test | gone";
    assert.deepEqual(tradeGaps(trade, failures, true).map((one) => one.case), ["t: test | two", idle]);
    assert.deepEqual(tradeGaps(trade, failures, false), [{ case: "t: test | two", text: "t: test | two", named: { by: "trade", values: ["t"] } }]);
  });
});

describe("full-check form-trades: the run", () => {
  const TABLE = '{ job: "a", form: "x" }, { job: "b", form: "y" }';
  const trades: Trade[] = ["one", "two"].map((name) => ({ name, file: "table.ts", jobs: ["a", "b"], own: [] }));

  /** Runs the check over trees where `retie` and `build` end as given; `did` is every command, each tree made, committed and removed. */
  async function run(ends: { retie?: Partial<Ran>; word?: Partial<Ran> }, cases?: Parameters<typeof formTrades>[1]) {
    const did: string[] = [];
    const made = join(root, "made");
    const scratch: Scratch = {
      make: () => {
        mkdirSync(made, { recursive: true });
        writeFileSync(join(made, "table.ts"), TABLE);
        did.push("make");
        return made;
      },
      remove: () => void did.push("remove"),
      commit: (path, message) => void did.push(`commit ${message}: ${readFileSync(join(path, "table.ts"), "utf8")}`),
      build: async ({ root: path }) => (did.push(`build ${path === made}`), { failures: [{ case: "test | x", text: "x" }] }),
    };
    const npm: Tree["npm"] = async (args) => {
      did.push(args.join(" "));
      const end = (out: string, more: Partial<Ran> = {}): Ran => ({ code: 0, signal: null, stdout: more.out ?? out, out, ...more });
      if (args[0] === "retie-docs") return end(wrote(...STAMPS), { code: 1, ...ends.retie });
      if (args[0] === "generate:word") return end("", ends.word);
      if (args.includes("--check")) return end('  a.md#b: "One.…" is not compared as it stands', { code: 1 });
      return end("");
    };
    const at: Tree["at"] = (path) => ({ root: path, npm, at });
    const found = await formTrades({ root, npm: async () => assert.fail("nothing runs in the checkout itself"), at }, cases, scratch, trades);
    return { did, found };
  }

  it("commits the trade, maps and reties it, stamps what the retie moved unread, builds, and removes the tree, for the trade a case names alone", async () => {
    const { did, found } = await run({}, [{ case: "two: x", text: "x", named: { by: "trade", values: ["two"] } }]);
    assert.deepEqual(did, [
      "make", "grammar-sets -- --write", "generate:word", 'commit trade a and b: { job: "a", form: "y" }, { job: "b", form: "x" }', "forms -- --map HEAD~1",
      "retie-docs -- --forms tmp/state/forms-map.json --write", "grammar-rows -- --render --write", "grammar-rows -- --check", "grammar-rows -- --confirm-claims a.md#b", "round-trip -- --lower",
      'commit retie: { job: "a", form: "y" }, { job: "b", form: "x" }', "build true", "remove",
    ]);
    assert.deepEqual(found, { failures: [{ case: "two: test | x", text: "two: x", named: { by: "trade", values: ["two"] } }], note: "two: 2 line(s) to review, 1 in tests" });
  });

  it("builds nothing after a retie that refused to write, and still makes the other trade", async () => {
    const { did, found } = await run({ retie: { out: "docs/x.md:7  blocking  `one`  (taken)\n" } });
    assert.deepEqual([did.includes("build true"), did.filter((one) => one === "remove").length], [false, 2]);
    assert.deepEqual(found.failures.map((one) => one.case), ["one: retie-docs: docs/x.md: `one`  (taken)", "two: retie-docs: docs/x.md: `one`  (taken)"]);
  });

  it("did not run when a step before the retie fails, and removes the tree", async () => {
    await assert.rejects(run({ word: { code: 1, out: "no grammar\n" } }), (error) => error instanceof NotRun && /^one: npm run generate:word: it exited 1; its last line: no grammar$/.test(error.message));
  });
});
