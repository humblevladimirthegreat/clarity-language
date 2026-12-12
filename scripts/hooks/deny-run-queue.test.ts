import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { backlogRules } from "../lib/backlog-commands.ts";
import type { SessionBuild } from "../lib/backlog-record.ts";
import { createStore, storePath } from "../lib/backlog-store.ts";
import { forgetStore, storeFor } from "../lib/backlog-store-for.ts";
import { seedSessionBuild, seedRoot } from "../lib/backlog-store-seed.ts";
import type { MainCheckout } from "../lib/checkouts.ts";
import { gitCalls, gitFail, mockGit } from "../lib/git-mock.ts";
import { storyId } from "../lib/plan-paths.ts";
import { tempCheckout } from "../lib/temp-checkout.ts";
import { testRepo } from "../lib/test-repo.ts";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { claimNotAlone, COMMAND_REASON, CONTROL_REASON, decision, denial, LONE_CLAIM_REASON, SESSION_ENV, REASON, runsQueue, runsStory, storedClaim, STORY_REASON, UI_REASON } from "./deny-run-queue.mjs";

// Hook runs here must not land in the real hook-fire log.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "deny-run-queue.mjs");

describe("deny-run-queue", () => {
  it("denies starting, resuming, stopping or reloading a queue, through any runner", () => {
    for (const command of [
      "npm run run-queue -- --ceiling 90",
      "npm run -s run-queue -- --resume",
      "npm run run-queue -- --stop",
      "npm run run-queue -- --reload",
      "nohup npm run run-queue -- --stories 3 > tmp/logs/q.log 2>&1 &",
      "cd /workspaces/clarity-language && npm run run-queue",
      "pnpm run run-queue",
      "yarn run-queue",
      "npx tsx scripts/run-queue.ts",
      "npx --no-install tsx scripts/run-queue.ts",
      "tsx scripts/run-queue.ts --resume",
      "node --import tsx scripts/run-queue.ts",
      "timeout 600 npm run run-queue",
      "FOO=1 npm run run-queue",
    ]) {
      assert.ok(runsQueue(command), command);
    }
  });

  it("lets --status and a mention through", () => {
    for (const command of [
      "npm run run-queue -- --status",
      "npx tsx scripts/run-queue.ts --status",
      "grep -n run-queue package.json",
      "npm test -- scripts/run-queue.test.ts",
      "sed -n 1,20p scripts/run-queue.ts",
      "git log --oneline -- scripts/run-queue.ts",
      "npm run run-queue-report",
      "npm test",
    ]) {
      assert.ok(!runsQueue(command), command);
    }
  });

  it("lets --help and -h through for run-queue, run-story and runner-ui, each of which prints and exits before any lock", () => {
    for (const command of [
      "npm run -s run-queue -- --help",
      "npx --no-install tsx scripts/run-queue.ts --ceiling 50 -h",
      "npm run -s run-story -- --help",
      "npm run run-story -- foo --cloud -h",
      "npm run -s runner-ui -- --help",
      "npx tsx scripts/runner-ui.ts -h",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
    assert.ok(runsQueue("npm run run-queue -- --stop now && echo --help"), "a --help in another command is not the runner's");
    assert.ok(denial({ tool_input: { command: "npm run runner-ui -- --port 4780" } }), "the UI without --help");
  });

  it("prints a deny decision when run as the hook", () => {
    const input = JSON.stringify({ tool_input: { command: "npm run run-queue -- --stories 1" } });
    const out = execFileSync("node", [hook], { input, encoding: "utf8" });
    assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecision, "deny");
  });

  it("leaves the runner's settings to the store, which refuses a session's command: no settings file is guarded", () => {
    assert.equal(denial({ tool_input: { file_path: "/workspaces/x/tmp/state/queues/runner.settings.json" } }), null);
    assert.equal(denial({ tool_input: { command: "npm run run-queue -- --stop after-story" } }), REASON);
  });

  it("denies starting the UI, through any runner, and lets its test and a mention through", () => {
    for (const command of [
      "npm run runner-ui",
      "npm run -s runner-ui -- --port 4780",
      "nohup npm run runner-ui > tmp/logs/ui.log 2>&1 &",
      "npx --no-install tsx scripts/runner-ui.ts",
      "tsx scripts/runner-ui.ts",
      "node --import tsx scripts/runner-ui.ts",
      "node scripts/runner-ui.mjs",
      "scripts/runner-ui.js",
    ]) {
      assert.equal(denial({ tool_input: { command } }), UI_REASON, command);
    }
    for (const command of [
      "npm test -- scripts/runner-ui.test.ts",
      "grep -n runner-ui package.json",
      "sed -n 1,20p scripts/runner-ui.ts",
      "npm run runner-ui-report",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
  });

  it("denies a story's cloud launch, watch, land and cancel, and lets --status and a mention through", () => {
    for (const command of [
      "npm run run-story -- foo --cloud",
      "npm run run-story -- foo --cloud --again",
      "npx --no-install tsx scripts/run-story.ts --watch foo",
      "npm run run-story -- foo --land",
      "npm run run-story -- a --cancel",
    ]) {
      assert.equal(denial({ tool_input: { command } }), STORY_REASON, command);
    }
    for (const command of [
      "npm run run-story -- --status",
      "npm test -- scripts/run-story.test.ts",
      "grep -n run-story scripts/run-story.ts",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
  });

  it("allows --in-cloud only inside a cloud session", () => {
    const saved = process.env["CLAUDE_CODE_REMOTE"];
    try {
      delete process.env["CLAUDE_CODE_REMOTE"];
      assert.ok(runsStory("npm run run-story -- --in-cloud foo"));
      process.env["CLAUDE_CODE_REMOTE"] = "true";
      assert.ok(!runsStory("npm run run-story -- --in-cloud foo"));
      assert.ok(runsStory("npm run run-story -- foo --cloud"));
    } finally {
      if (saved === undefined) delete process.env["CLAUDE_CODE_REMOTE"];
      else process.env["CLAUDE_CODE_REMOTE"] = saved;
    }
  });

  it("denies a request to the UI's write routes, whatever sends it, and lets reads through", () => {
    for (const command of [
      "curl -X POST http://127.0.0.1:4780/api/control/stop",
      "curl -s -H 'Content-Type: application/json' -d '{}' localhost:4780/api/control/reload",
      "wget --post-data='{}' http://localhost/api/control/resume",
      `node -e "fetch('http://localhost:4780/api/control/start', { method: 'POST' })"`,
      "curl -X POST http://127.0.0.1:4780/api/control/cloud",
      "python3 -c \"import urllib.request; urllib.request.urlopen('http://127.0.0.1:9/api/control/settings')\"",
    ]) {
      assert.equal(denial({ tool_input: { command } }), CONTROL_REASON, command);
    }
    for (const command of [
      "curl http://127.0.0.1:4780/api/status",
      "curl -s 'http://localhost:4780/api/log?name=runner.log&from=0'",
      "grep -n api/control scripts/runner-ui.ts",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
  });

  it("reads no heredoc body and no quoted text as a command", () => {
    for (const command of [
      "cat > notes.md <<'EOF'\nThe runner is `scripts/run-queue.ts`; start it with `npm run run-queue`.\nEOF\nnpm run -s brief",
      'cat > notes.md <<"EOF"\n$(npm run runner-ui)\nEOF',
      "cat > notes.md <<EOF\n`scripts/run-queue.ts`\nEOF",
      "cat <<-EOF > notes.md\n\t`tsx scripts/run-queue.ts`\n\tEOF\necho done",
      'git commit -m "hook: keep `scripts/run-queue.ts` out of a commit message"',
      "git commit -m 'npm run run-queue; npm run runner-ui'",
      'grep -n "a\\|run-queue.ts" file',
      "grep -n a\\|run-queue.ts file",
      "cat <<'EOF' | wc -l\nwrite tmp/state/queues/reload-command.json > x\nEOF",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
    for (const command of [
      "cat > notes.md <<'EOF'\n`scripts/run-queue.ts`\nEOF\nnpm run run-queue",
      "echo $(npm run run-queue)",
      "echo `tsx scripts/run-queue.ts`",
      'npm run "run-queue"',
      "node 'scripts/run-queue.ts'",
    ]) {
      assert.equal(denial({ tool_input: { command } }), REASON, command);
    }
    const file = "tmp/state/queues/reload-command.json";
    for (const command of [
      `cat > ${file} <<'EOF'\n{"command": "x"}\nEOF`,
      `node -e "require('fs').writeFileSync('${file}', '{}')"`,
    ]) {
      assert.equal(denial({ tool_input: { command } }), COMMAND_REASON, command);
    }
  });

  it("denies a write to the command at reload, by a tool or the shell, and lets a read through", () => {
    const file = "tmp/state/queues/reload-command.json";
    assert.equal(denial({ tool_input: { file_path: `/workspaces/x/${file}` } }), COMMAND_REASON);
    assert.equal(denial({ tool_input: { file_path: "/workspaces/x/scripts/lib/reload-command.ts" } }), null);
    for (const command of [`echo '{"command":"rm -rf x"}' > ${file}`, `cp /tmp/c.json ${file}`, `node -e "require('fs').writeFileSync('${file}', '{}')"`]) {
      assert.equal(denial({ tool_input: { command } }), COMMAND_REASON, command);
    }
    for (const command of [`cat ${file}`, `jq . ${file}`, "npm test -- scripts/lib/reload-command.test.ts"]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
  });
});

describe("deny-run-queue: session build's claims", () => {
  let at: MainCheckout;
  beforeEach(() => {
    at = tempCheckout("deny-run-queue-");
    seedRoot(at, []);
  });
  afterEach(() => {
    forgetStore(at);
    rmSync(at, { recursive: true, force: true });
  });

  /** The story's `sessionBuild` part in the seeded store, as the hook's reader gives it. */
  const claimOf = (id: string): SessionBuild | null => storeFor(at).story(storyId(id))?.sessionBuild ?? null;
  /** The hook's deny reason for `command` from session `session`, read against the seeded store. */
  const denied = (command: string, session = "session_me"): string | null => denial({ session_id: session, tool_input: { command } }, claimOf);

  it("lets a first claim through when the story has no claim", () => {
    for (const command of [
      "npm run run-story -- foo --session",
      'npm run run-story -- foo --session --force "the other session is gone"',
      "npm run run-story -- foo --session --again",
      "npx --no-install tsx scripts/run-story.ts foo --session",
    ]) {
      assert.equal(denied(command), null, command);
    }
  });

  it("lets the session the claim names through, and denies another session", () => {
    seedSessionBuild(at, "foo", { sessions: ["session_old", "session_me"] });
    const own = [
      "npm run run-story -- foo --session",
      "npm run run-story -- foo --session --force 'taking it back'",
      "npm run run-story -- foo --session --footprint scripts/a.ts docs/b.md",
      "npm run run-story -- foo --session --stop",
      "npm run run-story -- foo --session --release",
      "npm run run-story -- foo --session --again",
      "npm run run-story -- foo --land",
    ];
    for (const command of own) assert.equal(denied(command), null, command);
    for (const command of own) assert.equal(denied(command, "session_other"), STORY_REASON, command);
  });

  it("denies --footprint, --stop, --release and --land with no claim", () => {
    for (const command of [
      "npm run run-story -- foo --session --footprint scripts/a.ts",
      "npm run run-story -- foo --session --stop",
      "npm run run-story -- foo --session --release",
      "npm run run-story -- foo --land",
    ]) {
      assert.equal(denied(command), STORY_REASON, command);
    }
  });

  it("lets --again re-claim a stopped claim from a new session, not a live one", () => {
    seedSessionBuild(at, "foo", { stopped: "2026-01-02T04:00:00.000Z" });
    seedSessionBuild(at, "bar");
    assert.equal(denied("npm run run-story -- foo --session --again"), null);
    assert.equal(denied("npm run run-story -- foo --session"), STORY_REASON, "a stopped claim is re-claimed with --again");
    assert.equal(denied("npm run run-story -- bar --session --again"), STORY_REASON);
  });

  it("still denies the runner, a cloud launch, --watch and --cancel, and --session beside them", () => {
    seedSessionBuild(at, "foo", { sessions: ["session_me"] });
    for (const [command, reason] of [
      ["npm run run-queue -- --resume", REASON],
      ["npm run run-story -- foo --cloud", STORY_REASON],
      ["npm run run-story -- foo --cloud --again", STORY_REASON],
      ["npm run run-story -- --watch foo", STORY_REASON],
      ["npm run run-story -- foo --watch", STORY_REASON],
      ["npm run run-story -- foo --cancel", STORY_REASON],
      ["npm run run-story -- foo --session --cloud", STORY_REASON],
      ["npm run run-story -- foo --land --cancel", STORY_REASON],
      ["npm run run-story -- foo --session && npm run run-story -- foo --cloud", STORY_REASON],
    ]) {
      assert.equal(denied(command), reason, command);
    }
  });

  it("allows a lone session-build call with RUN_STORY_SESSION set, and leaves a multi-segment own call unchanged", () => {
    const lone = decision({ session_id: "session_me", tool_input: { command: "npm run run-story -- foo --session", description: "d" } }, claimOf);
    assert.equal(lone.permissionDecision, "allow");
    assert.deepEqual(lone.updatedInput, { command: `${SESSION_ENV}='session_me' npm run run-story -- foo --session`, description: "d" });
    const quoted = decision({ session_id: "it's", tool_input: { command: "npm run run-story -- foo --session" } }, claimOf);
    assert.equal(quoted.updatedInput.command, `${SESSION_ENV}='it'\\''s' npm run run-story -- foo --session`);
    assert.equal(decision({ session_id: "session_me", tool_input: { command: "npm run run-story -- foo --land 2>&1 | tail -5" } }, () => ({ sessions: ["session_me"] })), null);
    assert.equal(decision({ session_id: "session_me", tool_input: { command: "npm run run-story -- --status" } }, claimOf), null);
    assert.equal(decision({ session_id: "session_me", tool_input: { command: "npm run run-story -- foo --cloud" } }, claimOf).permissionDecision, "deny");
  });

  it("denies a first claim or --again that is not the whole command, or that sets RUN_STORY_SESSION itself", () => {
    const deny = (command: string) => decision({ session_id: "session_me", tool_input: { command } }, claimOf);
    for (const command of [
      "npm run run-story -- foo --session 2>&1 | tail -5",
      "cd /x && npm run run-story -- foo --session",
      "npm run -s run-story -- foo --session --again; echo done",
      "npm run run-story -- foo --session --force 'the user said so' && true",
      "export RUN_STORY_SESSION=other; npm run run-story -- foo --session",
      "RUN_STORY_SESSION=other npm run run-story -- foo --session",
      "env RUN_STORY_SESSION=other npm run run-story -- foo --session --again",
    ]) {
      const out = deny(command);
      assert.equal(out?.permissionDecision, "deny", command);
      assert.equal(out?.permissionDecisionReason, LONE_CLAIM_REASON, command);
    }
    assert.equal(claimNotAlone("npm run run-story -- foo --session"), false);
    assert.equal(claimNotAlone("cd /x && npm run run-story -- foo --land"), false);
    assert.equal(claimNotAlone("cd /x && npm run run-story -- foo --session --stop"), false);
    assert.equal(claimNotAlone("npm run run-story -- --status | head"), false);
  });

  it("reads the claim from the clone's store file, in a real repo", () => {
    const clone = testRepo({ prefix: "deny-run-queue-clone-" });
    try {
      const seeded = seedRoot(clone as MainCheckout, []);
      seedSessionBuild(clone as MainCheckout, "foo", { sessions: ["session_me"] });
      const dump = seeded.dump();
      forgetStore(clone);
      // What git names as the common dir at a repo's root, from a real run: the store module's and the hook's lookup
      // agree on the file. The hook's first claim asks the real git, its one real test; the others a mocked one.
      const common = mockGit({ "rev-parse --git-common-dir": ".git" });
      const file = storePath(clone, common);
      mkdirSync(dirname(file), { recursive: true });
      createStore(file, backlogRules, dump).close();
      const own = decision({ session_id: "session_me", cwd: clone, tool_input: { command: "npm run run-story -- foo --session --stop" } });
      assert.equal(own.permissionDecision, "allow");
      assert.equal(own.updatedInput.command, `${SESSION_ENV}='session_me' npm run run-story -- foo --session --stop`);
      const run = (command: string, session: string) => decision({ session_id: session, cwd: clone, tool_input: { command } }, (id: string) => storedClaim(clone, id, common));
      assert.equal(run("npm run run-story -- foo --session --stop", "session_other").permissionDecision, "deny");
      assert.equal(run("npm run run-story -- bar --session", "session_other").permissionDecision, "allow");
      assert.deepEqual(gitCalls(common), Array(3).fill("rev-parse --git-common-dir"));
    } finally {
      forgetStore(clone);
      rmSync(clone, { recursive: true, force: true });
    }
  });

  it("reads an absent store as no claim, and throws when the store cannot be read or git names no common dir", () => {
    const clone = mkdtempSync(join(tmpdir(), "deny-run-queue-clone-"));
    try {
      const run = mockGit({ "rev-parse --git-common-dir": ".git" });
      const input = { session_id: "session_me", cwd: clone, tool_input: { command: "npm run run-story -- foo --session" } };
      const claimOf = (id: string) => storedClaim(clone, id, run);
      assert.equal(storedClaim(clone, "foo", run), null);
      assert.equal(decision(input, claimOf).permissionDecision, "allow");
      assert.deepEqual(gitCalls(run), ["rev-parse --git-common-dir", "rev-parse --git-common-dir"]);
      assert.equal(run.mock.calls[0]?.arguments[0], clone);
      assert.equal(storedClaim("", "foo", run), null);
      const file = join(clone, ".git", "backlog", "store.db");
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, "not a database, just text that sqlite cannot open as one\n".repeat(200));
      assert.throws(() => decision(input, claimOf), /cannot read the backlog store .*store\.db/);
      const outside = mockGit({ "rev-parse": gitFail("fatal: not a git repository") });
      assert.throws(() => storedClaim(clone, "foo", outside), /git rev-parse --git-common-dir failed in .*: fatal: not a git repository/);
    } finally {
      forgetStore(clone);
      rmSync(clone, { recursive: true, force: true });
    }
  });
});
