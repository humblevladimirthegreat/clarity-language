/** The code a plan is approved by: from its text alone, whichever way the text is written (docs/meta/plan-executor.md#approval). */
import assert from "node:assert/strict";
import { it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { approvalCode } from "./approval.js";
import { planText } from "./read-gloss.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
async function code(text: string): Promise<string> {
  const plan = planText(text, tables);
  assert.ok("text" in plan, JSON.stringify(plan));
  return approvalCode(plan.text);
}
const PLAN = ab("yol davonal dwol vumewel xan { dwor vobohal balazun xen vezuyol balazun }. yol d<Run me> vezuyol balazun.");

it("the same sentences have one code in Ageben and in morph gloss, whatever the spacing and capitals", async () => {
  const gloss = "y-command | [[d-file-box | d-tag.O] | v-find | x-and-then | SCOPE[d-←tag.O | v-post-box | b-{lion} | x-or-else | v-tell | b-{lion}]]";
  const first = `${PLAN.split("}.")[0]}}.`;
  assert.match(await code(PLAN), /^[0-9a-f]{16}$/);
  assert.equal(await code(gloss), await code(first));
  assert.equal(await code(`  ${PLAN.replace(ab("yol davonal"), ab("YOL\ndavonal")).replace(ab("{ dwor"), ab("{dwor")).replace(/\.$/, "")}\n`), await code(PLAN));
});

it("a changed word, brace, sentence end or span gives another", async () => {
  const changed = [PLAN.replace(ab("vezuyol"), ab("vowurol")), PLAN.replace(/[{}]/g, ""), PLAN.replace("}.", "}"), PLAN.replace("Run me", "run me"), PLAN.replace("Run me", "Run  me")];
  const codes = await Promise.all([PLAN, ...changed].map((text) => approvalCode(text)));
  assert.equal(new Set(codes).size, codes.length);
});
