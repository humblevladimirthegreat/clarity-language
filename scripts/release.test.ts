import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import ts from "typescript";

import { replay } from "./lib/git-replay.ts";
import { SCENES } from "./lib/git-scenes/release.ts";
import { blockingMarker, fullCheckLine, nextTagName, tagMessage } from "./release.ts";

/** The line of each `await` of `text` outside any function, `for await` and `await using` among them. */
function topLevelAwaits(text: string): number[] {
  const source = ts.createSourceFile("source.ts", text, ts.ScriptTarget.Latest);
  const lines: number[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isFunctionLike(node)) return;
    const awaits =
      ts.isAwaitExpression(node) ||
      (ts.isForOfStatement(node) && node.awaitModifier !== undefined) ||
      (ts.isVariableDeclarationList(node) && (node.flags & ts.NodeFlags.BlockScoped) === ts.NodeFlags.AwaitUsing);
    if (awaits) lines.push(source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return lines;
}

describe("release", () => {
  it("awaits nothing outside a function, since a scene file it imports imports it back", () => {
    const made = ["export {};", "const f = async () => await one();", "if (f) {", "  process.exitCode = await f();", "}", "for await (const x of two()) f(x);", "async function g() {", "  for await (const x of two()) await x;", "}", "await using y = three();"];
    assert.deepEqual(topLevelAwaits(made.join("\n")), [4, 6, 10]);
    const found = topLevelAwaits(readFileSync(join(import.meta.dirname, "release.ts"), "utf8"));
    assert.deepEqual(found, [], `scripts/release.ts:${found.join(", ")}: a top-level await waits for itself, and npm run release exits 13. Fix: await inside main`);
  });

  it("names the day's first release vYYYY.MM.DD, then numbers the rest", () => {
    const day = new Date(2026, 11, 7, 15, 0);
    assert.equal(nextTagName(day, new Set()), "v2026.12.07");
    assert.equal(nextTagName(day, new Set(["v2026.12.06", "v2026.12.07"])), "v2026.12.07.2");
    assert.equal(nextTagName(day, new Set(["v2026.12.07", "v2026.12.07.2"])), "v2026.12.07.3");
  });

  it("refuses a commit whose message would skip the deploy", () => {
    assert.equal(blockingMarker("fix a link [skip-cd]\n\nCo-Authored-By: x"), "[skip-cd]");
    assert.equal(blockingMarker("docs\n\n[Skip CI]"), "[skip ci]");
    assert.equal(blockingMarker("fix a link\n\nCo-Authored-By: x"), null);
  });

  it("lists the commits since the last release in the tag message", () => {
    assert.equal(tagMessage("v2026.12.07", "v2026.12.01", "abc one\ndef two\n"), "Release v2026.12.07\n\nChanges since v2026.12.01:\nabc one\ndef two\n");
    assert.equal(tagMessage("v2026.12.07", null, ""), "Release v2026.12.07\n");
    const long = Array.from({ length: 65 }, (_, i) => `h${i} c`).join("\n");
    assert.match(tagMessage("v1", "v0", long), /h59 c\n… and 5 more\n$/);
  });

  it("prints how old the last full pass is, and past the limit warns and still pushes the tag", () => {
    const commit = /[0-9a-f]{9}/g;
    const dry = replay(SCENES, "dryRun").result;
    assert.deepEqual({ ...dry, said: dry.said.slice(0, 2).map((line) => line.replace(commit, "C")) }, { code: 0, said: ["Full check: last full pass 9 days ago.", "Would tag C as v2026.12.20: start"], warned: [], tags: "" });
    const real = replay(SCENES, "overdue").result;
    assert.deepEqual({ code: real.code, warned: real.warned, tags: real.tags }, {
      code: 0,
      warned: ["Warning: full check: last full pass 15 days ago, over the limit of 14. The release may hold a fault that only npm run full-check finds."],
      tags: "v2026.12.20",
    });
  });

  it("warns of a check that never passed, and of a passes file the commit lacks or that does not parse, which it names", () => {
    const line = (text: string | null) => fullCheckLine(text, "2026-12-20");
    assert.deepEqual(line('{ "a": null, "b": { "commit": "c", "date": "2026-12-20" } }'), { line: "Warning: full check: never passed: a. The release may hold a fault that only npm run full-check finds.", warning: true });
    assert.deepEqual(line(null), { line: "Warning: full check: the commit has no scripts/lib/full-check-passes.json, so nothing says when its checks last passed.", warning: true });
    assert.deepEqual(line("{}"), { line: "Warning: full check: scripts/lib/full-check-passes.json holds no check's pass.", warning: true });
  });
});
