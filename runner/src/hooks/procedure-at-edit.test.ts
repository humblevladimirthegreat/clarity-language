import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { checkoutRoot } from "../lib/checkout-root.ts";
import { tmpPath } from "../lib/tmp-paths.ts";
import { gitFail, mockGit } from "../lib/git-mock.ts";
import { replay, replayAsync } from "../lib/git-replay.ts";
import { edit, SCENES } from "../lib/git-scenes/procedure-at-edit.ts";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { absoluteWrites, answer, bashEdits, callOf, commandDir, CONTEXT_CAP, missingScriptNotes, runNames, sectionsFor, stateFile, warningsFor, WARNINGS, writtenText } from "./procedure-at-edit.mjs";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { projectAdvice } from "./project-rules.mjs";

// test-git: real: one wiring test spawns the hook, which asks this checkout's git for its root and tracked meta pages.
const hook = join(dirname(fileURLToPath(import.meta.url)), "procedure-at-edit.mjs");
const repoRoot = checkoutRoot();

describe("procedure-at-edit", () => {
  it("names a missing npm script and the nearest one package.json has, on every call", async () => {
    const { result } = await replayAsync(SCENES, "missingScript");
    const note = "npm run lint-meta-docs: package.json has no such script; nearest: lint:meta-docs";
    for (const out of result.missing) assert.deepEqual(out, { hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: note } });
    assert.equal(result.present, null);
    assert.deepEqual(missingScriptNotes(["test"], null), [], "a checkout with no package.json gets no note");
  });

  it("reads the npm scripts a Bash command runs", () => {
    assert.deepEqual(runNames("cd wt && npm run -s things-check -- --x && npm run build; npm test"), ["things-check", "build"]);
    assert.deepEqual(runNames(undefined), []);
    assert.deepEqual(runNames("npm run -s run-queue -- --status; npm run -s procedure -- session-builds"), ["procedure"], "a status read is no runner call");
    assert.deepEqual(runNames("npm run -s run-queue -- --status && npm run -s run-queue"), ["run-queue"]);
    assert.deepEqual(runNames("npm run -s run-queue -- --status --parallel 2"), ["run-queue"], "another flag makes it a runner call");
  });

  it("takes a script's name from the command npm is given, past npm's flags, and none from a variable, quoted text or a heredoc's body", () => {
    assert.deepEqual(runNames('for g in a b; do npm run -s $g; done; npm run -s "lint:$g"'), []);
    assert.deepEqual(runNames("npm run -w x verify"), ["verify"]);
    assert.deepEqual(runNames("npm --prefix /w run -s token-report"), ["token-report"]);
    assert.deepEqual(runNames('git commit -m "npm run foo"'), []);
    assert.deepEqual(runNames("cat > a.md <<'EOF'\nnpm run foo\nEOF"), []);
    assert.deepEqual(runNames("npm run 2>/dev/null | grep lint"), [], "a redirect is no name");
    assert.deepEqual(runNames('if x; then echo "$(npm run a)"; fi; bash -c "npm run b"; git ls-files | xargs npm run -s c --'), ["a", "b", "c"]);
  });

  it("lets a command the shell reader cannot read through", () => {
    const command = "cd docs && python3 x.py; npm run foo; npm test | tail; TIMEFORMAT=%R; sed -i s/a/b/ docs/a.md; node -e \"writeFileSync('docs/a.md')\"; (";
    assert.deepEqual([runNames(command), bashEdits(command, "/w"), absoluteWrites(command.replaceAll("docs/", "/w/docs/")), commandDir(command, "/w")], [[], [], [], "/w"]);
    assert.equal(callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot })), null);
  });

  it("reports a Bash write by absolute path into another checkout against that checkout", () => {
    // checkoutOf walks up to a folder that exists before it asks git, so the folders are real and git is fake.
    const top = mkdtempSync(join(tmpdir(), "procedure-at-edit-"));
    try {
      const main = join(top, "main");
      const wt = join(main, "tmp", "worktrees", "x");
      mkdirSync(join(wt, "docs", "meta"), { recursive: true });
      const run = mockGit({ "rev-parse": (_args: string[], cwd: string) => (cwd === wt || cwd.startsWith(`${wt}/`) ? wt : main) });
      const bash = (command: string) => ({ tool_name: "Bash", tool_input: { command }, cwd: main });
      assert.deepEqual(callOf(bash(`cat > ${wt}/docs/meta/a.md <<EOF\nx\nEOF`), run), { root: wt, edits: ["docs/meta/a.md"], runs: [] });
      assert.deepEqual(callOf(bash(`echo x >> docs/b.md; echo y > ${wt}/docs/meta/a.md`), run), { root: wt, edits: ["docs/meta/a.md"], runs: [] }, "the written path's checkout wins");
      assert.deepEqual(callOf(bash(`cat ${wt}/docs/meta/a.md | grep x`), run), null, "a read is no edit");
    } finally {
      rmSync(top, { recursive: true, force: true });
    }
  });

  it("takes an edit's path relative to its checkout, and leaves other tools and paths outside a checkout", () => {
    const { result, root } = replay(SCENES, "calls");
    assert.deepEqual(result.newFile, { root, edits: ["src/things/new/b.ts"], runs: [] });
    assert.equal(result.read, null);
    assert.equal(result.ls, null);
    assert.deepEqual(result.asked, ["src/things"], "git runs in the nearest folder that exists, and a call that edits and runs nothing asks git nothing");
    assert.equal(replay(SCENES, "outside").result, null);
    // A spawn failure: no scene can make git fail to start.
    const missing = mockGit({ "rev-parse": gitFail("spawnSync git ENOENT", "spawn") });
    assert.throws(() => callOf(edit(root, "src/other.ts"), missing), /could not run in .*: spawnSync git ENOENT/);
  });

  it("takes the paths a Bash call writes as edits, and leaves a call that only reads them", () => {
    const { result, root } = replay(SCENES, "calls");
    assert.deepEqual(result.sed?.edits.slice(0, 4), [
      "docs/things/talking.md",
      "docs/things/deep/review.md",
      "docs/meta/choices.md",
      "docs/things/asking.md",
    ]);
    assert.deepEqual(result.script, { root, edits: ["docs/things/turns.md"], runs: ["page-index"] });
    assert.deepEqual(result.append?.edits, ["docs/things/a.md"]);
    assert.equal(result.reads, null);
  });

  it("takes only the paths a Bash write reaches: its sed -i or perl -i operands, its > and tee targets", () => {
    const edits = (command: string) => bashEdits(command, "/w");
    const handoff = "sed -i 's/a b/c/' docs/plans/active/x.md && npm run -s handoff-check -- --story docs/backlog/stories/x.md";
    assert.deepEqual(edits(handoff), ["docs/plans/active/x.md"], "a path a later read names is no edit");
    assert.deepEqual(edits("cat > tmp/scratch/a.ts <<'EOF'\nimport { x } from \"runner/src/run-queue.ts\";\nEOF"), [], "a heredoc's body is no operand");
    assert.deepEqual(edits("perl -pi -e 's/a/b/' src/a.ts"), ["src/a.ts"]);
    assert.deepEqual(edits("echo x > docs/a.md"), ["docs/a.md"]);
    assert.deepEqual(edits("grep -l x docs/c.md | tee scripts/b.ts"), ["scripts/b.ts"]);
    assert.deepEqual(edits("sed -i -e s/a/b/ -e s/c/d/ docs/a.md ./docs/b.md > /dev/null 2>&1"), ["docs/a.md", "docs/b.md"], "no plain word is the script after -e");
    assert.deepEqual(edits("sed -n 3p docs/a.md; sed -E -f docs/s.sed docs/b.md"), [], "a sed with no -i writes nothing");
    assert.deepEqual(edits("node -e \"require('fs').writeFileSync('docs/a.md', '')\" && cat docs/b.md"), ["docs/a.md", "docs/b.md"], "an inline script counts every path it names");
    const pathlib = "python3 - <<'EOF'\nimport pathlib\np=pathlib.Path(\"src/things/core.ts\")\nt=p.read_text()\np.write_text(t)\nEOF";
    assert.deepEqual(edits(pathlib), ["src/things/core.ts"], "a pathlib write is one too");
    assert.deepEqual(edits(pathlib.replace("p.write_text(t)", "print(t)")), [], "a pathlib read edits nothing");
    assert.deepEqual(absoluteWrites("cat /w/docs/a.md > /w/docs/b.md"), ["/w/docs/b.md"]);
    assert.deepEqual(edits('for n in 1 2; do sed -i "${n}s|\\"a b\\"|c|" src/a.ts; done'), ["src/a.ts"], "an escaped quote in the script");
    assert.deepEqual(edits("(ls > docs/a.md)"), ["docs/a.md"], "a bracket ends the word");
    assert.deepEqual(edits("node x.mjs 2> docs/a.md"), ["docs/a.md"], "stderr's file too");
  });

  it("reads the command a Bash write hands a shell or npx with -c the same way", () => {
    const edits = (command: string) => bashEdits(command, "/w");
    assert.deepEqual(edits('bash -c "sed -i s/a/b/ docs/x.md"'), ["docs/x.md"]);
    assert.deepEqual(edits("sh -c 'echo x > docs/a.md' && cat docs/b.md"), ["docs/a.md"]);
    assert.deepEqual(edits("bash -o pipefail -c \"grep x docs/c.md | tee scripts/b.ts\""), ["scripts/b.ts"]);
    assert.deepEqual(edits("bash -c \"sh -c 'perl -pi -e s/a/b/ src/a.ts'\""), ["src/a.ts"], "a shell's own -c string too");
    assert.deepEqual(edits('bash -c "grep x docs/y.md"'), [], "a read in the string edits nothing");
    assert.deepEqual(edits('echo "bash -c sed -i x docs/z.md"'), [], "a quoted mention hands no shell a command");
  });

  it("takes a phase-owner subagent's calls in its run worktree from a leading cd or the path, not its session's folder", () => {
    const { result, root } = replay(SCENES, "worktree");
    const wt = join(root, ".claude", "worktrees", "r");
    assert.deepEqual(result, {
      sed: { root: wt, edits: ["docs/things/a.md"], runs: [] },
      script: { root: wt, edits: [], runs: ["things-check"] },
      edit: { root: wt, edits: ["src/things/a.ts"], runs: [] },
    });
    assert.equal(commandDir("cd '../x' && ls; cd y && ls", "/w/a"), "/w/x");
    assert.equal(commandDir("ls && cd y && ls", "/w/a"), "/w/a", "only a leading cd");
  });

  it("delivers a tagged section, with its subsections, once per session, and one a Bash call's script matches", async () => {
    const { result } = await replayAsync(SCENES, "decide");
    const [first, again, byScript, otherSession, subagent, untagged] = result.once;
    const text = first.hookSpecificOutput.additionalContext as string;
    assert.match(text, /runner\/docs\/things\.md: #editing-things, ~\d+t/);
    assert.match(text, /Run the things check\.[\s\S]*Mind the detail\./);
    assert.doesNotMatch(text, /Never matched|The core/);
    assert.equal(first.hookSpecificOutput.permissionDecision, undefined);
    // The same section again, by another path or by a script it names: nothing.
    assert.equal(again, null);
    assert.equal(byScript, null);
    // Another session, or a subagent of this one, is a context of its own.
    assert.ok(otherSession);
    assert.ok(subagent);
    // A path no tag or warning matches: nothing.
    assert.equal(untagged, null);
    assert.match(result.script.hookSpecificOutput.additionalContext, /#editing-things/);
  });

  it("keeps its sections under the context cap, and names the rest with their size, unkeyed, once", () => {
    const body = (id: string) => [`## ${id}`, "x".repeat(6000)];
    const lib = {
      loadScopedPages: () => [{ file: "runner/docs/big.md", sections: [{ id: "one", parent: null }, { id: "two", parent: null }] }],
      matchSections: () => ({ printed: [0, 1] }),
      selectIds: (_page: unknown, ids: string[]) => ({ tokens: 1500, lines: body(ids[0]!) }),
    };
    const call = { root: "/r", edits: ["a/b.ts"], runs: [] };
    const { lines, keys } = sectionsFor(lib, call, new Set(), CONTEXT_CAP);
    const text = lines.join("\n");
    assert.ok(text.length < CONTEXT_CAP);
    assert.match(text, /^runner\/docs\/big\.md: #one, ~1500t$/m);
    assert.match(text, /^runner\/docs\/big\.md: #two, ~1500t not shown \(the hook's context cap\): print it with npm run -s procedure -- runner\/docs\/big\.md#two$/m);
    assert.deepEqual(keys, ["named:runner/docs/big.md#two", "runner/docs/big.md#one"]);
    // A later call delivers the one left out, and names nothing again.
    const later = sectionsFor(lib, call, new Set(keys), CONTEXT_CAP);
    assert.match(later.lines.join("\n"), /^runner\/docs\/big\.md: #two, ~1500t$/m);
    assert.deepEqual(later.keys, ["runner/docs/big.md#two"]);
  });

  it("gives the project's warnings once per session, by the path edited and by the script run, and its notes at every call", async () => {
    const { result } = await replayAsync(SCENES, "decide");
    const text = (out: { hookSpecificOutput: { additionalContext: string } }): string => out.hookSpecificOutput.additionalContext;
    const [test, testAgain, script, scriptAgain, outline, note, noteAgain] = result.warn;
    assert.equal(text(test), "one-test: run the file you edited alone.");
    assert.equal(testAgain, null);
    assert.equal(text(script), "measure: wait up to 600000 ms.");
    assert.equal(scriptAgain, null);
    assert.equal(outline, null, "a script no rule names gets nothing");
    for (const out of [note, noteAgain]) assert.equal(text(out), "written by a tool: docs/things/a.md");
    assert.equal(text(result.leaf), "measure: wait up to 175000 ms.", "a subagent other than a phase owner has a text of its own");
    assert.equal(text(result.owner), "measure: wait up to 600000 ms.");
  });

  it("loads the project's advice from the files its settings name, and stops on a file that gives none", async () => {
    const root = mkdtempSync(join(tmpdir(), "procedure-at-edit-"));
    const settings = (hooks: object): void => {
      mkdirSync(join(root, ".runner"), { recursive: true });
      writeFileSync(join(root, ".runner/project.json"), JSON.stringify({ hooks }));
    };
    try {
      settings({});
      const none = await projectAdvice(root);
      assert.deepEqual([none.warnings, none.notes({}, {})], [[], []]);
      writeFileSync(join(root, "a.mjs"), 'export const WARNINGS = [{ id: "a", text: "a" }];');
      writeFileSync(join(root, "b.mjs"), 'export const notes = (call) => ["b " + call.edits[0]];');
      writeFileSync(join(root, "c.mjs"), "export const other = 1;");
      settings({ advice: ["a.mjs", "b.mjs"] });
      const both = await projectAdvice(root);
      assert.deepEqual([both.warnings, both.notes({ edits: ["x"] }, {})], [[{ id: "a", text: "a" }], ["b x"]]);
      settings({ advice: ["a.mjs", "c.mjs"] });
      await assert.rejects(projectAdvice(root), /^Error: c\.mjs: exports neither/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("warns once a call that joins an edit script to an npm check with `;`, not one joined with `&&`", () => {
    const due = (command: string, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:script-then-check";
    const hang =
      "python3 tmp/scratch/dswi/c2d.py; npm run -s typecheck | grep moves; (time npm run -s find-moves -- --moves hooks --limit 30) 2>&1 | cut -c1-330";
    assert.deepEqual(due(hang), [key]);
    assert.deepEqual(due(hang, new Set([key])), []);
    assert.deepEqual(due("python3 tmp/scratch/x.py; npx tsc"), [key], "a call that runs no npm script is still seen");
    const joined =
      "python3 tmp/scratch/dswi/c1.py && grep -n '^import' scripts/lib/moves/{exceptions,feature,dossier,audit,moves,walk,dimensions}.ts scripts/find-moves.ts | grep -E 'space|src/shapes|invariant|dimensions.ts.*src|walk.ts'; grep -n 'invariant' scripts/lib/moves/dossier.ts | head -3";
    assert.deepEqual(due(joined), []);
    assert.deepEqual(due(hang.replace(";", " &&")), []);
    assert.deepEqual(due("python3 tmp/scratch/x.py\nnpx tsc"), [], "a line of its own");
    assert.deepEqual(due('git commit -m "python3 x.py; npx tsc"'), [], "quoted text is no call");
    assert.deepEqual(due(`cat > tmp/scratch/n.md <<'EOF'\n${hang}\nEOF`), [], "a heredoc's body is no call");
  });

  it("warns once a record-git call on named modules, a loop over them too, not one with --all", () => {
    const due = (command: string, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:runner-git";
    const loop =
      "for m in conduct land forms-drill-last run-story-launch run-story-launch-flow cli-run-story run-queue-cloud unit-worktree run-story-land " +
      "run-story-watch run-queue-procs; do npm run -s record-git -- $m --check 2>&1 | tail -1 | cut -c1-160; done";
    assert.deepEqual(due(loop), [key]);
    assert.deepEqual(due(loop, new Set([key])), []);
    assert.deepEqual(due("npm run record-git -- land; npm run record-git -- --all --check"), [key], "each statement is read alone");
    assert.deepEqual(due("npm run record-git -- --all --check"), []);
    assert.deepEqual(due("npm run -s record-git -- --check --all"), []);
  });

  it("warns once a call that edits a git scene file, or adds one with no record-git beside it", () => {
    const asked = (tool_name: string, tool_input: { command?: string; file_path?: string }, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name, tool_input, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, tool_input.command).keys : [];
    };
    const due = (command: string, delivered?: Set<string>): string[] => asked("Bash", { command }, delivered);
    const key = "warning:git-scene";
    const added =
      "node tmp/scratch/hsr/pages.mjs && git add runner/src/optimize.ts runner/src/optimize.test.ts runner/src/lib/git-scenes/optimize.ts docs/meta " +
      "docs/backlog/stories/agent-guards.md && npm run verify -- --changed --lints 2>&1 | tail -30";
    assert.deepEqual(due(added), [key]);
    assert.deepEqual(due(added, new Set([key])), []);
    assert.deepEqual(asked("Edit", { file_path: join(repoRoot, "runner/src/lib/git-scenes/optimize.ts") }), [key]);
    assert.ok(!due(`npm run -s record-git -- optimize && ${added}`).includes(key), "recorded in the same command");
    assert.deepEqual(due("git add runner/src/optimize.ts runner/src/lib/git-answers/optimize.json"), [], "no scene file");
    assert.deepEqual(due("git diff runner/src/lib/git-scenes/optimize.ts"), [], "only read");
  });

  it("warns once a call that writes a git commit or add into a script, not one that commits in the shell", () => {
    const key = "warning:git-commit";
    const warned = (tool_name: string, tool_input: { command?: string; file_path?: string; content?: string; old_string?: string; new_string?: string; edits?: object[] }, delivered = new Set<string>()): boolean => {
      const call = callOf({ tool_name, tool_input, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call !== null && warningsFor(call, delivered, tool_input.command, false, writtenText(tool_input)).keys.includes(key);
    };
    const moved = [
      "python3 - <<'EOF'",
      "p='runner/src/lib/git-scene.ts'; s=open(p).read()",
      "s=s.replace(anchor,'''export function leaveConflict({ git, write }: SceneSetup, path: string): void {",
      '  git("switch", "-q", "-c", "theirs");',
      '  write({ [path]: "theirs\\\\n" });',
      '  git("commit", "-q", "-am", "theirs");',
      "}",
      "",
      "'''+anchor)",
      "open(p,'w').write(s)",
      "EOF",
      "npm run -s record-git -- git-files && npm test -- runner/src/lib/git-files.test.ts runner/src/lib/git-answers.test.ts 2>&1 | tail -30",
    ].join("\n");
    assert.ok(warned("Bash", { command: moved }));
    assert.ok(!warned("Bash", { command: moved }, new Set([key])), "once");
    assert.ok(!warned("Bash", { command: moved.replace("git-scene.ts", "git-scenes/land.ts") }), "a scene file may");
    assert.ok(!warned("Bash", { command: 'git add runner/src/lib/git-scene.ts && git commit -m "add a helper" -- runner/src/lib/git-scene.ts' }), "the shell's own commit");
    const file = (path: string): { file_path: string } => ({ file_path: join(repoRoot, path) });
    const add = 'run("git", ["add", file]);\n';
    assert.ok(warned("Edit", { ...file("runner/src/lib/git-scene.ts"), old_string: "", new_string: add }));
    assert.ok(warned("Write", { ...file("runner/src/hooks/staged.mjs"), content: add }));
    assert.ok(warned("MultiEdit", { ...file("runner/src/land.ts"), edits: [{ old_string: "a", new_string: add }] }));
    assert.ok(!warned("Edit", { ...file("runner/src/land.test.ts"), old_string: "", new_string: add }), "a test file may");
    assert.ok(!warned("Edit", { ...file("runner/src/land.ts"), old_string: "", new_string: 'git(root, "worktree", "add", "-b", branch);' }), "a worktree is no write");
  });

  it("warns once a call that pipes a grep of a saved tool output into `head`", () => {
    const due = (command: string, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:cut-search";
    const saved = "~/.claude/projects/-workspaces-app--claude-worktrees-my-story/4f44dabd-9062-4f9d-8df0-7ae102fa5cb1/tool-results/bqlxsp2gc.txt";
    const cut =
      `F=${saved}; grep -vE "JOIN_SERIES_CONSTRUCTIONS|^docs/backlog|^docs/plans|generated|drill-baseline" $F | cut -c1-250 | head -80; echo; echo ENDPOINT; ` +
      `grep -rnE "SPAN_ENDPOINT_KIND" src docs/meta --include='*.ts' --include='*.md' | grep -v generated | cut -c1-330`;
    assert.deepEqual(due(cut), [key]);
    assert.deepEqual(due(cut, new Set([key])), []);
    assert.deepEqual(due(`grep -n JOIN_SERIES ${saved} | head -80`), [key], "the path in the grep itself");
    assert.deepEqual(due(`F=$(ls ${saved}); { grep -n JOIN_SERIES "$F"; } | head -80`), [key], "a variable set by a substitution");
    assert.deepEqual(due(cut.replace(" | head -80", "")), []);
    assert.deepEqual(due("grep -rn JOIN_SERIES src docs | head -80"), [], "a search of the repo is not a saved one");
    assert.deepEqual(due(`grep -c JOIN_SERIES ${saved}; git log --oneline | head -5`), [], "a `head` of another pipeline");
  });

  it("warns once a call that writes or runs a timing batch, in a heredoc's body too, to time old and new source in turn", () => {
    const due = (command: string, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:timed-pairs";
    const batch =
      "cat > tmp/scratch/kt/run.sh <<'EOF'\n#!/bin/bash\nd=tmp/scratch/kt; L=$1; TIMEFORMAT='%U user %R real'\n" +
      "t() { local n=$1; shift; { time \"$@\" >\"$d/$L-$n.out\" 2>\"$d/$L-$n.err\"; } 2>>\"$d/$L-times.txt\"; }\nEOF\nchmod +x tmp/scratch/kt/run.sh";
    assert.deepEqual(due(batch), [key]);
    assert.deepEqual(due(batch, new Set([key])), []);
    assert.deepEqual(due("npm test -- --memory >tmp/scratch/kt/mem.out 2>&1"), [key]);
    assert.deepEqual(due("npm run -s times -- --memory"), [], "printing the figures is no batch");
    assert.deepEqual(due("grep -rn TIMEFORMAT scripts"), [], "a search for the name is no batch");
  });

  it("warns an npm command that changes the packages to remove a linked node_modules first, once per context", () => {
    const key = "warning:npm-through-link";
    const warned = (command: string, delivered = new Set<string>()): boolean => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys.includes(key) : false;
    };
    // The command of `plan-run` P1 that wrote the main checkout's hidden lockfile.
    const command =
      "env -u npm_config_allow_scripts npm install --package-lock-only --save-exact xstate@5.33.5 2>&1 | tail -3; git diff package.json package-lock.json | grep '^[+-]' " +
      "&& test -L node_modules && rm node_modules && node scripts/npm-ci.mjs 2>&1 | tail -4";
    assert.ok(warned(command));
    assert.ok(!warned(command, new Set([key])));
    for (const other of ["npm i tsx", "npm uninstall tsx", "npm update"]) assert.ok(warned(other), other);
    for (const other of ["npm ci", "node scripts/npm-ci.mjs", "npm run install-check", "npm install -g npm", "echo npm install", "grep -rn 'npm install' docs"])
      assert.ok(!warned(other), other);
    assert.match(WARNINGS.find((rule: { id: string }) => rule.id === "npm-through-link").text, /`test -L node_modules && unlink node_modules`/);
  });

  it("warns once a call that prints the leaf rules or adds unit worktrees, to start the ready leaves first and give a leaf each cluster the owner meant to keep", () => {
    const key = "warning:kept-cluster";
    const warned = (command: string, delivered = new Set<string>()): boolean => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys.includes(key) : false;
    };
    const add = "cd /repo && npm run -s unit-worktree -- add C2 C4 C10 2>&1 | tail -5";
    assert.ok(warned(add));
    assert.ok(!warned(add, new Set([key])), "once");
    assert.ok(warned("cd /repo && npm run -s procedure -- conducting run-leaf"), "the leaf rules");
    for (const other of ["npm run -s procedure -- conducting", "npm run -s procedure -- planning run-leaf", "npm run unit-worktree -- merge C2", "npm run -s unit-worktree -- path C2", "grep -rn 'npm run unit-worktree -- add' docs"]) assert.ok(!warned(other), other);
  });

  it("in block mode denies the call once with the text as the reason, and the retry passes", async () => {
    const { result } = await replayAsync(SCENES, "decide");
    const [out, retry] = result.block;
    assert.equal(out.hookSpecificOutput.permissionDecision, "deny");
    assert.match(out.hookSpecificOutput.permissionDecisionReason, /Run the things check[\s\S]*make it again/);
    assert.equal(retry, null);
    assert.deepEqual(answer("x", "context"), { hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: "x" } });
  });

  // The one wiring spawn: the hook asks git for this checkout and its tracked meta pages itself (2 git starts).
  it("answers on stdout as a PreToolUse hook, in this checkout", () => {
    const logs = mkdtempSync(join(tmpdir(), "procedure-at-edit-"));
    const input = edit(repoRoot, "runner/src/lib/run-queue-settings.ts", { session_id: `test-${process.pid}-${Date.now()}` });
    try {
      const env = { ...process.env, HOOK_FIRE_LOG: join(logs, "fires.jsonl") };
      const run = spawnSync("node", [hook], { input: JSON.stringify(input), env, encoding: "utf8" });
      assert.equal(run.status, 0);
      assert.match(JSON.parse(run.stdout).hookSpecificOutput.additionalContext, /^settings-key: /);
    } finally {
      rmSync(logs, { recursive: true, force: true });
      rmSync(stateFile(tmpPath("cache", "procedure-at-edit"), input), { force: true });
    }
  });
});
