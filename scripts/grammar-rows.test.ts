import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { BADGE_END, BADGE_START } from "../src/grammar/trait-badge.js";
import { badgeDrift, driftLines, helpText, parseArgs, USAGE } from "./grammar-rows.ts";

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

  describe("badgeDrift, on a page in memory", () => {
    const badge = (id: string, text: string) => ({ anchor: `p.md#${id}`, lines: [BADGE_START, text, BADGE_END] });
    const page = (alpha: string[], beta: string[]) => ["# P", "", "## Alpha", ...alpha, "", "Text.", "", "## Beta", ...beta, "", "More."].join("\n");
    const region = (text: string) => [BADGE_START, text, BADGE_END];

    it("is up to date when each badge's region is in place", () => {
      const md = page(region("*a*"), region("*b*"));
      assert.deepEqual(badgeDrift(md, md, [badge("alpha", "*a*"), badge("beta", "*b*")]), { markdown: md, unplaced: [], missing: [], stale: false });
    });

    it("names a missing badge, and the page is not stale", () => {
      const md = page(region("*a*"), []);
      const drift = badgeDrift(md, md, [badge("alpha", "*a*"), badge("beta", "*b*")]);
      assert.deepEqual(drift.missing, ["p.md#beta"]);
      assert.equal(drift.stale, false);
      assert.equal(drift.markdown, page(region("*a*"), region("*b*")));
    });

    it("calls a region that differs stale, not missing", () => {
      const md = page(region("*old*"), region("*b*"));
      const drift = badgeDrift(md, md, [badge("alpha", "*a*"), badge("beta", "*b*")]);
      assert.deepEqual(drift.missing, []);
      assert.equal(drift.stale, true);
    });

    it("calls a region under a heading with no badge stale", () => {
      const md = page(region("*a*"), region("*b*"));
      const drift = badgeDrift(md, md, [badge("alpha", "*a*")]);
      assert.deepEqual(drift.missing, []);
      assert.equal(drift.stale, true);
    });

    it("gives a missing badge and a stale page each their own line", () => {
      const md = page(region("*old*"), []);
      const drift = badgeDrift(md, md, [badge("alpha", "*a*"), badge("beta", "*b*")]);
      assert.deepEqual(driftLines("docs/grammar/p.md", drift), [
        "  docs/grammar/p.md: 1 trait badge(s) missing",
        "  docs/grammar/p.md: grammar-rows blocks or trait badges are stale",
      ]);
    });
  });

  it("refuses to write a grammar file", () => {
    const run = rows("--render", "hooks/joined.ts", "--write");
    assert.equal(run.status, 2);
    assert.match(run.err, /--render --write takes pages, not grammar files \(hooks\/joined\.ts\)/);
    assert.doesNotMatch(run.err, /^\s+at /m);
  });
});

describe("grammar-rows arguments", () => {
  it("takes a name after --write as one more name of --render", () => {
    assert.deepEqual(parseArgs(["--render", "--write", "a.md", "b.md"]), parseArgs(["--render", "a.md", "b.md", "--write"]));
    assert.deepEqual(parseArgs(["--render", "--write", "a.md", "b.md"]), { render: ["a.md", "b.md"], write: true });
  });

  it("adds a repeated flag's names to its list", () => {
    assert.deepEqual(parseArgs(["--check", "a", "--check", "b"]), { check: ["a", "b"] });
  });

  it("prints the header comment on --help and -h, even after a bad argument, and exits 0", () => {
    for (const flag of ["--help", "-h"]) {
      const run = rows("--bogus", flag);
      assert.equal(run.status, 0, run.err);
      assert.equal(run.out.trim(), helpText());
      for (const name of ["--check", "--page", "--lint", "--statuses", "--rulings", "--prose", "--render", "--write", "--help"]) assert.ok(run.out.includes(name), name);
      assert.match(run.out, /--rulings +the agent rulings ledger/);
    }
  });

  it("exits 2 on an unknown argument, with one message line and the usage, and no stack", () => {
    const run = rows("--bogus");
    assert.equal(run.status, 2);
    assert.equal(run.err.trim(), `grammar-rows: unknown argument --bogus\n${USAGE}`);
    assert.doesNotMatch(run.err, /^\s+at /m);
  });

  it("refuses a page path the page-name lookup does not reach, in one line", () => {
    for (const flag of ["--prose", "--render"]) {
      const run = rows(flag, "cheat-sheets/word-reach.md");
      assert.equal(run.status, 2);
      assert.equal(
        run.err.trim(),
        "grammar-rows: cheat-sheets/word-reach.md is not a grammar stage page; give a page name (word-reach.md) or its path under docs/grammar/<band>/",
      );
    }
  });

  it("takes a stage page's path from the repo root or from docs/grammar/", () => {
    const run = rows("--prose", "docs/grammar/intermediate/word-reach.md", "intermediate/word-reach.md");
    assert.equal(run.status, 0, run.err);
    assert.equal(run.out.match(/^grammar-rows --prose word-reach\.md \(judged\):/gm)?.length, 2);
  });
});
