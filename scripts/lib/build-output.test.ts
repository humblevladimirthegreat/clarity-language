import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { LINE_WIDTH } from "./clip.ts";
import { ASSERTION_LIMIT, buildFooter, exitNote, firstFailureLines, jobFooter, keysWithAssertions, metaDocsRerunLine, parseTestFailures, rerunLine, testAssertions, testFailureClose, testFailureLines, testFilesByName } from "./build-output.ts";
import { jobKeys, splitJobs } from "./verify.ts";

const LOG = "tmp/logs/build-last.log";

const LINT = `docs/grammar/intermediate/try.md: 12 checked, 0 redundant-omitted / 12 with loose English; 14 morph gloss(es) compared to parser
docs/grammar/intermediate/try.md:76  practice-item  (1 English → Ageben item(s); this band teaches 1 sections, use 3–6)
docs/grammar/review-intermediate.md:9  level-review  (no item has a **Rule:** link to try.md intermediate)
warning: docs/grammar/a.md:3  word-order  \`x\` moved

Learning order: 0 construction(s) used before their home section (0 section use(s)); 0 forward link(s).

Families not practiced in their band's drill:
  number.code  →  number-markers.md#intermediate-practice  (taught at number-markers.md#letter-codes)

13 translation word-bank issue(s).

1 level-review issue(s). One item per stage checkpoint (docs/meta/translation-exercises.md#level-reviews).
`;

const ROOT = "/repo";
const TEST_OUT = `▶ demo
  ✖ fails deep (1.778791ms)
  ✔ passes (0.065175ms)
✖ demo (2.547233ms)
ℹ tests 3
ℹ fail 2

✖ failing tests:

test at scripts/lib/demo.test.ts:1:96
✖ fails deep (1.778791ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected

    {
  +   a: 1,
  -   a: 2,
    }

      at TestContext.<anonymous> (/repo/scripts/lib/demo.test.ts:4:35)
      at Test.runInAsyncScope (node:async_hooks:227:14)
      at Test.run (node:internal/test_runner/test:1402:25) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
  }

test at scripts/lib/demo.test.ts:1:187
✖ top-level fail (0.216058ms)
  AssertionError [ERR_ASSERTION]: one is not two

  1 !== 2

      at TestContext.<anonymous> (/repo/scripts/lib/demo.test.ts:7:37)
      at async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3) {
    generatedMessage: false,
  }
`;

describe("jobFooter for a lint job", () => {
  const footer = jobFooter("lint ageben", LINT, LOG);

  it("keeps the issue and summary lines, leaving out count, OK and warning lines", () => {
    assert.deepEqual(footer, [
      "docs/grammar/intermediate/try.md:76  practice-item  (1 English → Ageben item(s); this band teaches 1 sections, use 3–6)",
      "docs/grammar/review-intermediate.md:9  level-review  (no item has a **Rule:** link to try.md intermediate)",
      "Families not practiced in their band's drill:",
      "  number.code  →  number-markers.md#intermediate-practice  (taught at number-markers.md#letter-codes)",
      "13 translation word-bank issue(s).",
      "1 level-review issue(s). One item per stage checkpoint (docs/meta/translation-exercises.md#level-reviews).",
    ]);
  });

  it("caps issue lines and points at the log for the rest, keeping the summaries", () => {
    const capped = jobFooter("lint ageben", LINT, LOG, 2);
    assert.equal(capped[2], `… 2 more in ${LOG}`);
    assert.equal(capped.at(-1), "1 level-review issue(s). One item per stage checkpoint (docs/meta/translation-exercises.md#level-reviews).");
  });

  it("falls back to the last lines when nothing classifies", () => {
    assert.deepEqual(jobFooter("eslint", "OK: nothing\n", LOG), ["OK: nothing"]);
  });
});

describe("test failures", () => {
  const failures = parseTestFailures(TEST_OUT, ROOT);

  it("reads each failing test once, from the failing-tests list", () => {
    assert.deepEqual(
      failures.map((f) => [f.name, f.location, f.file]),
      [
        ["fails deep", "scripts/lib/demo.test.ts:4", "scripts/lib/demo.test.ts"],
        ["top-level fail", "scripts/lib/demo.test.ts:7", "scripts/lib/demo.test.ts"],
      ],
    );
  });

  it("prints each failure's assertion and diff, without stack frames or blank lines, and the rerun command", () => {
    assert.deepEqual(testFailureLines(TEST_OUT, ROOT), [
      "✖ fails deep",
      "  scripts/lib/demo.test.ts:4",
      "  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:",
      "  + actual - expected",
      "    {",
      "  +   a: 1,",
      "  -   a: 2,",
      "    }",
      "  rerun: npm test -- scripts/lib/demo.test.ts",
      "✖ top-level fail",
      "  scripts/lib/demo.test.ts:7",
      "  AssertionError [ERR_ASSERTION]: one is not two",
      "  1 !== 2",
      "  rerun: npm test -- scripts/lib/demo.test.ts",
    ]);
  });

  it("closes the failure blocks with the count and the files, or the failed shards when none parsed", () => {
    assert.equal(testFailureClose(TEST_OUT, 1, "tmp/logs/test-last.log", ROOT), "2 failing tests in scripts/lib/demo.test.ts; each is listed above (full output: tmp/logs/test-last.log)");
    assert.equal(testFailureClose("ℹ fail 1\n", 2, "tmp/logs/test-last.log", ROOT), "2 shards failed with no test parsed; the shard's last lines are above (full output: tmp/logs/test-last.log)");
    assert.equal(
      testFailureClose("ℹ fail 1\n", 1, "tmp/logs/test-last.log", ROOT, ["src/a.test.ts", "src/b.test.ts"]),
      "rerun: npm test -- src/a.test.ts src/b.test.ts\n1 shard failed with no test parsed; the shard's last lines are above (full output: tmp/logs/test-last.log)",
    );
  });

  it("names a shard that ended before its totals beside another shard's failing tests", () => {
    const out = `${TEST_OUT}✗ shard 1/2: 0/2 passed (1.0s)\n✔ passes (1ms)\nFATAL ERROR: heap out of memory\n✗ shard 2/2: ?/? passed (9.0s)\n  rerun its files: npm test -- src/a.test.ts src/b.test.ts\n`;
    const lines = testFailureLines(out, ROOT);
    assert.deepEqual(lines.slice(0, 4), [
      "✗ shard 2/2: ?/? passed (9.0s)",
      "  FATAL ERROR: heap out of memory; its failing tests are not listed",
      "  rerun its files: npm test -- src/a.test.ts src/b.test.ts",
      "✖ fails deep",
    ]);
    assert.equal(
      testFailureClose(out, 2, "test-last.log", ROOT),
      "2 failing tests in scripts/lib/demo.test.ts; each is listed above, but shard 2/2 ended before its totals and may hold more: rerun the files above (full output: test-last.log)",
    );
    assert.ok(jobFooter("test", out, LOG, 3).includes("  FATAL ERROR: heap out of memory; its failing tests are not listed"), "a capped build footer keeps it");
  });

  it("ends a cut test job with the count and one rerun of every failing file, and adds nothing to an uncut one", () => {
    const out = `${TEST_OUT}\ntest at src/render.test.ts:1:1\n✖ renders (1ms)\n  AssertionError [ERR_ASSERTION]: no\n`;
    const all = testFailureLines(out);
    assert.deepEqual(jobFooter("test", out, LOG, 3), [
      ...all.slice(0, 3),
      `… ${all.length - 3} more in ${LOG}`,
      "3 failing tests in 2 files",
      "rerun: npm test -- scripts/lib/demo.test.ts src/render.test.ts",
    ]);
    assert.deepEqual(jobFooter("test", out, LOG, all.length), all);
  });

  it("reruns the file that declares the test, not a helper that asserted", () => {
    const out = [
      "✖ failing tests:",
      "",
      "test at src/render.test.ts:1:1",
      "✖ renders (1ms)",
      "  AssertionError [ERR_ASSERTION]: no",
      "      at check (/repo/src/test-helpers.ts:9:3)",
    ].join("\n");
    const [failure] = parseTestFailures(out, ROOT);
    assert.deepEqual([failure!.file, failure!.testFile], ["src/test-helpers.ts", "src/render.test.ts"]);
    assert.equal(testFailureLines(out, ROOT).at(-1), "  rerun: npm test -- src/render.test.ts");
  });

  it("names every test file behind the new test keys on one rerun line, once each", () => {
    const files = testFilesByName(TEST_OUT, ROOT);
    assert.deepEqual([...files], [
      ["fails deep", "scripts/lib/demo.test.ts"],
      ["top-level fail", "scripts/lib/demo.test.ts"],
    ]);
    const more = new Map([...files, ["renders", "src/render.test.ts"]]);
    const keys = ["test | fails deep", "lint anchors | x", "test | renders", "test | top-level fail", "test | unknown"];
    assert.equal(rerunLine(keys, more), "rerun: npm test -- scripts/lib/demo.test.ts src/render.test.ts");
    assert.equal(rerunLine(["lint anchors | x"], more), null);
  });

  it("names the files behind the new meta-docs keys on one lint rerun line, once each", () => {
    const sizeKey = "lint meta docs | .runner/node_modules/story-runner/docs/backlog.md: section-size: ## Stories";
    const pathKey = "lint meta docs | docs/meta/runs.md: paths: missing.md";
    const locations = new Map([
      [sizeKey, [".runner/node_modules/story-runner/docs/backlog.md:18"]],
      [pathKey, ["docs/meta/runs.md:4", ".runner/node_modules/story-runner/docs/backlog.md:30"]],
      ["lint anchors | x", ["docs/grammar/a.md:3"]],
    ]);
    const keys = ["test | renders", sizeKey, "lint anchors | x", pathKey];
    assert.equal(metaDocsRerunLine(keys, locations), "rerun: npm run lint:meta-docs -- .runner/node_modules/story-runner/docs/backlog.md docs/meta/runs.md");
    assert.equal(metaDocsRerunLine(["lint meta docs | AGENTS.md: cap"], new Map()), "rerun: npm run lint:meta-docs");
    assert.equal(metaDocsRerunLine(["test | renders", "lint anchors | x"], locations), null);
  });

  it("clips a long line and counts the lines past the cap, so a matched program never prints whole", () => {
    const program = Array.from({ length: 40 }, (_, i) => `  'holds(isa(x${i},cat)).\\n' +`).join("\n");
    const out = [
      "✖ failing tests:",
      "",
      "test at scripts/lib/demo.test.ts:1:1",
      "✖ matches (1ms)",
      `  AssertionError [ERR_ASSERTION]: The input did not match the regular expression /^x$/m. Input: '${"y".repeat(500)}'`,
      program,
      "      at TestContext.<anonymous> (/repo/scripts/lib/demo.test.ts:2:3)",
    ].join("\n");
    const [failure] = parseTestFailures(out, ROOT);
    assert.equal(failure!.message.length, ASSERTION_LIMIT);
    assert.equal(failure!.more, 41 - ASSERTION_LIMIT);
    assert.ok(failure!.message.every((l) => l.length <= LINE_WIDTH + 20));
    assert.match(failure!.message[0]!, /… \(\+\d+ chars\)$/);
    assert.ok(testFailureLines(out, ROOT).includes(`  … ${41 - ASSERTION_LIMIT} more lines in the full output`));
  });
});

describe("buildFooter", () => {
  const failed = [
    { label: "lint ageben", out: LINT },
    { label: "test", out: TEST_OUT },
  ];
  const footer = buildFooter(failed, LOG);

  it("holds every issue of every failed job and ends with the failed list", () => {
    assert.match(footer[0]!, /tmp\/logs\/build-last\.log/);
    assert.ok(footer.includes("✗ lint ageben"));
    assert.ok(footer.includes("✗ test"));
    assert.ok(footer.includes("  docs/grammar/intermediate/try.md:76  practice-item  (1 English → Ageben item(s); this band teaches 1 sections, use 3–6)"));
    assert.ok(footer.includes("  ✖ top-level fail"));
    assert.equal(footer.at(-1), "failed: lint ageben, test");
  });

  it("leaves verify keys unchanged: they still come from the full log", () => {
    const logText = `${LINT}✗ lint ageben (1.0s)\n${TEST_OUT}✗ test (2.0s)\n`;
    const keys = splitJobs(logText).flatMap(jobKeys);
    assert.ok(keys.includes("lint ageben | docs/grammar/intermediate/try.md | practice-item  (1 English → Ageben item(s); this band teaches 1 sections, use 3–6)"));
    assert.ok(keys.includes("test | fails deep"));
    assert.ok(keys.includes("test | demo"));
  });
});

describe("assertions under verify's test keys", () => {
  const assertions = testAssertions(TEST_OUT, ROOT);

  it("maps each failing test to its first assertion line", () => {
    assert.equal(assertions.get("fails deep"), "AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:");
    assert.equal(assertions.get("top-level fail"), "AssertionError [ERR_ASSERTION]: one is not two");
  });

  it("shows the message under its test key and leaves other keys alone", () => {
    const keys = ["lint ageben | docs/a.md | bad", "test | top-level fail", "test | no such test"];
    assert.deepEqual(keysWithAssertions(keys, assertions), [
      "lint ageben | docs/a.md | bad",
      "test | top-level fail",
      "    AssertionError [ERR_ASSERTION]: one is not two",
      "test | no such test",
    ]);
  });

  it("clips a long message", () => {
    const long = TEST_OUT.replace("one is not two", "x".repeat(LINE_WIDTH + 50));
    const [, message] = keysWithAssertions(["test | top-level fail"], testAssertions(long, ROOT));
    assert.match(message!, /… \(\+\d+ chars\)$/);
  });
});

describe("exitNote", () => {
  it("says how a job that failed ended, and nothing for one that exited 0", () => {
    assert.equal(exitNote(1, null), "job ended: exited 1");
    assert.equal(exitNote(null, "SIGKILL"), "job ended: killed by SIGKILL");
    assert.equal(exitNote(0, null), null);
  });

  it("shows in the footer of a job that printed no error line, and adds no key", () => {
    const out = `vitepress warning: The language 'ageben' is not loaded\n${exitNote(null, "SIGKILL")}\n`;
    assert.ok(jobFooter("lint ageben", out, "log").includes("job ended: killed by SIGKILL"));
    const bare = splitJobs("vitepress warning: x\n✗ lint ageben (1.0s)\n");
    const noted = splitJobs(`vitepress warning: x\n${exitNote(1, null)}\n✗ lint ageben (1.0s)\n`);
    assert.deepEqual(jobKeys(noted[0]!), jobKeys(bare[0]!));
  });
});

describe("firstFailureLines", () => {
  const keys = ["lint x | a", "test | one", "test | two"];
  it("prints the first error text of a test key past those shown", () => {
    assert.deepEqual(firstFailureLines(keys, 2, new Map([["two", "1 !== 2"]])), ["first test failure with an error text:", "test | two", "    1 !== 2"]);
  });

  it("says that the log holds none, and nothing when every key or the text was shown", () => {
    assert.match(firstFailureLines(keys, 1, new Map()).join("\n"), /no error text for any of the 2 new test keys/);
    assert.deepEqual(firstFailureLines(keys, 3, new Map()), []);
    assert.deepEqual(firstFailureLines(keys, 2, new Map([["one", "x"]])), []);
    assert.deepEqual(firstFailureLines(["lint x | a", "lint x | b"], 1, new Map()), []);
  });
});
