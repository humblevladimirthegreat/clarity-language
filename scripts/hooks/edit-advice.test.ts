import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mockGit } from "../lib/git-mock.ts";
import { REPO_ROOT as repoRoot } from "../../src/repo-paths.js";
// @ts-expect-error: a plain .mjs module with no type declarations
import { bashEdits, callOf as callWith, projectAdvice, runNames, warningsFor as dueOf } from "../../.runner/node_modules/story-runner/src/exports/hooks.mjs";
// @ts-expect-error: a plain .mjs module with no type declarations
import { WARNINGS } from "./edit-advice.mjs";
import { ab } from "../../src/ageben-marks.js";

const callOf = (input: object, run: unknown) => callWith(input, run, WARNINGS);
const warningsFor = (call: object, delivered: Set<string>, command?: string, leaf = false): { lines: string[]; keys: string[] } => dueOf(call, delivered, command, leaf, command ?? "", WARNINGS);

describe("edit-advice: this project's advice at an edit or a Bash call", () => {
  it("is what the runner's edit-time hook loads, with the notes about agent summaries", async () => {
    const { warnings, notes } = await projectAdvice();
    assert.deepEqual(warnings, WARNINGS);
    const call = { root: repoRoot, edits: ["docs/grammar/beginner/hooks.md"], runs: [] };
    assert.match(notes(call, { tool_name: "Bash", tool_input: { command: "sed -i 's/Agent summary: A/B/' x" } }).join(), /^summary-line: /);
    assert.equal(new Set(WARNINGS.map((w: { id: string }) => w.id)).size, WARNINGS.length, "one id each");
  });

  it("warns an edit of a test file to bound each test with --test-timeout", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "npm-test-file");
    assert.ok(warning.applies("scripts/hooks/edit-advice.test.ts"));
    assert.ok(!warning.applies("scripts/hooks/edit-advice.mjs"));
    assert.match(warning.text, /`timeout 300 npm test -- --test-timeout=20000 FILE…`/);
    assert.match(warning.text, /top-level `await` can outlast `--test-timeout`/);
    assert.match(warning.text, /stops a test at 60 s by default/);
    assert.match(warning.text, /a stress run [^.]* a `timeout` of about three times what the last run's pace predicts, and have it print each seed/);
  });

  it("warns an edit of a test file under src/ or scripts/ to record its doc reads before the commit", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "test-doc-reads");
    assert.ok(warning.applies("scripts/hooks/edit-advice.test.ts"));
    assert.ok(warning.applies("src/grammar/expand-rows.test.ts"));
    assert.ok(!warning.applies("scripts/hooks/edit-advice.mjs"));
    assert.ok(!warning.applies("docs/grammar/.vitepress/lib/a.test.ts"));
    assert.match(warning.text, /`npm run test-doc-reads -- --write FILE…`/);
    assert.match(warning.text, /more than about 100 test files, add `--jobs 8` .* in the background/);
  });

  it("warns once an edit of a test file under src/ to run the two lints of its literals before the next verify", () => {
    const key = "warning:test-lints";
    const due = (path: string, delivered = new Set<string>()): string[] => warningsFor({ root: repoRoot, edits: [path], runs: [] }, delivered).keys;
    assert.ok(due("src/parse/parse.test.ts").includes(key));
    assert.ok(!due("src/parse/parse.test.ts", new Set([key])).includes(key), "once");
    for (const path of ["src/parse/index.ts", "scripts/hooks/edit-advice.test.ts"]) assert.ok(!due(path).includes(key), path);
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "test-lints");
    assert.match(warning.text, /`npm run -s lint:form-literals && npm run -s lint:ageben-marks`/);
  });

  it("warns once a write of a text fixture that no retie walks, by a heredoc too", () => {
    const key = "warning:unwalked-fixture";
    const due = (path: string, delivered = new Set<string>()): string[] => warningsFor({ root: repoRoot, edits: [path], runs: [] }, delivered).keys;
    const trial = "src/argument/fixtures/trial.txt";
    assert.deepEqual(bashEdits(ab(`cat > ${trial} <<'EOF'\nzazozon vowurol.\nEOF`, "<<'EOF'\nzazozon vowurol.\nEOF"), repoRoot), [trial]);
    assert.ok(due(trial).includes(key));
    assert.ok(!due(trial, new Set([key])).includes(key), "once");
    assert.ok(due("src/agent/other/fixtures/log.txt").includes(key), "a deeper folder");
    for (const path of ["src/interpret/fixtures/paid.txt", "src/spec/fixtures/a.txt", "src/agent/permissions/fixtures/log.txt", "src/generic-ui/fixtures/a.json", "src/argument/trial.test.ts", "docs/fixtures/a.txt"]) {
      assert.ok(!due(path).includes(key), path);
    }
  });

  it("warns once a file that imports a runner module past its exports, by a heredoc too", () => {
    const key = "warning:runner-exports";
    const due = (path: string, text: string, delivered = new Set<string>()): boolean =>
      dueOf({ root: repoRoot, edits: [path], runs: [] }, delivered, undefined, false, text, WARNINGS).keys.includes(key);
    const hook = "scripts/hooks/deny-baseline-wait.mjs";
    const inner = 'import { commandsIn } from "../../.runner/node_modules/story-runner/src/hooks/shell-read.mjs";';
    assert.ok(due(hook, inner));
    assert.ok(!due(hook, inner, new Set([key])), "once");
    assert.ok(due(hook, `cat > ${hook} <<'EOF'\n${inner}\nEOF`), "a heredoc");
    assert.ok(due("scripts/a.ts", 'const x = await import("../.runner/node_modules/story-runner/src/lib/x.ts");'), "a dynamic import");
    assert.ok(!due(hook, 'import { commandsIn } from "../../.runner/node_modules/story-runner/src/exports/hooks.mjs";'), "an export");
    assert.ok(!due("docs/meta/code-layout.md", inner), "no code");
  });

  it("warns once an edit of a fixture under src/ to run every test that reads it, by a script too", () => {
    const key = "warning:shared-fixture";
    const due = (path: string, delivered = new Set<string>()): string[] => warningsFor({ root: repoRoot, edits: [path], runs: [] }, delivered).keys;
    const spec = "src/spec/fixtures/ir.spec.ab";
    assert.deepEqual(bashEdits(`python3 - <<'EOF'\np='${spec}'\ns=open(p).read()\nopen(p,'w').write(s)\nEOF`, repoRoot), [spec]);
    assert.ok(due(spec).includes(key));
    assert.ok(!due(spec, new Set([key])).includes(key), "once");
    assert.ok(due("src/generic-ui/fixtures/files.json").includes(key));
    for (const path of ["src/spec/ir.test.ts", "docs/fixtures/a.txt", "scripts/fixtures/a.txt"]) assert.ok(!due(path).includes(key), path);
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "shared-fixture");
    assert.match(warning.text, /`git grep -l 'FILE NAME' -- '\*\.test\.ts'`/);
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
    assert.match(warning.text, /run the whole `npm run -s lint:ageben` \(/);
    assert.match(warning.text, /after a new table `npm run -s lint:table-sources`/);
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
    assert.match(warning.text, /To read a row's fields, run `npm run -s grammar-rows -- --show ID…`/);
    assert.match(warning.text, /`npm run -s grammar-rows -- --check --render --prose > tmp\/scratch\/grammar-rows\.log && npm run -s page-readers && npm run -s grammar-exceptions -- --check && npm run -s verify -- --changed`/);
    assert.match(warning.text, /`grep -nE -A5 '\[1-9\]\[0-9\]\* finding\|no verdict on a judged' tmp\/scratch\/grammar-rows\.log`/);
    assert.match(warning.text, /only gives a reason or an example takes a `prose\.noise` entry, not a row's cite/);
    assert.match(warning.text, /lists claims or word groups to compare, start their reader and stamp them before any verify: a scoped check fails on them too/);
    assert.match(warning.text, /A claim added or changed makes read-by blocks stale too: `npm run -s page-readers -- --write` and a commit fix them \(in a unit worktree leave that to the merge\)/);
    assert.match(warning.text, /adds or removes an `exceptionTo`, .* or an `unlessEnding` makes `docs\/meta\/grammar-exceptions\.md` stale: `npm run -s grammar-exceptions -- --write`/);
    assert.match(warning.text, /an edit of a row's note or a fix after a failed verify included, start the next verify as/);
    assert.match(warning.text, /or with the full `npm run -s verify` in its place when the last cluster takes no scoped one/);
    assert.match(warning.text, /changed a summary's sentence, join `npm run -s lint:agent-summaries` \(about 5 s\) in front of that line, again after each later edit/);
    assert.match(warning.text, /In a unit worktree, .* pass `npm run -s grammar-rows -- --check --prose --uncompared-ok > tmp\/scratch\/grammar-rows\.log` before each scoped check instead, in a call of its own/);
    assert.match(warning.text, /only adds cites or verdicts, refresh the generated views in one Bash call joined with `&&`/);
    assert.match(warning.text, /`npm run -s grammar-rows -- --render --write` and that `--write` \(in a unit worktree the golden alone\)/);
    assert.match(warning.text, /grep the old id over `src scripts data docs\/meta docs\/grammar` after the edits/);
    assert.match(warning.text, /a change to what the row check refuses \(`check\.ts`, `cites\.ts`\), or a script that rewrites quotes in many rows, run `npm test -- src\/lint\/grammar-literals\.test\.ts src\/grammar\/render-reserved\.test\.ts src\/grammar\/teaching\.test\.ts scripts\/lib\/grammar-rows-impact\.test\.ts` \(seconds\) before the full `verify`/);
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

  it("warns an edit of the parser, the realizer or the reader, not its tests or tables, what to do when one of the three tests that pin lines and hashes fails", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "pinned-lines");
    assert.ok(warning.applies("src/parse/sentence-build.ts"));
    assert.ok(warning.applies("src/realize/realize.ts"));
    assert.ok(warning.applies("src/interpret/read-degree.ts"));
    assert.ok(warning.applies("src/interpret/equal.ts"));
    assert.ok(warning.applies("src/interpret/normalize.ts"));
    assert.ok(!warning.applies("src/interpret/translate.ts"));
    assert.ok(!warning.applies("src/interpret/read-degree.test.ts"));
    assert.ok(!warning.applies("src/interpret/equal.test.ts"));
    assert.ok(!warning.applies("src/parse/gloss-leaf-tables.generated.ts"));
    assert.match(warning.text, /`verify -- --changed` runs all three, except while the run's unit worktrees exist/);
    assert.match(warning.text, /raise `HASH_VERSION` and run `npm run pack-hashes -- --write`/);
    assert.match(warning.text, /`npm run round-trip -- --check` names each trip in its log/);
    assert.match(warning.text, /`npm run wizard-pack -- --write`/);
    assert.match(warning.text, /After an edit under `src\/parse\/`, run `npm test -- src\/interpret\/translate\*\.test\.ts src\/interpret\/read\*\.test\.ts` \([^)]*\) before the cluster's first scoped verify/);
  });

  it("warns once an edit of the interpreter or the truth check, not its tests, to run the fast tests that pin the solver", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "interpret-tests");
    assert.ok(warning.applies("src/interpret/translate-speech-acts.ts"));
    assert.ok(warning.applies("src/truth-check/ask.ts"));
    assert.ok(!warning.applies("src/interpret/solve-fns.test.ts"));
    assert.ok(!warning.applies("src/realize/realize.ts"));
    assert.match(warning.text, /`npm test -- src\/interpret\/translate\*\.test\.ts src\/interpret\/read\*\.test\.ts src\/interpret\/solve-fns\.test\.ts src\/interpret\/word-test\.test\.ts src\/interpret\/accounting\.test\.ts src\/interpret\/coverage\.test\.ts src\/argument\/\*\.test\.ts`/);
    assert.match(warning.text, /neither that file nor anything it imports may import a `solve\*` or `translate\*` file/);
    assert.match(warning.text, /`npm run word-test -- --jobs 4` \([^)]*in a call of its own\) before each `verify -- --since`/);
    assert.match(warning.text, /Before each commit, `npm run -s lint:inventory-sides`/);
    assert.match(warning.text, /`npm run truth-check -- --rows ID…` in a call of its own/);
    assert.match(warning.text, /`--rows` asks no pairs, .*`npm run truth-check -- --pairs-of ID…` too/);
    assert.match(warning.text, /never pass it `--full`/);
    const key = "warning:interpret-tests";
    const call = { root: repoRoot, edits: ["src/interpret/translate-speech-acts.ts"], runs: [] };
    assert.ok(warningsFor(call, new Set()).keys.includes(key));
    assert.ok(!warningsFor(call, new Set([key])).keys.includes(key));
  });

  it("warns a parser edit to run the claims whole, not only named sections, before the first scoped check", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "parser-with-grammar");
    assert.ok(warning.applies("src/parse/sentence-build.ts"));
    assert.match(warning.text, /what the parser refuses or accepts, also run the claims whole, not only with `--only`: `npm run claims > tmp\/scratch\/claims-parser\.txt 2>&1` \([^)]*\) in a call of its own with `run_in_background`, started before the next cluster's work, its log read before that check, and `npm run claims -- --solver` whole in the background too, read before the full `verify`/);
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
    assert.match(warning.text, /try only the claims a round changed, with `npm run claims -- --solver --only PAGE#ID…`\. Before a cluster's commit, run `npm run word-test -- --jobs 4` \([^)]*in a call of its own\) and those `--only` claims on the sections it touched\. Only once both are clean and the engine code is final, start/);
    assert.match(warning.text, /start both once the tests pass too, in one background call \(`npm run solver-laws -- --jobs 9 > tmp\/scratch\/laws\.txt 2>&1; npm run truth-check > tmp\/scratch\/truth\.txt 2>&1`\)/);
    assert.match(warning.text, /Read the claims, the laws and the truth check before the full `verify`, each by the summary line in its own log, since a completion notice gives the exit code of the call's last command alone, and an `echo` or `tail` after a failed check makes that 0\. Collect the sweep with `npm run sweep -- --wait`/);
    assert.match(warning.text, /While a later cluster or phase will still change the solver, run neither whole: only `truth-check -- --rows ID…` and `solver-laws -- --sentences FILE`/);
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

  it("gives a subagent other than a phase owner an engine-diff timeout inside its prompt cache", () => {
    const text = (leaf: boolean): string => warningsFor({ root: repoRoot, edits: [], runs: ["engine-diff"] }, new Set(), "npm run engine-diff -- --diff", leaf).lines.join();
    assert.match(text(true), /Bash timeout 175000 ms\).*`timeout 170 npm run engine-diff -- --wait`/);
    assert.doesNotMatch(text(true), /600000/);
    assert.match(text(false), /Bash timeout 600000 ms/);
  });

  it("warns a forms retie to try one test file that loads the tables before the whole suite", () => {
    const due = (command: string): string[] => {
      const call = { root: repoRoot, edits: [], runs: runNames(command) };
      return warningsFor(call, new Set(), command).keys.filter((key: string) => key === "warning:retie-forms");
    };
    for (const command of ["npm run retie-docs -- --forms tmp/state/forms-map.json --write", "cd /x && npm run -s retie-docs -- --write --forms=map.json > log 2>&1"])
      assert.deepEqual(due(command), ["warning:retie-forms"], command);
    for (const command of ["npm run retie-docs -- map.json --write", "npm run forms -- --map HEAD~1", "grep -n 'retie-docs -- --forms' .runner/node_modules/story-runner/docs/retie.md"])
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

  it("warns a page-readers run to chain the quick checks in front of any verify, scoped or full", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "page-readers");
    const [name] = runNames("npm run -s page-readers -- --write | tail -3; npm run -s verify -- --changed");
    assert.ok(warning.runs(name));
    assert.ok(!warning.runs("verify"));
    assert.match(warning.text, /Before any verify, scoped or full, chain/);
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

  it("warns once a function named as a git alias, not one with a longer name or one in a string or a file's text", () => {
    const due = (command: string, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:function-alias";
    const one = 'g() { grep -n "$1" $2 | cut -c1-700; }';
    for (const command of [one, `cd src && ${one}; g a b`, 'gg () {\n  sed -n "$1p" $2\n}\ngg 3 a']) assert.deepEqual(due(command), [key], command);
    assert.deepEqual(due(one, new Set([key])), [], "once");
    for (const command of ["function show_lines { echo a; }", "grab() { echo a; }", "echo 'g() { a; }'", "cat > tmp/scratch/a.sh <<'EOF'\ng() { echo a; }\nEOF", "show() { echo 'g() { a; }'; }"]) {
      assert.ok(!due(command).includes(key), command);
    }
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
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "check-then-verify");
    assert.match(warning.text, /Put `echo "exit \$\?"` right after the last check, before any `tail`/);
    assert.match(warning.text, /read a failed row check's log from its top/);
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

  it("warns once at a baseline that runs few jobs at once under the default cap of a heavy run", () => {
    const due = (command: string, delivered = new Set(["warning:start-baseline"])): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:measured-baseline";
    const start = "STORY_PROBE=before MEM_GUARD_PEAKS=1 BUILD_JOBS_AT_ONCE=1 BUILD_NO_CACHE=1 TEST_NO_CACHE=1 npm run verify -- --baseline --snapshot";
    assert.deepEqual(due(start), [key]);
    assert.deepEqual(due(start, new Set(["warning:start-baseline", key])), []);
    assert.deepEqual(due(`HEAVY_RUN_TIMEOUT_MS=2700000 ${start}`), [], "a raised cap");
    assert.deepEqual(due("BUILD_NO_CACHE=1 TEST_NO_CACHE=1 npm run verify -- --baseline --snapshot"), [], "a baseline uses no cache anyway");
    assert.deepEqual(due("BUILD_JOBS_AT_ONCE=1 npm run verify"), [], "no baseline");
    assert.deepEqual(due(`echo '${start}'`), [], "quoted text is no call");
  });

  it("warns once at the first reading.mjs probe, before any edit, which names are safe", () => {
    const due = (command: string, delivered = new Set<string>()): string[] => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys : [];
    };
    const key = "warning:reading-probe";
    const cases = ab("cat > tmp/scratch/goals.probe <<'EOF'\n--- and-list after members\nzazozon vowurol.\n? zazozon zalazun zal vowurol.\nEOF\n", "zazozon vowurol", "zazozon zalazun zal vowurol");
    const probe = `${cases}node scripts/reading.mjs probe --help; node scripts/reading.mjs probe tmp/scratch/goals.probe`;
    assert.deepEqual(due(probe), [key]);
    assert.deepEqual(due(probe, new Set([key])), []);
    assert.deepEqual(due("node scripts/reading.mjs log tmp/scratch/a.log"), []);
    assert.deepEqual(due(`cat > tmp/scratch/n.md <<'EOF'\nnode scripts/reading.mjs probe a.probe\nEOF`), [], "a heredoc's body is no call");
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "reading-probe");
    assert.match(warning.text, ab(/For people use `zazozon`, `zalazun` and `zahelan`/));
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

  it("tells a recall run what holds the helper: the coverage test", () => {
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "english-helper-recall");
    assert.match(warning.text, /coverage\.test\.ts/);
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

  it("warns once an edit of the full check's list to give a new check its entry in the passes file", () => {
    const key = "warning:full-check-passes";
    const due = (path: string, delivered = new Set<string>()): string[] => warningsFor({ root: repoRoot, edits: [path], runs: [] }, delivered).keys;
    assert.ok(due("scripts/full-check.ts").includes(key));
    assert.ok(!due("scripts/full-check.ts", new Set([key])).includes(key), "once");
    for (const path of ["scripts/verify.ts", "scripts/lib/full-check-output.ts"]) assert.ok(!due(path).includes(key), path);
    const { text } = WARNINGS.find((rule: { id: string }) => rule.id === "full-check-passes");
    assert.match(text, /with `null`, in `scripts\/lib\/full-check-passes\.json`/);
    assert.match(text, /`npm test -- scripts\/lib\/full-check-run\.test\.ts`/);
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
      ab(`until [ "$(free -m | awk '/^Mem/{print $7}')" -gt 20000 ]; do sleep 10; done; TEST_SHARDS=2 npm run verify > tmp/scratch/verify.txt 2>&1`, "-m");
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

  it("warns once a full run whose exit code an `echo` adds to its own log", () => {
    const key = "warning:exit-line";
    const warned = (command: string, delivered = new Set<string>()): boolean => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys.includes(key) : false;
    };
    // The command of `forms-tree-trade-trial-9` whose exit line the memory guard's report overwrote.
    const command = 'npm run build > ../build1.log 2>&1; echo "exit $?" >> ../build1.log; tail -5 ../build1.log';
    assert.ok(warned(command));
    assert.ok(!warned(command, new Set([key])));
    for (const other of ["npm test > t.log 2>&1; echo $? >> t.log", "timeout 900 npm run -s verify > v.log 2>&1\necho \"exit $?\" >> v.log"]) assert.ok(warned(other), other);
    for (const other of [
      "npm run build > b.log 2>&1",
      'npm run build > b.log 2>&1; echo "exit $?"',
      'npm run build > b.log 2>&1; echo "exit $?" >> other.log',
      "npm run build > b.log 2>&1; echo done >> b.log",
      'npm run verify -- --changed > v.log 2>&1; echo "exit $?" >> v.log',
      'npm test -- a.test.ts > t.log 2>&1; echo "exit $?" >> t.log',
    ])
      assert.ok(!warned(other), other);
    assert.match(WARNINGS.find((rule: { id: string }) => rule.id === "exit-line").text, /completion notice carries the exit code.*`mem-guard: stopped`/);
  });

  it("warns once an edit of the code behind a test's key, or a look at full-check's help, to ask read-records about one test with --only", () => {
    const key = "warning:read-records-only";
    const edited = (path: string, delivered = new Set<string>()): boolean => warningsFor({ root: repoRoot, edits: [path], runs: [] }, delivered).keys.includes(key);
    for (const path of ["scripts/lib/test-cache.ts", "scripts/lib/test-imports.ts", "scripts/lib/doc-reads.ts", "scripts/test-doc-reads.ts", "scripts/lib/full-check-records.ts"]) {
      assert.ok(edited(path), path);
      assert.ok(!edited(path, new Set([key])), path);
    }
    for (const path of ["scripts/lib/test-cache.test.ts", "scripts/lib/test-doc-reads.json", "scripts/full-check.ts"]) assert.ok(!edited(path), path);
    const ran = (command: string, delivered = new Set<string>()): boolean =>
      warningsFor({ root: repoRoot, edits: [], runs: runNames(command) }, delivered, command).keys.includes(key);
    for (const command of ["npm run full-check -- --help", "cd /x && npm run -s full-check -- --help | head -40"]) {
      assert.ok(ran(command), command);
      assert.ok(!ran(command, new Set([key])), command);
    }
    for (const command of ["npm run full-check -- --blame", "npm run verify -- --help", "echo 'npm run full-check -- --help'"]) assert.ok(!ran(command), command);
    const warning = WARNINGS.find((rule: { id: string }) => rule.id === "read-records-only");
    assert.match(warning.text, /`npm run full-check -- --check read-records --only TEST`, in seconds, also when the item gives the command without `--only`/);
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

  it("warns once a call that writes a claims brief to pass its sections' claims before the reader starts", () => {
    const key = "warning:claims-brief";
    const warned = (command: string, delivered = new Set<string>()): boolean =>
      warningsFor({ root: repoRoot, edits: [], runs: runNames(command) }, delivered, command).keys.includes(key);
    for (const command of ["npm run grammar-rows -- --claims clause.md#subject --brief tmp/scratch/brief", "cd /x && npm run -s grammar-rows -- --claims --brief=tmp/scratch/brief"]) {
      assert.ok(warned(command), command);
      assert.ok(!warned(command, new Set([key])), command);
    }
    for (const command of ["npm run grammar-rows -- --confirm-claims --brief tmp/scratch/brief", "npm run grammar-rows -- --claims clause.md", "npm run claims", "ls"]) assert.ok(!warned(command), command);
    const { text } = WARNINGS.find((rule: { id: string }) => rule.id === "claims-brief");
    assert.match(text, /`npm run claims -- --only PAGE#ID…`, then the same with `--solver`/);
    assert.match(text, /`npm run claims` and `npm run claims -- --solver` whole once, each to a log and in the background/);
    assert.match(text, /an `Explore` call with a `model` and `effort: low`/);
  });

  it("warns once a call that runs the type check beside a round of named claims or a probe to leave it for the commit", () => {
    const key = "warning:claims-typecheck";
    const warned = (command: string, delivered = new Set<string>()): boolean => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys.includes(key) : false;
    };
    // A round of `claims-follow-ups-2026-12-29` P1.
    const command =
      "python3 tmp/scratch/cfu/edit.py tmp/scratch/cfu/c1.spec && npm run -s typecheck 2>&1 | cut -c1-400 | head -6; " +
      'S="hooks.md#extra-noun in-clause-hooks.md#hook-resume hooked-joins.md#hooked-joins-hooks scope-islands.md#scope-islands clause.md#extra-nouns ' +
      'for-a-sake.md#attachment-sites topic.md#topic"; npm run -s claims -- --only ${=S} 2>&1 | cut -c1-900 | tail -30;  ' +
      "npm run -s claims -- --solver --only ${=S} 2>&1 | cut -c1-1500 | tail -30";
    // A round of `rulings-hooks-and-places` P3.
    const probe =
      "cd /workspaces/clarity-language/.claude/worktrees/rulings-hooks-and-places && sed -i '172s/pool(tr/poolClaim(tr/' src/interpret/translate-reading.ts && " +
      ab("sed -i 's/zodozel am gadamul zogozel/zodozel am zogozel gadamul/; s/gadamul al guzemel dodozel/dodozel gadamul al guzemel/; ", "gadamul zogozel", "zogozel gadamul", "al guzemel dodozel", "gadamul al guzemel") +
      ab("s/gadamul am guzemel dodozel/dodozel gadamul am guzemel/; s/veruvol guzemel dodozel/veruvol dodozel guzemel/; ", "guzemel dodozel", "gadamul", "guzemel", "dodozel guzemel") +
      ab("s/gomalazun \\(.*\\) vowurol\\./\\1 vowurol thomalazun./' tmp/scratch/p3-probe.txt && npm run -s typecheck && ", "vowurol", "vowurol thomalazun") +
      "node scripts/reading.mjs probe tmp/scratch/p3-probe.txt > tmp/scratch/p3-after.txt; diff tmp/scratch/p3-before.txt tmp/scratch/p3-after.txt | cut -c1-200";
    for (const round of [command, probe]) {
      assert.ok(warned(round), round);
      assert.ok(!warned(round, new Set([key])), round);
    }
    for (const other of [
      "npm run -s typecheck",
      "node scripts/reading.mjs probe tmp/scratch/p3-probe.txt",
      "npm run -s typecheck && node scripts/reading.mjs solve tmp/scratch/talk.txt",
      "npm run -s claims -- --only topic.md#topic",
      "npm run -s typecheck && npm run claims > tmp/scratch/claims.log 2>&1",
      "echo 'npm run -s typecheck'; npm run -s claims -- --only topic.md#topic",
    ])
      assert.ok(!warned(other), other);
    const { text } = WARNINGS.find((rule: { id: string }) => rule.id === "claims-typecheck");
    assert.match(text, /`node scripts\/reading\.mjs probe FILE` runs without the type check/);
    assert.match(text, /`npm run -s claims -- --words '\{"group":"plan"\}'` prints the words/);
    assert.match(text, /Run `npm run -s typecheck` once, before the cluster's commit/);
  });

  it("warns once a whole run of the claims to try the changed sections first and run it in the background", () => {
    const key = "warning:claims-whole";
    const warned = (command: string, delivered = new Set<string>()): boolean => {
      const call = callOf({ tool_name: "Bash", tool_input: { command }, cwd: repoRoot }, mockGit({ "rev-parse": () => repoRoot }));
      return call ? warningsFor(call, delivered, command).keys.includes(key) : false;
    };
    for (const command of ["npm run claims", "npm run -s claims > tmp/scratch/claims.log 2>&1; npm run -s claims -- --solver 2>&1 | tail -30", "npm run claims -- --solver --jobs 4"]) {
      assert.ok(warned(command), command);
      assert.ok(!warned(command, new Set([key])), command);
    }
    for (const command of [
      "npm run claims -- --only topic.md#topic",
      "npm run -s claims -- --solver --only topic.md#topic",
      "npm run claims -- --every-word",
      `npm run -s claims -- --words '{"group":"plan"}'`,
      "npm run claims -- --help",
      "echo 'npm run claims'",
      "npm run grammar-rows -- --claims clause.md",
    ])
      assert.ok(!warned(command), command);
    const { text } = WARNINGS.find((rule: { id: string }) => rule.id === "claims-whole");
    assert.match(text, /`npm run claims -- --only PAGE#ID…`, then the same with `--solver`/);
    assert.match(text, /a call of its own with `run_in_background`/);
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
      `grep -n 'id="ledger"' .runner/node_modules/story-runner/docs/optimizations.md`,
      `echo 'id="stand-in"' docs/grammar/`,
    ])
      assert.ok(!warned(command), command);
    assert.match(WARNINGS.find((rule: { id: string }) => rule.id === "grammar-anchor").text, /`npm run -s outline -- --prose PAGE#ID…`/);
  });
});
