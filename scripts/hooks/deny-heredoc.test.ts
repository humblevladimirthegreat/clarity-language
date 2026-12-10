import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { hasHeredoc } from "./deny-heredoc.mjs";

// Hook runs here must not land in the real hook-fire log; the fire-log case sets its own.
process.env.HOOK_FIRE_LOG = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "deny-heredoc.mjs");

describe("deny-heredoc", () => {
  it("denies a heredoc or here-string the shell would run", () => {
    for (const command of [
      "cat > tmp/scratch/fix.py <<'EOF'\nimport pathlib\nEOF\npython3 tmp/scratch/fix.py",
      "cd /x && cat > /dev/null; mkdir -p d && cat > d/f.py <<'EOF'\nprint(1)\nEOF",
      "python3 - <<EOF\nprint('a << b')\nEOF",
      "cat <<-\"END\"\n\tx\n\tEND",
      "grep -c x <<< \"$text\"",
      "read -r a b <<<'1 2'",
      `git commit -m "$(cat <<'EOF'\nsubject\n\nbody\nEOF\n)"`,
      "x=`cat <<EOF\nhi\nEOF\n`",
      "bash -c 'cat <<EOF\nhi\nEOF'",
      `zsh -lc "wc -l <<< hi"`,
    ]) {
      assert.ok(hasHeredoc(command), command);
    }
  });

  it("lets a quoted <<, a shift and other redirects through", () => {
    for (const command of [
      "grep -n '<<' src/realize/tables.ts",
      'grep -rn "<<EOF" docs/meta',
      `git commit -m "doc: explain <<'EOF' heredocs"`,
      "git log --grep '$(cat <<'",
      "echo $((1 << 3))",
      "(( mask = 1 << 4 )); echo $mask",
      "cat < input.txt > out.txt 2>&1",
      "npm test -- scripts/hooks/deny-heredoc.test.ts",
    ]) {
      assert.ok(!hasHeredoc(command), command);
    }
  });

  it("prints a deny decision when run as the hook", () => {
    const input = JSON.stringify({ tool_input: { command: "cat <<EOF\nhi\nEOF" } });
    const out = execFileSync("node", [hook], { input, encoding: "utf8" });
    assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecision, "deny");
    const quiet = execFileSync("node", [hook], { input: JSON.stringify({ tool_input: { command: "npm test" } }), encoding: "utf8" });
    assert.equal(quiet, "");
  });

  it("logs one fire line for a deny and none for a pass-through", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    const run = (command: string) =>
      spawnSync("node", [hook], { input: JSON.stringify({ tool_input: { command }, session_id: "s1" }), env: { ...process.env, HOOK_FIRE_LOG: log } });
    try {
      run("grep '<<' f");
      assert.ok(!existsSync(log));
      run("cat <<EOF\nhi\nEOF");
      const lines = readFileSync(log, "utf8").trimEnd().split("\n");
      assert.equal(lines.length, 1);
      assert.deepEqual([JSON.parse(lines[0]!).hook, JSON.parse(lines[0]!).kind], ["deny-heredoc", "deny"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
