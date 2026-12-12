import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pageRelPath } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { forwardLinks, readStages, wouldBeLink } from "./lint-forward-links.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** A fixture tree holding `pages` (stage page names, so the reading order places them), removed after `body`. */
function withTree<T>(pages: Record<string, string>, body: (dir: string) => T): T {
  const dir = mkdtempSync(join(tmpdir(), "lint-forward-links-"));
  try {
    for (const [name, text] of Object.entries(pages)) {
      const path = join(dir, pageRelPath(name));
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    }
    return body(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const PAGES = {
  "clause.md": "# Clause\n\nSee [later](#later-part).\n\n## Later part\n\nText.\n",
  "numeric-derivation.md": "# Numbers\n\nBack to [the clause](clause.md).\n",
};

describe("lint-forward-links", () => {
  it("says whether a would-be link points forward, and refuses an unknown anchor or a page that is no stage page", () => {
    withTree(PAGES, (dir) => {
      const stages = readStages(dir, true);
      assert.deepEqual(stages.names, ["clause.md", "numeric-derivation.md"]);
      assert.deepEqual(wouldBeLink(stages, "clause.md", "numeric-derivation.md"), {
        forward: true,
        line: "forward link: numeric-derivation.md comes after clause.md (beginner band, numeric-derivation.md; beginner band, clause.md)",
      });
      assert.deepEqual(wouldBeLink(stages, "numeric-derivation.md", "clause.md#later-part"), { forward: false, line: "OK: clause.md#later-part is not after numeric-derivation.md" });
      assert.deepEqual(wouldBeLink(stages, "numeric-derivation.md", "clause.md#no-such-id-here"), { refuse: "no anchor #no-such-id-here in clause.md" });
      assert.deepEqual(wouldBeLink(stages, "clause.md", "nope.md"), { refuse: "nope.md is not a stage page" });
      assert.deepEqual(wouldBeLink(stages, "nope.md", "clause.md"), { refuse: "nope.md is not a stage page" });
    });
  });

  it("names a link to a later section of its own page, a forward link and an unknown anchor, and no backward link", () => {
    const pages = { ...PAGES, "clause.md": PAGES["clause.md"] + "\nOn to [numbers](numeric-derivation.md) and [nothing](numeric-derivation.md#gone).\n" };
    withTree(pages, (dir) => {
      assert.deepEqual(forwardLinks(readStages(dir, true)), [
        "clause.md:3: link to a later section of this page (clause.md#later-part)",
        "clause.md:9: forward link to numeric-derivation.md",
        "clause.md:9: no anchor #gone in numeric-derivation.md",
      ]);
    });
  });

  // Spawned on purpose, once: the script reads --root, lists each finding on stderr and exits 1. Run with this Node
  // and the tsx loader, never through npm, whose config warnings would land on stderr.
  it("run as a script on a --root tree, lists the findings on stderr and exits 1", () => {
    withTree(PAGES, (dir) => {
      const run = spawnSync(process.execPath, ["--import", "tsx", "scripts/lint-forward-links.ts", "--root", dir], { cwd: root, encoding: "utf8" });
      assert.equal(run.status, 1, run.stdout);
      assert.equal(
        run.stderr,
        "Forward links in stage pages (1):\n  clause.md:3: link to a later section of this page (clause.md#later-part)\n" +
          "Fix: teach the section first, move the link to the target's own section, or drop it (docs/meta/grammar-docs.md#teach-now-dont-preview-later).\n",
      );
    });
  });
});
