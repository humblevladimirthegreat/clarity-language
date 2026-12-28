import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

// @ts-expect-error: a plain .mjs helper with no type declarations
import { allCommands, baseName, commandCall, commandsIn, commandStart, gitCall, npmRun, ownText, readCommand, textsOf, withoutParser } from "./shell-read.mjs";

type Word = { text: string; quoted: boolean };
type Command = { op: string; keyword: string | null; words: Word[]; operands: Word[]; assigns: { name: string; value: Word | null }[]; redirects: { op: string; target: Word | null }[]; blocks: Command[]; fed: boolean; piped: boolean; background: boolean };

/** A command on one line: its operator, its blocks, its words joined by `·`, its assignments, its redirects, and its marks. */
function shown(c: Command): string {
  const words = c.keyword === null ? c.words : [{ text: c.keyword }, ...c.operands];
  const marks = [c.fed && "fed", c.piped && "piped", c.background && "bg"].filter(Boolean).map((m) => `<${m}>`);
  const parts = [c.op, c.blocks.map((b) => `${b.keyword}/`).join(""), ...c.assigns.map((a) => `${a.name}:=${a.value?.text}`), words.map((w) => w.text).join("·"), ...c.redirects.map((r) => `${r.op}${r.target?.text ?? ""}`), ...marks];
  return parts.filter(Boolean).join(" ");
}

/** Each command text, with the commands it runs. */
const COMMANDS: [string, string[]][] = [
  // Quotes and escapes.
  [`npm run "run-queue" 'a b' n"p"m "a\\"b" a\\ b`, [`npm·run·run-queue·a b·npm·a"b·a b`]],
  [`git commit -m "npm run foo; npm run release"`, ["git·commit·-m·npm run foo; npm run release"]],
  [`grep "a\\|b" f # npm run release; x`, ["grep·a\\|b·f"]],
  // Substitutions: a word of their command, and commands of their own, inside double quotes too.
  ["kill 123 $(pgrep x)", ["kill·123·$(pgrep x)", "pgrep·x"]],
  [`kill "$(pgrep x)"`, ["kill·$(pgrep x)", "pgrep·x"]],
  ["kill -9 `pgrep node`", ["kill·-9·`pgrep node`", "pgrep·node"]],
  ["echo ${x:-$(npm run release)}; diff <(ls a) b", ["echo·${x:-$(npm run release)}", "npm·run·release", "; diff·<(ls a)·b", "ls·a"]],
  // A backtick in double quotes or a heredoc's body is prose.
  ['git commit -m "keep `runner/src/run-queue.ts` out"', ["git·commit·-m·keep `runner/src/run-queue.ts` out"]],
  ["cat <<EOF\n`tsx a.ts` $(npm run y)\nEOF\nls", ["cat << <fed>", "npm·run·y", "; ls"]],
  ["cat > n.md <<'EOF' && ls\n$(npm run y); npm run z\nEOF", ["cat >n.md << <fed>", "&& ls"]],
  // Operators, redirects and assignments.
  ["a && b || c | d; e &\nf", ["a", "&& b", "|| c <piped>", "| d <fed>", "; e <bg>", "& f"]],
  ["npm run x 2>&1 >> log < in", ["npm·run·x >&1 >>log <in <fed>"]],
  [`A=1 B="x $(ls)" npm run x; C=2`, ["A:=1 B:=x $(ls) npm·run·x", "ls", "; C:=2"]],
  ["export A=\"b c\"; env A=b npm x", ["export·A=b c", "; env·A=b·npm·x"]],
  // Blocks.
  ["( cd x && ls ) | wc", ["( <piped>", "(/ cd·x <piped>", "&& (/ ls <piped>", "| wc <fed>"]],
  ["for f in $(ls a); do cat $f; done < list", ["for·f·$(ls a) <list <fed>", "ls·a", "for/ cat·$f <fed>"]],
  ["while read -r l; do :; done; if a; then b; else c; fi", ["while", "while/ read·-r·l", "while/ :", "; if", "if/ a", "if/ b", "if/ c"]],
  ["f() { ls; }; case $x in a) b;; esac; [[ -f $(which q) ]] && time ! d", ["function·f", "function/ {", "function/{/ ls", "; case·$x", "case/ b", "; [[", "which·q", "&& d"]],
  // A text handed to a shell or npx.
  [`bash -lc "npm run 'x' && git push" arg`, ["bash·-lc·npm run 'x' && git push·arg", "npm·run·x", "&& git·push"]],
  ["timeout 60 sh -o pipefail -c 'a; b'; npx -p t -c \"npm run x\"", ["timeout·60·sh·-o·pipefail·-c·a; b", "a", "; b", "; npx·-p·t·-c·npm run x", "npm·run·x"]],
  ["bash scripts/x.sh -c y; npx tsx -c 'a b'", ["bash·scripts/x.sh·-c·y", "; npx·tsx·-c·a b"]],
  // A wrapper by its path, and one whose flag takes a value.
  [`/usr/bin/env bash -c 'npm run x'; /usr/bin/time -f %e sh -c y`, ["/usr/bin/env·bash·-c·npm run x", "npm·run·x", "; /usr/bin/time·-f·%e·sh·-c·y", "y"]],
  ["", []],
];

describe("shell-read", () => {
  it("reads each command's words, operators, redirects and blocks, and the commands inside it", () => {
    for (const [text, commands] of COMMANDS) {
      const read = readCommand(text);
      assert.equal(read.error, null, text);
      assert.deepEqual(allCommands(read).map(shown), commands, text);
    }
  });

  it("gives the parser's error, one in a substitution or a handed text too, but none in prose", () => {
    for (const text of ["echo 'a", "for f (a b) echo $f", "echo $(if a; then)", `bash -c "if a; then"`]) assert.equal(typeof readCommand(text).error, "string", text);
    assert.equal(readCommand('git commit -m "a `if (` b"').error, null);
  });

  it("gives no commands for a text with an error, and a command's own text without its substitutions, its heredoc's body and its block's body", () => {
    assert.deepEqual(commandsIn("ls; echo 'a"), []);
    assert.deepEqual(commandsIn("ls; pwd").map(textsOf), [["ls"], ["pwd"]]);
    const own = (text: string): string[] => commandsIn(text).map(ownText);
    assert.deepEqual(own('A="b c" echo "x $(ls a) y" > f 2>&1'), ['A="b c" echo "x  y" >f >&1', "ls a"]);
    assert.deepEqual(own("cat <<EOF > f\nbody\nEOF"), ["cat << >f"]);
    assert.deepEqual(own("for f in a b; do cat $f; done < list; [[ -f $(which q) ]]"), ["f a b <list", "cat $f", "[[ -f  ]]", "which q"]);
    assert.deepEqual(own('git commit -m "a `b` c"'), ['git commit -m "a `b` c"']);
  });

  it("marks a word any of which was quoted", () => {
    assert.deepEqual(readCommand(`wc $f "$f" a'b' ''`).commands[0].words.map((w: Word) => [w.text, w.quoted]), [["wc", false], ["$f", false], ["$f", true], ["ab", true], ["", true]]);
  });

  it("finds a command's name past its wrappers, the script npm runs and git's subcommand", () => {
    const first = (text: string) => readCommand(text).commands[0];
    assert.deepEqual(commandCall(first("A=1 env -u X B=2 timeout -s KILL 60 /usr/bin/ls -l")), { name: "ls", args: ["-l"] });
    assert.equal(commandCall(first("A=1")), null);
    for (const text of ["/usr/bin/env npm run x", "/usr/bin/time -f %e npm run x", "env X=/usr/bin/time npm run x", "/usr/bin/nohup timeout -k 5 60 /usr/bin/npm run x"]) assert.equal(npmRun(first(text))?.script, "x", text);
    assert.equal(commandCall(first("xargs -I {} kill {}")).name, "xargs");
    assert.deepEqual(commandCall(first("xargs -I {} kill {}"), ["xargs"]), { name: "kill", args: ["{}"] });
    assert.deepEqual(["/usr/bin/env", "env", "a/"].map(baseName), ["env", "env", ""]);
    assert.equal(commandStart(["/usr/bin/sudo", "-u", "me", "ls"], ["sudo"]), 3);
    const scripts: [string, string | null][] = [
      ["npm run -s verify -- --changed", "verify"], ["npm --prefix . run -w x build", "build"], ["nohup npm test -- a.ts", "test"], ["npm run-script a:b", "a:b"],
      ["npm run -s $g", null], [`npm run "$g"`, null], ["npm ci", null], ["git commit -m 'npm run foo'", null], ["npm run", null],
    ];
    for (const [text, script] of scripts) assert.equal(npmRun(first(text))?.script ?? null, script, text);
    assert.deepEqual(npmRun(first("npm run -s run-queue -- --status")).args, ["--", "--status"]);
    assert.deepEqual(gitCall(first("git -C /r -c a=b merge --ff-only topic")), { sub: "merge", args: ["--ff-only", "topic"], dir: "/r" });
    assert.equal(gitCall(first("grep git merge")), null);
    assert.deepEqual(textsOf(first("a 'b c'")), ["a", "b c"]);
  });

  it("lets only a lone npm ci run while the parser is missing, and not through a linked node_modules", () => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), "shell-read-")));
    try {
      for (const name of ["main/node_modules", "own/node_modules", "linked/docs"]) mkdirSync(join(dir, name), { recursive: true });
      for (const name of ["main", "own", "linked"]) writeFileSync(join(dir, name, "package.json"), "{}");
      symlinkSync(join(dir, "main", "node_modules"), join(dir, "linked", "node_modules"));
      assert.equal(withoutParser("npm ci", join(dir, "own")), null);
      assert.equal(withoutParser(" npm  ci\n", join(dir, "main")), null);
      assert.match(withoutParser("npm ci", join(dir, "linked", "docs")), new RegExp(`is a link.*Run \`npm ci\` in ${join(dir, "main")} instead`));
      for (const command of ["npm ci && ls", "cd x; npm ci", "npm ci --force", "ls", ""]) assert.match(withoutParser(command, join(dir, "own")), /Run `npm ci` as the whole command/, command);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
