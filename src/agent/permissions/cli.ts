/**
 * The `permissions` CLI (docs/meta/agent-permissions.md#cli): a log file in the solver fixture's line format and a tool
 * call in, the check's verdict out; `--state` prints the canonical text, `--why` the why reply, `--ask` answers a
 * question about the state. `npm run permissions` runs this file.
 */
import { basename } from "node:path";

import { defineCli, type CliIo } from "../../define-cli.mjs";
import { readRequired } from "../../fs-required.js";
import type { Turn } from "../../interpret/log.js";
import { parseProbe } from "../../interpret/probe.js";
import { loadDefaultTables } from "../../parse/default-tables.js";
import { canonicalText } from "./canonical.js";
import { checkPermission, type PermissionResult } from "./check.js";
import { type ActionClass, type ResourceKind, type ToolCall } from "./act.js";
import { askState, type StateAnswer } from "./readback.js";

const ACTIONS: readonly ActionClass[] = ["read", "write", "run", "send"];
const KINDS: readonly ResourceKind[] = ["file", "folder", "command"];

export const cli = defineCli({
  summary: `Agent permissions (docs/meta/agent-permissions.md#cli): checks one tool call against a log of Ageben turns.
Prints the verdict and its basis, the records that decided it, the turns it could not read, and on ask the question
to put to the person.`,
  flags: {
    action: { type: "string", value: "ACTION", choices: ACTIONS, help: "the call's action class" },
    payload: { type: "string", value: "PAYLOAD", empty: true, help: "the exact command or path" },
    agent: { type: "string", value: "NAME", help: "the agent's name word, such as azozon" },
    kind: { type: "string", value: "KIND", choices: KINDS, help: "the payload's kind, a fact a grant over a set needs" },
    folder: { type: "string", value: "FOLDER", multiple: true, help: "a folder the payload sits in, at any depth" },
    silence: { type: "string", value: "SETTING", choices: ["ask", "deny"], default: "deny", help: "what silence gives" },
    state: { type: "boolean", help: "print the canonical text of the state instead" },
    why: { type: "boolean", help: "print the why reply too: each deciding record and the test" },
    ask: { type: "string", value: "TEXT", help: "answer this question about the state instead (no --action, --payload or --agent)" },
  },
  args: [{ name: "log", path: true, help: "the log file: one turn per line, `Name:` setting the speaker, `#` and `=` lines skipped" }],
  exits: { 1: "--ask: the question cannot be asked" },
});

/** The log file's turns, its one case read as the solver fixture's line format. */
export function turnsOf(text: string): Turn[] {
  const cases = parseProbe(text);
  if (cases.length > 1) throw new Error("the log file holds more than one case: no `---` line");
  return (cases[0]?.turns ?? []).map(({ speaker, at, text: t }) => ({ speaker, at, text: t }));
}

/** The check's result as lines: the verdict and basis, the act, each record and unread turn, the question. */
export function formatResult(r: PermissionResult, why: boolean): string[] {
  const out = [`${r.verdict} (${r.basis})${r.reason ? `: ${r.reason}` : ""}`];
  if (r.act) out.push(`act: ${r.act}`);
  if (r.question) out.push("gap" in r.question ? `question: gap ${r.question.gap.key}: ${r.question.gap.detail}` : `question: ${r.question.ageben}  (${r.question.gloss})`);
  for (const u of r.unread) out.push(`unread ${u.at} (${u.outcome}): ${u.speaker}: ${u.text}  [${u.why.join("; ")}]`);
  if (why) {
    out.push(`why: ${r.say ?? "no standing"}${r.test ? `, test ${r.test}` : ""}`);
    for (const d of r.records) out.push(`  ${d.reading} ${d.speaker}: ${d.text}${d.withdrew ? `  (withdrew ${d.withdrew.join(", ")})` : ""}`);
  }
  return out;
}

/** An answer about the state as lines: the reply, then the checks behind it. */
export function formatAnswer(a: StateAnswer): string[] {
  if (a.kind === "unasked") return [`cannot ask: ${a.why}`];
  const reply = a.reply.ageben ? `${a.reply.ageben}  (${a.reply.gloss})` : a.reply.english;
  if (a.kind === "fill") return [reply, ...a.answers.map((x) => `  ${x.call.agent} ${x.call.action} ${x.call.payload}: ${x.result.verdict} (${x.result.basis})`)];
  return [reply, ...formatResult(a.result, a.kind === "why").map((l) => `  ${l}`)];
}

/** The CLI on `raw`; the tests pass their own `io` for the helper's help and refusals. */
export async function main(raw: string[] = process.argv.slice(2), io: CliIo = {}): Promise<void> {
  const parsed = cli.parse(raw, io);
  const { flags } = parsed;
  const tables = loadDefaultTables();
  const turns = turnsOf(readRequired(parsed.args.log));
  if (flags.state) {
    const text = canonicalText(turns, { tables });
    if (text) console.log(text.slice(0, -1));
    return;
  }
  const silence = flags.silence === "ask" ? "ask" : "deny";
  const facts = { ...(flags.kind ? { kind: flags.kind as ResourceKind } : {}), ...(flags.folder.length ? { folders: flags.folder } : {}) };
  if (flags.ask !== undefined) {
    if (flags.action || flags.payload !== undefined || flags.agent) cli.refuse("--ask takes no --action, --payload or --agent", io);
    const answer = await askState(turns, flags.ask, { tables, silence, ...facts });
    console.log(formatAnswer(answer).join("\n"));
    if (answer.kind === "unasked") process.exitCode = 1;
    return;
  }
  if (!flags.action || flags.payload === undefined || !flags.agent) cli.refuse("a call takes --action, --payload and --agent", io);
  const call: ToolCall = { action: flags.action as ActionClass, payload: flags.payload!, agent: flags.agent!, ...facts };
  console.log(formatResult(await checkPermission(turns, call, { tables, silence }), flags.why).join("\n"));
}

if (basename(process.argv[1] ?? "") === "cli.ts") await main();
