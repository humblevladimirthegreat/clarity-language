/** Tests for scripts/lib/closed-pipe.ts. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { describe, it } from "node:test";

/** Runs `code` after `name` of closed-pipe.ts, closes its stdout at the first print, and gives how it ended. */
async function closedAfterOne(name: string, code: string): Promise<{ exit: number | null; err: string }> {
  const helper = JSON.stringify(join(import.meta.dirname, "closed-pipe.ts"));
  const child = spawn(process.execPath, ["--input-type=module", "-e", `const { ${name} } = await import(${helper}); ${name}(); ${code}`], { stdio: ["ignore", "pipe", "pipe"] });
  let err = "";
  child.stderr.on("data", (d: Buffer) => (err += d));
  await once(child.stdout, "data");
  child.stdout.destroy();
  const [exit] = (await once(child, "close")) as [number | null];
  return { exit, err };
}

describe("exitOnClosedPipe", () => {
  it("ends a command quietly once its reader closes stdout", async () => {
    assert.deepEqual(await closedAfterOne("exitOnClosedPipe", `setInterval(() => console.log("a line"), 1);`), { exit: 0, err: "" });
  });
});

describe("outliveClosedPipe", () => {
  // Ten prints that fail, then the command's own end. No listener of its own on stdout, which would stand in for the helper's.
  const goesOn = `
    let failed = 0;
    const timer = setInterval(() => {
      process.stdout.write("a line\\n", (error) => (failed += error ? 1 : 0));
      if (failed < 10) return;
      clearInterval(timer);
      console.error("at its end");
      process.exitCode = 3;
    }, 1);`;

  it("lets a command print on and end with its own exit code once its reader closes stdout", async () => {
    assert.deepEqual(await closedAfterOne("outliveClosedPipe", goesOn), { exit: 3, err: "at its end\n" });
  });

  it("throws any other error of stdout", async () => {
    const { exit, err } = await closedAfterOne("outliveClosedPipe", `console.log("a line"); setTimeout(() => process.stdout.emit("error", Object.assign(new Error("the disk is full"), { code: "ENOSPC" })), 1);`);
    assert.equal(exit, 1);
    assert.match(err, /the disk is full/);
  });
});
