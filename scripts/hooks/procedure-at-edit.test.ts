import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { gitFail, mockGit } from "../lib/git-mock.ts";
import { replay, replayAsync } from "../lib/git-replay.ts";
import { edit, SCENES } from "../lib/git-scenes/procedure-at-edit.ts";
import { importChain, readImportGraph } from "../lib/test-imports.ts";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { absoluteWrites, answer, bashEdits, callOf, commandDir, CONTEXT_CAP, decide, missingScriptNotes, runNames, sectionsFor, stateFile, summaryNotes, warningsFor, WARNINGS, writtenText } from "./procedure-at-edit.mjs";

// test-git: real: one wiring test spawns the hook, which asks this checkout's git for its root and tracked meta pages.
const hook = join(dirname(fileURLToPath(import.meta.url)), "procedure-at-edit.mjs");
const repoRoot = join(dirname(hook), "../..");

describe("procedure-at-edit", () => {
  it("names a missing npm script and the nearest one package.json has, on every call", async () => {
    const { result } = await replayAsync(SCENES, "missingScript");
    const note = "npm run lint-meta-docs: package.json has no such script; nearest: lint:meta-docs";
    for (const out of result.missing) assert.deepEqual(out, { hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: note } });
    assert.equal(result.present, null);
    assert.deepEqual(missingScriptNotes(["test"], null), [], "a checkout with no package.json gets no note");
  });

  it("names the grammar file that owns a summary sentence edited by hand on a stage page", () => {
    const root = mkdtempSync(join(tmpdir(), "procedure-at-edit-"));
    try {
      for (const dir of ["docs/grammar/beginner", "src/grammar/hooks"]) mkdirSync(join(root, dir), { recursive: true });
      const page = "docs/grammar/beginner/ends.md";
      const text = '# Ends\n\n### Ends {#ends}\n<!-- Agent summary: A \\"stop\\" ends it. `-l` closes. -->\n\nProse.\n'.replaceAll('\\"', '"');
      for (const p of [page, "docs/grammar/say-ends.md"]) writeFileSync(join(root, p), text);
      writeFileSync(join(root, "src/grammar/a.ts"), 'agentText: [{ anchor: "ends.md#ends", says: "A \\"stop\\" ends it." }]');
      writeFileSync(join(root, "src/grammar/hooks/b.ts"), 'texts: [{ anchor: "ends.md#ends", says: "`-l` closes.", kind: "noise", why: "a cue" }]');
      const notes = (tool_name: string, tool_input: object, path = page): string[] => summaryNotes({ root, edits: [path], runs: [] }, { tool_name, tool_input });
      const stop = notes("Edit", { old_string: '"stop" ends', new_string: "stop ends" });
      assert.match(stop.join(), /states it, in src\/grammar\/a\.ts\. Then run `npm run grammar-rows -- --render --write ends\.md`/);
      assert.match(notes("Write", { content: text.replace("closes", "shuts") }).join(), /states it, in src\/grammar\/hooks\/b\.ts\./);
      assert.match(notes("MultiEdit", { edits: [{ old_string: "closes. -->", new_string: "closes. More. -->" }] }).join(), /in src\/grammar\/a\.ts or src\/grammar\/hooks\/b\.ts\./);
      assert.match(notes("Bash", { command: `sed -i 's/Agent summary: A/Agent summary: The/' ${page}` }).join(), /--summaries ends\.md` lists each/);
      assert.deepEqual(notes("Edit", { old_string: "Prose.", new_string: "Text." }), [], "prose is edited on the page");
      assert.deepEqual(notes("Edit", { old_string: "closes", new_string: "shuts" }, "docs/grammar/say-ends.md"), [], "a recipe page's summary is written by hand");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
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
      "docs/grammar/cheat-sheets/talking.md",
      "docs/grammar/intermediate/review-intermediate.md",
      "docs/meta/design-decisions.md",
      "docs/grammar/say-questions.md",
    ]);
    assert.deepEqual(result.script, { root, edits: ["docs/grammar/beginner/firm-soft.md"], runs: ["page-readers"] });
    assert.deepEqual(result.append?.edits, ["docs/grammar/a.md"]);
    assert.equal(result.reads, null);
  });

  it("takes only the paths a Bash write reaches: its sed -i or perl -i operands, its > and tee targets", () => {
    const edits = (command: string) => bashEdits(command, "/w");
    const handoff = "sed -i 's/a b/c/' docs/plans/active/x.md && npm run -s handoff-check -- --story docs/backlog/stories/x.md";
    assert.deepEqual(edits(handoff), ["docs/plans/active/x.md"], "a path a later read names is no edit");
    assert.deepEqual(edits("cat > tmp/scratch/a.ts <<'EOF'\nimport { x } from \"scripts/run-queue.ts\";\nEOF"), [], "a heredoc's body is no operand");
    assert.deepEqual(edits("perl -pi -e 's/a/b/' src/a.ts"), ["src/a.ts"]);
    assert.deepEqual(edits("echo x > docs/a.md"), ["docs/a.md"]);
    assert.deepEqual(edits("grep -l x docs/c.md | tee scripts/b.ts"), ["scripts/b.ts"]);
    assert.deepEqual(edits("sed -i -e s/a/b/ -e s/c/d/ docs/a.md ./docs/b.md > /dev/null 2>&1"), ["docs/a.md", "docs/b.md"], "no plain word is the script after -e");
    assert.deepEqual(edits("sed -n 3p docs/a.md; sed -E -f docs/s.sed docs/b.md"), [], "a sed with no -i writes nothing");
    assert.deepEqual(edits("node -e \"require('fs').writeFileSync('docs/a.md', '')\" && cat docs/b.md"), ["docs/a.md", "docs/b.md"], "an inline script counts every path it names");
    const pathlib = "python3 - <<'EOF'\nimport pathlib\np=pathlib.Path(\"src/grammar/clause/core.ts\")\nt=p.read_text()\np.write_text(t)\nEOF";
    assert.deepEqual(edits(pathlib), ["src/grammar/clause/core.ts"], "a pathlib write is one too");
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
      sed: { root: wt, edits: ["docs/grammar/a.md"], runs: [] },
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
    assert.match(text, /docs\/meta\/procedures\/things\.md: #editing-things, ~\d+t/);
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
      loadMetaPages: () => [{ file: "docs/meta/procedures/big.md", text: "<!-- edits=a/** -->" }],
      parsePage: () => ({ tagged: true, sections: [{ id: "one", parent: null }, { id: "two", parent: null }] }),
      matchSections: () => ({ printed: [0, 1] }),
      selectIds: (_page: unknown, ids: string[]) => ({ tokens: 1500, lines: body(ids[0]!) }),
    };
    const call = { root: "/r", edits: ["a/b.ts"], runs: [] };
    const { lines, keys } = sectionsFor(lib, call, new Set(), CONTEXT_CAP);
    const text = lines.join("\n");
    assert.ok(text.length < CONTEXT_CAP);
    assert.match(text, /^docs\/meta\/procedures\/big\.md: #one, ~1500t$/m);
    assert.match(text, /^docs\/meta\/procedures\/big\.md: #two, ~1500t not shown \(the hook's context cap\): print it with npm run -s procedure -- docs\/meta\/procedures\/big\.md#two$/m);
    assert.deepEqual(keys, ["named:docs/meta/procedures/big.md#two", "docs/meta/procedures/big.md#one"]);
    // A later call delivers the one left out, and names nothing again.
    const later = sectionsFor(lib, call, new Set(keys), CONTEXT_CAP);
    assert.match(later.lines.join("\n"), /^docs\/meta\/procedures\/big\.md: #two, ~1500t$/m);
    assert.deepEqual(later.keys, ["docs/meta/procedures/big.md#two"]);
  });

  it("warns once per session on a path rule and on a script rule, the rules a unit's brief once carried", async () => {
    const { result } = await replayAsync(SCENES, "decide");
    const [test, testAgain, diff, save, outline, data, grammar] = result.warn;
    assert.match(test.hookSpecificOutput.additionalContext, /^npm-test-file: run one test file as `timeout 90 npm test -- FILE`/);
    assert.doesNotMatch(test.hookSpecificOutput.additionalContext, /source-size/);
    assert.equal(testAgain, null);
    assert.match(diff.hookSpecificOutput.additionalContext, /^engine-diff: `npm run engine-diff -- --diff` needs no save first/);
    assert.equal(save, null);
    assert.equal(outline, null, "a script no rule names gets nothing");
    assert.match(data.hookSpecificOutput.additionalContext, /^data-files: /);
    assert.match(grammar.hookSpecificOutput.additionalContext, /^grammar-markdown: /);
  });

  it("warns an edit of a test file or the runner's fake world to bound each test with --test-timeout", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "npm-test-file");
    assert.ok(warning.applies("scripts/lib/run-queue-world.ts"));
    assert.ok(warning.applies("scripts/run-queue.test.ts"));
    assert.ok(!warning.applies("scripts/lib/run-queue-settings.ts"));
    assert.match(warning.text, /`timeout 300 npm test -- --test-timeout=20000 FILE…`/);
    assert.match(warning.text, /top-level `await` can outlast `--test-timeout`/);
    assert.match(warning.text, /stops a test at 60 s by default/);
    assert.match(warning.text, /a stress run [^.]* a `timeout` of about three times what the last run's pace predicts, and have it print each seed/);
  });

  it("warns an edit of a test file under src/ or scripts/ to record its doc reads before the commit", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "test-doc-reads");
    assert.ok(warning.applies("scripts/hooks/procedure-at-edit.test.ts"));
    assert.ok(warning.applies("src/grammar/expand-rows.test.ts"));
    assert.ok(!warning.applies("scripts/hooks/procedure-at-edit.mjs"));
    assert.ok(!warning.applies("docs/grammar/.vitepress/lib/a.test.ts"));
    assert.match(warning.text, /`npm run test-doc-reads -- --write FILE…`/);
  });

  it("warns once a write of a text fixture that no retie walks, by a heredoc too", () => {
    const key = "warning:unwalked-fixture";
    const due = (path: string, delivered = new Set<string>()): string[] => warningsFor({ root: repoRoot, edits: [path], runs: [] }, delivered).keys;
    const trial = "src/argument/fixtures/trial.txt";
    assert.deepEqual(bashEdits(`cat > ${trial} <<'EOF'\nzazozon vowurol.\nEOF`, repoRoot), [trial]);
    assert.deepEqual(due(trial), [key]);
    assert.deepEqual(due(trial, new Set([key])), []);
    assert.ok(due("src/agent/other/fixtures/log.txt").includes(key), "a deeper folder");
    for (const path of ["src/interpret/fixtures/paid.txt", "src/spec/fixtures/a.txt", "src/agent/permissions/fixtures/log.txt", "src/generic-ui/fixtures/a.json", "src/argument/trial.test.ts", "docs/fixtures/a.txt"]) {
      assert.ok(!due(path).includes(key), path);
    }
  });

  it("warns once an edit of an action description file in which order its rules work", () => {
    const key = "warning:action-rules";
    const due = (path: string, delivered = new Set<string>()): string[] => warningsFor({ root: repoRoot, edits: [path], runs: [] }, delivered).keys;
    const wizard = "src/interpret/fixtures/actions-wizard.txt";
    assert.ok(due(wizard).includes(key));
    assert.ok(!due(wizard, new Set([key])).includes(key));
    for (const path of ["src/interpret/fixtures/paid.txt", "src/interpret/actions.ts"]) assert.ok(!due(path).includes(key), path);
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "action-rules");
    assert.match(warning.text, /moving a rule's line past another group's rules changes nothing/);
  });

  it("warns a grammar page edit to check its agent summaries before the scoped verify", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "grammar-markdown");
    assert.match(warning.text, /`npm run -s lint:agent-summaries`/);
  });

  it("warns an edit of a grammar source file, not its tests, to refresh the golden and check the rows before the next verify, scoped or full", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "grammar-row-edit");
    assert.ok(warning.applies("src/grammar/types.ts"));
    assert.ok(warning.applies("src/grammar/hooks/rows.ts"));
    assert.ok(!warning.applies("src/grammar/expand-rows.test.ts"));
    assert.ok(!warning.applies("src/parse/index.ts"));
    assert.match(warning.text, /`UPDATE_GOLDEN=1 npm test -- src\/grammar\/expand-rows\.test\.ts`/);
    assert.match(warning.text, /`npm run grammar-rows -- --render --write`/);
    assert.match(warning.text, /`confirm \(N\):` line/);
    assert.match(warning.text, /`npm run -s grammar-rows -- --check --render --prose > tmp\/scratch\/grammar-rows\.log && npm run -s verify -- --changed`/);
    assert.match(warning.text, /an edit of a row's note or a fix after a failed verify included, start the next verify as/);
    assert.match(warning.text, /or with the full `npm run -s verify` in its place when the last cluster takes no scoped one/);
    assert.match(warning.text, /in a unit worktree without `--render`/);
    assert.match(warning.text, /only adds cites or verdicts, refresh the generated views in one Bash call joined with `&&`/);
    assert.match(warning.text, /`npm run -s page-readers -- --write` \(in a unit worktree leave the last two to the merge\)/);
    assert.match(warning.text, /grep the old id over `src scripts data docs\/meta docs\/grammar` after the edits/);
    assert.match(warning.text, /`npm test -- src\/lint\/grammar-literals\.test\.ts src\/grammar\/render-reserved\.test\.ts`/);
    assert.match(warning.text, /a `same` or `differ` pair of a row, write one side of each pair to a file/);
    assert.match(warning.text, /`npm run -s solver-laws -- --law same differ --sentences FILE`/);
    assert.match(warning.text, /mark it in `KNOWN_BREAKS`/);
  });

  it("warns once an edit of the closed roots, by a Python heredoc too, to write the grammar sets again and run their test", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "grammar-sets");
    const command = "python3 - <<'EOF'\np = 'src/closed-roots.ts'\ntext = open(p).read()\nopen(p, 'w').write(text)\nEOF";
    const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
    assert.ok(warningsFor(call, new Set()).keys.includes("warning:grammar-sets"));
    assert.ok(!warningsFor(call, new Set(["warning:grammar-sets"])).keys.includes("warning:grammar-sets"));
    assert.ok(!warning.applies("src/closed-roots.test.ts"));
    assert.match(warning.text, /`npm run grammar-sets -- --write` and `npm test -- scripts\/grammar-sets\.test\.ts`/);
  });

  it("warns an edit of a site component or module, not its tests, how to probe the site in a browser", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "site-probe");
    assert.ok(warning.applies("docs/grammar/.vitepress/components/PassageSearch.vue"));
    assert.ok(warning.applies("docs/grammar/.vitepress/config.ts"));
    assert.ok(!warning.applies("docs/grammar/.vitepress/lib/build-stamp.test.ts"));
    assert.ok(!warning.applies("docs/grammar/.vitepress/theme/custom.css"));
    assert.ok(!warning.applies("docs/grammar/beginner/index.md"));
    assert.match(warning.text, /`node node_modules\/\.bin\/vitepress preview docs\/grammar --port N`/);
    assert.match(warning.text, /stop the preview server and start it again/);
    assert.match(warning.text, /`from "playwright"` \(a dev dependency\)/);
    assert.match(warning.text, /Every URL starts with `\/grammar\/`, and the built site is in `dist\/grammar`/);
    assert.match(warning.text, /repeat the first input until the page reacts, not after a fixed sleep/);
  });

  it("warns once an edit of a realizer file what it may import, and what to do with a rule it may not", () => {
    const key = "warning:realizer-tables";
    const due = (delivered = new Set<string>()) => warningsFor({ root: repoRoot, edits: ["src/realize/numbers.ts"], runs: [] }, delivered).keys;
    assert.ok(due().includes(key));
    assert.ok(!due(new Set([key])).includes(key));
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "realizer-tables");
    assert.match(warning.text, /`REALIZE_IMPORTS` in `src\/realize\/meaning\.test\.ts`/);
    assert.match(warning.text, /a test that holds the two equal/);
    assert.match(warning.text, /\*Weaker checks\* decision/);
  });

  it("warns an edit of the parser, the realizer or the reader, not its tests or tables, to run the two tests that pin lines", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "pinned-lines");
    assert.ok(warning.applies("src/parse/sentence-build.ts"));
    assert.ok(warning.applies("src/realize/realize.ts"));
    assert.ok(warning.applies("src/interpret/read-degree.ts"));
    assert.ok(!warning.applies("src/interpret/translate.ts"));
    assert.ok(!warning.applies("src/interpret/read-degree.test.ts"));
    assert.ok(!warning.applies("src/parse/gloss-leaf-tables.generated.ts"));
    assert.match(warning.text, /`npm test -- src\/round-trip\/round-trip\.test\.ts src\/game\/pack\.test\.ts`/);
    assert.match(warning.text, /before the cluster's first scoped verify, run/);
    assert.match(warning.text, /`npm run round-trip -- --check` names each trip in its log/);
    assert.match(warning.text, /`npm run wizard-pack -- --write`/);
    assert.match(warning.text, /After an edit under `src\/parse\/`, also run `npm test -- src\/interpret\/translate\*\.test\.ts src\/interpret\/read\*\.test\.ts`/);
  });

  it("warns once an edit of the interpreter or the truth check, not its tests, to run the fast tests that pin the solver", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "interpret-tests");
    assert.ok(warning.applies("src/interpret/translate-speech-acts.ts"));
    assert.ok(warning.applies("src/truth-check/ask.ts"));
    assert.ok(!warning.applies("src/interpret/solve-fns.test.ts"));
    assert.ok(!warning.applies("src/realize/realize.ts"));
    assert.match(warning.text, /`npm test -- src\/interpret\/translate\*\.test\.ts src\/interpret\/read\*\.test\.ts src\/interpret\/solve-fns\.test\.ts src\/interpret\/word-test\.test\.ts src\/interpret\/accounting\.test\.ts`/);
    assert.match(warning.text, /`npm run word-test -- --jobs 4` \([^)]*in a call of its own\) before each `verify -- --since`/);
    assert.match(warning.text, /Before each commit, `npm run -s lint:inventory-sides`/);
    assert.match(warning.text, /`npm run truth-check -- --rows ID…` in a call of its own/);
    assert.match(warning.text, /never pass it `--full`/);
    const key = "warning:interpret-tests";
    const call = { root: repoRoot, edits: ["src/interpret/translate-speech-acts.ts"], runs: [] };
    assert.ok(warningsFor(call, new Set()).keys.includes(key));
    assert.ok(!warningsFor(call, new Set([key])).keys.includes(key));
  });

  it("warns an engine-diff run to start a sweep diff beside it, not after it", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "engine-diff");
    assert.match(warning.text, /`npm run sweep -- --diff`, start it first, in its own call with `run_in_background`/);
    assert.match(warning.text, /`npm run sweep -- --wait`/);
  });

  it("warns once at the first test run on the solver's files, before any long check, to run the long checks side by side in the background", () => {
    const key = "warning:solver-long-checks";
    const due = (command: string, delivered = new Set<string>()): boolean =>
      warningsFor({ root: repoRoot, edits: [], runs: runNames(command) }, delivered, command).keys.includes(key);
    for (const command of [
      "npm test -- src/interpret/translate*.test.ts src/interpret/read*.test.ts src/interpret/solve-fns.test.ts",
      "cd /x && timeout 90 npm test -- src/solver-laws/laws.test.ts > tmp/scratch/t.log 2>&1",
      "npm test -- --test-timeout=20000 src/truth-check/pairs.test.ts",
    ]) {
      assert.ok(due(command), command);
      assert.ok(!due(command, new Set([key])), command);
    }
    for (const command of ["npm test -- src/parse/index.test.ts", "npm run solver-laws -- --jobs 9", "grep -n 'npm test -- src/interpret/' docs/meta/solver.md"])
      assert.ok(!due(command), command);
    assert.ok(!warningsFor({ root: repoRoot, edits: ["src/interpret/translate.ts"], runs: [] }, new Set()).keys.includes(key));
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "solver-long-checks");
    assert.match(warning.text, /`npm run sweep -- --diff > tmp\/scratch\/sweep-diff\.txt 2>&1` and `npm run claims -- --solver > tmp\/scratch\/claims\.txt 2>&1`, each in its own call with `run_in_background`/);
    assert.match(warning.text, /start both once the tests pass, in one background call \(`npm run solver-laws -- --jobs 9 > tmp\/scratch\/laws\.txt 2>&1; npm run truth-check > tmp\/scratch\/truth\.txt 2>&1`\)/);
    assert.match(warning.text, /`npm run word-test > tmp\/scratch\/word-test\.txt 2>&1`\) goes after the claims in their call/);
    assert.match(warning.text, /Read the claims, the word test, the laws and the truth check before the full `verify`, each by the summary line in its own log, since a completion notice gives the exit code of the call's last command alone, and an `echo` or `tail` after a failed check makes that 0\. Collect the sweep with `npm run sweep -- --wait`/);
    assert.match(warning.text, /In a phase after the story's first, add `--base HEAD` to the sweep and start it before the cluster's commit/);
    const sweep = WARNINGS.find((rule: { id: string }) => rule.id === "sweep");
    assert.match(sweep.text, /from a file, and never cut it with `tail`/);
    assert.doesNotMatch(sweep.text, /run_in_background/);
  });

  it("warns a phase owner to run engine-diff once, after its last cluster", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "engine-diff");
    assert.match(warning.text, /A phase owner runs it once, after its last cluster and before the full `verify`/);
    assert.match(warning.text, /run one earlier only when the next cluster builds on the engine change being right/);
  });

  it("gives a subagent other than a phase owner an engine-diff timeout inside its prompt cache", async () => {
    const dir = mkdtempSync(join(tmpdir(), "engine-diff-leaf-"));
    const lib = async () => ({ loadMetaPages: () => [] });
    const run = () => ({ ok: true, out: repoRoot });
    try {
      const text = async (agent: object): Promise<string> => {
        const input = { tool_name: "Bash", tool_input: { command: "npm run engine-diff -- --diff" }, cwd: repoRoot, session_id: "s", ...agent };
        return (await decide(input, dir, "context", lib, run)).hookSpecificOutput.additionalContext;
      };
      const leaf = await text({ agent_id: "a", agent_type: "worker" });
      assert.match(leaf, /Bash timeout 175000 ms\).*`timeout 170 npm run engine-diff -- --wait`/);
      assert.doesNotMatch(leaf, /600000/);
      for (const owner of [{}, { agent_id: "b", agent_type: "phase-owner" }]) assert.match(await text(owner), /Bash timeout 600000 ms/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("warns a forms retie to try one test file that loads the tables before the whole suite", () => {
    const due = (command: string): string[] => {
      const call = { root: repoRoot, edits: [], runs: runNames(command) };
      return warningsFor(call, new Set(), command).keys.filter((key: string) => key === "warning:retie-forms");
    };
    for (const command of ["npm run retie-docs -- --forms tmp/state/forms-map.json --write", "cd /x && npm run -s retie-docs -- --write --forms=map.json > log 2>&1"])
      assert.deepEqual(due(command), ["warning:retie-forms"], command);
    for (const command of ["npm run retie-docs -- map.json --write", "npm run forms -- --map HEAD~1", "grep -n 'retie-docs -- --forms' docs/meta/procedures/retie.md"])
      assert.deepEqual(due(command), [], command);
  });

  it("warns an oracle run, in place of the engine-diff warning, to go to the background while other work is left", () => {
    const due = (command: string, leaf = false): { text: string; keys: string[] } => {
      const { lines, keys } = warningsFor({ root: repoRoot, edits: [], runs: runNames(command) }, new Set(), command, leaf);
      return { text: lines.join("\n"), keys };
    };
    for (const command of ["npm run engine-diff -- --forms tmp/scratch/trade.json", "cd /x && npm run -s engine-diff -- --forms=trade.json > log 2>&1"]) {
      const { text, keys } = due(command);
      assert.deepEqual(keys, ["warning:engine-diff-forms"], command);
      assert.match(text, /`run_in_background`, started before that work/);
      assert.match(text, /`until tail -n 1 FILE \| grep -qE/);
      // `--wait` waits on the harness lock, which an oracle does not take.
      assert.doesNotMatch(text, /--wait/);
    }
    assert.match(due("npm run engine-diff -- --forms trade.json", true).text, /in the foreground.*175000 ms/);
    for (const command of ["npm run engine-diff -- --diff", "npm run -s engine-diff -- --save"]) assert.deepEqual(due(command).keys, ["warning:engine-diff"], command);
  });

  it("warns a page-readers run to chain the quick checks in front of the scoped verify", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "page-readers");
    const [name] = runNames("npm run -s page-readers -- --write | tail -3; npm run -s verify -- --changed");
    assert.ok(warning.runs(name));
    assert.ok(!warning.runs("verify"));
    assert.match(warning.text, /`npm run -s page-readers -- --write && npm run -s lint:fallbacks && npm run -s lint:meta-docs -- <changed files> && npm run -s verify -- --changed`/);
  });

  it("warns once an edit of the law exceptions, by a Python heredoc too, to check the quote and write the read-by blocks again", () => {
    const key = "warning:law-exceptions";
    const command = "python3 - <<'EOF'\np = 'src/solver-laws/lists.ts'\ns = open(p).read()\nopen(p, 'w').write(s.replace('a', 'b'))\nEOF";
    const script = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
    for (const call of [script, { root: repoRoot, edits: ["src/solver-laws/lists.ts"], runs: [] }]) {
      assert.ok(warningsFor(call, new Set()).keys.includes(key));
      assert.ok(!warningsFor(call, new Set([key])).keys.includes(key));
    }
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "law-exceptions");
    assert.ok(!warning.applies("src/solver-laws/laws.ts"));
    assert.match(warning.text, /in a colon only when the sentence itself does/);
    assert.match(warning.text, /`npm test -- src\/solver-laws\/laws\.test\.ts`/);
    assert.match(warning.text, /`npm run -s page-readers -- --write` again, even if it ran before/);
  });

  it("warns once a call that joins an edit script to an npm check with `;`, not one joined with `&&`", () => {
    const due = (command: string, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:script-then-check";
    const hang =
      "python3 tmp/scratch/dswi/c2d.py; npm run -s typecheck | grep moves; (time npm run -s design-search -- --moves hooks --limit 30) 2>&1 | cut -c1-330";
    assert.deepEqual(due(hang), [key]);
    assert.deepEqual(due(hang, new Set([key])), []);
    assert.deepEqual(due("python3 tmp/scratch/x.py; npx tsc"), [key], "a call that runs no npm script is still seen");
    const joined =
      "python3 tmp/scratch/dswi/c1.py && grep -n '^import' scripts/lib/design-search/{exceptions,feature,dossier,audit,moves,sweep,dimensions}.ts scripts/design-search.ts | grep -E 'form-space|src/forms|invariant|dimensions.ts.*src|sweep.ts'; grep -n 'invariant' scripts/lib/design-search/dossier.ts | head -3";
    assert.deepEqual(due(joined), []);
    assert.deepEqual(due(hang.replace(";", " &&")), []);
    assert.deepEqual(due("python3 tmp/scratch/x.py\nnpx tsc"), [], "a line of its own");
    assert.deepEqual(due('git commit -m "python3 x.py; npx tsc"'), [], "quoted text is no call");
    assert.deepEqual(due(`cat > tmp/scratch/n.md <<'EOF'\n${hang}\nEOF`), [], "a heredoc's body is no call");
  });

  it("warns once a check whose exit code a `;` or a pipe drops before more commands, not one joined with `&&`", () => {
    const due = (command: string, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:check-then-verify";
    const piped =
      "timeout 300 npm test -- --test-timeout=120000 src/grammar/claims-solved.test.ts 2>&1 | tail -14 | cut -c1-900; " +
      "npm run verify -- --changed 2>&1 | tail -22 | cut -c1-600";
    const tailed =
      "npm run -s grammar-rows -- --check --render --prose > tmp/scratch/grammar-rows.log 2>&1; tail -8 tmp/scratch/grammar-rows.log | cut -c1-400; " +
      "npm run -s lint:ageben -- docs/grammar/intermediate/proper-names.md docs/grammar/beginner/numbers.md " +
      "docs/grammar/advanced/stacked-markers.md docs/grammar/intermediate/compound-families.md 2>&1 | tail -3; " +
      'git status --short | grep -v "^ M src/grammar" | head';
    assert.deepEqual(due(piped), [key]);
    assert.deepEqual(due(tailed), [key]);
    assert.deepEqual(due(piped, new Set([key])), []);
    assert.deepEqual(due("npm test -- a.test.ts | tail -5 && npm run verify -- --changed"), [key], "a pipe hides the exit code from `&&`");
    assert.deepEqual(due("npm run -s grammar-rows -- --check --render --prose > tmp/scratch/grammar-rows.log && npm run -s verify -- --changed"), []);
    assert.deepEqual(due("npm test -- a.test.ts > tmp/scratch/t.log 2>&1 && npm run verify -- --changed"), []);
    assert.deepEqual(due("npm test -- a.test.ts 2>&1 | tail -14"), [], "nothing runs after it");
    assert.deepEqual(due("for f in a b; do npm test -- $f.test.ts; done"), []);
    assert.deepEqual(due(`cat > tmp/scratch/n.md <<'EOF'\n${piped}\nEOF`), [], "a heredoc's body is no call");
    assert.deepEqual(due("npm test -- a.test.ts | tail -5\ngit commit -qm x"), [key], "more commands on the next line");
    assert.deepEqual(due('echo "$(npm test -- a.test.ts | tail -1)" && git add a'), [key], "a substitution's pipe");
    assert.deepEqual(due("{ (npm test -- a.test.ts | tail -1) & ls & wait; } && git add a"), [key], "a group behind `&`");
    assert.deepEqual(due("{ npm test -- a.test.ts | tail -1; }"), [], "the group's end is no command");
    assert.deepEqual(due("if x; then npm test -- a.test.ts; else ls; fi"), [], "nor is another branch");
    assert.deepEqual(due("npm test -- a.test.ts | tail -5 || true"), []);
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
      "node tmp/scratch/hsr/pages.mjs && git add scripts/optimize.ts scripts/optimize.test.ts scripts/lib/git-scenes/optimize.ts docs/meta " +
      "docs/backlog/stories/agent-guards.md && npm run verify -- --changed --lints 2>&1 | tail -30";
    assert.deepEqual(due(added), [key]);
    assert.deepEqual(due(added, new Set([key])), []);
    assert.deepEqual(asked("Edit", { file_path: join(repoRoot, "scripts/lib/git-scenes/optimize.ts") }), [key]);
    assert.ok(!due(`npm run -s record-git -- optimize && ${added}`).includes(key), "recorded in the same command");
    assert.deepEqual(due("git add scripts/optimize.ts scripts/lib/git-answers/optimize.json"), [], "no scene file");
    assert.deepEqual(due("git diff scripts/lib/git-scenes/optimize.ts"), [], "only read");
  });

  it("warns once a call that writes a git commit or add into a script, not one that commits in the shell", () => {
    const key = "warning:git-commit";
    const warned = (tool_name: string, tool_input: { command?: string; file_path?: string; content?: string; old_string?: string; new_string?: string; edits?: object[] }, delivered = new Set<string>()): boolean => {
      const call = callOf({ tool_name, tool_input, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call !== null && warningsFor(call, delivered, tool_input.command, false, writtenText(tool_input)).keys.includes(key);
    };
    const moved = [
      "python3 - <<'EOF'",
      "p='scripts/lib/git-scene.ts'; s=open(p).read()",
      "s=s.replace(anchor,'''export function leaveConflict({ git, write }: SceneSetup, path: string): void {",
      '  git("switch", "-q", "-c", "theirs");',
      '  write({ [path]: "theirs\\\\n" });',
      '  git("commit", "-q", "-am", "theirs");',
      "}",
      "",
      "'''+anchor)",
      "open(p,'w').write(s)",
      "EOF",
      "npm run -s record-git -- git-files && npm test -- scripts/lib/git-files.test.ts scripts/lib/git-answers.test.ts 2>&1 | tail -30",
    ].join("\n");
    assert.ok(warned("Bash", { command: moved }));
    assert.ok(!warned("Bash", { command: moved }, new Set([key])), "once");
    assert.ok(!warned("Bash", { command: moved.replace("git-scene.ts", "git-scenes/land.ts") }), "a scene file may");
    assert.ok(!warned("Bash", { command: 'git add scripts/lib/git-scene.ts && git commit -m "add a helper" -- scripts/lib/git-scene.ts' }), "the shell's own commit");
    const file = (path: string): { file_path: string } => ({ file_path: join(repoRoot, path) });
    const add = 'run("git", ["add", file]);\n';
    assert.ok(warned("Edit", { ...file("scripts/lib/git-scene.ts"), old_string: "", new_string: add }));
    assert.ok(warned("Write", { ...file("scripts/hooks/staged.mjs"), content: add }));
    assert.ok(warned("MultiEdit", { ...file("scripts/land.ts"), edits: [{ old_string: "a", new_string: add }] }));
    assert.ok(!warned("Edit", { ...file("scripts/land.test.ts"), old_string: "", new_string: add }), "a test file may");
    assert.ok(!warned("Edit", { ...file("scripts/land.ts"), old_string: "", new_string: 'git(root, "worktree", "add", "-b", branch);' }), "a worktree is no write");
  });

  it("warns once a call that pipes a grep of a saved tool output into `head`", () => {
    const due = (command: string, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:cut-search";
    const saved = "~/.claude/projects/-workspaces-clarity-language--claude-worktrees-forms-no-copied-tables/4f44dabd-9062-4f9d-8df0-7ae102fa5cb1/tool-results/bqlxsp2gc.txt";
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
    assert.deepEqual(due("npm run -s test-times -- --memory"), [], "printing the figures is no batch");
    assert.deepEqual(due("grep -rn TIMEFORMAT scripts"), [], "a search for the name is no batch");
  });

  it("warns once at the start baseline's snapshot what to do while it builds, not at a wait or a scoped check", () => {
    const due = (command: string, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:start-baseline";
    const start = "npm run verify -- --baseline --reuse --snapshot";
    assert.deepEqual(due(start), [key]);
    assert.deepEqual(due(`${start} --harness`), [key]);
    assert.deepEqual(due(start, new Set([key])), []);
    assert.deepEqual(due("npm run verify -- --baseline --reuse"), [], "with no snapshot it builds the working tree");
    assert.deepEqual(due("npm run verify -- --wait"), []);
    assert.deepEqual(due("npm run verify -- --changed"), []);
    assert.deepEqual(due(`echo '${start}'`), [], "quoted text is no call");
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "start-baseline");
    assert.match(warning.text, /Run `npm run verify -- --wait` only when the next call is a scoped check/);
  });

  it("warns once at the first reading.mjs probe, before any edit, which names are safe", () => {
    const due = (command: string, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:reading-probe";
    const cases = "cat > tmp/scratch/goals.probe <<'EOF'\n--- and-list after members\nzazozon vowurol.\n? zazozon zalazun zal vowurol.\nEOF\n";
    const probe = `${cases}node scripts/reading.mjs probe --help; node scripts/reading.mjs probe tmp/scratch/goals.probe`;
    assert.deepEqual(due(probe), [key]);
    assert.deepEqual(due(probe, new Set([key])), []);
    assert.deepEqual(due("node scripts/reading.mjs log tmp/scratch/a.log"), []);
    assert.deepEqual(due(`cat > tmp/scratch/n.md <<'EOF'\nnode scripts/reading.mjs probe a.probe\nEOF`), [], "a heredoc's body is no call");
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "reading-probe");
    assert.match(warning.text, /For people use `zazozon`, `zalazun` and `zahelan`/);
    assert.match(warning.text, /Before you write a fix, print the failing sentence's reading \(`node scripts\/reading\.mjs 'TEXT'`\)/);
    assert.match(warning.text, /run `engine-diff` only once the probe answers right/);
    assert.match(warning.text, /with `asker: \{ turn: N \}`\. A probe question has no turn, so its \*we\* gives `unknown`/);
  });

  it("warns a grammar-page edit how to escape a foreign-word fence, and names the fast check for it", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "grammar-markdown");
    assert.ok(warning.applies("docs/grammar/joins.md"));
    assert.match(warning.text, /`<code>d&lt;kimchi&gt;<\/code>`/);
    assert.match(warning.text, /`node scripts\/lint-md-balance\.mjs`/);
  });

  it("warns a recall run that a baseline write needs --unchecked while --check is deferred", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "english-helper-recall");
    assert.match(warning.text, /`--write-baseline --unchecked`/);
  });

  it("warns once an edit of a script directly under scripts/, by a heredoc script too, to run the CLI entry lint", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "cli-entry");
    assert.ok(warning.applies("scripts/grammar-rows.ts"));
    assert.ok(warning.applies("scripts/reading.mjs"));
    assert.ok(!warning.applies("scripts/verify.test.ts"));
    assert.ok(!warning.applies("scripts/lib/build-jobs.ts"));
    assert.match(warning.text, /`npm run -s lint:cli-entries`/);
    const command =
      "cat > tmp/scratch/seed/edit.mjs <<'EOF'\nimport { readFileSync, writeFileSync } from \"node:fs\";\n" +
      "const sub = (f, pairs) => { let t = readFileSync(f, \"utf8\"); for (const [a, b] of pairs) t = t.replace(a, () => b); writeFileSync(f, t); };\n" +
      "sub(\"scripts/grammar-rows.ts\", [[`  try {\\n`, `  useLookaheadCache(undefined, { save: false });\\n  try {\\n`]]);\nEOF\n" +
      "node tmp/scratch/seed/edit.mjs && npm run -s typecheck && git diff --stat";
    const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
    assert.deepEqual(warningsFor(call, new Set(), command).keys, ["warning:cli-entry"]);
    assert.deepEqual(warningsFor(call, new Set(["warning:cli-entry"]), command).keys, []);
  });

  it("warns an edit of the test packer to predict its shards before a full run", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "test-shards");
    assert.ok(warning.applies("scripts/lib/test-shards.ts"));
    assert.ok(warning.applies("scripts/test.mjs"));
    assert.ok(!warning.applies("scripts/test-times.ts"));
    assert.match(warning.text, /predicted seconds per shard/);
  });

  it("warns once a full run with fewer test shards to keep the default", () => {
    const key = "warning:fewer-shards";
    const warned = (command: string, delivered = new Set<string>()): boolean => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys.includes(key) : false;
    };
    // The command of `forms-trade-retie-gaps-4` P1 whose first shard ran out of heap.
    const command =
      `until [ "$(free -m | awk '/^Mem/{print $7}')" -gt 20000 ]; do sleep 10; done; TEST_SHARDS=2 npm run verify > tmp/scratch/verify.txt 2>&1`;
    assert.ok(warned(command));
    assert.ok(!warned(command, new Set([key])));
    for (const other of ["env TEST_SHARDS=1 npm run -s verify", "TEST_SHARDS=3 npm run build", "TEST_SHARDS=2 npm test -- --no-cache"]) assert.ok(warned(other), other);
    for (const other of [
      "npm run verify",
      "TEST_SHARDS=4 npm run verify",
      "TEST_SHARDS=2 npm run verify -- --changed",
      "TEST_SHARDS=1 npm test -- scripts/verify.test.ts",
      "echo 'TEST_SHARDS=2 npm run verify'",
    ])
      assert.ok(!warned(other), other);
    assert.match(WARNINGS.find((rule: { id: string }) => rule.id === "fewer-shards").text, /same 2 GB heap cap/);
  });

  it("warns an edit of a story or an epic, by `sed -i` too, to run the backlog's own test before a scoped verify", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "backlog-data");
    assert.ok(warning.applies("docs/backlog/stories/my-story.md"));
    assert.ok(warning.applies("docs/backlog/epics/my-epic.md"));
    assert.ok(!warning.applies("docs/backlog/follow-ups.md"));
    assert.ok(!warning.applies("docs/backlog/done/my-story.md"));
    assert.match(warning.text, /`npm test -- scripts\/backlog-data\.test\.ts`/);
    const command = "sed -i 's/a b/c/' docs/backlog/stories/my-story.md";
    const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
    assert.deepEqual(warningsFor(call, new Set(), command).keys, ["warning:backlog-data"]);
    assert.deepEqual(warningsFor(call, new Set(["warning:backlog-data"]), command).keys, []);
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

  it("warns once a search of a grammar page for an `id=` anchor to print the section with `outline -- --prose`", () => {
    const key = "warning:grammar-anchor";
    const warned = (command: string, delivered = new Set<string>()): boolean => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys.includes(key) : false;
    };
    // The searches of `claims-not-follow` P1, each for a heading that carries `{#id}`.
    for (const command of [
      `sed -n '/id="stand-in"/,/^##/p' docs/grammar/*/stand-in-vowels.md | grep -v "^<!--" | grep -v "^$" | cut -c1-700 | head -40`,
      `f=$(ls docs/grammar/*/digitless-exponents.md); awk '/<a id="a-number-with-no-digits"/{p=1;next} p&&/^## /{exit} p' "$f" | cut -c1-900 | head -40`,
      `f=$(grep -ln 'id="a-number-with-no-digits"' docs/grammar/*/*.md); echo $f`,
      `f=docs/grammar/intermediate/digitless-exponents.md; awk '/id="a-number-with-no-digits"/{p=1;next} p&&/^## /{exit} p' "$f" | head -30`,
    ]) {
      assert.ok(warned(command), command);
      assert.ok(!warned(command, new Set([key])), command);
    }
    for (const command of [
      `grep -n "always-hual" docs/grammar/*/restrictors.md`,
      `grep -rln 'id="stand-in"\\|{#stand-in}' docs/grammar/`,
      `grep -n 'id="ledger"' docs/meta/procedures/optimizations.md`,
      `echo 'id="stand-in"' docs/grammar/`,
    ])
      assert.ok(!warned(command), command);
    assert.match(WARNINGS.find((rule: { id: string }) => rule.id === "grammar-anchor").text, /`npm run -s outline -- --prose PAGE#ID…`/);
  });

  it("in block mode denies the call once with the text as the reason, and the retry passes", async () => {
    const { result } = await replayAsync(SCENES, "decide");
    const [out, retry] = result.block;
    assert.equal(out.hookSpecificOutput.permissionDecision, "deny");
    assert.match(out.hookSpecificOutput.permissionDecisionReason, /Run the things check[\s\S]*make it again/);
    assert.equal(retry, null);
    assert.deepEqual(answer("x", "context"), { hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: "x" } });
  });

  it("loads nothing of the parser or the grammar, so a broken file there never blocks the edit that repairs it", () => {
    const entry = "scripts/hooks/procedure-at-edit.mjs";
    const graph = readImportGraph([entry], repoRoot);
    assert.ok(graph.has("scripts/lib/procedure-sections.ts"), "the graph follows the hook's import() calls");
    const reached = [...graph.keys()].filter((file) => /^src\/(?:parse|grammar)\//.test(file));
    assert.deepEqual(reached.map((file) => importChain(graph, entry, file)!.join(" > ")), []);
  });

  // The one wiring spawn: the hook asks git for this checkout and its tracked meta pages itself (2 git starts).
  it("answers on stdout as a PreToolUse hook, in this checkout", () => {
    const logs = mkdtempSync(join(tmpdir(), "procedure-at-edit-"));
    const input = edit(repoRoot, "data/procedure-at-edit-probe.json", { session_id: `test-${process.pid}-${Date.now()}` });
    try {
      const env = { ...process.env, HOOK_FIRE_LOG: join(logs, "fires.jsonl") };
      const run = spawnSync("node", [hook], { input: JSON.stringify(input), env, encoding: "utf8" });
      assert.equal(run.status, 0);
      assert.match(JSON.parse(run.stdout).hookSpecificOutput.additionalContext, /^data-files: /);
    } finally {
      rmSync(logs, { recursive: true, force: true });
      rmSync(stateFile(tmpPath("cache", "procedure-at-edit"), input), { force: true });
    }
  });
});
