/** Tests for runner/src/lib/closed-pipe.ts. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { describe, it } from "node:test";

describe("exitOnClosedPipe", () => {
  it("ends a command quietly once its reader closes stdout", async () => {
    const helper = JSON.stringify(join(import.meta.dirname, "closed-pipe.ts"));
    const code = `const { exitOnClosedPipe } = await import(${helper}); exitOnClosedPipe(); setInterval(() => console.log("a line"), 1);`;
    const child = spawn(process.execPath, ["--input-type=module", "-e", code], { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    child.stderr.on("data", (d: Buffer) => (err += d));
    await once(child.stdout, "data");
    child.stdout.destroy();
    const [exit] = await once(child, "close");
    assert.deepEqual({ exit, err }, { exit: 0, err: "" });
  });
});
