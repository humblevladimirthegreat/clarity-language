/**
 * The hook-fire log: one JSON line per time a hook under scripts/hooks/ denies a call or returns
 * `additionalContext`, appended to tmp/state/hook-fires.jsonl (or to `HOOK_FIRE_LOG` when set, for
 * tests). The optimization ledger reads it to tell which hooks fire, how often, and for whom.
 *
 * Line shape: `{ "t", "hook", "kind": "deny" | "nudge", "session", "agent", "agentType" }`.
 * `logFire` never throws and never prints: a hook that cannot log still decides as before.
 */
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

import { tmpPath } from "../../src/tmp-paths.ts";

/** The log file: `HOOK_FIRE_LOG` when set, else tmp/state/hook-fires.jsonl. */
export function fireLogPath() {
  const override = process.env.HOOK_FIRE_LOG;
  return override ? override : tmpPath("state", "hook-fires.jsonl");
}

/** Append one line for `hook` firing as `kind` ("deny" or "nudge") on the hook input `input`. */
export function logFire(hook, kind, input) {
  try {
    const line = {
      t: new Date().toISOString(),
      hook,
      kind,
      session: input?.session_id ?? null,
      agent: input?.agent_id ?? null,
      agentType: input?.agent_type ?? null,
    };
    const file = fireLogPath();
    mkdirSync(dirname(file), { recursive: true });
    appendFileSync(file, JSON.stringify(line) + "\n");
  } catch { // fallback: best-effort telemetry; a hook that cannot log must still decide as before, never block the call
  }
}
