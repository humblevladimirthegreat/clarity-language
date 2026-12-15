import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";

import { GRAMMAR_DIR, REPO_ROOT } from "../../src/repo-paths.js";
import { applyMaps, pageKeyArg, pageKeyFile, pageKeyOf, resolveLinkPage, rewriteTargets } from "./link-rewrite.ts";
import { findPageReferences } from "./retarget-id.ts";

describe("cheat-sheet page keys", () => {
  it("keys a cheat sheet by its folder, the stage page by its filename", () => {
    assert.equal(pageKeyArg("cheat-sheets/roles.md"), "cheat-sheets/roles.md");
    assert.equal(pageKeyArg("roles.md"), "roles.md");
    assert.equal(pageKeyOf(join(GRAMMAR_DIR, "cheat-sheets", "roles.md")), "cheat-sheets/roles.md");
    assert.equal(pageKeyFile("cheat-sheets/roles.md"), join(GRAMMAR_DIR, "cheat-sheets", "roles.md"));
  });

  it("resolves links into the folder to the sheet", () => {
    assert.equal(resolveLinkPage("clause.md", "/cheat-sheets/roles#x"), "cheat-sheets/roles.md");
    assert.equal(resolveLinkPage("cheat-sheets/roles.md", "/roles#x"), "roles.md");
    assert.equal(resolveLinkPage("", "../grammar/cheat-sheets/consonants.md#n"), "cheat-sheets/consonants.md");
  });

  it("page-refs finds the sheet's references, not the stage page's", () => {
    const text = "See [sheet](/cheat-sheets/roles#a) and [page](/roles#b), and cheat-sheets/roles.md#c.";
    const sheet = findPageReferences(text, join(GRAMMAR_DIR, "beginner", "clause.md"), "cheat-sheets/roles.md").map((r) => r.id);
    const stage = findPageReferences(text, join(GRAMMAR_DIR, "beginner", "clause.md"), "roles.md").map((r) => r.id);
    assert.deepEqual(sheet, ["a", "c"]);
    assert.deepEqual(stage, ["b"]);
  });
});

describe("rewriteTargets", () => {
  it("scans the given files and folders", () => {
    const files = rewriteTargets([join(REPO_ROOT, "AGENTS.md")], [join(REPO_ROOT, "docs/meta/procedures")]);
    assert.ok(files.includes(join(REPO_ROOT, "AGENTS.md")) && files.includes(join(REPO_ROOT, "docs/meta/procedures/lexicon.md")));
  });

  it("throws on a scan folder or file that is missing, whose links would go stale", () => {
    assert.throws(() => rewriteTargets([], [join(REPO_ROOT, "no-such-folder")]), /link rewrite: cannot scan .*no-such-folder/);
    assert.throws(() => rewriteTargets([join(REPO_ROOT, "NO-SUCH.md")], []), /cannot scan .*NO-SUCH\.md/);
  });
});

describe("applyMaps on a page with editor data", () => {
  it("keeps checkpoint notes and a movedFrom route, and rewrites the body link", () => {
    const file = join(GRAMMAR_DIR, "beginner", "feelings.md");
    const page = [
      "---",
      "band: beginner",
      "checkpoint:",
      "  notes: moved from thanks-and-sorry.md#thanks-sorry",
      "movedFrom:",
      "  - from: /thanks-and-sorry.html#thanks-sorry",
      "---",
      "",
      "See [it](/thanks-and-sorry.html#thanks-sorry).",
    ].join("\n");
    const map = new Map([["thanks-and-sorry.md#thanks-sorry", "thanks-and-sorry.md#sorry"]]);
    const { text, changes } = applyMaps(page, file, map);
    const lines = text.split("\n");
    assert.equal(lines[3], "  notes: moved from thanks-and-sorry.md#thanks-sorry");
    assert.equal(lines[5], "  - from: /thanks-and-sorry.html#thanks-sorry");
    assert.equal(lines[8], "See [it](/thanks-and-sorry.html#sorry).");
    assert.equal(changes.length, 1);
  });
});
