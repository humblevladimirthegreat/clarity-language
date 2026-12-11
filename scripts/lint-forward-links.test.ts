import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pageRelPath } from "../docs/grammar/.vitepress/lib/reading-order.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Runs the lint with this Node and the tsx loader, never through npm, whose config warnings would land on stderr. */
function lint(...args: string[]) {
  const run = spawnSync(process.execPath, ["--import", "tsx", "scripts/lint-forward-links.ts", ...args], {
    cwd: root,
    encoding: "utf8",
  });
  return { status: run.status, out: run.stdout, err: run.stderr };
}

describe("lint-forward-links", () => {
  it("flags a would-be link to a later page", () => {
    const run = lint("--from", "clause.md", "--to", "numeric-derivation.md");
    assert.equal(run.status, 1);
    assert.match(run.err, /forward link: numeric-derivation\.md comes after clause\.md/);
  });

  it("accepts the reverse direction", () => {
    const run = lint("--from", "numeric-derivation.md", "--to", "clause.md");
    assert.equal(run.status, 0);
    assert.match(run.out, /OK: clause\.md is not after numeric-derivation\.md/);
  });

  it("rejects a missing anchor and a non-stage page with exit 2", () => {
    const anchor = lint("--from", "numeric-derivation.md", "--to", "clause.md#no-such-id-here");
    assert.equal(anchor.status, 2);
    assert.match(anchor.err, /no anchor #no-such-id-here in clause\.md/);
    assert.equal(lint("--from", "clause.md", "--to", "nope.md").status, 2);
  });

  it("treats one flag alone as a usage error", () => {
    assert.equal(lint("--from", "clause.md").status, 2);
    assert.equal(lint("--to", "clause.md").status, 2);
  });

  it("prints the usage on --help and -h, and exits 0, even beside a bad flag", () => {
    for (const flag of ["--help", "-h"]) {
      const run = lint("--from", "nope.md", flag);
      assert.equal(run.status, 0, run.err);
      for (const name of ["--from PAGE[#ID]", "--to PAGE[#ID]", "--help"]) assert.ok(run.out.includes(name), name);
    }
  });

  it("names a link to a later section of its own page in a --root fixture tree", () => {
    const dir = mkdtempSync(join(tmpdir(), "lint-forward-links-"));
    try {
      const pages: Record<string, string> = {
        "clause.md": "# Clause\n\nSee [later](#later-part).\n\n## Later part\n\nText.\n",
        "numeric-derivation.md": "# Numbers\n\nBack to [the clause](clause.md).\n",
      };
      for (const [name, text] of Object.entries(pages)) {
        const path = join(dir, pageRelPath(name));
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, text);
      }
      const run = lint("--root", dir);
      assert.equal(run.status, 1, run.out);
      assert.match(run.err, /clause\.md:3: link to a later section of this page \(clause\.md#later-part\)/);
      assert.doesNotMatch(run.err, /numeric-derivation\.md:/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("keeps the flagless corpus run", () => {
    const run = lint();
    assert.equal(run.status, 0);
    assert.equal(run.out, "OK: no forward links in stage pages.\n");
  });
});
