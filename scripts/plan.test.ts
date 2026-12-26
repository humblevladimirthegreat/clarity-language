/** The `plan` command's `check`: one report for a plan in either writing, and every reason a text is no plan (docs/meta/plan-executor.md#command). */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it } from "node:test";

import { check } from "./plan.js";

const PLAN = "yol dohel dwol vohel xan dwor vayebel.";
const GLOSS = "# a comment\n@ look.plan\ny-command | [[d-door | d-tag.O] | v-open | x-and-then | d-←tag.O | v-see]\n= Open a door, O, and then see O.\n";
const POLICY = [{ speaker: "policy", at: 0, text: "zezuyon dual vohel hwuvul." }];

it("a plan in Ageben and in morph gloss gets one report, which ends with the code; the policy counts", async () => {
  const [ageben, gloss] = [await check(PLAN, "wizard"), await check(GLOSS, "wizard")];
  assert.ok("lines" in ageben, JSON.stringify(ageben));
  assert.deepEqual(gloss, ageben);
  assert.match(ageben.lines.at(-1)!, /^Approval code: [0-9a-f]{16}$/);
  const banned = await check(PLAN, "wizard", POLICY);
  assert.ok("lines" in banned && banned.lines.some((l) => l.includes(`banned by «${POLICY[0]!.text}»`)));
  assert.equal(banned.lines.at(-1), ageben.lines.at(-1));
});

it("a text that is no plan prints every refusal and exits with an error", () => {
  const dir = mkdtempSync(join(tmpdir(), "plan-"));
  try {
    const file = join(dir, "bad.ab");
    writeFileSync(file, "zazozon vowurol. yul dohel vohel. yol vowurol.\n");
    const { status, stderr, stdout } = spawnSync("npx", ["--no-install", "tsx", "scripts/plan.ts", "check", file, "--app", "wizard"], { encoding: "utf8" });
    assert.deepEqual([status, stdout], [1, ""]);
    assert.match(stderr, /sentence 1: it states something[^]*sentence 2: a \*don't\* is no step/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

it("a file of two plans is an error, not half a report", async () => {
  await assert.rejects(check("@ a.plan\nyol vowurol.\n@ b.plan\nyol vowurol.", "wizard"), /more than one plan/);
});
