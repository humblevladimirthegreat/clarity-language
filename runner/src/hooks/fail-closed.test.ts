import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

// @ts-expect-error: a plain .mjs helper with no type declarations
import { failClosed } from "./fail-closed.mjs";
import { WITHOUT_PARSER } from "./without-parser.ts";

const helper = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "fail-closed.mjs")).href;
const reader = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "shell-read.mjs")).href;

/**
 * Run a hook script named `name`.mjs whose body is `body`, run under `failClosed`. A crash ends the process with
 * exit 2, so each of the two crash branches (a throw, a rejection) needs its own process.
 */
function runHook(name: string, body: string, input: object = {}, env: Record<string, string> = {}) {
  const dir = mkdtempSync(join(tmpdir(), "fail-closed-"));
  try {
    const file = join(dir, `${name}.mjs`);
    writeFileSync(file, `import { failClosed, hookInput } from ${JSON.stringify(helper)};\nimport { readCommand } from ${JSON.stringify(reader)};\nfailClosed(${body});\n`);
    return spawnSync("node", [file], { input: JSON.stringify(input), encoding: "utf8", env: { ...process.env, ...env } });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("failClosed", () => {
  it("blocks the call when the hook's body throws, naming the hook and the error", () => {
    const out = runHook("guard-thing", "() => { const input = null; return input.tool_input.command; }");
    assert.equal(out.status, 2);
    assert.equal(out.stdout, "");
    assert.match(out.stderr, /^Blocked: the guard-thing hook \(runner\/src\/hooks\/guard-thing\.mjs\) crashed/);
    assert.match(out.stderr, /TypeError: Cannot read properties of null/);
  });

  it("blocks the call when an async body rejects", () => {
    const out = runHook("guard-async", "async () => { await null; throw new RangeError('no such row'); }");
    assert.equal(out.status, 2);
    assert.match(out.stderr, /the guard-async hook/);
    assert.match(out.stderr, /RangeError: no such row/);
  });

  it("leaves a body that decides alone", () => {
    let ran = false;
    failClosed(() => {
      ran = true;
    }, "guard-ok");
    assert.equal(ran, true);
  });

  it("blocks a command and names npm ci while the shell parser's package is missing, and lets a lone npm ci through", () => {
    const read = `() => { const input = hookInput(); readCommand(input.tool_input.command); process.stdout.write("read"); }`;
    const missing = (command: string) => runHook("guard-shell", read, { cwd: tmpdir(), tool_input: { command } }, WITHOUT_PARSER);
    const blocked = missing("git status");
    assert.equal(blocked.status, 2);
    assert.match(blocked.stderr, /^Blocked: the hooks read a shell command with the package unbash.*`npm ci`/);
    const fix = missing("npm ci");
    assert.deepEqual([fix.status, fix.stdout, fix.stderr], [0, "", ""]);
    assert.equal(runHook("guard-shell", read, { tool_input: { command: "git status" } }).stdout, "read");
  });
});
