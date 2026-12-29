import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { checkoutRoot } from "../lib/checkout-root.ts";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { hasHeredoc, stdinReader } from "./deny-stdin-read.mjs";

// Hook runs here must not land in the real hook-fire log; the spawn case sets its own.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = checkoutRoot();
const hook = join(root, "runner", "src", "hooks", "deny-stdin-read.mjs");

const STRAY_CAT = "cd /x && cat > /dev/null; mkdir -p d && cat > d/f.py <<'EOF'\nprint(1)\nEOF\npython3 d/f.py";

/** The command that hung on an empty `tsx -e` until its Bash timeout, as the phase owner sent it. */
const EMPTY_TSX = String.raw`cat src/write/details-adverb.ts; sed -n 36,52p src/write/meaning.ts; sed -n 36,48p src/forms/fill-ask.ts; grep -n "slot:nextDescriber" -r src/write src/forms --include='*.ts' | grep -v generated | grep -v test | head; npx --no-install tsx -e "" ; cat > tmp/scratch/deg.ts <<'EOF'
import { loadDefaultTables } from "../../../src/text/default-tables.js";
import { readTurn } from "../../../src/replay/corpus.js";
import { project, saidOf } from "../../../src/write/meaning.js";
import { write } from "../../../src/write/write.js";
const tables = loadDefaultTables();
for (const t of ["zodozel guzemel vowurol. welazem.", "zodozel guzemel vowurol. welazem wal.", "zodozel guzemel vowurol. wal welazem.", "zodozel guzemel vowurol. wruwul."]) {
  try { const v = project(readTurn(t, tables), tables).at(-1)!; console.log(t, JSON.stringify(saidOf(v)?.claim.details), JSON.stringify(saidOf(v)?.frames), JSON.stringify(realize(v, tables))); } catch (e) { console.log(t, String(e).split("\n")[0]); }
}
EOF
npx --no-install tsx tmp/scratch/deg.ts 2>&1 | grep -v "npm warn"`;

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
      // zsh expands a stage's words before it joins the stage to its pipe.
      [`ls | echo "$(cat)"${heredoc}`, "cat"],
      [`{ echo "$(cat)"; }${heredoc}`, "cat"],
      [`wc -l 2>&1 | tail -1${heredoc}`, "wc"],
      [`python3${heredoc}`, "python3"],
      [EMPTY_TSX, "tsx"],
      [`npx tsx --eval ''${heredoc}`, "tsx"],
      [`tsx${heredoc}`, "tsx"],
      [`tee log.txt${heredoc}`, "tee"],
      [`cat -${heredoc}`, "cat"],
      // In a quoted substitution, and in a text handed to a shell.
      [`echo "lines: $(grep -c x)"${heredoc}`, "grep"],
      [`bash -c 'cat > out'${heredoc}`, "cat"],
      // A variable that may be empty: set to no literal text, set for another command only, or set too late.
      ...[
        "f=; wc -l $f",
        "f=$B; wc -l $f",
        'f="$B"; wc -l $f',
        "f=$(ls); wc -l $f",
        "f=a.md sed -n 1p $f",
        "wc -l $f; f=a.md",
        'f=""$B; wc -l $f',
        "f=${B:-${C}}; wc -l $f",
        "f=$B:t; wc -l $f",
        "f=${B}[1]; wc -l $f",
        "f=a.md$(wc -l $f)",
        // A value that is an option or stdin.
        "f=-; cat $f",
        "f=$B-l; wc $f",
        // An assignment that may not run, or runs in another shell.
        "test -e x && f=a.md; wc -l $f",
        "test -e x &&\nf=a.md; wc -l $f",
        "cd x && f=a.md || wc -l $f",
        "test -e x || f=a.md; wc -l $f",
        "test -e x || f=a.md && wc -l $f",
        "(f=a.md); wc -l $f",
        "x=$(f=a.md); wc -l $f",
        "f=a.md | cat; wc -l $f",
        "f=a.md|cat; wc -l $f",
        "f=a.md & wc -l $f",
        "f=a.md && ls & wc -l $f",
        "for x in $B; do\nf=a.md\ndone; wc -l $f",
        "for x in $B; do echo done\nf=a.md\ndone; wc -l $f",
        "if test -e x; then\nf=a.md\nfi; wc -l $f",
        "g() {\nf=a.md\n}; wc -l $f",
        "case $x in\na)\nf=a.md\n;;\nesac; wc -l $f",
        "ls # note; f=a.md\nwc -l $f",
        // A known variable that is changed again.
        "f=a.md; f=; wc -l $f",
        "f=a.md; test -e x && f=$B; wc -l $f",
        "f=a.md; unset f; wc -l $f",
        "f=a.md; read -r f < x; wc -l $f",
        "f=a.md; for f in $B; do ls; done; wc -l $f",
        "f=a.md; for x in 1; do f=; done; wc -l $f",
        // Another empty word that would take the file's place.
        "f=a.md; grep $p $f",
        "f=a.md; head -n $n $f",
        "f=a.md; head -n$n $f",
        'f=a.md; head -n"$n" $f',
      ].map((read) => [`${read}${heredoc}`, "$f"]),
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
      `grep -nE "code[\\"'](l|m)[\\"']" $(cat tmp/x.txt) | cut -d: -f1,2 > tmp/out.txt${heredoc}`,
      `wc -l $(cat tmp/x.txt)${heredoc}`,
      `echo hi | cat > out${heredoc}`,
      `git log | head -5 | wc -l${heredoc}`,
      `sort < in.txt > out.txt${heredoc}`,
      `head -n 5 file.txt${heredoc}`,
      `jq -n '{a: 1}'${heredoc}`,
      `jq --arg k v '.x' data.json${heredoc}`,
      `while read -r l; do echo "$l"; done < list.txt${heredoc}`,
      `for f in a b; do grep x $f; done${heredoc}`,
      `node scripts/x.mjs${heredoc}`,
      `npx --no-install tsx -e "console.log(1)"${heredoc}`,
      `npx tsx tmp/scratch/x.ts${heredoc}`,
      `tsx tmp/scratch/x.ts${heredoc}`,
      "npx tsx - <<'EOF'\nconsole.log(1)\nEOF",
      `npx tsc${heredoc}`,
      // A variable an earlier statement set to a value holding literal text.
      ...[
        "B=/workspaces/x; f=$B.R5/docs/a.md; sed -i '59{p}' $f",
        "f=a.md; sed -n 1p $f",
        "f=a.md && wc -l $f",
        "f=a.md && { sed -n 1p $f; ls; }",
        "cd x && f=a.md && wc -l $f",
        "f='a.md'\nwc -l ${f}",
        "export f=\"$B\"/a.md; wc -l $f",
        "f=tmp/$(date +%s).log; wc -l $f",
        "f=${B}notes; wc -l $f",
        "f=a.md; x=$(wc -l $f)",
        "f=a.md; (cd x && wc -l $f)",
        "f=a.md; if test -e x; then wc -l $f; fi",
        "f=a.md; for x in 1 2; do echo $x; done; wc -l $f",
        "p=word; f=a.md; grep $p $f",
        "f=a.md; wc -l $g $f",
        'f="$B/a_b.md"; wc -l $f',
        "cd x && f=a.md && { ls; sed -n 1p $f; } > out && wc -l $f",
      ].map((read) => `${read}${heredoc}`),
      `xargs -a list.txt echo${heredoc}`,
      // Text the shell does not run, and input that feeds a whole block, a handed text or an output substitution.
      `ls # expand the $(cat) by hand${heredoc}`,
      `{ ls; cat; } < in.txt${heredoc}`,
      "bash -c 'cat > out' <<'EOF'\nbody\nEOF",
      `ls | tee >(grep x > out)${heredoc}`,
      `ls | { echo "$(cat)"; }${heredoc}`,
      `( echo "$(cat)" ) < in${heredoc}`,
      `ls | bash -c 'echo "$(cat)"'${heredoc}`,
      // A command the shell reader cannot read.
      `cat; echo 'open${heredoc}`,
      `cat; if true; then ls${heredoc}`,
      "cat > /dev/null; grep x",
      "grep x $f",
      "echo $((1 << 3)); cat",
    ]) {
      assert.equal(stdinReader(command), null, command);
    }
  });

  it("prints a deny decision naming the reader and logs one fire line when run as the hook", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    try {
      const input = JSON.stringify({ tool_input: { command: STRAY_CAT }, session_id: "s1" });
      const out = execFileSync("node", [hook], { input, encoding: "utf8", env: { ...process.env, HOOK_FIRE_LOG: log } });
      const decision = JSON.parse(out).hookSpecificOutput;
      assert.equal(decision.permissionDecision, "deny");
      assert.match(decision.permissionDecisionReason, /`cat`/);
      const lines = readFileSync(log, "utf8").trimEnd().split("\n");
      assert.equal(lines.length, 1);
      assert.deepEqual([JSON.parse(lines[0]!).hook, JSON.parse(lines[0]!).kind], ["deny-stdin-read", "deny"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
