import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { readReloadCommand, reloadCommandPath, runReloadCommand, setReloadCommand } from "./reload-command.ts";

describe("the command at reload", () => {
  let root = "";
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "reload-command-"));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("runs nothing with no command waiting", async () => {
    const out: string[] = [];
    assert.equal(await runReloadCommand(root, (t) => out.push(String(t)), "sh"), null);
    assert.deepEqual(out, []);
  });

  it("runs the waiting command once, in the root, with its output and exit code logged", async () => {
    assert.equal(setReloadCommand(root, "echo hi > made.txt && echo done && exit 3").ok, true);
    const out: string[] = [];
    assert.equal(await runReloadCommand(root, (t) => out.push(String(t)), "sh"), 3);
    assert.equal(readFileSync(join(root, "made.txt"), "utf8"), "hi\n");
    const text = out.join("");
    assert.match(text, /command at reload: echo hi/);
    assert.match(text, /^done$/m);
    assert.match(text, /command at reload exited 3; reloading anyway/);
    assert.equal(existsSync(reloadCommandPath(root)), false, "a command is taken before it runs, so it runs once");
    assert.equal(await runReloadCommand(root, () => {}, "sh"), null);
  });

  it("clears a waiting command and refuses one with a line break", () => {
    assert.equal(setReloadCommand(root, "a\nb").ok, false);
    assert.equal(readReloadCommand(root), null);
    setReloadCommand(root, "true");
    assert.equal(readReloadCommand(root)?.command, "true");
    assert.deepEqual(setReloadCommand(root, ""), { ok: true, message: "cleared the command at reload" });
    assert.equal(readReloadCommand(root), null);
  });
});
