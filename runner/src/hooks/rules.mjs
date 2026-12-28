/**
 * The rules of the PreToolUse hooks, and how their answers become the one answer Claude Code reads. `bash.mjs` asks every
 * rule about a Bash call in one process; a hook run on its own (its test, another event) asks its own rule here too.
 *
 * A rule is a function of the hook's input and of how many characters of context the rules before it gave. It answers
 * null, or an object with any of:
 *
 * - `deny`: the reason it refuses the call;
 * - `context`: text the model reads beside the call, and `fires`, the names the fire log counts it under when the rule's
 *   own name is not the one;
 * - `change`: `{ reason, updatedInput }`, the input the call runs with instead.
 *
 * The answers join as Claude Code joins those of hooks in processes of their own: any refusal refuses the call and every
 * reason is shown, every context is shown in the rules' order, and a change counts only when nothing refuses. A rule that
 * throws refuses the call by its own name (`crashReason`), and the others still answer.
 */
import { crashReason, failClosed, hookInput } from "./fail-closed.mjs";
import { logFire } from "./fire-log.mjs";
import { ParserMissing } from "./shell-read.mjs";

/** Between two reasons, and between two contexts. */
const GAP = "\n\n";

/** Rule `rule`'s answer; a throw refuses the call. With the parser missing no rule can read the call, which `failClosed` answers for all of them. */
async function ask(name, rule, input, said) {
  try {
    const answer = await rule(input, said);
    if (answer?.deny) logFire(name, "deny", input);
    if (answer?.context) for (const fired of answer.fires ?? [name]) logFire(fired, "nudge", input);
    return answer;
  } catch (error) {
    if (error instanceof ParserMissing) throw error;
    return { deny: crashReason(name, error) };
  }
}

/** The joined answer of `rules`, `[name, rule]` pairs asked in order, on hook input `input`: `{ denials, contexts, change }`. */
export async function askRules(rules, input) {
  const joined = { denials: [], contexts: [], change: null };
  for (const [name, rule] of rules) {
    const said = joined.contexts.reduce((sum, text) => sum + text.length + GAP.length, 0);
    const answer = await ask(name, rule, input, said);
    if (answer?.deny) joined.denials.push(answer.deny.trimEnd());
    if (answer?.context) joined.contexts.push(answer.context);
    joined.change ??= answer?.change ?? null;
  }
  return joined;
}

/** A joined answer as the hook's JSON, or null when no rule said anything. */
export function hookOutput({ denials, contexts, change }) {
  const out = {};
  if (denials.length > 0) Object.assign(out, { permissionDecision: "deny", permissionDecisionReason: denials.join(GAP) });
  else if (change !== null) Object.assign(out, { permissionDecision: "allow", permissionDecisionReason: change.reason, updatedInput: change.updatedInput });
  if (contexts.length > 0) out.additionalContext = contexts.join(GAP);
  return Object.keys(out).length > 0 ? { hookSpecificOutput: { hookEventName: "PreToolUse", ...out } } : null;
}

/** Prints the joined answer of `rules` on `input`. With `exit2` a refusal goes to stderr and ends the process with exit 2 instead. */
export async function answerRules(rules, input, { exit2 = false } = {}) {
  const answer = await askRules(rules, input);
  if (exit2 && answer.denials.length > 0) {
    process.stderr.write(`${answer.denials.join(GAP)}\n`);
    process.exit(2);
  }
  const out = hookOutput(answer);
  if (out !== null) process.stdout.write(JSON.stringify(out));
}

/** The hook process of `rules`: reads the input, answers (`answerRules`) and ends. */
export function runRules(rules, options) {
  failClosed(async () => {
    await answerRules(rules, hookInput(), options);
    process.exit(0);
  });
}
