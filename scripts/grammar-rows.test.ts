import { before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { BADGE_END, BADGE_START } from "../src/grammar/trait-badge.js";
import { NO_CITE } from "../src/grammar/render.js";
import { ArgError, badgeDrift, driftLines, lostBlocks, pageName, parseArgs, run } from "./grammar-rows.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

type Run = { status: number | null; out: string; err: string };

/** The test's one spawn, for the wiring: the tool reads its arguments, runs, and exits 0. Node and the tsx loader, never npm, whose config warnings would land on stderr. */
let rendered: Promise<Run> | undefined;
function renderJoined(): Promise<Run> {
  rendered ??= new Promise((done, fail) => {
    const child = spawn(process.execPath, ["--import", "tsx", "scripts/grammar-rows.ts", "--render", "src/grammar/hooks/joined.ts"], { cwd: root });
    let out = "";
    let err = "";
    child.stdout.setEncoding("utf8").on("data", (d: string) => (out += d));
    child.stderr.setEncoding("utf8").on("data", (d: string) => (err += d));
    child.on("error", fail);
    child.on("close", (status) => done({ status, out, err }));
  });
  return rendered;
}

describe("grammar-rows --render", () => {
  before(() => void renderJoined());

  it("prints a grammar file's rows, every anchor's block", async () => {
    const run = await renderJoined();
    assert.equal(run.status, 0, run.err);
    assert.match(run.out, /^grammar-rows --render src\/grammar\/hooks\/joined\.ts: \d+ row\(s\) in \d+ block\(s\)/);
    assert.match(run.out, /^hooked-joins\.md#hooked-joins$/m);
    assert.match(run.out, /^ {2}row word\.family\.hookCompound \|/m);
  });

  it("prints a grammar file's word rules, a row's shape among them", async () => {
    const run = await renderJoined();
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

  it("names a block whose page is gone or that sits under no heading, never one with no cite or on a meta page", () => {
    const isMeta = (page: string) => page === "solver.md";
    const off = [{ anchor: NO_CITE }, { anchor: "solver.md#rows" }, { anchor: "gone.md#lost" }];
    assert.deepEqual(lostBlocks(off, ["clause.md#no-such-heading"], isMeta), ["gone.md#lost", "clause.md#no-such-heading"]);
    assert.deepEqual(lostBlocks(off.slice(0, 2), [], isMeta), []);
  });

  it("refuses to write a grammar file", () => {
    assert.throws(() => run(["--render", "hooks/joined.ts", "--write"]), new ArgError("--render --write takes pages, not grammar files (hooks/joined.ts); name the pages their rows cite"));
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

  it("refuses a page path the page-name lookup does not reach", () => {
    assert.throws(
      () => pageName("cheat-sheets/word-reach.md"),
      new ArgError("cheat-sheets/word-reach.md is not a grammar stage page; give a page name (word-reach.md) or its path under docs/grammar/<band>/"),
    );
  });

  it("takes a stage page's path from the repo root or from docs/grammar/", () => {
    assert.deepEqual(["docs/grammar/intermediate/word-reach.md", "intermediate/word-reach.md", "word-reach.md"].map(pageName), ["word-reach.md", "word-reach.md", "word-reach.md"]);
  });
});

describe("grammar-rows stamp flags", () => {
  it("reads --confirm's sections and --bare-confirms, and runs no --check beside them", () => {
    assert.deepEqual(parseArgs(["--confirm", "clause.md#subject", "clause.md#object"]), { confirm: ["clause.md#subject", "clause.md#object"] });
    assert.deepEqual(parseArgs(["--bare-confirms"]), { bareConfirms: true });
  });
});
