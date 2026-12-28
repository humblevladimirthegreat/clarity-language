import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { runnerNames } from "./runner-names.ts";

const TRACKED = ["scripts/verify.ts", "docs/meta/testing.md", "docs/meta/optimization-ledger.md", "docs/meta/procedures/retie.md", "docs/backlog/follow-ups.md", ".runner/project.json", "runner/src/a.ts"];

/** The findings on `files`, as `file:line message`'s first words. */
const found = (files: Record<string, string>): string[] => runnerNames(new Map(Object.entries(files)), TRACKED).map((f) => `${f.file}:${f.line} ${f.message.split("`")[1]}`);

describe("the names in the runner's folder", () => {
  it("finds this project's name, grammar, engines, tools and agents, in a test and a recorded answer too", () => {
    assert.deepEqual(found({
      "runner/src/a.ts": "// Ageben\nconst dir = \"/ageben-x\";\n// the grammar rows\n",
      "runner/src/a.test.ts": "npm run engine-diff\nstyle-editor in src/interpret/x.ts\n",
      "runner/src/lib/git-answers/a.json": '{"a":"data/lexicon.csv"}',
    }), ["runner/src/a.ts:1 Ageben", "runner/src/a.ts:2 ageben", "runner/src/a.ts:3 grammar", "runner/src/a.test.ts:1 engine-diff", "runner/src/a.test.ts:2 style-editor", "runner/src/a.test.ts:2 src/interpret", "runner/src/lib/git-answers/a.json:1 lexicon"]);
  });

  it("finds a file or folder of this project's, written from the root or from the file, but in no sample text", () => {
    const text = "see scripts/verify.ts and docs/meta/testing.md#x\n[t](../../docs/meta/testing.md)\n";
    assert.deepEqual(found({ "runner/src/a.ts": text, "runner/src/a.test.ts": text, "runner/src/lib/git-scenes/a.ts": text }), ["runner/src/a.ts:1 scripts/verify.ts", "runner/src/a.ts:1 docs/meta/testing.md", "runner/src/a.ts:2 docs/meta/testing.md"]);
  });

  it("passes what every project has, a path that is not there, and what is the runner's own", () => {
    assert.deepEqual(found({ "runner/src/b.ts": "docs/meta, docs/meta/procedures/, docs/meta/optimization-ledger.md, docs/backlog/follow-ups.md, .runner/project.json, scripts/x.ts, runner/src/a.ts, ../src/a.ts, npm run build\n" }), []);
  });

  it("lets the recorded runs keep their stories' names, and their list its names but no path", () => {
    assert.deepEqual(found({ "runner/src/lib/run-recordings/recordings/a.jsonl": "grammar-x scripts/verify.ts", "runner/src/lib/run-recording-real.ts": "story: grammar-x\nscripts/verify.ts\n" }), ["runner/src/lib/run-recording-real.ts:2 scripts/verify.ts"]);
  });
});
