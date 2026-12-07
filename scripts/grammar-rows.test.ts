import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Runs the tool with this Node and the tsx loader, never through npm, whose config warnings would land on stderr. */
function rows(...args: string[]) {
  const run = spawnSync(process.execPath, ["--import", "tsx", "scripts/grammar-rows.ts", ...args], {
    cwd: root,
    encoding: "utf8",
  });
  return { status: run.status, out: run.stdout, err: run.stderr };
}

describe("grammar-rows --render", () => {
  it("prints a grammar file's rows, every anchor's block", () => {
    const run = rows("--render", "src/grammar/hooks/joined.ts");
    assert.equal(run.status, 0, run.err);
    assert.match(run.out, /^grammar-rows --render src\/grammar\/hooks\/joined\.ts: \d+ row\(s\) in \d+ block\(s\)/);
    assert.match(run.out, /^hooked-joins\.md#hooked-joins$/m);
    assert.match(run.out, /^ {2}row word\.family\.hookCompound \|/m);
  });

  it("prints a grammar file's word rules, a row's shape among them", () => {
    const run = rows("--render", "src/grammar/hooks/joined.ts");
    assert.equal(run.status, 0, run.err);
    assert.match(run.out, /^word rules: \d+$/m);
    // The shape's text is not pinned: only that the row prints one.
    assert.match(run.out, /^ {2}row reserved\.hookCompound\.threeLetterRoot \| word rule \|.*\n(?: {4}.*\n)*? {4}shape: \S/m);
  });

  it("refuses to write a grammar file", () => {
    const run = rows("--render", "hooks/joined.ts", "--write");
    assert.equal(run.status, 1);
    assert.match(run.err, /--render --write takes pages, not grammar files \(hooks\/joined\.ts\)/);
  });
});
