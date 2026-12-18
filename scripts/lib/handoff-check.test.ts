import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { HANDOFF_SECTIONS, handoffIssues, landableCut, sectionPaths } from "./handoff-check.ts";
import { cliIssues } from "./handoff-progress.ts";

const STORY = ["Body.", "", "## Definition of Done", "", "- `npm test` passes, with tests for:", "  - a nested part, not an item", "- `planner.md` is gone.", "- The docs say so.", "", "**After it lands:** reload.", ""].join("\n");

/** A handoff with every section, `body` replacing the sections it names, and `preamble` the text before them. */
function handoff(body: Partial<Record<(typeof HANDOFF_SECTIONS)[number], string>> = {}, preamble = "**Landable cut:** none (no cluster's commits are on the branch yet)"): string {
  const fill: Record<string, string> = {
    "Work map": "| D1 | tests | C1 |\n\n- C1 (D1): not landable (the tests are not written).",
    "Done items that hold": "- D2",
    "Closed files": "- `scripts/a.ts`",
    "Clusters left": "- **C1** (D1, D3a): `scripts/b.ts`",
    "Open files": "- `scripts/b.ts:12`: rename `x`.",
    Facts: "- `scripts/gone.ts` is deleted.",
    "Decisions settled": "None.",
    ...body,
  };
  return ["# Handoff", "", preamble, "", ...HANDOFF_SECTIONS.flatMap((s) => [`## ${s}`, "", fill[s]!, ""])].join("\n");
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
  it("names each missing section", () => {
    const text = handoff().replace("## Facts\n", "").replace("## Open files\n", "");
    assert.deepEqual(handoffIssues(checkout(), text, STORY), ["no `## Open files` section", "no `## Facts` section"]);
  });

  it("reads no heading inside a fence", () => {
    const text = handoff({ Facts: "```\n## Decisions settled\n```" }).replace(/## Decisions settled\n\nNone\.\n/, "");
    assert.deepEqual(handoffIssues(checkout(), text, STORY), ["no `## Decisions settled` section"]);
  });

  it("names a Done item named neither as held nor in a cluster left, counting a part's id for its item and no id in another section", () => {
    const text = handoff({ "Work map": "| D2 | gone | C2 |\n\n- C1 (D1a): landable.\n- C2: landable.", "Done items that hold": "None yet.", "Clusters left": "- **C1** (D1a): `scripts/b.ts`" });
    assert.deepEqual(handoffIssues(checkout(), text, STORY), [
      "Done item D2 (`planner.md` is gone.) is neither under *Done items that hold* nor in a cluster under *Clusters left*",
      "Done item D3 (The docs say so.) is neither under *Done items that hold* nor in a cluster under *Clusters left*",
    ]);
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

describe("handoff check: the landable cut", () => {
  const CUT = "(conducting.md#consolidate)";
  const LANDABLE = "| D1 | tests | C1 |\n\n- **C1** (D1): landable.\n- `C2` (D3): not landable (the docs are not written).";
  const issues = (preamble: string, workMap = LANDABLE): string[] => handoffIssues(checkout(), handoff({ "Work map": workMap }, preamble), STORY);

  it("takes `none` with its reason, or a cluster the Work map marks landable, after the Status line", () => {
    for (const value of ["none (no cluster's commits are on the branch yet)", "none: nothing landed", "None, the first cluster is open", "none; open", "none - open", "none — open", "C1: D2 holds through it", "**C1**", "`C1`, D2 holds"])
      assert.deepEqual(issues(`**Status:** READY\n\n**Landable cut:** ${value}`), [], value);
  });

  it("reads the value of the preamble's line, and none when there is no such line or it sits under a heading or in a fence", () => {
    assert.equal(landableCut(handoff({}, "**Status:** READY\n**Landable cut:**  C3: D1 holds. ")), "C3: D1 holds.");
    assert.equal(landableCut(handoff({}, "No line.")), null);
    assert.equal(landableCut(handoff({ Facts: "**Landable cut:** C1" }, "No line.")), null);
    assert.equal(landableCut(handoff({}, "```\n**Landable cut:** C1\n```")), null);
  });

  it("names a missing line, and one before the Status line", () => {
    assert.deepEqual(issues("Text."), [`no \`**Landable cut:**\` line before the first \`##\` heading ${CUT}`]);
    assert.deepEqual(issues("**Landable cut:** none (open)\n**Status:** READY"), [`the \`**Landable cut:**\` line comes before the \`**Status:**\` line, not after it ${CUT}`]);
  });

  it("names a bare none, a value that is neither form, and a cluster that is unknown or not landable", () => {
    for (const bare of ["none", "None."]) assert.deepEqual(issues(`**Landable cut:** ${bare}`), [`the \`**Landable cut:**\` line says \`none\` with no reason: say why no cut is reached, as \`none (<reason>)\` ${CUT}`]);
    assert.deepEqual(issues("**Landable cut:** nothing yet"), [`the \`**Landable cut:**\` value \`nothing yet\` is neither \`none\` with its reason nor a cluster id \`C<n>\` ${CUT}`]);
    assert.deepEqual(issues("**Landable cut:** C2"), [`the \`**Landable cut:**\` line names C2, which *Work map* marks \`not landable\` ${CUT}`]);
    assert.deepEqual(issues("**Landable cut:** C9 (D1)"), [`the \`**Landable cut:**\` line names C9, which no line under *Work map* marks \`landable\` ${CUT}`]);
  });

  it("names a cluster with no landable field, counting no item line that names it and ids under Clusters left too, and a not landable with no reason", () => {
    const text = handoff({ "Work map": "- D1 (tests): C1, open.\n- C2 (D3): not landable.\n1. C3: landable", "Clusters left": "- **C1** (D1, D3), C4: `scripts/b.ts`" });
    assert.deepEqual(handoffIssues(checkout(), text, STORY), [
      `cluster C1 has no line under *Work map* that starts with its id and says \`landable\` or \`not landable (<reason>)\` ${CUT}`,
      `cluster C2 is \`not landable\` under *Work map* with no reason in parentheses ${CUT}`,
      `cluster C4 has no line under *Work map* that starts with its id and says \`landable\` or \`not landable (<reason>)\` ${CUT}`,
    ]);
  });
});
