import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { pageRefusal } from "./lint-prose-style.ts";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

describe("lint:prose path arguments", () => {
  it("refuses a path outside docs/grammar/ and a page that does not exist there, and takes a page that does", () => {
    const page = (name: string) => join(root, "docs", "grammar", name);
    assert.equal(pageRefusal(join(root, "docs", "meta", "doc-style.md")), "grammar pages only, not docs/meta/doc-style.md");
    assert.equal(pageRefusal(join(root, "docs", "grammar")), "grammar pages only, not docs/grammar");
    assert.equal(pageRefusal(page("no-such-page.md"), () => false), "no such page: docs/grammar/no-such-page.md");
    assert.equal(pageRefusal(page("clause.md"), () => true), null);
  });

  // Spawned on purpose, once (tsx itself, so npx adds no warning to stderr): the script reads its PAGE arguments
  // against the folder npm was run from and refuses in one line with exit 2, no stack trace.
  it("run as a script, refuses a missing page under docs/grammar/ in one line with exit 2", async () => {
    const child = spawn(join(root, "node_modules", ".bin", "tsx"), ["scripts/lint-prose-style.ts", "docs/grammar/no-such-page.md"], { cwd: root, env: { ...process.env, INIT_CWD: root }, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    const code = await new Promise<number | null>((done) => child.on("close", done));
    assert.deepEqual({ code, stdout, stderr }, { code: 2, stdout: "", stderr: "lint-prose-style: no such page: docs/grammar/no-such-page.md (see --help)\n" });
  });
});
