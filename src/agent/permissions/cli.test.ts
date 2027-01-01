/** The `permissions` CLI (docs/meta/agent-permissions.md#cli): the verdict, the canonical text, the why reply and a question. */
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { before, describe, it } from "node:test";
import { format } from "node:util";

import { warmSolver } from "../../interpret/solve-warm.js";
import { main } from "./cli.js";
import { ab } from "../../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const fixture = join(dirname(fileURLToPath(import.meta.url)), "fixtures", "log.txt");

class Exit extends Error {
  constructor(readonly code: number) {
    super(`exit ${code}`);
  }
}

/** The CLI run on ARGS in this process: what it printed and its exit status. */
async function run(...args: string[]): Promise<{ status: number; stdout: string; stderr: string }> {
  const saved = { log: console.log, exit: process.exit, exitCode: process.exitCode };
  let stdout = "";
  let stderr = "";
  console.log = (...parts: unknown[]) => void (stdout += `${format(...parts)}\n`);
  process.exit = ((code?: number) => {
    throw new Exit(code ?? 0);
  }) as typeof process.exit;
  process.exitCode = undefined;
  let status: number;
  try {
    await main(args, { env: {}, argv1: "scripts/permissions.ts", err: (text) => void (stderr += text) });
    status = Number(process.exitCode ?? 0);
  } catch (error) {
    if (!(error instanceof Exit)) throw error;
    status = error.code;
  } finally {
    console.log = saved.log;
    process.exit = saved.exit;
    process.exitCode = saved.exitCode;
  }
  return { status, stdout, stderr };
}

const call = (payload: string) => ["--action", "write", "--payload", payload, "--agent", ab("azozon")];

describe("permissions CLI", () => {
  it("prints the verdict, its basis and the act; --why adds the records and the test", async () => {
    assert.equal((await run(fixture, ...call("src/a.ts"))).stdout, ab("allow (allowed)\nact: zazozon d<src/a.ts> varuyol.\n", "zazozon", "varuyol"));
    const { stdout } = await run(fixture, ...call("src/b.ts"), "--why");
    assert.equal(stdout, ab("deny (forbidden)\nact: zazozon d<src/b.ts> varuyol.\nwhy: forbidden\n  t:1.0 Ahelan: yazozon zawan d<src/b.ts> varuyol hwuvum.\n", "zazozon", "varuyol", "Ahelan", "yazozon zawan", "varuyol hwuvum"));
  });
  it("on ask, prints the question", async () => {
    const { stdout } = await run(fixture, ...call("src/c.ts"), "--silence", "ask");
    assert.match(stdout, ab(/^ask \(silence\)\n.*\nquestion: yem zuwen varuyol d<src\/c\.ts> hwuvam\. {2}\(y-soft-question \| /, "yem zuwen varuyol", "hwuvam"));
  });
  it("--state prints the canonical text", async () => {
    assert.equal((await run(fixture, "--state")).stdout, ab("Policy: zazozon d<src/a.ts> varuyol hwuval.\nAhelan: yazozon zawan d<src/b.ts> varuyol hwuvum.\n", "zazozon", "varuyol hwuval", "Ahelan", "yazozon zawan", "varuyol hwuvum"));
  });
  it("--ask answers a question about the state, and exits 1 on one it cannot ask", async () => {
    assert.equal((await run(fixture, "--ask", ab("yel zazozon varuyol dar hwuval."))).stdout, ab('d<src/a.ts>  (d-OPAQUE["src/a.ts"])\n  azozon write src/a.ts: allow (allowed)\n', "azozon"));
    const bad = await run(fixture, "--ask", ab("zazozon vowurol."));
    assert.deepEqual([bad.status, bad.stdout], [1, "cannot ask: it is no yes / no or fill question\n"]);
  });
  it("refuses a call with a part missing, and --ask beside a call", async () => {
    assert.equal((await run(fixture, "--action", "write")).status, 2);
    assert.equal((await run(fixture, ...call("src/a.ts"), "--ask", ab("yel zazozon varuyol dar hwuval."))).status, 2);
  });
});
