import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { gitCalls, gitFail, mockGit } from "../lib/git-mock.ts";
import { git } from "../lib/git-run.ts";
import { matchSections, parsePage, selectIds } from "../lib/procedure-sections.ts";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { answer, callOf, decide, runNames, stateFile, WARNINGS } from "./procedure-at-edit.mjs";

const hook = join(dirname(fileURLToPath(import.meta.url)), "procedure-at-edit.mjs");

const PAGE = [
  "# Things",
  "",
  "The core.",
  "",
  "## Editing things",
  "<!-- when: edits=src/things/**; runs=things-check -->",
  "",
  "Run the things check.",
  "",
  "### A detail",
  "",
  "Mind the detail.",
  "",
  "## Untagged",
  "",
  "Never matched.",
  "",
].join("\n");

/** A temp folder with one tagged meta page and the files given, with a state folder beside it; git is faked (`gitAt`). */
function checkout(files: string[] = ["src/things/a.ts", "src/other.ts", "scripts/lib/backlog-schemas.ts"]): { root: string; dir: string } {
  const root = mkdtempSync(join(tmpdir(), "procedure-at-edit-"));
  const write = (rel: string, text: string) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  write("docs/meta/procedures/things.md", PAGE);
  for (const f of files) write(f, "x\n");
  return { root, dir: join(root, "state") };
}

/** A git that finds the checkout `root` from any folder in it. */
const gitAt = (root: string) => mockGit({ "rev-parse --show-toplevel": root });

/** The hook's TypeScript, with the fixture's one meta page standing in for git's list of tracked pages. */
const lib = async () => ({ loadMetaPages: () => [{ file: "docs/meta/procedures/things.md", text: PAGE }], parsePage, matchSections, selectIds });

/** `decide` on the checkout `root`, with git faked and the fixture's meta page. */
const decideAt = (root: string, input: object, dir: string, mode: string) => decide(input, dir, mode, lib, gitAt(root));

const edit = (root: string, rel: string, extra: object = {}) => ({ session_id: "s1", tool_name: "Edit", tool_input: { file_path: join(root, rel) }, ...extra });

describe("procedure-at-edit", () => {
  it("reads the npm scripts a Bash command runs", () => {
    assert.deepEqual(runNames("cd wt && npm run -s things-check -- --x && npm run build; npm test"), ["things-check", "build"]);
    assert.deepEqual(runNames(undefined), []);
  });

  it("takes an edit's path relative to its checkout, and leaves other tools and paths outside a checkout", () => {
    const { root } = checkout();
    try {
      const run = gitAt(root);
      assert.deepEqual(callOf(edit(root, "src/things/new/b.ts"), run), { root, edits: ["src/things/new/b.ts"], runs: [] });
      assert.deepEqual(gitCalls(run), ["rev-parse --show-toplevel"]);
      assert.equal(run.mock.calls[0]?.arguments[0], join(root, "src/things"), "git runs in the nearest folder that exists");
      assert.equal(callOf({ tool_name: "Read", tool_input: { file_path: join(root, "src/other.ts") } }, run), null);
      assert.equal(callOf({ tool_name: "Bash", cwd: root, tool_input: { command: "ls" } }, run), null);
      assert.equal(gitCalls(run).length, 1, "a call that edits and runs nothing asks git nothing");
      const outside = mockGit({ "rev-parse": gitFail("fatal: not a git repository (or any of the parent directories): .git") });
      assert.equal(callOf(edit(root, "src/other.ts"), outside), null);
      const missing = mockGit({ "rev-parse": gitFail("spawnSync git ENOENT", "spawn") });
      assert.throws(() => callOf(edit(root, "src/other.ts"), missing), /could not run in .*: spawnSync git ENOENT/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("takes the paths a Bash call writes as edits, and leaves a call that only reads them", () => {
    const { root } = checkout();
    const bash = (command: string) => callOf({ tool_name: "Bash", cwd: root, tool_input: { command } }, gitAt(root));
    try {
      const sed =
        "sed -i -E 's#more-turn-words(\\.md)?\\#(rhetorical|quiz|stacked-questions)\\)#more-turn-words\\1\\#stacked-acts)#g' docs/grammar/cheat-sheets/talking.md docs/grammar/intermediate/review-intermediate.md docs/meta/design-decisions.md docs/grammar/say-questions.md; grep -rnE \"more-turn-words(\\.md)?#(rhetorical|quiz|stacked-questions)\" docs src scripts data | grep -v \"^docs/backlog\" | cut -c1-200; sed -n 403p docs/grammar/say-questions.md | cut -c1-600; sed -n 664,667p docs/grammar/intermediate/review-intermediate.md | cut -c1-300";
      assert.deepEqual(bash(sed)?.edits.slice(0, 4), [
        "docs/grammar/cheat-sheets/talking.md",
        "docs/grammar/intermediate/review-intermediate.md",
        "docs/meta/design-decisions.md",
        "docs/grammar/say-questions.md",
      ]);
      const script =
        "cat > tmp/scratch/c2b.mjs <<'EOF'\nimport fs from \"node:fs\";\nconst f = \"docs/grammar/beginner/firm-soft.md\";\nlet t = fs.readFileSync(f, \"utf8\");\nfs.writeFileSync(f, t);\nEOF\nnode tmp/scratch/c2b.mjs && npm run -s page-readers -- --write | tail -1";
      assert.deepEqual(bash(script), { root, edits: ["docs/grammar/beginner/firm-soft.md"], runs: ["page-readers"] });
      const grammar = WARNINGS.find((w: { id: string }) => w.id === "grammar-markdown");
      assert.ok(grammar.applies("docs/grammar/beginner/firm-soft.md"));
      assert.match(grammar.text, /before you commit[\s\S]*`npm run -s lint:ageben -- <pages>`[\s\S]*`npm run -s lint:agent-summaries`/);
      assert.deepEqual(bash(`echo x >> ${root}/docs/grammar/a.md`)?.edits, ["docs/grammar/a.md"]);
      assert.equal(bash("sed -n 403p docs/grammar/say-questions.md; grep -c x docs/grammar/a.md > /dev/null 2>&1"), null);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("delivers a tagged section, with its subsections, once per session", async () => {
    const { root, dir } = checkout();
    try {
      const first = await decideAt(root, edit(root, "src/things/a.ts"), dir, "context");
      const text = first.hookSpecificOutput.additionalContext as string;
      assert.match(text, /docs\/meta\/procedures\/things\.md: #editing-things, ~\d+t/);
      assert.match(text, /Run the things check\.[\s\S]*Mind the detail\./);
      assert.doesNotMatch(text, /Never matched|The core/);
      assert.equal(first.hookSpecificOutput.permissionDecision, undefined);
      // The same section again, by another path or by a script it names: nothing.
      assert.equal(await decideAt(root, edit(root, "src/things/a.ts"), dir, "context"), null);
      assert.equal(await decideAt(root, { session_id: "s1", tool_name: "Bash", cwd: root, tool_input: { command: "npm run -s things-check" } }, dir, "context"), null);
      // Another session, or a subagent of this one, is a context of its own.
      assert.ok(await decideAt(root, edit(root, "src/things/a.ts", { session_id: "s2" }), dir, "context"));
      assert.ok(await decideAt(root, edit(root, "src/things/a.ts", { agent_id: "w1" }), dir, "context"));
      // A path no tag or warning matches: nothing.
      assert.equal(await decideAt(root, edit(root, "notes/other.md", { session_id: "s3" }), dir, "context"), null);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("delivers a section a Bash call's script matches", async () => {
    const { root, dir } = checkout();
    try {
      const out = await decideAt(root, { session_id: "s1", tool_name: "Bash", cwd: root, tool_input: { command: "npm run -s things-check" } }, dir, "context");
      assert.match(out.hookSpecificOutput.additionalContext, /#editing-things/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("warns once per session on a schema edit of the store", async () => {
    const { root, dir } = checkout();
    try {
      const out = await decideAt(root, edit(root, "scripts/lib/backlog-schemas.ts"), dir, "context");
      assert.match(out.hookSpecificOutput.additionalContext, /^store: a change to the store's schemas raises the store version/);
      assert.equal(await decideAt(root, edit(root, "scripts/lib/backlog-schemas.ts"), dir, "context"), null);
      assert.ok(WARNINGS.find((w: { id: string }) => w.id === "realize").applies("src/interpret/read-joins.ts"));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("warns once per session on a path rule and on a script rule, the rules a unit's brief once carried", async () => {
    const { root, dir } = checkout(["src/x.test.ts", "data/a.json"]);
    try {
      const test = await decideAt(root, edit(root, "src/x.test.ts"), dir, "context");
      assert.match(test.hookSpecificOutput.additionalContext, /^npm-test-file: run one test file as `timeout 90 npm test -- FILE`/);
      assert.match(test.hookSpecificOutput.additionalContext, /\n\nsource-size: /);
      assert.equal(await decideAt(root, edit(root, "src/x.test.ts"), dir, "context"), null);
      const bash = (command: string) => ({ session_id: "s1", tool_name: "Bash", cwd: root, tool_input: { command } });
      const diff = await decideAt(root, bash("npm run -s engine-diff -- --diff"), dir, "context");
      assert.match(diff.hookSpecificOutput.additionalContext, /^engine-diff: a phase owner.s start record comes from `--harness`/);
      assert.equal(await decideAt(root, bash("npm run engine-diff -- --save"), dir, "context"), null);
      assert.equal(await decideAt(root, bash("npm run -s outline -- src/x.test.ts"), dir, "context"), null, "a script no rule names gets nothing");
      assert.match((await decideAt(root, edit(root, "data/a.json"), dir, "context")).hookSpecificOutput.additionalContext, /^data-files: /);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("warns on the recall script's paths and runs", async () => {
    const { root, dir } = checkout([]);
    try {
      const recall = WARNINGS.find((w: { id: string }) => w.id === "english-helper-recall");
      assert.ok(recall.applies("src/english-helper/verify.ts") && recall.applies("scripts/english-helper-recall.ts"));
      assert.ok(!recall.applies("src/realize/x.ts"));
      const bash = (command: string) => ({ session_id: "s1", tool_name: "Bash", cwd: root, tool_input: { command } });
      const run = await decideAt(root, bash("npm run -s english-helper-recall -- --check"), dir, "context");
      assert.match(run.hookSpecificOutput.additionalContext, /^english-helper-recall: a run takes 6 to 12 minutes/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("in block mode denies the call once with the text as the reason, and the retry passes", async () => {
    const { root, dir } = checkout();
    try {
      const out = await decideAt(root, edit(root, "src/things/a.ts"), dir, "block");
      assert.equal(out.hookSpecificOutput.permissionDecision, "deny");
      assert.match(out.hookSpecificOutput.permissionDecisionReason, /Run the things check[\s\S]*make it again/);
      assert.equal(await decideAt(root, edit(root, "src/things/a.ts"), dir, "block"), null);
      assert.deepEqual(answer("x", "context"), { hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: "x" } });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("answers on stdout as a PreToolUse hook, in a real repo", () => {
    const { root } = checkout();
    assert.ok(git(root, "init", "-q").ok);
    assert.ok(git(root, "add", "-A").ok);
    const input = edit(root, "src/things/a.ts", { session_id: `test-${process.pid}-${Date.now()}` });
    try {
      const env = { ...process.env, HOOK_FIRE_LOG: join(root, "fires.jsonl") };
      const run = spawnSync("node", [hook], { input: JSON.stringify(input), env, encoding: "utf8" });
      assert.equal(run.status, 0);
      assert.match(JSON.parse(run.stdout).hookSpecificOutput.additionalContext, /#editing-things/);
    } finally {
      rmSync(root, { recursive: true, force: true });
      rmSync(stateFile(tmpPath("cache", "procedure-at-edit"), input), { force: true });
    }
  });
});
