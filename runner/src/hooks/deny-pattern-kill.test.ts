import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { patternKill } from "./deny-pattern-kill.mjs";

// Hook runs here must not land in the real hook-fire log; the spawn case sets its own.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const hook = join(root, "runner", "src", "hooks", "deny-pattern-kill.mjs");

describe("deny-pattern-kill", () => {
  it("denies stopping processes picked by name or command line", () => {
    for (const command of [
      'pkill -f "verify.*--snapshot"',
      "pkill node",
      "pkill -9 -f tsx",
      "pkill -SIGSTOP -f tsx",
      "sudo pkill -f verify",
      "cd /tmp && pkill -f verify",
      "/usr/bin/pkill -x node",
      "killall node",
      "killall -9 tsx",
      "kill $(pgrep -f verify)",
      "kill $(pgrep -f x)",
      "pgrep x | xargs kill",
      "pgrep -af verify; kill 1234 $pid",
      "kill -9 `pgrep node`",
      "pgrep -f 'tsx --test' | xargs kill -9",
      "pgrep -f verify | xargs -r -n 1 kill",
      "kill $(pidof node)",
      "kill -9 -1",
      "kill -- -1",
      "kill -s KILL -1",
    ]) {
      assert.ok(patternKill(command), command);
    }
  });

  it("lets a stop by id through, and a mention", () => {
    for (const command of [
      "kill 1234",
      "kill -9 1234 5678",
      "kill -TERM 1234",
      "kill -- -1234",
      "kill -1 1234",
      "kill -s STOP 1234",
      'kill "$pid"',
      "pkill -P 1234",
      "pkill -TERM -P 1234",
      "pkill --parent=1234 -f worker",
      "pkill -g 1234",
      "pgrep -af verify",
      "pgrep -P 1234 | xargs kill",
      'pgrep -af "vitepress preview"; kill 12345 12346',
      'pgrep -af "vitepress preview" && kill -- -12345',
      "grep -rn pkill runner/src/hooks",
      'git commit -m "no more pkill -f; kill by pid"',
      "echo 'killall node'",
      "npm test -- runner/src/hooks/deny-pattern-kill.test.ts",
      "cat > notes.txt <<'EOF'\npkill -f verify\nkillall node\nEOF",
    ]) {
      assert.equal(patternKill(command), null, command);
    }
  });

  it("denies a kill whose targets hold a substitution that lists by name, quoted too, and passes written pids beside a redirect", () => {
    for (const command of ["kill 123 $(pgrep x)", 'kill "$(pgrep x)"', 'kill -9 123 "$(pidof node)"', "for p in $(pgrep -f x); do kill $p; done"]) assert.ok(patternKill(command), command);
    for (const command of ["kill 123 $(cat server.pid)", "kill 123 456 2>/dev/null; pgrep -af x"]) assert.equal(patternKill(command), null, command);
  });

  it("denies a kill behind a runner named by its path, and behind one whose flag takes a value", () => {
    for (const command of ["/usr/bin/env pkill node", "sudo -u me pkill -f x", "pgrep -f x | xargs -I {} kill -9 {}", "timeout -s KILL 60 killall node"]) assert.ok(patternKill(command), command);
    for (const command of ["cat pids | xargs -I {} kill {}", "/usr/bin/env kill 123"]) assert.equal(patternKill(command), null, command);
  });

  it("passes a command the reader cannot read", () => {
    assert.equal(patternKill("pkill -f verify; echo 'a"), null);
  });

  // Spawned on purpose, once; what passes is `patternKill`'s, tested above.
  it("prints a deny decision that names the stop by id, and logs one fire line, when run as the hook", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    try {
      const input = JSON.stringify({ tool_input: { command: "pkill -f verify" }, session_id: "s1" });
      const out = execFileSync("node", [hook], { input, encoding: "utf8", env: { ...process.env, HOOK_FIRE_LOG: log } });
      const decision = JSON.parse(out).hookSpecificOutput;
      assert.equal(decision.permissionDecision, "deny");
      assert.match(decision.permissionDecisionReason, /^pkill by name or command line is denied.*kill <pid>/);
      const lines = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
      assert.deepEqual(lines.map((l) => [l.hook, l.kind, l.session]), [["deny-pattern-kill", "deny", "s1"]]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
