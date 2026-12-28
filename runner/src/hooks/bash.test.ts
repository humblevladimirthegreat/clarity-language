import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { REPO_ROOT } from "../lib/repo-paths.ts";
import { tmpPath } from "../lib/tmp-paths.ts";
import { readImportGraph } from "../../../scripts/lib/test-imports.ts";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { RULES } from "./bash.mjs";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { CONTEXT_CAP, rule as procedureAtEdit, stateFile } from "./procedure-at-edit.mjs";
// @ts-expect-error: a plain .mjs module with no type declarations
import { askRules, hookOutput } from "./rules.mjs";
// @ts-expect-error: a plain .mjs module with no type declarations
import { readCommand } from "./shell-read.mjs";

// The pages and agent files the hooks' tables name.
// reads: .claude/agents/ docs/meta/

type Input = { tool_name: string; tool_input: { command: string }; cwd: string; session_id: string; agent_id?: string; agent_type?: string };
type Answer = { deny?: string; context?: string; fires?: string[]; change?: { reason: string; updatedInput: object } } | null;
type Rule = [string, (input: Input, said: number) => Answer | Promise<Answer>];

let dir = "";
/** The variables that keep the rules' log and marks in `dir`. */
const env = () => ({ HOOK_FIRE_LOG: join(dir, "fires.jsonl"), READ_NUDGE_DIR: join(dir, "read"), LONG_OUTPUT_NUDGE_DIR: join(dir, "long") });

const call = (command: string, more: Partial<Input> = {}): Input => ({ tool_name: "Bash", tool_input: { command }, cwd: dir, session_id: "s1", ...more });
/** The hook's answer of `rules` on `input`; the fire log starts empty. */
async function ask(rules: Rule[], input: Input) {
  writeFileSync(join(dir, "fires.jsonl"), "");
  // Set for the call alone: the other test files of the process set some of these too.
  const saved = Object.keys(env()).map((name) => [name, process.env[name]] as const);
  Object.assign(process.env, env());
  try {
    return hookOutput(await askRules(rules, input))?.hookSpecificOutput ?? null;
  } finally {
    for (const [name, value] of saved) if (value === undefined) delete process.env[name]; else process.env[name] = value;
  }
}
/** The hook and the kind of each line the last `ask` logged. */
const fires = (): string[][] =>
  readFileSync(join(dir, "fires.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => [JSON.parse(l).hook, JSON.parse(l).kind]);

describe("the one Bash hook", () => {
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "bash-hook-"));
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  const change = { reason: "set", updatedInput: { command: "X=1 ls" } };

  it("refuses by the name of a rule that throws, with a second rule's refusal beside it", async () => {
    const thrown: Rule = ["guard-broken", () => (null as unknown as Input).tool_input as never];
    const out = await ask([thrown, ["deny-thing", () => ({ deny: "Denied: no things.\n" })]], call("ls"));
    assert.equal(out.permissionDecision, "deny");
    assert.match(out.permissionDecisionReason, /^Blocked: the guard-broken hook \(runner\/src\/hooks\/guard-broken\.mjs\) crashed[\s\S]*TypeError[\s\S]*\n\nDenied: no things\.$/);
    assert.deepEqual(fires(), [["deny-thing", "deny"]]);
  });

  it("shows every reason and every context in the rules' order, and changes the input only when nothing refuses", async () => {
    const say = (text: string, fired?: string[]): Rule["1"] => () => ({ context: text, ...(fired ? { fires: fired } : {}) });
    const rules: Rule[] = [["a", say("one", ["a", "a-prose"])], ["b", () => ({ change })], ["c", async () => ({ context: "two" })]];
    assert.deepEqual(await ask(rules, call("ls")), { hookEventName: "PreToolUse", permissionDecision: "allow", permissionDecisionReason: "set", updatedInput: change.updatedInput, additionalContext: "one\n\ntwo" });
    assert.deepEqual(fires(), [["a", "nudge"], ["a-prose", "nudge"], ["c", "nudge"]]);
    const refused = await ask([...rules, ["d", () => ({ deny: "no" })], ["e", () => ({ deny: "nor this" })]], call("ls"));
    assert.deepEqual(refused, { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "no\n\nnor this", additionalContext: "one\n\ntwo" });
    assert.equal(await ask([["quiet", () => null]], call("ls")), null);
  });

  it("tells each rule how much context the rules before it gave", async () => {
    const said: number[] = [];
    const rule = (context: string | null): Rule["1"] => (_input, n) => (said.push(n), context === null ? null : { context });
    await ask([["a", rule("four")], ["b", rule(null)], ["c", rule("x")], ["d", rule(null)]], call("ls"));
    assert.deepEqual(said, [0, 6, 6, 9]);
  });

  it("parses a command once for all its rules", async () => {
    const command = "cd docs && grep -n merge a.md | head -3; npm run -s outline -- b.md";
    const reading = readCommand(command);
    assert.equal(await ask(RULES, call(command)), null);
    // The reader keeps its last reading alone, so a rule that had it parse another text would have dropped this one.
    assert.equal(readCommand(command), reading);
  });

  it("gives two rules' refusals together, each logged by its own name", async () => {
    const out = await ask(RULES, call("npx prettier --write a.ts; pkill -f run-queue"));
    assert.match(out.permissionDecisionReason, /^pkill by name or command line is denied[\s\S]*\n\nprettier is denied/);
    assert.deepEqual(fires(), [["deny-pattern-kill", "deny"], ["deny-prettier", "deny"]]);
  });

  it("keeps the joined context under the harness's limit, the sections making room for the other rules' text", async () => {
    const given: Input[] = [];
    const input = (command: string) => {
      given.push(call(command, { cwd: REPO_ROOT, agent_id: `test-${process.pid}-${Date.now()}-${given.length}`, agent_type: "phase-owner" }));
      return given.at(-1)!;
    };
    mkdirSync(join(dir, "scripts"));
    for (const name of ["a", "b"]) writeFileSync(join(dir, "scripts", `${name}.ts`), "x".repeat(20_000));
    const out = await ask(RULES, input(`cat ${dir}/scripts/a.ts; cat ${dir}/scripts/b.ts; npm run handoff-check; echo x >> docs/backlog/stories/x.md; echo x >> runner/src/run-queue.ts`));
    assert.deepEqual(fires().map(([hook]) => hook), ["guard-long-output", "nudge-read-before-edit", "procedure-at-edit"]);
    assert.ok(out.additionalContext.length > CONTEXT_CAP / 2 && out.additionalContext.length <= CONTEXT_CAP, String(out.additionalContext.length));
    const section = async (said: number) => (await procedureAtEdit(input("npm run handoff-check"), said)).context as string;
    assert.doesNotMatch(await section(0), /not shown/);
    assert.match(await section(CONTEXT_CAP - 500), /not shown \(the hook's context cap\)/);
    for (const made of given) rmSync(stateFile(tmpPath("cache", "procedure-at-edit"), made));
  });

  it("loads no runner module, and nothing of the parser of Ageben or the grammar, before a command needs one", () => {
    const entry = "runner/src/hooks/bash.mjs";
    const hook = join(REPO_ROOT, entry);
    // The files a Bash call waits for: what node loads for a plain command, by its own report.
    const loader = 'import { registerHooks } from "node:module"; registerHooks({ load(url, context, next) { process.stderr.write(url + "\\n"); return next(url, context); } });';
    const vars = { ...process.env, ...env(), NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(loader)}` };
    const run = spawnSync("node", [hook], { input: JSON.stringify(call("git status")), encoding: "utf8", env: vars });
    assert.deepEqual([run.status, run.stdout], [0, ""]);
    const loaded = run.stderr.split("\n").filter((url) => url.startsWith("file:")).map((url) => relative(REPO_ROOT, fileURLToPath(url)));
    assert.ok(loaded.includes(entry));
    const allowed = /^(?:(?:scripts|runner\/src)\/hooks\/[\w-]+\.mjs|runner\/src\/lib\/(?:git-run|grant-phrases|tmp-paths|checkout-root)\.ts|.*node_modules\/unbash\/.*)$/;
    assert.deepEqual(loaded.filter((file) => !allowed.test(file) || file.endsWith("/grant-prompt.mjs")), []);
    const reached = [...readImportGraph([entry], REPO_ROOT).keys()].filter((file) => /^src\/(?:parse|grammar)\//.test(file));
    assert.deepEqual(reached, []);
  });
});
