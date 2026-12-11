import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { doneItems, HANDOFF_SECTIONS, handoffIssues, sectionPaths } from "./handoff-check.ts";
import { cliIssues } from "./handoff-progress.ts";

const STORY = ["Body.", "", "## Definition of Done", "", "- `npm test` passes, with tests for:", "  - a nested part, not an item", "- `planner.md` is gone.", "- The docs say so.", "", "**After it lands:** reload.", ""].join("\n");

/** A handoff with every section, `body` replacing the sections it names. */
function handoff(body: Partial<Record<(typeof HANDOFF_SECTIONS)[number], string>> = {}): string {
  const fill: Record<string, string> = {
    "Work map": "| D1 | tests | C1 |",
    "Done items that hold": "- D2",
    "Closed files": "- `scripts/a.ts`",
    "Clusters left": "- **C1** (D1, D3a): `scripts/b.ts`",
    "Open files": "- `scripts/b.ts:12`: rename `x`.",
    Facts: "- `scripts/gone.ts` is deleted.",
    "Decisions settled": "None.",
    ...body,
  };
  return ["# Handoff", "", ...HANDOFF_SECTIONS.flatMap((s) => [`## ${s}`, "", fill[s]!, ""])].join("\n");
}

/** A temp checkout holding `files`. */
function checkout(files: string[] = ["scripts/a.ts", "scripts/b.ts", "AGENTS.md"]): string {
  const root = mkdtempSync(join(tmpdir(), "handoff-check-"));
  for (const f of files) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), "x\n");
  }
  return root;
}

describe("handoff check", () => {
  it("numbers the story's top-level Done bullets D1, D2, …", () => {
    assert.deepEqual(
      doneItems(STORY).map((i) => i.id),
      ["D1", "D2", "D3"],
    );
    assert.deepEqual(doneItems("No section.\n"), []);
  });

  it("passes a handoff with every section, every item held or left, and existing paths", () => {
    assert.deepEqual(handoffIssues(checkout(), handoff(), STORY), []);
  });

  it("names each missing section", () => {
    const text = handoff().replace("## Facts\n", "").replace("## Open files\n", "");
    const issues = handoffIssues(checkout(), text, STORY);
    assert.deepEqual(issues, ["no `## Open files` section", "no `## Facts` section"]);
  });

  it("reads no heading inside a fence", () => {
    const text = handoff({ Facts: "```\n## Decisions settled\n```" }).replace(/## Decisions settled\n\nNone\.\n/, "");
    assert.deepEqual(handoffIssues(checkout(), text, STORY), ["no `## Decisions settled` section"]);
  });

  it("names a Done item that is neither held nor in a cluster left, and counts a part's id for its item", () => {
    const issues = handoffIssues(checkout(), handoff({ "Done items that hold": "None yet.", "Clusters left": "- **C1** (D1a): `scripts/b.ts`" }), STORY);
    assert.equal(issues.length, 2);
    assert.match(issues[0]!, /^Done item D2 \(`planner\.md` is gone\.\) is neither/);
    assert.match(issues[1]!, /^Done item D3 /);
  });

  it("does not count an id named only in another section", () => {
    const issues = handoffIssues(checkout(), handoff({ "Done items that hold": "None.", "Work map": "| D2 | gone | C2 |" }), STORY);
    assert.equal(issues.length, 1);
    assert.match(issues[0]!, /^Done item D2 /);
  });

  it("names a story with no Done bullets", () => {
    assert.deepEqual(handoffIssues(checkout(), handoff(), "No section.\n"), ["the story has no `## Definition of Done` bullets to check against"]);
  });

  it("names a closed or open path that is not in the checkout", () => {
    const issues = handoffIssues(checkout(), handoff({ "Closed files": "- `scripts/a.ts`, `AGENTS.md`, `scripts/gone.ts`", "Open files": "- `docs/meta/x.md#id`: a section." }), STORY);
    assert.deepEqual(issues, ["`scripts/gone.ts` under *Closed files* is not in the checkout", "`docs/meta/x.md` under *Open files* is not in the checkout"]);
  });

  it("names a path that is both closed and open", () => {
    const issues = handoffIssues(checkout(), handoff({ "Closed files": "- `scripts/a.ts`\n- `scripts/b.ts`" }), STORY);
    assert.deepEqual(issues, ["`scripts/b.ts` is under both *Closed files* and *Open files*"]);
  });

  it("checks no path under Facts, and takes no identifier or glob for a path", () => {
    assert.deepEqual(sectionPaths(["`foo()` in `scripts/a.ts:3-9`, `scripts/*.ts`, `npm test`, `AGENTS.md`, `scripts/a.ts`"]), ["scripts/a.ts", "AGENTS.md"]);
  });

  it("reads a refill story with its standing epic's Done list, as the runner does", () => {
    const root = checkout();
    mkdirSync(join(root, "docs/backlog/epics"), { recursive: true });
    mkdirSync(join(root, "docs/backlog/stories"), { recursive: true });
    writeFileSync(join(root, "docs/backlog/epics/opt.md"), ["# Opt", "", "## Refill", "", "### Definition of Done", "", "- {story} is done.", "- The docs say so.", ""].join("\n"));
    const story = join(root, "docs/backlog/stories/r1.md");
    writeFileSync(story, `---\n${JSON.stringify({ status: "READY", epic: null, kind: "refill", standing: "opt.md" })}\n---\n\nBody with no Done section.\n`);
    const path = join(root, "handoff.md");
    writeFileSync(path, handoff({ "Done items that hold": "- D1", "Clusters left": "- **C1** (D2): `scripts/b.ts`" }));
    assert.deepEqual(cliIssues(root, path, story), []);
    writeFileSync(path, handoff({ "Done items that hold": "- D1", "Clusters left": "None." }));
    assert.equal(cliIssues(root, path, story).length, 1);
  });
});
