import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { describe, it } from "node:test";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { nudgeDue, runsFullVerify, truthCheckStale } from "./nudge-truth-check.mjs";

const SOLVER = "src/interpret/translate.ts";
const LOG = "tmp/logs/truth-check.txt";

/** Runs `body` on a folder that holds `files`, each written at its number of seconds, with a git whose branch changed `changed`. */
function onBranch(files: Record<string, number>, changed: string[], body: (root: string, run: () => object) => void): void {
  const root = mkdtempSync(join(tmpdir(), "truth-check-nudge-"));
  try {
    for (const [path, at] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), "");
      utimesSync(join(root, path), at, at);
    }
    body(root, () => ({ ok: true, out: changed.join("\n") }));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

describe("nudge-truth-check", () => {
  it("finds a full verify, not a scoped check, a baseline or a read of the last run", () => {
    for (const command of ["npm run verify", "npm run -s verify > tmp/scratch/v.log 2>&1", "cd /w/wt && npm run verify -- --allow-generate"])
      assert.equal(runsFullVerify(command), true, command);
    for (const flags of ["--changed", "--changed --lints", "--since main", "--since=main --reuse", "--baseline --reuse --snapshot", "--fast", "--last", "--wait", "--help"])
      assert.equal(runsFullVerify(`npm run verify -- ${flags}`), false, flags);
    assert.equal(runsFullVerify("grep -n 'npm run verify' docs/meta/build.md"), false);
  });

  it("calls the truth check stale when a solver file the branch changed is newer than its log, or it has none", () => {
    const stale = (files: Record<string, number>, changed: string[]): boolean => {
      let answer = false;
      onBranch(files, changed, (root, run) => (answer = truthCheckStale(root, run)));
      return answer;
    };
    assert.equal(stale({ [SOLVER]: 200, [LOG]: 100 }, [SOLVER]), true, "changed after the check");
    assert.equal(stale({ [SOLVER]: 200 }, [SOLVER]), true, "no check");
    assert.equal(stale({ [SOLVER]: 100, [LOG]: 200 }, [SOLVER]), false, "checked, then committed");
    assert.equal(stale({ [SOLVER]: 200, [LOG]: 100 }, []), false, "the branch changed no solver file");
    assert.equal(stale({ "src/interpret/translate.test.ts": 200 }, ["src/interpret/translate.test.ts"]), false, "only a test");
    assert.equal(stale({}, [SOLVER]), false, "a deleted file");
  });

  it("passes over a clone with no main, and throws on any other git failure", () => {
    assert.equal(truthCheckStale("/r", () => ({ ok: false, out: "unknown revision", reason: "no-such-ref" })), false);
    assert.throws(() => truthCheckStale("/r", () => ({ ok: false, out: "broken", reason: "other" })), /failed in \/r: broken/);
  });

  it("nudges a phase owner once, as a session or a subagent, and no one else", () => {
    onBranch({ [SOLVER]: 200 }, [SOLVER], (root, run) => {
      const dir = join(root, "markers");
      const env = { PHASE_OWNER_CONTEXT: "180000" };
      const input = { session_id: "s1", cwd: root, tool_input: { command: "npm run verify" } };
      assert.equal(nudgeDue(input, {}, dir, run), false, "a session that owns no phase");
      assert.equal(nudgeDue({ ...input, agent_id: "a1", agent_type: "worker" }, env, dir, run), false, "a leaf");
      assert.equal(nudgeDue(input, env, dir, run), true);
      assert.equal(nudgeDue(input, env, dir, run), false, "once a session");
      const owner = { ...input, cwd: "/", agent_id: "a2", agent_type: "phase-owner", tool_input: { command: `cd ${root} && npm run verify` } };
      assert.equal(nudgeDue(owner, {}, dir, run), true, "an owner that runs as a subagent");
    });
  });
});
