import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** One source's table, as `--print SOURCE` writes it. */
function print(source: string): string {
  const run = spawnSync(process.execPath, ["--import", "tsx", join(repo, "scripts/cheat-sheet-blocks.ts"), "--print", source], { cwd: repo, encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout;
}

describe("the scope-profiles block", () => {
  const rows = print("scope-profiles")
    .split("\n")
    .filter((r) => r.startsWith("| "))
    .map((r) => r.slice(2, -2).split(" | "));

  it("leaves a family with an operand off the text-order row", () => {
    assert.deepEqual(
      rows.filter((r) => r[1] === "The earlier covers the later").map((r) => r[0]),
      [
        "The act word; a stance word; a *because* or *if* hinge; *not*; MIRATIVE; your attitude; a sake word on the clause; a say word; a want, plan, decision, or try; *can*; *already*, *still*, or *yet*; RESIDUE or FORMER; NOTIONAL; a restrictor; an *every* phrase or a newly mentioned noun",
      ],
    );
  });

  it("gives *contrary to* its text order against the families its row names, and none against an operand family", () => {
    assert.deepEqual(
      rows.filter((r) => r[0] === "*Contrary to* with its stance").map((r) => r[1]),
      [
        "Against *can*; *already*, *still*, or *yet*; RESIDUE or FORMER; or a restrictor: the earlier covers the later",
        "Its order with a stance word or a want, plan, decision, or try elsewhere in the clause changes nothing",
        "A remark: stays yours and outside what is asked",
      ],
    );
  });
});
