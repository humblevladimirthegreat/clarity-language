import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { CHAIN_FIRES, CHAIN_GAP, CHAIN_TEXT, chainDue, commitDue, commitReport, DEFAULT_THRESHOLD, due, isCommit, LEAF_OPENING, lookupChain, markerDir, markerPath, responseSize, SMALL_RESULT, threshold, THRESHOLD_ENV, warning } from "./context-threshold.mjs";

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
 * Calls 25 to 36 of P4 of rulings-spans-causation, a phase-owner subagent, one per turn, commands trimmed, with the
 * sizes of their transcript results in characters. Its one lookup-chain fire came at call 22, so the nine-turn chain
 * of calls 27 to 35 came after it.
 */
const p4: [string, object, number][] = [
  ["Bash", { command: `grep -n "poolClaim" src/interpret/*.ts | grep -v test | head -20` }, 6234],
  ["Bash", { command: `grep -n "aside" docs/meta/interpreter.md | cut -c1-420` }, 3338],
  ["Bash", { command: "sed -n 60,160p src/interpret/types.ts; sed -n 326,362p src/interpret/translate.ts" }, 7359],
  ["Bash", { command: `grep -n -B3 -A40 "export type SolveEntry" src/grammar/types.ts` }, 4466],
  ["Bash", { command: `grep -rn "noRule" src scripts --include='*.ts' -l | head` }, 2692],
  ["Bash", { command: String.raw`grep -n "\bmatch(\|matchClaims" src/interpret/solve.ts` }, 2435],
  ["Bash", { command: `sed -n 11,66p src/grammar/spans/core.ts; grep -n "excepted" src/grammar/spans/core.ts` }, 6935],
  ["Bash", { command: "npm run -s procedure -- grammar-tables#verdicts 2>&1 | sed -n 1,14p" }, 5440],
  ["Bash", { command: "node scripts/reading.mjs 'zodozel g(gerulol) vowurol.'" }, 2593],
  ["Bash", { command: `grep -n "export function gTerm" -A28 src/interpret/read-terms.ts` }, 2727],
  ["Bash", { command: "sed -n 84,135p src/interpret/solve-questions.ts | cut -c1-330" }, 4154],
  ["Write", { file_path: "src/interpret/translate.ts" }, 199],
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
      assert.match(due(input({ session_id: "s2" }), owner, dir, context), /Hand off.*skip `verify -- --changed` and go to the full `verify`, unless/);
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
    assert.ok(isCommit(bash("git -c user.name=t commit -qm x")));
    assert.ok(!isCommit(bash("git commit-tree abc")));
    assert.ok(!isCommit(bash("grep -n 'git commit' x.md")));
    assert.ok(!isCommit(bash("cat > a.md <<'EOF'\ngit commit -m x\nEOF")));
    assert.ok(!isCommit(bash("git commit -m 'open")), "a command it cannot read");
    assert.ok(!isCommit({ tool_name: "Read", tool_input: { file_path: "git commit" } }));
  });

  it("reports the context and what is left after each of the owner's own commits under the threshold", () => {
    const commit = input({ tool_name: "Bash", tool_input: { command: "git commit -m \"s C2: z\"" } });
    const report = commitDue(commit, owner, "/no-markers", () => 400);
    assert.match(report, /Context after this commit: 0k tokens, 1k left before the context threshold of 1k\./);
    assert.match(report, /outline -- --cluster/);
    // Every commit, not once: a second one reports again.
    assert.match(commitDue(commit, owner, "/no-markers", () => 600), /after this commit/);
    assert.equal(commitDue(commit, owner, "/no-markers", () => 1000), null, "past the threshold the warning speaks instead");
    assert.equal(commitDue({ ...commit, agent_id: "a1" }, owner, "/no-markers", () => 400), null);
    assert.equal(commitDue(commit, {}, "/no-markers", () => 400), null);
    assert.equal(commitDue(input({ tool_name: "Bash", tool_input: { command: "npm test" } }), owner, "/no-markers", () => 400), null);
  });

  it("tells an owner's commit by its checkout's HEAD, so a script's commit counts and a command that only names one does not", () => {
    const root = mkdtempSync(join(tmpdir(), "context-threshold-"));
    try {
      // A worktree, whose `.git` file names its git folder.
      const wt = join(root, "wt");
      const log = join(root, "git", "logs", "HEAD");
      mkdirSync(join(wt, "src"), { recursive: true });
      mkdirSync(dirname(log), { recursive: true });
      writeFileSync(join(wt, ".git"), `gitdir: ${join(root, "git")}\n`);
      const moves: string[] = [];
      const move = (sha: string, action: string): void => {
        moves.push(`0000 ${sha} A B <a@b> 1766600000 +0000\t${action}`);
        writeFileSync(log, `${moves.join("\n")}\n`);
      };
      const ran = (command: string): boolean => commitDue(input({ tool_name: "Bash", tool_input: { command }, cwd: join(wt, "src") }), owner, join(root, "markers"), () => 400) !== null;
      move("aaaa", "commit: before the session");
      assert.equal(ran("git log -1"), false, "HEAD at the session's first call is no commit of its own");
      move("bbbb", "commit: story C1: a");
      assert.equal(ran("bash tmp/scratch/ci.sh 'C1: a'"), true);
      assert.equal(ran("grep -n 'git commit' x.md"), false);
      move("cccc", "rebase (finish): returning to refs/heads/run/x");
      assert.equal(ran("git rebase main"), false);
      move("dddd", "cherry-pick: story C2: b");
      assert.equal(ran("npm run unit-worktree -- merge U1"), true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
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

  it("ends the chain at a call that commits, stages, removes, verifies, tests or writes, as in three closing calls of a phase owner", () => {
    const bash = (command: string): [string, object, number] => ["Bash", { command }, 500];
    const closing = [
      "npm run test-doc-reads -- --write scripts/a.test.ts 2>&1 | tail -3 && npm run -s verify -- --changed 2>&1 | tail -5",
      "git commit -q -m \"x C1: y\" && npm run verify 2>&1 | tail -5",
      "git rm -q docs/plans/active/x.md && git commit -q -m \"x: closed\"",
    ].map(bash);
    const lookups = replay.slice(1, 3);
    for (const last of [...closing, ...["git -C /w -c a.b=c add a.ts", "git mv a b", "npm test -- a.test.ts", "timeout 90 npm test -- a.test.ts", "for f in a b; do git add $f; done", "echo $(npm run -s unassigned-rows -- --write)"].map(bash)]) {
      assert.equal(lookupChain(turns([...lookups, last]), {}), 0, JSON.stringify(last));
    }
    assert.equal(lookupChain(turns(closing), {}), 0);
    const grep = bash("grep -n \"git commit\" docs/a.md");
    assert.equal(lookupChain(turns([grep, grep, grep]), {}), 3, "a mention is a lookup");
    assert.equal(lookupChain(turns([...lookups, bash("git log --oneline -3")]), {}), 3, "a git read is a lookup");
    assert.equal(lookupChain(turns([...lookups, bash("grep -rn 'npm run -s procedure' docs")]), {}), 3, "a mention of a procedure call is no opening");
  });

  it("replays calls 25 to 36 of a phase-owner subagent, the latest result from the hook input as at hook time", () => {
    // Call k (1-based from 25) at hook time: the earlier results are in the tail, its own only in the hook input.
    const at = (k: number) => {
      const i = k - 25;
      const entry = p4[i];
      assert.ok(entry);
      const [name, , size] = entry;
      const stdout = name === "Bash" ? "x".repeat(size) : "";
      return lookupChain(turns(p4.slice(0, i + 1), true), { tool_use_id: `t${i}`, tool_response: { stdout, stderr: "", interrupted: false, isImage: false } });
    };
    assert.deepEqual([25, 26, 27, 28, 29, 30, 31].map(at), [1, 2, 3, 4, 5, 6, 7], "a chain of three by call 27");
    assert.equal(at(32), 0, "a procedure call is an opening, which ends the chain");
    assert.deepEqual([33, 34, 35].map(at), [1, 2, 3]);
    assert.equal(at(36), 0, "the Write ends it");
  });

  it("sizes the latest call by its response's text, not its JSON", () => {
    // 7600 characters of code whose quotes and newlines escape past SMALL_RESULT as JSON.
    const code = `say("x");\n`.repeat(760);
    assert.ok(JSON.stringify({ stdout: code }).length >= SMALL_RESULT);
    assert.equal(responseSize({ stdout: code, stderr: "", interrupted: false }), code.length);
    assert.equal(lookupChain(turns(replay.slice(1, 4), true), { tool_use_id: "t2", tool_response: { stdout: code, stderr: "" } }), 3);
    assert.equal(responseSize({ type: "text", file: { filePath: "/a.ts", content: "abc", numLines: 1 } }), 3, "a Read");
    assert.equal(responseSize({ mode: "content", numFiles: 1, content: "a.ts:1:x" }), 8, "a Grep's content");
    assert.equal(responseSize({ mode: "files_with_matches", filenames: ["a.ts", "b.ts"], numFiles: 2 }), 9, "a Grep's files");
    assert.equal(responseSize([{ type: "text", text: "hello" }]), 5, "content blocks");
    assert.equal(responseSize({ other: 1 }), JSON.stringify({ other: 1 }).length, "a shape with no text");
    assert.equal(responseSize(undefined), null);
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

  it("nudges a main session at the third small lookup in a row, interactive too, and no subagent but a phase owner, worker or researcher", () => {
    const dir = mkdtempSync(join(tmpdir(), "lookup-chain-"));
    try {
      const upTo = (n: number) => () => turns(replay.slice(0, n));
      assert.equal(chainDue(input(), dir, upTo(3)), null);
      assert.equal(existsSync(markerPath(dir, "s1")), false, "no marker before the first fire");
      assert.equal(chainDue(input({ agent_id: "a1" }), dir, upTo(4)), null);
      assert.equal(chainDue(input(), dir, upTo(4)), CHAIN_TEXT);
      assert.equal(chainDue(input(), dir, upTo(5)), null, "not again at once");
      assert.equal(chainDue(input({ session_id: "s2" }), dir, upTo(5)), CHAIN_TEXT);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("nudges a worker and a researcher once per agent id, not before their LEAF_OPENING-th call, and no other subagent type", () => {
    const dir = mkdtempSync(join(tmpdir(), "lookup-chain-"));
    try {
      const chain = () => turns(replay.slice(0, 4));
      const leaf = (agent_type: string, agent_id: string) => input({ agent_type, agent_id });
      assert.equal(LEAF_OPENING, 10);
      for (const [type, id] of [["worker", "w1"], ["worker", "w2"], ["researcher", "r1"]] as const) {
        for (let call = 1; call < LEAF_OPENING; call++) assert.equal(chainDue(leaf(type, id), dir, chain), null, `${id}'s call ${call}, a chain of 4`);
        assert.equal(chainDue(leaf(type, id), dir, chain), CHAIN_TEXT, `${id}'s ${LEAF_OPENING}th call`);
        assert.equal(chainDue(leaf(type, id), dir, chain), null, `${id} not again at once`);
      }
      for (let call = 1; call <= 2 * LEAF_OPENING; call++) assert.equal(chainDue(leaf("style-editor", "e1"), dir, chain), null);
      assert.equal(existsSync(markerPath(dir, "e1")), false, "a specialist keeps no marker");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("re-arms the nudge once, at least CHAIN_GAP calls after the first fire", () => {
    const dir = mkdtempSync(join(tmpdir(), "lookup-chain-"));
    try {
      const chain = () => turns(replay.slice(0, 4));
      let read = 0;
      const counted = () => (read++, chain());
      assert.equal(chainDue(input(), dir, chain), CHAIN_TEXT);
      for (let call = 1; call < CHAIN_GAP; call++) assert.equal(chainDue(input(), dir, counted), null, `call ${call} after the fire`);
      assert.equal(read, 0, "no tail is read inside the gap");
      assert.equal(chainDue(input(), dir, chain), CHAIN_TEXT, `the ${CHAIN_GAP}th call after it`);
      for (let call = 1; call <= 2 * CHAIN_GAP; call++) assert.equal(chainDue(input(), dir, chain), null, "at most CHAIN_FIRES");
      assert.equal(CHAIN_FIRES, 2);
      // Past the gap with no chain, the second fire waits for one.
      const quiet = mkdtempSync(join(tmpdir(), "lookup-chain-"));
      try {
        assert.equal(chainDue(input(), quiet, chain), CHAIN_TEXT);
        for (let call = 1; call <= CHAIN_GAP + 5; call++) assert.equal(chainDue(input(), quiet, () => turns(replay.slice(0, 2))), null);
        assert.equal(chainDue(input(), quiet, chain), CHAIN_TEXT);
      } finally {
        rmSync(quiet, { recursive: true, force: true });
      }
      // A marker of the once-per-session nudge, its date alone, counts as one fire.
      writeFileSync(markerPath(dir, "old"), "2026-12-16T22:56:31.303Z\n");
      const old = input({ session_id: "old" });
      for (let call = 1; call < CHAIN_GAP; call++) assert.equal(chainDue(old, dir, chain), null);
      assert.equal(chainDue(old, dir, chain), CHAIN_TEXT);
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
      assert.equal(commitDue(commit, env, "/no-markers", () => 400), commitReport(400, 1000));
      rmSync(join(root, "tmp", "state", "queues", "launches", "x-p2-a.request.json"));
      assert.equal(commitDue(commit, env, "/no-markers", () => 400), null, "a launch that has ended");
      const upTo4 = () => turns(replay.slice(0, 4));
      const chains = join(root, "chains");
      assert.equal(chainDue(a1, chains, upTo4), CHAIN_TEXT);
      assert.equal(chainDue(a1, chains, upTo4), null);
      assert.equal(chainDue(a2, chains, upTo4), CHAIN_TEXT);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
