/**
 * A granted priority (docs/meta/procedures/backlog.md#who-sets-a-priority): the user's message `authorize backlog
 * priority <id|epic file> <n|none>` sets one story's or epic's priority with the user's authority. The UserPromptSubmit
 * hook `scripts/hooks/grant-run-queue.mjs` reads the message (`priorityGrantOf`) and sets it at once
 * (`setGrantedPriority`), with no launcher: it is one quick write to the store. Plain node imports this module (the
 * hook), so it keeps to imports that need no tsx.
 */
import { spawnSync } from "node:child_process";
import { grantEnv } from "./run-queue-grant.ts";
import { tsxChild } from "./tsx-child.ts";

/** The words a priority grant's message starts with, in any case: a phone writes the first letter as a capital. */
export const PRIORITY_PHRASE = "authorize backlog priority";

/** A story's id or an epic's file name. It never starts with `-`, so a grant holds no flag (`--by`). */
const SUBJECT = /^[a-z0-9][a-z0-9_-]*(?:\.md)?$/;

/** A priority as a grant writes it. */
const VALUE = /^(?:none|\d+(?:\.\d+)?)$/;

/** How long the hook waits for the store, in ms: under its own timeout in .claude/settings.json. */
const SET_TIMEOUT_MS = 8000;

/** What a message grants: null when it is no priority grant, a refusal, or the priority to set. */
export type PriorityGrantRead = null | { ok: false; why: string } | { ok: true; subject: string; value: string };

/** What setting a granted priority came to, and what it printed: `unknown` when it did not end in time, so it may be set or not. */
export type PrioritySet = { status: "set" | "refused" | "unknown"; output: string };

/** What the user's message `prompt` grants: a priority only when the whole message, trimmed, is the grant on one line. */
export function priorityGrantOf(prompt: string): PriorityGrantRead {
  const text = prompt.trim().toLowerCase();
  if (text !== PRIORITY_PHRASE && !text.startsWith(`${PRIORITY_PHRASE} `)) return null;
  const usage = `a priority grant is a message of one line: ${PRIORITY_PHRASE} <story id or epic file> <number or none>`;
  if (text.includes("\n")) return { ok: false, why: usage };
  const [subject, value, ...rest] = text.slice(PRIORITY_PHRASE.length).trim().split(/\s+/);
  if (!subject || value === undefined || rest.length > 0) return { ok: false, why: usage };
  if (!SUBJECT.test(subject)) return { ok: false, why: `"${subject}" is not a story id or an epic's file name` };
  if (!VALUE.test(value)) return { ok: false, why: `"${value}" is not a priority: a number such as 2 or 1.5, or none` };
  return { ok: true, subject, value };
}

/** Sets a granted priority in the checkout at `root` through `npm run backlog`'s own command, as the user's (`grantEnv`). */
export function setGrantedPriority(root: string, subject: string, value: string): PrioritySet {
  const run = tsxChild("scripts/backlog.ts", ["priority", subject, value]);
  const done = spawnSync(run.command, run.args, { cwd: root, env: grantEnv(process.env), encoding: "utf8", timeout: SET_TIMEOUT_MS });
  const output = `${done.stdout ?? ""}${done.stderr ?? ""}`.trim();
  const status = done.status === null ? "unknown" : done.status === 0 ? "set" : "refused";
  return { status, output: output || (done.error?.message ?? `exit ${done.status ?? done.signal}`) };
}
