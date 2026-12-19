import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { CHAIN_TEXT, chainDue, codeReads, commitDue, commitReport, DEFAULT_THRESHOLD, due, isCommit, lookupChain, markerDir, markerPath, SIZE_READS, SIZE_TEXT, sizeDue, threshold, THRESHOLD_ENV, warning } from "./context-threshold.mjs";

const hook = join(dirname(fileURLToPath(import.meta.url)), "context-threshold.mjs");

/** A transcript line of an assistant call whose context is `tokens`. */
const call = (tokens: number): string => JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 10, cache_read_input_tokens: tokens - 110, cache_creation_input_tokens: 100 } } });

/**
 * Calls 31 to 35 of the phase owner of simplify-clause-words-reach-and-seams, one per turn, with the sizes of their
 * results in characters: a large Read, then the four small lookups of a chain.
 */
const replay: [string, object, number][] = [
  ["Read", { file_path: "docs/grammar/beginner/compounds.md", offset: 14, limit: 132 }, 10736],
  ["Bash", { command: String.raw`sed -n 1,35p docs/grammar/intermediate/viewpoint.md | sed -n '/read-by/,/-->/p'; sed -n 43,75p docs/grammar/intermediate/viewpoint.md; echo ----; sed -n 363,380p docs/grammar/intermediate/viewpoint.md` }, 5720],
  ["Bash", { command: String.raw`sed -n 1,20p docs/grammar/advanced/tail-suffixes.md | sed -n '/read-by/,/-->/p'; sed -n 27,91p docs/grammar/advanced/tail-suffixes.md` }, 4329],
  ["Bash", { command: String.raw`grep -n '| D-40 \|role-reach-at-the-front' docs/meta/design-decisions.md | head -3; grep -n '^### Role reach at the front' -A4 docs/meta/design-decisions.md | cut -c1-500` }, 1074],
  ["Bash", { command: String.raw`grep -rn "role-parts.md#reach\b\|role-parts.md#reach\"" src/grammar | head; grep -rn "roles.md#one-time-or-a-practice" src/grammar | head; grep -rn "compound-families.md#which-family-is-this\|compound-families.md#decision-order" src/grammar | head` }, 2756],
];

/**
 * Phase owner `agent` as a subagent of a driver session under main checkout `root`: its launch request `id` with
 * `fields`, and its own transcript, started on a prompt that names the request. Gives the hook input of its calls.
 */
const launched = (root: string, agent: string, id: string, fields: object) => {
  const launches = join(root, "tmp", "state", "queues", "launches");
  mkdirSync(launches, { recursive: true });
  writeFileSync(join(launches, `${id}.request.json`), JSON.stringify({ id, ...fields }));
  mkdirSync(join(root, "driver", "subagents"), { recursive: true });
  const prompt = { type: "user", message: { role: "user", content: `Carry out phase 2 of story \`x\`. Your launch request is \`${id}\`.` } };
  writeFileSync(join(root, "driver", "subagents", `agent-${agent}.jsonl`), `${JSON.stringify(prompt)}\n`);
  return { session_id: "driver", transcript_path: join(root, "driver.jsonl"), agent_id: agent, agent_type: "phase-owner" };
};

/** The transcript lines of calls `calls`, each its own turn; the last one's result is left out when `pending`. */
const turns = (calls: [string, object, number][], pending = false): string =>
  calls
    .flatMap(([name, input, size], i) => {
      const use = JSON.stringify({ type: "assistant", message: { id: `m${i}`, content: [{ type: "tool_use", id: `t${i}`, name, input }] } });
      const result = JSON.stringify({ type: "user", message: { content: [{ type: "tool_result", tool_use_id: `t${i}`, content: "x".repeat(size) }] } });
      return pending && i === calls.length - 1 ? [use] : [use, result];
    })
    .join("\n");

describe("context-threshold", () => {
  const owner = { [THRESHOLD_ENV]: "1000" };
  const input = (extra: object = {}) => ({ session_id: "s1", transcript_path: "/t.jsonl", ...extra });

  it("reads the threshold from the environment, with the default for a bad value, and null for no phase owner", () => {
    assert.equal(threshold({ [THRESHOLD_ENV]: "250000" }), 250000);
    assert.equal(threshold({ [THRESHOLD_ENV]: "" }), DEFAULT_THRESHOLD);
    assert.equal(threshold({ [THRESHOLD_ENV]: "lots" }), DEFAULT_THRESHOLD);
    assert.equal(threshold({}), null);
  });

  it("fires once per session, the first time the context passes the threshold", () => {
    const dir = mkdtempSync(join(tmpdir(), "context-threshold-"));
    try {
      let tokens = 999;
      const context = () => tokens;
      assert.equal(due(input(), owner, dir, context), null);
      tokens = 1000;
      assert.match(due(input(), owner, dir, context), /context is at 1k tokens, past the context threshold of 1k\. Hand off at a cluster boundary/);
      tokens = 5000;
      assert.equal(due(input(), owner, dir, context), null);
      assert.match(due(input({ session_id: "s2" }), owner, dir, context), /Hand off/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("writes an owner's marker where markerPath names it, in a checkout's tmp/cache/context-threshold/", () => {
    const dir = mkdtempSync(join(tmpdir(), "context-threshold-"));
    try {
      assert.equal(markerDir("/co/run"), join("/co/run", "tmp", "cache", "context-threshold"));
      assert.equal(markerDir(dirname(dirname(tmpPath("cache")))), tmpPath("cache", "context-threshold"), "the hook's own checkout's");
      const key = "agent:a/1";
      assert.equal(markerPath(dir, key), join(dir, "agent_a_1"), "the key made a file name");
      assert.equal(existsSync(markerPath(dir, key)), false);
      assert.match(due(input({ session_id: key }), owner, dir, () => 1000), /Hand off/);
      assert.equal(existsSync(markerPath(dir, key)), true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("never fires for a leaf or a specialist, in a session that is no phase owner's, or when the context is unknown", () => {
    const dir = mkdtempSync(join(tmpdir(), "context-threshold-"));
    try {
      const context = () => 10_000;
      assert.equal(due(input({ agent_id: "a1", agent_type: "worker" }), owner, dir, context), null);
      assert.equal(due(input({ agent_id: "a2", agent_type: "style-editor" }), owner, dir, context), null);
      assert.equal(due(input(), {}, dir, context), null);
      // Nor when the context is unknown, or there is no transcript to read it from.
      assert.equal(due(input(), owner, dir, () => null), null);
      assert.equal(due({ session_id: "s1" }, owner, dir, context), null);
      // None wrote the marker: the owner's own call past the threshold still fires.
      assert.match(due(input(), owner, dir, context), /Hand off/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reads the session's transcript and answers with PostToolUse additionalContext", () => {
    const dir = mkdtempSync(join(tmpdir(), "context-threshold-"));
    const session = `test-${process.pid}-${Date.now()}`;
    const marker = tmpPath("cache", "context-threshold", session);
    try {
      const transcript = join(dir, "t.jsonl");
      writeFileSync(transcript, [call(500), call(2000), ""].join("\n"));
      const env = { ...process.env, [THRESHOLD_ENV]: "1500", HOOK_FIRE_LOG: join(dir, "fires.jsonl") };
      // Spawned on purpose, once; that a second call says nothing is `due`'s, tested above.
      const ran = spawnSync("node", [hook], { input: JSON.stringify({ session_id: session, transcript_path: transcript }), env, encoding: "utf8" });
      assert.equal(ran.status, 0);
      assert.deepEqual(JSON.parse(ran.stdout), { hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: warning(2000, 1500) } });
    } finally {
      rmSync(dir, { recursive: true, force: true });
      rmSync(marker, { force: true });
    }
  });

  it("knows a git commit from other Bash calls", () => {
    const bash = (command: string) => ({ tool_name: "Bash", tool_input: { command } });
    assert.ok(isCommit(bash("git add a.ts && git commit -q -m \"x C1: y\"")));
    assert.ok(isCommit(bash("git -C /w/run commit -m x")));
    assert.ok(!isCommit(bash("git log --oneline -1")));
    assert.ok(!isCommit(bash("git commit-tree abc")));
    assert.ok(!isCommit({ tool_name: "Read", tool_input: { file_path: "git commit" } }));
  });

  it("reports the context and what is left after each of the owner's own commits under the threshold", () => {
    const commit = input({ tool_name: "Bash", tool_input: { command: "git commit -m \"s C2: z\"" } });
    const report = commitDue(commit, owner, () => 400);
    assert.match(report, /Context after this commit: 0k tokens, 1k left before the context threshold of 1k\./);
    assert.match(report, /outline -- --cluster/);
    // Every commit, not once: a second one reports again.
    assert.match(commitDue(commit, owner, () => 600), /after this commit/);
    assert.equal(commitDue(commit, owner, () => 1000), null, "past the threshold the warning speaks instead");
    assert.equal(commitDue({ ...commit, agent_id: "a1" }, owner, () => 400), null);
    assert.equal(commitDue(commit, {}, () => 400), null);
    assert.equal(commitDue(input({ tool_name: "Bash", tool_input: { command: "npm test" } }), owner, () => 400), null);
  });

  it("counts the turns in a row of one small lookup, as in calls 32 to 35 of a phase owner", () => {
    assert.equal(lookupChain(turns(replay.slice(0, 2)), {}), 1, "the large Read breaks the chain");
    assert.equal(lookupChain(turns(replay.slice(0, 3)), {}), 2);
    assert.equal(lookupChain(turns(replay.slice(0, 4)), {}), 3);
    assert.equal(lookupChain(turns(replay), {}), 4);
    // The latest call's result comes from the hook input when the transcript does not hold it yet.
    assert.equal(lookupChain(turns(replay.slice(0, 4), true), { tool_use_id: "t3", tool_response: { stdout: "x".repeat(1000) } }), 3);
    assert.equal(lookupChain(turns(replay.slice(0, 4), true), { tool_use_id: "t3", tool_response: { stdout: "x".repeat(9000) } }), 0);
    // Two calls in one turn, a write and an Edit break it.
    const two = JSON.stringify({ type: "assistant", message: { id: "m9", content: [{ type: "tool_use", id: "a", name: "Bash", input: {} }, { type: "tool_use", id: "b", name: "Read", input: {} }] } });
    assert.equal(lookupChain([turns(replay.slice(1, 4)), two].join("\n"), {}), 0);
    assert.equal(lookupChain(turns([...replay.slice(1, 3), ["Bash", { command: "echo x > out.txt" }, 10]]), {}), 0);
    assert.equal(lookupChain(turns([...replay.slice(1, 3), ["Edit", { file_path: "a.ts" }, 10]]), {}), 0);
  });

  it("leaves an owner's opening out of the chain, as in the three opening calls of a phase owner", () => {
    const opening: [string, object, number][] = [
      ["Read", { file_path: "/workspaces/clarity-language/tmp/state/queues/launches/my-story-phase-owner-p1-ad56a725.prompt.md" }, 600],
      ["Bash", { command: "npm run -s procedure -- conducting own-phase" }, 4000],
      ["Bash", { command: "wc -l /home/u/.claude/projects/p/s1/tool-results/b44e7j0w8.txt" }, 80],
    ];
    assert.equal(lookupChain(turns(opening), {}), 0);
    assert.equal(lookupChain(turns([...opening, ...replay.slice(1, 3)]), {}), 2, "the chain counts from the first lookup after it");
    const dir = mkdtempSync(join(tmpdir(), "chain-open-"));
    try {
      assert.equal(chainDue(input(), dir, () => turns(opening)), null, "the opening alone does not fire");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("nudges a main session once per session at the third small lookup in a row, interactive too, and never a leaf", () => {
    const dir = mkdtempSync(join(tmpdir(), "lookup-chain-"));
    try {
      const upTo = (n: number) => () => turns(replay.slice(0, n));
      assert.equal(chainDue(input(), dir, upTo(3)), null);
      assert.equal(chainDue(input({ agent_id: "a1" }), dir, upTo(4)), null);
      assert.equal(chainDue(input(), dir, upTo(4)), CHAIN_TEXT);
      assert.equal(chainDue(input(), dir, upTo(5)), null, "once per session");
      assert.equal(chainDue(input({ session_id: "s2" }), dir, upTo(5)), CHAIN_TEXT);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("warns, reports and nudges a phase-owner subagent by its request's threshold, keyed by its agent id", () => {
    const root = mkdtempSync(join(tmpdir(), "context-threshold-"));
    const dir = join(root, "markers");
    try {
      const env = { CLAUDE_PROJECT_DIR: root };
      const a1 = launched(root, "a1", "x-p2-a", { contextThreshold: 1000 });
      const a2 = launched(root, "a2", "y-p1-b", { contextThreshold: 1000 });
      const quiet = launched(root, "a3", "z-p1-c", { contextThreshold: null });
      const read: string[] = [];
      const context = (file: string) => (read.push(file), 1000);
      assert.match(due(a1, env, dir, context), /Hand off/);
      assert.deepEqual(read, [join(root, "driver", "subagents", "agent-a1.jsonl")]);
      assert.equal(due(a1, env, dir, context), null, "once per owner");
      assert.match(due(a2, env, dir, context), /Hand off/, "another owner of the same driver session");
      assert.equal(due(quiet, env, dir, context), null, "a null threshold gives no notes");
      assert.equal(due({ ...a1, agent_type: "worker" }, env, dir, context), null, "a leaf of the driver session");
      const commit = { ...a1, tool_name: "Bash", tool_input: { command: "git commit -m x" } };
      assert.equal(commitDue(commit, env, () => 400), commitReport(400, 1000));
      rmSync(join(root, "tmp", "state", "queues", "launches", "x-p2-a.request.json"));
      assert.equal(commitDue(commit, env, () => 400), null, "a launch that has ended");
      const upTo4 = () => turns(replay.slice(0, 4));
      const chains = join(root, "chains");
      assert.equal(chainDue(a1, chains, upTo4), CHAIN_TEXT);
      assert.equal(chainDue(a1, chains, upTo4), null);
      assert.equal(chainDue(a2, chains, upTo4), CHAIN_TEXT);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("tells an owner once, at its eighth read of a code file before its first outline --cluster, and never after one", () => {
    const dir = mkdtempSync(join(tmpdir(), "size-before-reading-"));
    try {
      const read = (file_path: string, extra: object = {}) => input({ tool_name: "Read", tool_input: { file_path }, ...extra });
      const bash = (command: string, extra: object = {}) => input({ tool_name: "Bash", tool_input: { command }, ...extra });
      // Calls of the runner-ui-done-panel owner: three slices of a leaf's file in one command count three.
      assert.equal(codeReads(bash("sed -n 1,40p scripts/hooks/heavy-lock.mjs; echo ---; sed -n 80,120p scripts/hooks/heavy-lock.mjs && sed -n 200,230p scripts/hooks/heavy-lock.mjs")), 3);
      assert.equal(codeReads(read("scripts/lib/run-line.ts")), 1);
      assert.equal(codeReads(read("docs/meta/procedures/queues.md")), 0);
      assert.equal(codeReads(bash("sed -n 1,40p docs/meta/runs.md")), 0);
      for (let n = 1; n < SIZE_READS; n++) assert.equal(sizeDue(read(`scripts/f${n}.ts`), owner, dir), null);
      assert.equal(sizeDue(read("docs/a.md"), owner, dir), null, "a doc does not count");
      assert.equal(sizeDue(read("scripts/f8.ts"), owner, dir), SIZE_TEXT);
      assert.equal(sizeDue(read("scripts/f9.ts"), owner, dir), null, "once per owner");
      // An owner that sizes first is never told; nor is a leaf, or a session that is no phase owner's.
      assert.equal(sizeDue(bash("npm run -s outline -- --cluster scripts/a.ts scripts/b.ts", { session_id: "s2" }), owner, dir), null);
      for (let n = 0; n <= SIZE_READS; n++) assert.equal(sizeDue(read(`scripts/f${n}.ts`, { session_id: "s2" }), owner, dir), null);
      for (let n = 0; n <= SIZE_READS; n++) assert.equal(sizeDue(read(`scripts/f${n}.ts`, { agent_id: "a1", agent_type: "worker" }), owner, dir), null);
      for (let n = 0; n <= SIZE_READS; n++) assert.equal(sizeDue(read(`scripts/f${n}.ts`, { session_id: "s3" }), {}, dir), null);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
