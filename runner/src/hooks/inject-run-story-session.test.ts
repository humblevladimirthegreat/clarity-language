import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { devNull } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { SESSION_ENV } from "./deny-run-queue.mjs";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { injection } from "./inject-run-story-session.mjs";

// Hook runs here must not land in the real hook-fire log.
process.env["HOOK_FIRE_LOG"] = devNull;

const hook = join(dirname(fileURLToPath(import.meta.url)), "inject-run-story-session.mjs");

/** No story has a claim. */
const noClaim = () => null;
/** Every story's claim names `session_me`. */
const mine = () => ({ sessions: ["session_me"] });

/** The hook's decision on `command` from `session` (none when null), with claims read by `claimOf`. */
const inject = (command: string, claimOf: (id: string) => unknown = noClaim, session: string | null = "session_me") =>
  injection({ ...(session === null ? {} : { session_id: session }), tool_input: { command, description: "d" } }, claimOf);

describe("inject-run-story-session", () => {
  it("runs a lone session-build call with RUN_STORY_SESSION set, keeping the other input fields", () => {
    const out = inject("npm run run-story -- foo --session");
    assert.equal(out.permissionDecision, "allow");
    assert.deepEqual(out.updatedInput, { command: `${SESSION_ENV}='session_me' npm run run-story -- foo --session`, description: "d" });
    assert.equal(inject("npm run run-story -- foo --land", mine).updatedInput.command, `${SESSION_ENV}='session_me' npm run run-story -- foo --land`);
    // Whatever flags and flag values stand between the manager and the script.
    assert.equal(inject("npm --prefix . run run-story -- foo --session").updatedInput.command, `${SESSION_ENV}='session_me' npm --prefix . run run-story -- foo --session`);
  });

  it("quotes the session id as one shell word", () => {
    assert.equal(inject("npm run run-story -- foo --session", noClaim, "it's").updatedInput.command, `${SESSION_ENV}='it'\\''s' npm run run-story -- foo --session`);
  });

  it("leaves a call the guard denies, a multi-segment call, a call with no claim, and a call with no session", () => {
    for (const [command, claimOf, session] of [
      ["npm run run-story -- foo --session --stop", () => ({ sessions: ["session_old"] }), "session_me"],
      ["npm run run-story -- foo --cloud", noClaim, "session_me"],
      ["npm -w x run run-story -- foo --cloud", noClaim, "session_me"],
      ["npm run run-story -- foo --session 2>&1 | tail -5", noClaim, "session_me"],
      ["npm run run-story -- foo --land 2>&1 | tail -5", mine, "session_me"],
      ["npm run run-story -- --status", noClaim, "session_me"],
      ["git status", noClaim, "session_me"],
      ["npm run run-story -- foo --session", noClaim, ""],
      ["npm run run-story -- foo --session", noClaim, null],
    ] as const) {
      assert.equal(inject(command, claimOf, session), null, `${command} from ${String(session)}`);
    }
  });

  it("prints the allow when run as the hook", () => {
    const out = execFileSync("node", [hook], {
      input: JSON.stringify({ session_id: "s1", tool_input: { command: "npm run run-story -- foo --session" } }),
      encoding: "utf8",
    });
    assert.equal(JSON.parse(out).hookSpecificOutput.updatedInput.command, `${SESSION_ENV}='s1' npm run run-story -- foo --session`);
  });
});
