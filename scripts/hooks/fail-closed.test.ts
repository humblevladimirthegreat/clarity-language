import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const helper = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "fail-closed.mjs")).href;

/** Run a hook script named `name`.mjs whose body is `body`, run under `failClosed`. */
function runHook(name: string, body: string) {
  const dir = mkdtempSync(join(tmpdir(), "fail-closed-"));
  try {
    const file = join(dir, `${name}.mjs`);
    writeFileSync(file, `import { failClosed } from ${JSON.stringify(helper)};\nfailClosed(${body});\n`);
    return spawnSync("node", [file], { input: "{}", encoding: "utf8" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("failClosed", () => {
  it("blocks the call when the hook's body throws a TypeError, naming the hook and the error", () => {
    const out = runHook("guard-thing", "() => { const input = null; return input.tool_input.command; }");
    assert.equal(out.status, 2);
    assert.equal(out.stdout, "");
    assert.match(out.stderr, /^Blocked: the guard-thing hook \(scripts\/hooks\/guard-thing\.mjs\) crashed/);
    assert.match(out.stderr, /TypeError: Cannot read properties of null/);
  });

  it("blocks the call when an async body rejects", () => {
    const out = runHook("guard-async", "async () => { await null; throw new RangeError('no such row'); }");
    assert.equal(out.status, 2);
    assert.match(out.stderr, /the guard-async hook/);
    assert.match(out.stderr, /RangeError: no such row/);
  });

  it("leaves a body that decides alone", () => {
    const allow = runHook("guard-ok", "() => { process.stdout.write('ok'); }");
    assert.equal(allow.status, 0);
    assert.equal(allow.stdout, "ok");
    assert.equal(allow.stderr, "");
    const deny = runHook("guard-deny", "() => { process.stderr.write('no'); process.exit(2); }");
    assert.equal(deny.status, 2);
    assert.equal(deny.stderr, "no");
  });
});
