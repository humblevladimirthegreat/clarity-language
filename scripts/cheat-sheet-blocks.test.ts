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
  const rows = print("scope-profiles").split("\n");
  const textOrder = rows.find((r) => r.includes("| The earlier covers the later |"));
  const contrary = rows.filter((r) => r.startsWith("| *Contrary to* with its stance |"));

  it("leaves a family with an operand off the text-order row", () => {
    assert.ok(textOrder, "no text-order row");
    assert.doesNotMatch(textOrder, /contrary to/i);
    assert.match(textOrder, /a stance word/);
  });

  it("gives *contrary to* its text order against the families its row names, and none against an operand family", () => {
    assert.ok(
      contrary.some((r) => r.includes("| Against *can*; *already*, *still*, or *yet*; RESIDUE or FORMER; or a restrictor: the earlier covers the later |")),
      contrary.join("\n"),
    );
    assert.ok(
      contrary.some((r) => r.includes("| Its order with a stance word or a want, plan, decision, or try elsewhere in the clause changes nothing |")),
      contrary.join("\n"),
    );
  });
});
