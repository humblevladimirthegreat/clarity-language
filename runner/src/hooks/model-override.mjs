#!/usr/bin/env node
/**
 * PreToolUse hook on Agent (and its old name, Task): run a subagent's model FROM on TO for each pair FROM → TO of the
 * runner's `modelOverrides` setting, a map from alias to alias. Wired in .claude/settings.json.
 *
 * The runner's phase-owner launch (runner/src/conduct.ts) hands the map to one owner. A `-p` owner has it in its
 * environment as `MODEL_OVERRIDES`, its pairs `FROM=TO` joined by `,`, unset when the map is empty. An owner that runs
 * as a subagent of the driver session (the run key `transport` `session`) shares the driver's environment, so its
 * launch request carries `modelOverrides` as an object instead (launch-of.mjs): an Agent call whose `agent_type` is
 * `phase-owner`, with an `agent_id`, takes its request's map. Phase owners keep writing a tier's own alias for their
 * subagents, so dropping a pair from the setting brings that alias back at once.
 *
 * With a pair FROM → TO in the map and `tool_input.model === FROM`, prints a PreToolUse decision of "allow" whose
 * `updatedInput` is the same input with `model: TO`. Prints nothing (and the call is checked as usual) otherwise,
 * including a call with no `model`: it runs on its agent's own model, which no pair names. A crash blocks the call
 * (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { failClosed } from "./fail-closed.mjs";
import { isOwnerSubagent, launchOf, mainRoot } from "./launch-of.mjs";

/**
 * The map of an env value `text`, pairs `FROM=TO` joined by `,`: an object from FROM to TO. A pair that is not two
 * non-empty aliases around one `=` is skipped, not fatal.
 */
export function parseOverrides(text) {
  const map = {};
  if (typeof text !== "string") return map;
  for (const pair of text.split(",")) {
    const parts = pair.split("=").map((part) => part.trim());
    if (parts.length === 2 && parts[0] && parts[1]) map[parts[0]] = parts[1];
  }
  return map;
}

/**
 * The map of `value`, a launch request's `modelOverrides`: `{}` when the request has none, else the object itself. One
 * that is no object of non-empty aliases throws, since runner/src/lib/launch-requests.ts writes it.
 */
function requestOverrides(value) {
  if (value === undefined) return {};
  const valid =
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.entries(value).every(([from, to]) => from && typeof to === "string" && to);
  if (!valid) throw new Error(`model-override: a launch request's modelOverrides is no map of aliases: ${JSON.stringify(value)}`);
  return value;
}

/**
 * The override map for hook input `input` in the environment `env`: `MODEL_OVERRIDES` when set, else a phase-owner
 * subagent's launch request's `modelOverrides`, else `{}`.
 */
export function overridesOf(input, env) {
  if (env?.MODEL_OVERRIDES) return parseOverrides(env.MODEL_OVERRIDES);
  if (!isOwnerSubagent(input)) return {};
  return requestOverrides(launchOf(input, mainRoot(input, env))?.modelOverrides);
}

/** The decision for an Agent call of tool input `toolInput` under the map `overrides`: an allow that runs its model on the pair's TO, or null to leave the call. */
export function overrideDecision(overrides, toolInput) {
  if (!overrides || typeof overrides !== "object" || !toolInput || typeof toolInput !== "object") return null;
  const from = toolInput.model;
  if (typeof from !== "string" || !from || !Object.hasOwn(overrides, from)) return null;
  const to = overrides[from];
  if (typeof to !== "string" || !to || to === from) return null;
  return {
    hookEventName: "PreToolUse",
    permissionDecision: "allow",
    permissionDecisionReason: `modelOverrides: ${from} → ${to}`,
    updatedInput: { ...toolInput, model: to },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const decision = overrideDecision(overridesOf(input, process.env), input?.tool_input);
    if (decision) process.stdout.write(JSON.stringify({ hookSpecificOutput: decision }));
  });
  process.exit(0);
}
