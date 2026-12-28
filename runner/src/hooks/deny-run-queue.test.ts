import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { devNull } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import type { SessionBuild } from "../lib/backlog-record.ts";
import { forgetStore, storeFor } from "../lib/backlog-store-for.ts";
import { seedSessionBuild, seedRoot } from "../lib/backlog-store-seed.ts";
import type { MainCheckout } from "../lib/checkouts.ts";
import { replay } from "../lib/git-replay.ts";
import { SCENES } from "../lib/git-scenes/deny-run-queue.ts";
import { storyId } from "../lib/plan-paths.ts";
import { tempCheckout } from "../lib/temp-checkout.ts";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { claimNotAlone, COMMAND_REASON, CONTROL_REASON, decision, denial, GRANT_REASON, LONE_CLAIM_REASON, SESSION_ENV, REASON, runsQueue, runsStory, startsUi, storedClaim, STORY_REASON, UI_REASON } from "./deny-run-queue.mjs";

// Hook runs here must not land in the real hook-fire log.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const hook = join(root, "runner", "src", "hooks", "deny-run-queue.mjs");

describe("deny-run-queue", () => {
  it("denies starting, resuming, stopping or reloading a queue, through any runner, and lets --status and a mention through", () => {
    for (const command of [
      "npm run run-queue -- --ceiling 90",
      "npm run -s run-queue -- --resume",
      "npm run run-queue -- --stop",
      "npm run run-queue -- --reload",
      "nohup npm run run-queue -- --stories 3 > tmp/logs/q.log 2>&1 &",
      "cd /workspaces/clarity-language && npm run run-queue",
      "pnpm run run-queue",
      "yarn run-queue",
      "npx tsx runner/src/run-queue.ts",
      "npx --no-install tsx runner/src/run-queue.ts",
      "tsx runner/src/run-queue.ts --resume",
      "node --import tsx runner/src/run-queue.ts",
      "timeout 600 npm run run-queue",
      "FOO=1 npm run run-queue",
    ]) {
      assert.ok(runsQueue(command), command);
    }
    for (const command of [
      "npm run run-queue -- --status",
      "npx tsx runner/src/run-queue.ts --status",
      "grep -n run-queue package.json",
      "npm test -- runner/src/run-queue.test.ts",
      "sed -n 1,20p runner/src/run-queue.ts",
      "git log --oneline -- runner/src/run-queue.ts",
      "npm run run-queue-report",
      "npm test",
    ]) {
      assert.ok(!runsQueue(command), command);
    }
  });

  it("finds a package manager's run of a guarded script whatever flags and flag values stand before the script", () => {
    for (const [command, reason] of [
      ["npm --prefix . run run-queue", REASON],
      ["npm -w x run run-queue", REASON],
      ["npm run -w x run-queue -- --resume", REASON],
      ["npm run --workspace x -s run-queue", REASON],
      ["npm --prefix . run-script run-queue -- --stop", REASON],
      ["npm run -- run-queue", REASON],
      ["npm -- run run-queue", REASON],
      ["npm --loglevel=silent run run-queue", REASON],
      ["pnpm --filter x run run-queue", REASON],
      ["pnpm -C . run-queue", REASON],
      ["yarn --cwd . run-queue", REASON],
      ["bun --cwd . run run-queue", REASON],
      ["timeout 600 npm --prefix . run run-queue", REASON],
      ["npm --prefix . run run-story -- foo --cloud", STORY_REASON],
      ["npm run -w x run-story -- foo --watch", STORY_REASON],
      ["npm --prefix . run runner-ui", UI_REASON],
      ["npm run --prefix . runner-ui", UI_REASON],
      ["yarn --cwd . runner-ui", UI_REASON],
    ]) {
      assert.equal(denial({ tool_input: { command } }), reason, command);
    }
    for (const command of [
      "npm --prefix . run run-queue -- --status",
      "npm -w x run run-story -- --status",
      "npm --prefix . test -- runner/src/run-queue.test.ts",
      "npm run -w x build -- run-queue",
      "npm --prefix=. run run-queue-report",
      // `-s` takes no value, so the script is the word after it.
      "npm run -s record-git -- runner-ui",
      "npm -s run --silent build run-queue",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
  });

  it("reads a start through a runner's value flags, a wrapper's, an exec, a yarn workspace, a shell's -c and npm's aliases", () => {
    for (const command of [
      "node -r tsx/cjs runner/src/run-queue.ts",
      "bun run runner/src/run-queue.ts",
      "timeout -s KILL 60 npm run run-queue",
      "env -u X npm run run-queue",
      'bash -c "npm run run-queue"',
      "npx npm run run-queue",
      "npm exec tsx runner/src/run-queue.ts",
      "yarn workspace x run-queue",
      "npm rum run-queue",
      "npm urn run-queue",
      // The same passes in other spellings.
      "timeout --signal KILL --kill-after 5 60 npm run run-queue",
      "nice -n 5 npm run run-queue",
      "node --require tsx/cjs --env-file .env runner/src/run-queue.ts",
      "npm exec -- tsx runner/src/run-queue.ts",
      "pnpm x tsx runner/src/run-queue.ts",
      "bunx npm run run-queue",
      "yarn workspaces foreach -A run run-queue",
      "sh -lc 'cd /tmp && npm run run-queue'",
      "/bin/bash -l -c 'npm run run-queue'",
      'zsh -c "echo \\"x\\" && npm run run-queue"',
      'bash -c "bash -c \'npm run run-queue\'"',
    ]) {
      assert.ok(runsQueue(command), command);
      assert.equal(denial({ tool_input: { command } }), REASON, command);
    }
    for (const command of ["node --env-file .env runner/src/runner-ui.ts", 'bash -c "npm run runner-ui"', "npx node runner/src/runner-ui.ts"]) {
      assert.ok(startsUi(command), command);
      assert.equal(denial({ tool_input: { command } }), UI_REASON, command);
    }
    for (const command of [
      "npx --no-install eslint runner/src/runner-ui.ts",
      "npx --no-install eslint runner/src/run-queue.ts",
      "timeout 90 npm test -- runner/src/run-queue.test.ts",
      'bash -c "grep run-queue x"',
      "node -e \"require('./runner/src/run-queue.ts')\" runner/src/run-queue.ts",
      "npm exec eslint runner/src/run-queue.ts",
      "yarn workspace x test -- run-queue",
      "bash -c 'npm run run-queue -- --status'",
      "node --import tsx runner/src/runner-ui.ts --read-only",
      "npm rum runner-ui -- --read-only",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
  });

  it("reads npx's -c string, passes a shell's -o value and a manager's flag values before exec, and stops at node -p", () => {
    for (const command of [
      'npx -c "npm run run-queue"',
      "npx --yes --call 'npm run run-queue'",
      'npx --call="npm run run-queue"',
      "npx -p tsx -c 'tsx runner/src/run-queue.ts'",
      'bash -o pipefail -c "npm run run-queue"',
      "bash +O extglob -eo pipefail -c 'npm run run-queue'",
      "bash -c -o pipefail 'npm run run-queue'",
      "npm --prefix . exec tsx runner/src/run-queue.ts",
      "pnpm -C . x tsx runner/src/run-queue.ts",
      "npm -s exec tsx runner/src/run-queue.ts",
    ]) {
      assert.ok(runsQueue(command), command);
      assert.equal(denial({ tool_input: { command } }), REASON, command);
    }
    assert.equal(denial({ tool_input: { command: 'npx -c "npm run runner-ui"' } }), UI_REASON);
    for (const command of [
      "node -p \"require('./package.json').scripts['run-queue']\" runner/src/run-queue.ts",
      "node -p runner/src/run-queue.ts",
      "node --print runner/src/run-queue.ts",
      "tsx -p runner/src/run-queue.ts",
      'npx -c "grep run-queue x"',
      "npx eslint -c runner/src/run-queue.ts x",
      "bash -o pipefail -c 'grep run-queue x'",
      "npm --prefix . exec eslint runner/src/run-queue.ts",
      "npm --prefix . test -- exec tsx runner/src/run-queue.ts",
      'bash -c "grep run-queue x"',
      "npx --no-install eslint runner/src/runner-ui.ts",
      "node --import tsx runner/src/runner-ui.ts --read-only",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
  });

  it("lets --help and -h through for run-queue, run-story and runner-ui, each of which prints and exits before any lock", () => {
    for (const command of [
      "npm run -s run-queue -- --help",
      "npx --no-install tsx runner/src/run-queue.ts --ceiling 50 -h",
      "npm run -s run-story -- --help",
      "npm run run-story -- foo --cloud -h",
      "npm run -s runner-ui -- --help",
      "npx tsx runner/src/runner-ui.ts -h",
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

  it("denies starting the UI, through any runner, and lets its test and a mention through", () => {
    for (const command of [
      "npm run runner-ui",
      "npm run -s runner-ui -- --port 4780",
      "nohup npm run runner-ui > tmp/logs/ui.log 2>&1 &",
      "npx --no-install tsx runner/src/runner-ui.ts",
      "tsx runner/src/runner-ui.ts",
      "node --import tsx runner/src/runner-ui.ts",
      "node scripts/runner-ui.mjs",
      "runner/src/runner-ui.js",
    ]) {
      assert.equal(denial({ tool_input: { command } }), UI_REASON, command);
    }
    for (const command of [
      "npm test -- runner/src/runner-ui.test.ts",
      "grep -n runner-ui package.json",
      "sed -n 1,20p runner/src/runner-ui.ts",
      "npm run runner-ui-report",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
  });

  it("lets a lone read-only start of the UI through, by the plain command or the npm one", () => {
    for (const command of [
      "node --import tsx runner/src/runner-ui.ts --read-only",
      "node --import tsx runner/src/runner-ui.ts --port 0 --read-only --idle-exit 60 --verbose",
      "node --import tsx ./runner/src/runner-ui.ts --read-only --root /workspaces/clarity-language",
      " node --import tsx runner/src/runner-ui.ts --read-only ",
      "npm run runner-ui -- --read-only",
      "npm run -s runner-ui -- --read-only --port 4790",
      "npm --silent run-script runner-ui -- --idle-exit 5 --read-only",
      // --help still passes beside it, as on any start.
      "node --import tsx runner/src/runner-ui.ts --read-only --help",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
    const named = /`([^`]*--read-only[^`]*)`/.exec(UI_REASON);
    assert.ok(named, "UI_REASON names the read-only start");
    assert.equal(named[1], "node --import tsx runner/src/runner-ui.ts --read-only");
    assert.equal(denial({ tool_input: { command: named[1] } }), null, "the start UI_REASON names passes");
    const input = JSON.stringify({ tool_input: { command: "node --import tsx runner/src/runner-ui.ts --read-only" } });
    assert.equal(execFileSync("node", [hook], { input, encoding: "utf8" }), "", "the hook prints nothing for it");
  });

  it("denies every other start of the UI beside each read-only form", () => {
    const denied = {
      "no --read-only": [
        "node --import tsx runner/src/runner-ui.ts",
        "node --import tsx runner/src/runner-ui.ts --port 0 --idle-exit 60 --verbose",
        "npm run runner-ui",
        "npm run -s runner-ui -- --port 4790",
      ],
      "--read-only as another command's, or not as the start's flag": [
        "echo --read-only; node --import tsx runner/src/runner-ui.ts",
        "node --import tsx runner/src/runner-ui.ts | grep --read-only",
        "node --read-only --import tsx runner/src/runner-ui.ts",
        "npm run runner-ui --read-only",
        "npm run --read-only runner-ui --",
        "npm run runner-ui --read-only -- --port 4790",
        "node --import tsx runner/src/runner-ui.ts --port --read-only",
        "npm run runner-ui -- --root --read-only",
        "node --import tsx runner/src/runner-ui.ts -- --read-only",
        "npm run runner-ui -- -- --read-only",
      ],
      "another runner, loader, wrapper, flag or word": [
        "tsx runner/src/runner-ui.ts --read-only",
        "npx tsx runner/src/runner-ui.ts --read-only",
        "node --import=tsx runner/src/runner-ui.ts --read-only",
        "node --import tsx --inspect runner/src/runner-ui.ts --read-only",
        "node --import tsx scripts/runner-ui.mjs --read-only",
        "pnpm run runner-ui -- --read-only",
        "npm run --workspaces runner-ui -- --read-only",
        "npm --loglevel=silent run runner-ui -- --read-only",
        "npm --prefix . run runner-ui -- --read-only",
        "npm run --prefix . runner-ui -- --read-only",
        "npm -w x run runner-ui -- --read-only",
        "npm run -s runner-ui -s -- --read-only",
        "nohup node --import tsx runner/src/runner-ui.ts --read-only",
        "timeout 7200 npm run runner-ui -- --read-only",
        "time npm run runner-ui -- --read-only",
        "env node --import tsx runner/src/runner-ui.ts --read-only",
        "node --import tsx runner/src/runner-ui.ts --read-only --stop",
        "node --import tsx runner/src/runner-ui.ts --read-only extra",
        "npm run runner-ui -- --read-only --port=4790",
      ],
      "a second command, a redirect, a substitution or an assignment": [
        "node --import tsx runner/src/runner-ui.ts --read-only && npm run runner-ui",
        "node --import tsx runner/src/runner-ui.ts --read-only; echo started",
        "cd /workspaces/clarity-language && node --import tsx runner/src/runner-ui.ts --read-only",
        "npm run runner-ui -- --read-only | tee tmp/logs/ui.log",
        "npm run runner-ui -- --read-only &",
        "npm run runner-ui -- --read-only || true",
        "node --import tsx runner/src/runner-ui.ts --read-only\nnpm run runner-ui",
        "node --import tsx runner/src/runner-ui.ts --read-only > tmp/logs/ui.log 2>&1",
        "node --import tsx runner/src/runner-ui.ts --read-only < /dev/null",
        "node --import tsx runner/src/runner-ui.ts --read-only --port $(echo 4790)",
        "node --import tsx runner/src/runner-ui.ts --read-only --port `echo 4790`",
        "node --import tsx runner/src/runner-ui.ts --read-only --root $HOME",
        "node --import tsx runner/src/runner-ui.ts --read-only --root ~/x",
        "node --import tsx runner/src/runner-ui.ts --read-only --root tmp/{a,b}",
        "node --import tsx runner/src/runner-ui.ts --read-only --root tmp/*",
        "node --import tsx runner/src/runner-ui.ts --verbose # --read-only",
        "FOO=1 node --import tsx runner/src/runner-ui.ts --read-only",
        "NODE_OPTIONS=--inspect npm run runner-ui -- --read-only",
      ],
      "a quoted or escaped word": [
        "node --import tsx runner/src/runner-ui.ts '--read-only'",
        'npm run runner-ui -- "--read-only"',
        "node --import tsx runner/src/runner-ui.ts --root 'x --read-only'",
        'npm run runner-ui -- --port 4790 "--root x --read-only"',
        'node --import tsx "runner/src/runner-ui.ts" --read-only',
        "npm run 'runner-ui' -- --read-only",
        "node --import tsx runner/src/runner-ui.ts \\--read-only",
      ],
    };
    for (const [kind, commands] of Object.entries(denied)) {
      for (const command of commands) assert.equal(denial({ tool_input: { command } }), UI_REASON, `${kind}: ${command}`);
    }
  });

  it("denies a write-route URL beside a read-only start", () => {
    for (const command of [
      "node --import tsx runner/src/runner-ui.ts --read-only --root localhost/api/control/stop",
      "npm run runner-ui -- --read-only --root localhost/api/control/cloud",
    ]) {
      assert.equal(denial({ tool_input: { command } }), CONTROL_REASON, command);
    }
    assert.ok(denial({ tool_input: { command: "node --import tsx runner/src/runner-ui.ts --read-only && curl -X POST http://127.0.0.1:4780/api/control/stop" } }));
  });

  it("denies a story's cloud launch, watch, land and cancel, and lets --status and a mention through", () => {
    for (const command of [
      "npm run run-story -- foo --cloud",
      "npm run run-story -- foo --cloud --again",
      "npx --no-install tsx runner/src/run-story.ts --watch foo",
      "npm run run-story -- foo --land",
      "npm run run-story -- a --cancel",
      "npm run run-story -- foo --watch",
      // --session beside a flag it does not take, and a claim chained with a launch.
      "npm run run-story -- foo --session --cloud",
      "npm run run-story -- foo --land --cancel",
      "npm run run-story -- foo --session && npm run run-story -- foo --cloud",
    ]) {
      assert.equal(denial({ tool_input: { command } }), STORY_REASON, command);
    }
    for (const command of [
      "npm run run-story -- --status",
      "npm test -- runner/src/run-story.test.ts",
      "grep -n run-story runner/src/run-story.ts",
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
      "grep -n api/control runner/src/runner-ui.ts",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
  });

  it("reads no heredoc body and no quoted text as a command", () => {
    for (const command of [
      "cat > notes.md <<'EOF'\nThe runner is `runner/src/run-queue.ts`; start it with `npm run run-queue`.\nEOF\nnpm run -s brief",
      'cat > notes.md <<"EOF"\n$(npm run runner-ui)\nEOF',
      "cat > notes.md <<EOF\n`runner/src/run-queue.ts`\nEOF",
      "cat <<-EOF > notes.md\n\t`tsx runner/src/run-queue.ts`\n\tEOF\necho done",
      'git commit -m "hook: keep `runner/src/run-queue.ts` out of a commit message"',
      "git commit -m 'npm run run-queue; npm run runner-ui'",
      'grep -n "a\\|run-queue.ts" file',
      "grep -n a\\|run-queue.ts file",
      "cat <<'EOF' | wc -l\nwrite tmp/state/queues/reload-command.json > x\nEOF",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
    for (const command of [
      "cat > notes.md <<'EOF'\n`runner/src/run-queue.ts`\nEOF\nnpm run run-queue",
      "echo $(npm run run-queue)",
      "echo `tsx runner/src/run-queue.ts`",
      'npm run "run-queue"',
      "node 'runner/src/run-queue.ts'",
    ]) {
      assert.equal(denial({ tool_input: { command } }), REASON, command);
    }
    const file = "tmp/state/queues/reload-command.json";
    for (const command of [
      `cat > ${file} <<'EOF'\n{"command": "x"}\nEOF`,
    ]) {
      assert.equal(denial({ tool_input: { command } }), COMMAND_REASON, command);
    }
  });

  it("denies a command the reader cannot read, reads one inside a block, and takes no array's word for a command", () => {
    for (const command of ["for f (a b) echo $f", "ls; echo 'a"]) assert.match(denial({ tool_input: { command } }), /^Denied: this command cannot be read \(/, command);
    for (const command of ["if true; then npm run run-queue; fi", "while :; do npm run run-queue; done", "f() { npm run run-queue; }"]) assert.equal(denial({ tool_input: { command } }), REASON, command);
    assert.equal(denial({ tool_input: { command: "F=(runner/src/run-queue.ts scripts/verify.ts); grep -n x $F" } }), null);
  });

  it("lets a call that sets or takes back a command at reload through as the whole command, and no other spelling of it", () => {
    for (const command of [
      "npm run run-queue -- --at-reload 'npm run hygiene && echo $HOME' --reason 'see the size'",
      'npm run -s run-queue -- --at-reload "echo \\"hi\\"" --reason why --after my-story',
      "npm run run-queue -- --at-reload-remove 3",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
    for (const command of [
      "npm run run-queue -- --at-reload 'x' --reason y --stop",
      "npm run run-queue -- --at-reload --stop --reason y",
      "npm run run-queue -- --at-reload '--stop' --reason y",
      'npm run run-queue -- --at-reload "$(npm run release)" --reason y',
      "npm run run-queue -- --at-reload x --reason `npm run release`",
      "CLAUDECODE= npm run run-queue -- --at-reload x --reason y",
      "env -u CLAUDECODE npm run run-queue -- --at-reload x --reason y",
      "npm run run-queue -- --at-reload x --reason y && npm run run-queue -- --stop",
      "npm run run-queue -- --at-reload x --reason y > out.txt",
      "npm run run-queue -- --at-reload-remove 3\nnpm run run-queue",
    ]) {
      assert.equal(denial({ tool_input: { command } }), REASON, command);
    }
  });

  it("denies a write to the waiting commands' folder, by a tool or the shell, and lets a read through", () => {
    const file = "tmp/state/queues/reload-commands/1.json";
    assert.equal(denial({ tool_input: { file_path: `/workspaces/x/${file}` } }), COMMAND_REASON);
    for (const command of [`echo '{}' > ${file}`, "rm -r tmp/state/queues/reload-commands"]) assert.equal(denial({ tool_input: { command } }), COMMAND_REASON, command);
    for (const command of [`cat ${file}`, "npm test -- runner/src/lib/reload-commands.test.ts"]) assert.equal(denial({ tool_input: { command } }), null, command);
  });

  it("denies a write to the command at reload, by a tool or the shell, and lets a read through", () => {
    const file = "tmp/state/queues/reload-command.json";
    assert.equal(denial({ tool_input: { file_path: `/workspaces/x/${file}` } }), COMMAND_REASON);
    assert.equal(denial({ tool_input: { file_path: "/workspaces/x/runner/src/lib/reload-command.ts" } }), null);
    for (const command of [`echo '{"command":"rm -rf x"}' > ${file}`, `cp /tmp/c.json ${file}`, `node -e "require('fs').writeFileSync('${file}', '{}')"`]) {
      assert.equal(denial({ tool_input: { command } }), COMMAND_REASON, command);
    }
    for (const command of [`cat ${file}`, `jq . ${file}`, "npm test -- runner/src/lib/reload-command.test.ts"]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
  });

  it("denies a write to the grants folder, by a tool or the shell, and lets a read and the launcher's own script through", () => {
    const dir = "tmp/state/queues/run-queue-grants";
    assert.equal(denial({ tool_input: { file_path: `/workspaces/x/${dir}/g1.json` } }), GRANT_REASON);
    assert.equal(denial({ tool_input: { file_path: `/workspaces/x/${dir}/g1.result.json` } }), GRANT_REASON);
    assert.equal(denial({ tool_input: { file_path: "/workspaces/x/runner/src/run-queue-grants.ts" } }), null);
    for (const command of [`echo '{}' > ${dir}/g1.json`, `cp /tmp/g.json ${dir}/`, `cd tmp/state/queues && mv x run-queue-grants/g.json`, `rm ${dir}/g1.result.json`]) {
      assert.equal(denial({ tool_input: { command } }), GRANT_REASON, command);
    }
    for (const command of [`cat ${dir}/g1.result.json`, `ls ${dir}/`, "npm test -- runner/src/lib/run-queue-grant.test.ts", "npm run run-queue-grants -- --help"]) {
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

  it("with no claim, lets a first claim through and denies --footprint, --stop, --release and --land", () => {
    for (const [command, reason] of [
      ["npm run run-story -- foo --session", null],
      ['npm run run-story -- foo --session --force "the other session is gone"', null],
      ["npm run run-story -- foo --session --again", null],
      ["npx --no-install tsx runner/src/run-story.ts foo --session", null],
      ["npm run run-story -- foo --session --footprint scripts/a.ts", STORY_REASON],
      ["npm run run-story -- foo --session --stop", STORY_REASON],
      ["npm run run-story -- foo --session --release", STORY_REASON],
      ["npm run run-story -- foo --land", STORY_REASON],
    ]) {
      assert.equal(denied(command!), reason, command);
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

  it("lets --again re-claim a stopped claim from a new session, not a live one", () => {
    seedSessionBuild(at, "foo", { stopped: "2026-01-02T04:00:00.000Z" });
    seedSessionBuild(at, "bar");
    assert.equal(denied("npm run run-story -- foo --session --again"), null);
    assert.equal(denied("npm run run-story -- foo --session"), STORY_REASON, "a stopped claim is re-claimed with --again");
    assert.equal(denied("npm run run-story -- bar --session --again"), STORY_REASON);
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
    assert.equal(claimNotAlone("npm run run-story -- foo --session 2>&1"), true);
    assert.equal(claimNotAlone("npm run run-story -- foo --session"), false);
    assert.equal(claimNotAlone("cd /x && npm run run-story -- foo --land"), false);
    assert.equal(claimNotAlone("cd /x && npm run run-story -- foo --session --stop"), false);
    assert.equal(claimNotAlone("npm run run-story -- --status | head"), false);
  });

  it("reads the claim from the clone's store file, where git names its common dir", () => {
    const { own, other, fresh } = replay(SCENES, "claim").result;
    assert.equal(own.permissionDecision, "allow");
    assert.equal(own.updatedInput.command, `${SESSION_ENV}='session_me' npm run run-story -- foo --session --stop`);
    assert.equal(other.permissionDecision, "deny");
    assert.equal(fresh.permissionDecision, "allow");
  });

  it("reads an absent store as no claim, and throws when the store cannot be read or git names no common dir", () => {
    const { result } = replay(SCENES, "noStore");
    assert.equal(result.absent, null);
    assert.equal(result.first.permissionDecision, "allow");
    assert.match(result.unreadable, /cannot read the backlog store .*store\.db/);
    assert.equal(storedClaim("", "foo", () => assert.fail("no git for no folder")), null);
    const { result: outside, root } = replay(SCENES, "outside");
    assert.equal(outside, `git rev-parse --git-common-dir failed in ${root}: fatal: not a git repository (or any of the parent directories): .git`);
  });
});
