import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { parsePlan } from "./brief-plan.ts";
import { missingPaths, planIssues } from "./plan-check.ts";
import { EPICS_READY_DIR, PLANS_READY_DIR } from "./plan-paths.ts";

/** A one-phase plan of the units given, each a paragraph, with an **Epic:** line. */
function planOf(units: string[], wave = "A1, A2"): string {
  return ["# Plan", "", "**Status:** READY", "**Epic:** `thing.md`, all of it.", "", "## Implementation plan", "", "### Phases", "", `- **P1, the work (wave: ${wave}).** Text.`, "", "### Units", "", units.join("\n\n"), ""].join("\n");
}

const unit = (id: string, body: string, mayEdit: string | null = "`src/a.ts`", agent = "Agent `worker`, `model: opus`, effort `high`.") =>
  `**${id} a unit.**\n${agent}\n(1) ${body}${mayEdit === null ? "" : `\n**May edit:** ${mayEdit}.`}`;

/** A temp checkout holding the files given, the epic `thing.md` with one section, and the plan. */
function checkout(plan: string, files: string[] = ["src/a.ts", "src/b.ts"]): { root: string; plan: string } {
  const root = mkdtempSync(join(tmpdir(), "plan-check-"));
  const write = (rel: string, text: string) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  for (const f of files) write(f, "x\n");
  write(`${EPICS_READY_DIR}/thing.md`, "# Thing\n\n## Design\n\n<a id=\"rows\"></a>\n\nRows.\n");
  write(`${PLANS_READY_DIR}/p.md`, plan);
  return { root, plan: join(root, PLANS_READY_DIR, "p.md") };
}

describe("plan check", () => {
  it("passes a plan whose units have their lines, share no file and cite what exists", () => {
    const c = checkout(planOf([unit("A1", "Edit `src/a.ts` as `thing.md#rows` says."), unit("A2", "Edit `src/b.ts`.", "`src/b.ts`")]));
    assert.deepEqual(planIssues(c.root, c.plan), { issues: [], notes: [] });
  });

  it("names a unit with no paragraph, no May edit line, or an agent line without model and effort", () => {
    const missing = checkout(planOf([unit("A1", "Edit `src/a.ts`.")]));
    assert.match(planIssues(missing.root, missing.plan).issues.join("\n"), /^phase 1: no unit paragraph for A2 under ### Units$/);
    const bare = checkout(planOf([unit("A1", "Edit `src/a.ts`.", null), unit("A2", "Edit.", "`src/b.ts`", "Agent `worker`, opus, high.")]));
    assert.deepEqual(planIssues(bare.root, bare.plan).issues, ["unit A1 (phase 1): no May edit line", "unit A2 (phase 1): agent line without model", "unit A2 (phase 1): agent line without effort"]);
  });

  it("names a unit whose item tells the worker to commit", () => {
    const c = checkout(planOf([unit("A1", "Edit `src/a.ts`. Commit the two files together."), unit("A2", "Edit.", "`src/b.ts`")]));
    assert.deepEqual(planIssues(c.root, c.plan).issues, ["unit A1 (phase 1): an item tells the worker to commit"]);
  });

  it("names two units of one wave that share a file, but not a shared folder", () => {
    const file = checkout(planOf([unit("A1", "Edit."), unit("A2", "Edit.")]));
    assert.deepEqual(planIssues(file.root, file.plan).issues, ["unit A1 (phase 1): shares `src/a.ts` with unit A2 of the same wave", "unit A2 (phase 1): shares `src/a.ts` with unit A1 of the same wave"]);
    const folder = checkout(planOf([unit("A1", "Edit.", "`src/`"), unit("A2", "Edit.", "`src/`")]));
    assert.deepEqual(planIssues(folder.root, folder.plan).issues, []);
  });

  it("names a same-page link and an epic cite that resolve to nothing", () => {
    const c = checkout(planOf([unit("A1", "See [the digest](#digest) and `thing.md#gone`."), unit("A2", "Edit.", "`src/b.ts`")]));
    assert.deepEqual(planIssues(c.root, c.plan).issues, ["unit A1 (phase 1): the same-page link `#digest` resolves to no section of the plan", "unit A1 (phase 1): cite thing.md#gone: no such section"]);
  });

  it("names a procedure cite on an agent line that resolves to no page, task or section, and passes one that resolves", () => {
    const agent = (cites: string) => `Agent \`worker\`, \`model: opus\`, effort \`high\`. Procedure: ${cites}.`;
    const page = "# Things\n\n| Task | When |\n|------|------|\n| `write` | You write. |\n\n## Steps\n\nDo this.\n\n## Writing\n<!-- when: task=write -->\n\nHow.\n";
    const c = checkout(
      planOf([
        unit("A1", "Edit `src/a.ts`.", "`src/a.ts`", agent("`things write`; `things#steps`; [steps](../../meta/procedures/things.md#steps)")),
        unit("A2", "Edit `src/b.ts`.", "`src/b.ts`", agent("`things wash`; `things#nowhere`; [gone](../../meta/gone.md#steps)")),
      ]),
      ["src/a.ts", "src/b.ts", "docs/meta/procedures/things.md"],
    );
    writeFileSync(join(c.root, "docs/meta/procedures/things.md"), page);
    assert.deepEqual(planIssues(c.root, c.plan).issues, [
      "unit A2 (phase 1): cite things wash: no such task wash",
      "unit A2 (phase 1): cite things#nowhere: no such section #nowhere",
      "unit A2 (phase 1): cite ../../meta/gone.md#steps: no such page docs/meta/gone.md",
    ]);
  });

  it("notes a path that is neither in the worktree nor on a May edit line, and nothing a unit may create", () => {
    const text = planOf([
      unit("A1", "Move `src/a.ts:12` to `src/new/a.ts`; read `src/gone.ts`, `docs/meta/x.md#id` and `docs/plans/ready/other.md`.", "`src/a.ts`, `src/new/`"),
      unit("A2", "Write `scripts/made.test.ts`.", "`scripts/made*.ts`"),
    ]);
    const c = checkout(text);
    assert.deepEqual(missingPaths(text, parsePlan(text).units, c.root), ["src/gone.ts", "docs/meta/x.md"]);
    const found = planIssues(c.root, c.plan);
    assert.deepEqual(found.issues, []);
    assert.equal(found.notes.length, 2);
    assert.match(found.notes[0]!, /^`src\/gone\.ts` is not in the worktree and on no unit's \*\*May edit\*\* line/);
  });
  it("names a phase whose wave line names no units once, and passes one that says no units", () => {
    const units = [unit("A1", "Edit `src/a.ts`."), unit("A2", "Edit `src/b.ts`.", "`src/b.ts`")];
    const empty = checkout(planOf(units, ""));
    assert.deepEqual(planIssues(empty.root, empty.plan).issues, [
      "phase 1: no units in its wave line; name them as Units: A1, A2., or write no units for a phase with none",
    ]);
    const none = checkout(planOf(units, "no units"));
    assert.deepEqual(planIssues(none.root, none.plan).issues, []);
  });
});
