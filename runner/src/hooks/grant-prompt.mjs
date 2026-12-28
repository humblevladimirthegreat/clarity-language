/**
 * What the user's message grants: the UserPromptSubmit part of the grant hook (`grant-run-queue.mjs`, whose header states
 * its rules). In a file of its own, since it loads the runner's flags, which that hook's rule on Bash has no use for.
 */
import { hostname } from "node:os";

import { checkoutRoot } from "../lib/checkout-root.ts";
import { priorityGrantOf, setGrantedPriority } from "../lib/backlog-priority-grant.ts";
import { grantId, grantOf, liveBeat, resultPath, TYPED_ENTRYPOINTS, writeGrant } from "../lib/run-queue-grant.ts";

/** The main checkout: this hook runs from it (`$CLAUDE_PROJECT_DIR/runner/src/hooks/`). */
const ROOT = checkoutRoot();

/** Why a message sent from this entry point grants nothing, or null when a person types into it. */
function untypedBlock(env) {
  const entry = env.CLAUDE_CODE_ENTRYPOINT ?? "";
  if (TYPED_ENTRYPOINTS.includes(entry)) return null;
  return { block: `Not granted: this session's entry point is ${entry || "unknown"}, not one a person types into (${TYPED_ENTRYPOINTS.join(", ")}). Nothing was run.` };
}

/** What the hook prints for a message read as a priority grant: the priority is set here, by `set`. */
function priorityOutcome(read, env, root, set) {
  if (!read.ok) return { block: `Not granted: ${read.why}. Nothing was set.` };
  const blocked = untypedBlock(env);
  if (blocked) return blocked;
  const command = `npm run backlog -- priority ${read.subject} ${read.value}`;
  const { status, output } = set(root, read.subject, read.value);
  const [line, note] = {
    set: ["Granted", "It is set; do not run it again."],
    refused: ["Granted, but the backlog refused it", "The backlog refused it, so nothing was set."],
    unknown: ["Granted, but the backlog did not answer in time", `It did not end in time, so it may be set or not: look with \`npm run -s run-queue -- --status\`, and if it is not, ask the user to send the message again.`],
  }[status];
  return {
    message: `${line}: ${output}`,
    context: `The user granted one priority, and the hook ran \`${command}\` as the user's. ${note} It printed: ${output}\nTell the user what happened.`,
  };
}

/**
 * What the hook prints for a submitted message: null for no grant, `{ block }` with the reason to show the user, or
 * `{ grant, context, message }` once the grant is written: the note for the model and the line for the user. A priority
 * grant has no `grant`: `set` has set it already.
 */
export function promptOutcome(input, env = process.env, root = ROOT, now = new Date(), set = setGrantedPriority) {
  const prompt = typeof input?.prompt === "string" ? input.prompt : "";
  const priority = priorityGrantOf(prompt);
  if (priority !== null) return priorityOutcome(priority, env, root, set);
  const read = grantOf(prompt);
  if (read === null) return null;
  if (!read.ok) return { block: `Not granted: ${read.why}. Nothing was run.` };
  const blocked = untypedBlock(env);
  if (blocked) return blocked;
  if (liveBeat(root, now.getTime()) === null) {
    return { block: "Not granted: the grant launcher is not running (no fresh heartbeat). Start it with `node --import tsx runner/src/run-queue-grants.ts`, or have the dev container do so as it starts. Nothing was run." };
  }
  const grant = { id: grantId(now), args: read.args, mode: read.mode, session: input?.session_id ?? null, host: hostname(), at: now.toISOString() };
  writeGrant(root, grant);
  const command = `npm run run-queue -- ${grant.args.join(" ")}`;
  const result = resultPath(root, grant.id);
  return {
    grant,
    message: `Granted once: ${command}`,
    context:
      `The user granted one runner command: \`${command}\` (grant ${grant.id}). The grant launcher in the dev container runs it within a few ` +
      `seconds as the user's command; do not run it yourself (the hooks still deny it). Read ${result} (status started, exited, refused or ` +
      "expired; an exited result holds the output's tail), then `npm run -s run-queue -- --status`, and tell the user what happened.",
  };
}
