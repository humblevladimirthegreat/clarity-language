import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { hasHeredoc, stdinReader } from "./deny-stdin-read.mjs";

// Hook runs here must not land in the real hook-fire log; the fire-log case sets its own.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "deny-stdin-read.mjs");

const STRAY_CAT = "cd /x && cat > /dev/null; mkdir -p d && cat > d/f.py <<'EOF'\nprint(1)\nEOF\npython3 d/f.py";

describe("deny-stdin-read", () => {
  it("finds a heredoc or here-string the shell would run", () => {
    for (const command of [
      "cat > tmp/scratch/fix.py <<'EOF'\nimport pathlib\nEOF\npython3 tmp/scratch/fix.py",
      "python3 - <<EOF\nprint('a << b')\nEOF",
      "cat <<-\"END\"\n\tx\n\tEND",
      "grep -c x <<< \"$text\"",
      `git commit -m "$(cat <<'EOF'\nsubject\n\nbody\nEOF\n)"`,
      "x=`cat <<EOF\nhi\nEOF\n`",
      "bash -c 'cat <<EOF\nhi\nEOF'",
    ]) {
      assert.ok(hasHeredoc(command), command);
    }
    for (const command of ["grep -n '<<' f", "echo $((1 << 3))", "cat < in.txt > out.txt 2>&1"]) {
      assert.ok(!hasHeredoc(command), command);
    }
  });

  it("denies a stdin read that nothing feeds, beside a heredoc", () => {
    const heredoc = "\ncat > f <<'EOF'\nbody\nEOF";
    for (const [command, word] of [
      [STRAY_CAT, "cat"],
      [`grep -n pattern${heredoc}`, "grep"],
      [`grep -n pattern $f${heredoc}`, "$f"],
      [`if grep -q x; then echo y; fi${heredoc}`, "grep"],
      [`sed 's/a/b/' > out${heredoc}`, "sed"],
      [`read -r line${heredoc}`, "read"],
      [`x=$(cat)${heredoc}`, "cat"],
      [`wc -l 2>&1 | tail -1${heredoc}`, "wc"],
      [`python3${heredoc}`, "python3"],
      [`tee log.txt${heredoc}`, "tee"],
      [`cat -${heredoc}`, "cat"],
    ]) {
      const found = stdinReader(command);
      assert.ok(found, command);
      assert.ok(found.statement.includes(word!) || found.why.includes(word!), `${command}: ${JSON.stringify(found)}`);
    }
  });

  it("lets heredocs, fed readers and commands without a heredoc through", () => {
    const heredoc = "\ncat > f <<'EOF'\nbody\nEOF";
    for (const command of [
      "cat > tmp/scratch/fix.py <<'EOF'\nimport pathlib\nEOF\npython3 tmp/scratch/fix.py",
      "python3 - <<'EOF'\nprint(1)\nEOF",
      `git commit -m "$(cat <<'EOF'\nsubject\n\nbody\nEOF\n)"`,
      "grep -c x <<< \"$text\"",
      "read -r a b <<<'1 2'",
      `grep -n pattern file.md 2>/dev/null${heredoc}`,
      `grep -rn pattern${heredoc}`,
      `grep -e a -e b docs/x.md${heredoc}`,
      `grep -n pattern "$f"${heredoc}`,
      `echo hi | cat > out${heredoc}`,
      `git log | head -5 | wc -l${heredoc}`,
      `sort < in.txt > out.txt${heredoc}`,
      `head -n 5 file.txt${heredoc}`,
      `jq -n '{a: 1}'${heredoc}`,
      `jq --arg k v '.x' data.json${heredoc}`,
      `while read -r l; do echo "$l"; done < list.txt${heredoc}`,
      `for f in a b; do grep x $f; done${heredoc}`,
      `node scripts/x.mjs${heredoc}`,
      `xargs -a list.txt echo${heredoc}`,
      "cat > /dev/null; grep x",
      "grep x $f",
      "echo $((1 << 3)); cat",
    ]) {
      assert.equal(stdinReader(command), null, command);
    }
  });

  it("prints a deny decision when run as the hook", () => {
    const input = JSON.stringify({ tool_input: { command: STRAY_CAT } });
    const out = execFileSync("node", [hook], { input, encoding: "utf8" });
    const decision = JSON.parse(out).hookSpecificOutput;
    assert.equal(decision.permissionDecision, "deny");
    assert.match(decision.permissionDecisionReason, /`cat`/);
    const heredoc = JSON.stringify({ tool_input: { command: "cat > f <<'EOF'\nhi\nEOF" } });
    assert.equal(execFileSync("node", [hook], { input: heredoc, encoding: "utf8" }), "");
  });

  it("logs one fire line for a deny and none for a pass-through", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    const run = (command: string) =>
      spawnSync("node", [hook], { input: JSON.stringify({ tool_input: { command }, session_id: "s1" }), env: { ...process.env, HOOK_FIRE_LOG: log } });
    try {
      run("cat <<EOF\nhi\nEOF");
      assert.ok(!existsSync(log));
      run(STRAY_CAT);
      const lines = readFileSync(log, "utf8").trimEnd().split("\n");
      assert.equal(lines.length, 1);
      assert.deepEqual([JSON.parse(lines[0]!).hook, JSON.parse(lines[0]!).kind], ["deny-stdin-read", "deny"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
