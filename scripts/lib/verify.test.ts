import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { baselineLine, buildCrashed, jobsNotRun, cleanTreeLine, compare, jobKeys, jobKeysUnder, keyLocations, maskRoot, onGenerateRow, splitFailedJobs, splitJobs, waitLines } from "./verify.ts";
import { ab } from "../../src/ageben-marks.js";

const BUILD = `✓ tsc (1.2s)
docs/grammar/intermediate/try.md: 12 checked, 0 redundant-omitted / 12 with loose English; 14 morph gloss(es) compared to parser
docs/grammar/intermediate/try.md:76  practice-item  (1 English → Ageben item(s); this band teaches 1 sections, use 3–6)
docs/grammar/review-intermediate.md:9  level-review  (no item has a **Rule:** link to try.md intermediate; give each intermediate page at least one item)
docs/meta/procedures/drill-generation.md:360  checkpoint-inventory  (\`try.md\` is **generate**: write its ### Practice checkpoint (then mark it **exists**), or mark it **skip** with a reason)

3 construction(s) not exercised by their anchor page. Add a teach example on that page:
  sentence.npCoordPart.itemHook  →  joins.md#right-close  (used on list-structure.md)

Page bands with taught families but no translation practice:
  set-joins.md  intermediate  (expected ### Practice {#intermediate-practice})

13 translation word-bank issue(s).
✗ lint ageben (26.4s)
▶ peel
  ✖ cuts the cluster (1.2ms)
  ✔ keeps ids (0.3ms)
✖ failing tests:
✖ cuts the cluster (1.2ms)
✗ shard 2/4: 10/11 passed (0.2s)
✗ test (29.7s)
src/a.ts(12,5): error TS2345: bad
✗ tsc vitepress (2.5s)

build FAILED in 42.8s
failed: lint ageben, test
`;

const LINT_KEYS = [
  "lint ageben | docs/grammar/intermediate/try.md | practice-item  (1 English → Ageben item(s); this band teaches 1 sections, use 3–6)",
  "lint ageben | docs/grammar/review-intermediate.md | level-review  (no item has a **Rule:** link to try.md intermediate; give each intermediate page at least one item)",
  "lint ageben | docs/meta/procedures/drill-generation.md | checkpoint-inventory  (`try.md` is **generate**: write its ### Practice checkpoint (then mark it **exists**), or mark it **skip** with a reason)",
  "lint ageben | N construction(s) not exercised by their anchor page",
  "lint ageben | N construction(s) not exercised by their anchor page | sentence.npCoordPart.itemHook  →  joins.md#right-close  (used on list-structure.md)",
  "lint ageben | Page bands with taught families but no translation practice",
  "lint ageben | Page bands with taught families but no translation practice | set-joins.md  intermediate  (expected ### Practice {#intermediate-practice})",
  "lint ageben | N translation word-bank issue(s)",
];

describe("splitJobs and jobKeys", () => {
  const jobs = splitJobs(BUILD);

  it("splits on job status lines, not on test shard lines", () => {
    assert.deepEqual(
      jobs.map((j) => [j.label, j.ok]),
      [
        ["tsc", true],
        ["lint ageben", false],
        ["test", false],
        ["tsc vitepress", false],
      ],
    );
  });

  it("keys lint lines without line numbers, progress lines, or header counts", () => {
    assert.deepEqual(jobKeys(jobs[1]!), LINT_KEYS);
  });

  it("keys failing tests by name, once", () => {
    assert.deepEqual(jobKeys(jobs[2]!), ["test | cuts the cluster"]);
  });

  it("strips tsc positions", () => {
    assert.deepEqual(jobKeys(jobs[3]!), ["tsc vitepress | src/a.ts | error TS2345: bad"]);
  });

  describe("tsc union order", () => {
    const key = (label: string, message: string) => jobKeys({ label, ok: false, lines: [`src/a.ts(3,5): ${message}`] });
    const typeError = (type: string) => `error TS2322: Type '${type}' is not assignable to type '"a"'.`;

    it("keys two messages that differ only in union order the same", () => {
      assert.deepEqual(key("tsc", typeError('"b" | "d"')), key("tsc", typeError('"d" | "b"')));
      assert.deepEqual(key("tsc runner-ui", typeError('"b" | "d"')), key("tsc runner-ui", typeError('"d" | "b"')));
    });

    it("keys two messages that differ in a member differently", () => {
      assert.notDeepEqual(key("tsc", typeError('"b" | "d"')), key("tsc", typeError('"b" | "e"')));
    });

    it("keeps a union nested in a generic as it is", () => {
      assert.notDeepEqual(key("tsc", typeError('Array<"b" | "d">')), key("tsc", typeError('Array<"d" | "b">')));
      assert.match(key("tsc", typeError('Array<"d" | "b"> | "c"'))[0]!, /'"c" \| Array<"d" \| "b">'/);
    });

    it("leaves a string literal holding a quote or a bar whole", () => {
      assert.match(key("tsc", typeError(`"x | y" | "don't"`))[0]!, /'"don't" \| "x \| y"'/);
    });

    it("leaves other jobs' keys as they were", () => {
      assert.match(key("lint ageben", typeError('"d" | "b"'))[0]!, /'"d" \| "b"'/);
    });
  });

  it("gives a failed job with no recognizable line one fallback key", () => {
    assert.deepEqual(jobKeys({ label: "lint game", ok: false, lines: ["", "boom at step 3"] }), ["lint game | boom at step N"]);
  });
});

describe("onGenerateRow", () => {
  it("counts checkpoint errors whose subject page is a generate row, and leaves level reviews, construction coverage, and summaries alone", () => {
    const generate = new Set(["try.md", "set-joins.md"]);
    assert.deepEqual(
      LINT_KEYS.filter((k) => onGenerateRow(k, generate)),
      [LINT_KEYS[0], LINT_KEYS[2], LINT_KEYS[6]],
    );
  });
});

describe("compare", () => {
  it("reports new keys, resolved keys from jobs that ran, and unchecked ones", () => {
    const result = compare(
      ["lint ageben | a", "lint ageben | new"],
      ["lint ageben | a", "lint ageben | gone", "test | skipped"],
      new Set(["lint ageben"]),
      undefined,
    );
    assert.deepEqual(result.fresh, ["lint ageben | new"]);
    assert.deepEqual(result.resolved, ["lint ageben | gone"]);
    assert.equal(result.unchecked, 1);
  });

  it("with generate pages, never lists a generate-row key as new", () => {
    const key = "lint ageben | docs/grammar/set-joins.md | practice-item  (no Practice)";
    const result = compare([key], [], new Set(["lint ageben"]), new Set(["set-joins.md"]));
    assert.deepEqual(result.fresh, []);
    assert.equal(result.generate, 1);
  });

  it("lists the new keys of a job the baseline did not run as unbaselined, and still as new", () => {
    const now = ["tsc | a", "lint ageben | resolve.carry.x", "lint ageben | resolve.supposition"];
    const result = compare(now, [], new Set(["tsc", "lint ageben"]), undefined, new Set(["tsc"]));
    assert.deepEqual(result.fresh, now);
    assert.deepEqual(result.unbaselined, ["lint ageben | resolve.carry.x", "lint ageben | resolve.supposition"]);
    assert.deepEqual(compare(now, [], new Set(["tsc"]), undefined).unbaselined, []);
  });
});

describe("a job the build job cache skipped", () => {
  const log = "✓ tsc (1.2s)\n↷ lint game (cached)\n↷ lint fallbacks (cached)\nsrc/a.ts:3: catch-all: x\n✗ lint unused results (9.1s)\n";
  const jobs = splitJobs(log);

  it("closes a job, which passed and has no keys", () => {
    assert.deepEqual(jobs.map((j) => [j.label, j.ok, j.lines.length]), [["tsc", true, 0], ["lint game", true, 0], ["lint fallbacks", true, 0], ["lint unused results", false, 1]]);
    assert.deepEqual(jobKeys(jobs[1]!), []);
  });

  it("counts as run, so a baseline names it among the jobs it reached and a later verify compares its keys", () => {
    const ran = new Set(jobs.map((j) => j.label));
    const keys = jobs.flatMap(jobKeys);
    // A later run against a baseline that reached the cached job: its baseline keys are fixed, and nothing is unbaselined.
    const result = compare(keys, ["lint game | old"], ran, undefined, ran);
    assert.deepEqual(result.resolved, ["lint game | old"]);
    assert.deepEqual(result.unbaselined, []);
    assert.ok(!result.fresh.some((k) => k.startsWith("lint game")));
  });
});

describe("keyLocations", () => {
  it("lists every file:line behind one line-free key, once each", () => {
    const lines = [
      "Learning order: 1 construction(s) used before their home section",
      ab("docs/grammar/beginner/phonology.md:64  `ugorol`  learning-order  word.ending.concrete  →  phonology.md#word-edges"),
      ab("docs/grammar/beginner/phonology.md:85  `ugorol`  learning-order  word.ending.concrete  →  phonology.md#word-edges"),
      ab("docs/grammar/beginner/phonology.md:85  `ugorol`  learning-order  word.ending.concrete  →  phonology.md#word-edges"),
    ];
    const job = { label: "lint ageben", ok: false, lines };
    const [key] = jobKeys(job).filter((k) => k.includes(ab("ugorol")));
    assert.deepEqual(keyLocations([job]).get(key!), ["docs/grammar/beginner/phonology.md:64", "docs/grammar/beginner/phonology.md:85"]);
  });

  it("skips passing jobs and test keys", () => {
    assert.equal(keyLocations([{ label: "lint x", ok: true, lines: ["a.md:1  bad"] }, { label: "test", ok: false, lines: ["a.ts:1  bad"] }]).size, 0);
  });
});

describe("splitFailedJobs", () => {
  const jobs = splitJobs(BUILD);
  const lintKeys = jobKeys(jobs.find((j) => j.label === "lint ageben")!);
  const tscKeys = jobKeys(jobs.find((j) => j.label === "tsc vitepress")!);

  it("marks a job baseline only when every key is in the baseline", () => {
    const split = splitFailedJobs(jobs, [...lintKeys, ...tscKeys], undefined);
    assert.deepEqual(split.baselineOnly, ["lint ageben", "tsc vitepress"]);
    assert.deepEqual(split.failed, ["test"]);
  });

  it("keeps a job with a new key under failed", () => {
    const split = splitFailedJobs(jobs, lintKeys.slice(1), undefined);
    assert.deepEqual(split, { failed: ["lint ageben", "test", "tsc vitepress"], baselineOnly: [] });
  });

  it("keeps a failed job with no key under failed", () => {
    const split = splitFailedJobs([{ label: "x", ok: false, lines: [] }], [], undefined);
    assert.deepEqual(split, { failed: ["x"], baselineOnly: [] });
  });

  it("counts generate-row keys as not new only under generate pages", () => {
    const job = { label: "lint ageben", ok: false, lines: ["docs/grammar/intermediate/try.md:1  practice-item  (x)"] };
    assert.deepEqual(splitFailedJobs([job], [], new Set(["try.md"])).baselineOnly, ["lint ageben"]);
    assert.deepEqual(splitFailedJobs([job], [], undefined).failed, ["lint ageben"]);
  });

  it("skips passing jobs", () => {
    assert.deepEqual(splitFailedJobs([{ label: "tsc", ok: true, lines: [] }], [], undefined), { failed: [], baselineOnly: [] });
  });
});

describe("checkout-free keys", () => {
  const trace = (root: string) => [
    `AssertionError at file://${root}/src/a.ts:3:9`,
    `    at ${root}/node_modules/x/y.js:1:1`,
    `Error: cannot open ${root}/data/z.json`,
  ];
  const keysUnder = (root: string) => jobKeysUnder({ label: "lint game", ok: false, lines: trace(root) }, root);

  it("keys the same crash trace alike under two roots", () => {
    assert.deepEqual(keysUnder("/home/a/repo"), keysUnder("/work/tmp/worktrees/u2"));
    assert.ok(!keysUnder("/home/a/repo").join("\n").includes("/home/a/repo"));
  });

  it("keys a shard that ended before its totals by its fatal error, never by a test that passed", () => {
    const crash = ["✔ replaces the heading (1ms)", "FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory", " 1: 0x8ffeac  [/usr/local/bin/node]", "✗ shard 1/2: ?/? passed (11.4s, 2.0s loading)", "  rerun its files: npm test -- a.test.ts"];
    const key = "test | (failed) | FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory";
    const keys = (lines: string[]) => jobKeys({ label: "test", ok: false, lines });
    assert.deepEqual(keys(crash), [key]);
    assert.deepEqual(keys([...crash, "✖ failing tests:", "✖ cuts the cluster (1.2ms)", "✗ shard 2/2: 0/1 passed (1.0s)"]), [key, "test | cuts the cluster"], "beside another shard's failure");
    assert.deepEqual(keys(["✔ replaces the heading (1ms)", "✗ shard 1/2: ?/? passed (11.4s, 2.0s loading)"]), ["test | (failed) | ✗ shard N/N: ?/? passed"], "no fatal error: a kill");
  });

  it("keys a failed test job that names no test from the failing-tests block of test-last.log, else from its last line", () => {
    const root = mkdtempSync(join(tmpdir(), "verify-keys-"));
    try {
      const shardEnd = [
        "✔ numeric.body.codeLetters (2ms)",
        "rerun: npm test -- src/a.test.ts src/b.test.ts",
        "1 shard failed with no test parsed; the shard's last lines are above (full output: tmp/logs/test-last.log)",
      ];
      const job = { label: "test", ok: false, lines: shardEnd };
      const last = "test | (failed) | N shard failed with no test parsed; the shard's last lines are above (full output: tmp/logs/test-last.log)";
      assert.deepEqual(jobKeysUnder(job, root), [last], "no log: the summary line, not the rerun line");
      mkdirSync(join(root, "tmp", "logs"), { recursive: true });
      writeFileSync(join(root, "tmp", "logs", "test-last.log"), ["✔ passes (1ms)", "✖ failing tests:", "", `test at ${root}/src/realize/meaning.test.ts:334:3`, "✖ realizes a meaning (4ms)"].join("\n"));
      assert.deepEqual(jobKeysUnder(job, root), ["test | realizes a meaning"]);
      writeFileSync(join(root, "tmp", "logs", "test-last.log"), "✔ passes (1ms)\n");
      assert.deepEqual(jobKeysUnder(job, root), [last], "a log with no failure: the summary line");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("masks the root and its file:// form", () => {
    assert.equal(maskRoot("file:///r/x and /r/y", "/r"), "<repo>/x and <repo>/y");
  });
});

describe("cleanTreeLine", () => {
  it("fails, pointing to --since main when HEAD has commits past main", () => {
    assert.equal(cleanTreeLine(2), "verify --changed: FAIL, nothing uncommitted, so there is nothing to check; HEAD is 2 commit(s) past main: npm run verify -- --since main checks them");
  });

  it("leaves out the count when HEAD is not past main or the count is unknown", () => {
    assert.equal(cleanTreeLine(0), "verify --changed: FAIL, nothing uncommitted, so there is nothing to check");
    assert.equal(cleanTreeLine(null), "verify --changed: FAIL, nothing uncommitted, so there is nothing to check");
  });
});

describe("baselineLine", () => {
  it("says when no baseline is saved", () => {
    assert.match(baselineLine(null), /^verify --wait: no baseline saved; run npm run verify -- --baseline --reuse$/);
  });

  it("says when the baseline cannot be read", () => {
    assert.match(baselineLine("{"), /^verify --wait: the saved baseline cannot be read/);
  });

  it("gives the saved baseline's time, key count and head", () => {
    const text = JSON.stringify({ saved: "2026-12-10T00:01:00.000Z", fast: false, keys: ["a", "b"], head: "0123456789abcdef", ran: ["tsc"] });
    assert.equal(baselineLine(text), "verify --wait: BASELINE saved 2026-12-10T00:01:00.000Z, 2 error key(s), head 0123456789ab");
  });

  it("names the run a reused baseline came from", () => {
    const text = JSON.stringify({ saved: "2026-12-10T00:01:00.000Z", fast: false, keys: [], head: "0123456789abcdef", reusedFrom: "fedcba9876543210" });
    assert.equal(baselineLine(text), "verify --wait: BASELINE saved 2026-12-10T00:01:00.000Z, 0 error key(s), head 0123456789ab, reused from fedcba987654");
  });

  it("says that the run waited for saved none when the baseline is from before the wait", () => {
    const text = JSON.stringify({ saved: "2026-12-07T00:00:00.000Z", fast: false, keys: [], head: "0123456789abcdef" });
    const plain = baselineLine(text);
    assert.match(baselineLine(text, Date.parse("2026-12-25T10:00:00.000Z")), /^verify --wait: BASELINE saved 2026-12-07T00:00:00\.000Z, 0 error key\(s\), head 0123456789ab; it is from before this wait: the run waited for saved none/);
    assert.equal(baselineLine(text, Date.parse("2026-12-06T23:58:00.000Z")), plain, "saved during the wait");
    assert.equal(baselineLine(text, Date.parse("2026-12-07T00:00:20.000Z")), plain, "saved as the wait began, by a run still removing its snapshot");
  });
});

describe("waitLines", () => {
  const key = (name: string) => jobKeys({ label: "tsc", ok: false, lines: [`src/x.ts(1,20): error TS2307: Cannot find module '${name}' or its corresponding type declarations.`] });
  const saved = (keys: string[], ran?: string[]) => JSON.stringify({ saved: "2026-12-10T00:01:00.000Z", fast: false, keys, ran });
  const listed = new Set(["xstate"]);

  it("adds the missing package and its repair for a baseline whose build never ran its tests", () => {
    const text = saved(key("xstate"), ["tsc"]);
    const [line, hint, ...rest] = waitLines(text, listed);
    assert.equal(line, baselineLine(text));
    assert.match(hint!, /^ {2}warning: .*: xstate\. .*node scripts\/npm-ci\.mjs/);
    assert.deepEqual(rest, []);
  });

  it("gives the baseline's line alone for any other baseline", () => {
    for (const text of [null, "{", saved(key("xstate"), ["tsc", "test"]), saved(key("xstate")), saved(key("./gone.ts"), ["tsc"]), saved([], ["tsc"])]) assert.deepEqual(waitLines(text, listed), [baselineLine(text)]);
    assert.deepEqual(waitLines(saved([], ["tsc", "test"]), listed, Date.now()), [baselineLine(saved([], ["tsc", "test"]), Date.now())]);
  });
});

describe("buildCrashed", () => {
  const ok = { label: "tsc", ok: true, lines: [] };
  const failed = { label: "test", ok: false, lines: ["✗ test (3.0s)"] };

  it("is a crash when the build exits nonzero with no failed job line", () => {
    assert.equal(buildCrashed(1, []), true);
    assert.equal(buildCrashed(1, [ok]), true);
  });

  it("is no crash when a job line failed, or when the build exited 0", () => {
    assert.equal(buildCrashed(1, [ok, failed]), false);
    assert.equal(buildCrashed(0, [ok]), false);
  });
});

describe("jobsNotRun", () => {
  const labels = ["typecheck", "lint ageben", "test"];

  it("names each job a whole run never reached, in build order", () => {
    assert.deepEqual(jobsNotRun(new Set(["typecheck"]), labels, false), ["lint ageben", "test"]);
    assert.deepEqual(jobsNotRun(new Set(labels), labels, false), []);
  });

  it("leaves test out of a --fast run", () => {
    assert.deepEqual(jobsNotRun(new Set(["typecheck", "lint ageben"]), labels, true), []);
  });
});
