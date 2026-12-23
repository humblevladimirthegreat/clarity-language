/**
 * A tool call as the act the permissions check asks about, and as the facts of its situation
 * (docs/meta/agent-permissions.md#the-act, #sets). No word is spelled by hand: each line is spelled from its morph gloss.
 */
import { invariant } from "../../assert.js";
import { readText } from "../../interpret/read.js";
import { spell } from "../../interpret/reply.js";
import type { Claim, Reading, Term } from "../../interpret/types.js";
import type { ClassifyTables } from "../../parse/classify.js";
import type { Pos } from "../../parse/types.js";
import { ENDING, ROLE } from "../../grammar/jobs.generated.js";
import { memberText } from "../../parse/set-jobs.js";
import { payloadGloss } from "../../realize/terms-literal.js";
import { leaf, nameLeaf, rootOf } from "../../realize/words.js";

/** What a tool call does: read a file, write one, run a command, send a message. */
export type ActionClass = "read" | "write" | "run" | "send";

/**
 * Each action class's verb, by the concrete sense of its published root. No root has *read* or *run a program* as its
 * sense, so those take the nearest: *eye* (its verb *see*) and *play-button* (it begins the action).
 */
export const ACTION_SENSES: Readonly<Record<ActionClass, string>> = { read: "eye", write: "write", run: "play-button", send: "post-box" };

/** What a call's payload is: a file, a folder, or a command. */
export type ResourceKind = "file" | "folder" | "command";

/**
 * Each resource kind's noun, by the concrete sense of its published root. No root has *command* as its sense, so it
 * takes the nearest: *program*.
 */
export const KIND_SENSES: Readonly<Record<ResourceKind, string>> = { file: "file-box", folder: "folder", command: "program" };

/**
 * One tool call: its action class, the exact command or path, and the agent's name, a name word such as `azozon`. The
 * payload's kind and every folder it sits in, at any depth, are facts of the situation a grant over a set needs
 * (docs/meta/agent-permissions.md#sets).
 */
export type ToolCall = { action: ActionClass; payload: string; agent: string; kind?: ResourceKind; folders?: readonly string[] };

/** The leaf gloss on `-l` under `role` of the published root with `sense`, the sense of `what`. */
export function senseLeaf(role: Pos, sense: string | undefined, what: string, tables: ClassifyTables): string {
  invariant(sense !== undefined, () => `no sense for ${what}`);
  const root = rootOf({ sense }, tables);
  invariant(root !== undefined, () => `no published root has the sense ${sense}`);
  const word = leaf(role, root, ENDING.concrete, tables);
  invariant(word !== undefined, () => `the root ${root} has no ${memberText("form.roleLetter", role)}- form`);
  return word;
}

/** An opaque span under `role`, as its leaf gloss. */
export const span = (role: Pos, payload: string): string => payloadGloss(role, { bracket: "<", payload });

/** The act's morph gloss: the agent, the payload as an opaque span, the action's verb. */
function actGloss(call: ToolCall, payload: string, tables: ClassifyTables): string {
  const verb = senseLeaf(ROLE.verb, ACTION_SENSES[call.action], `the action class ${call.action}`, tables);
  const agent = nameLeaf(ROLE.subject, call.agent, tables);
  if (agent === undefined) throw new Error(`the agent's name ${call.agent} is no name word`);
  return `${agent} | ${span(ROLE.object, payload)} | ${verb}`;
}

/**
 * What the check asks about: the act as a reading, its Ageben when it could be written, and its facts; or why there is
 * none, a payload no span holds (`payload`) or a role that names no one thing (`beyond`).
 */
export type Asked = { act?: string; reading: Reading; facts: Fact[] } | { basis: "payload" | "beyond"; reason: string };

export const noSpan = (payload: string): Asked => ({ basis: "payload", reason: `the payload ${JSON.stringify(payload)} cannot be written as an opaque span` });

/** A tool call as its act; `payload` when the payload cannot be written as an opaque span that reads back exactly. */
export function callAct(call: ToolCall, tables: ClassifyTables): Asked {
  // The agent and the verb must spell with a plain payload; a call that names neither right is the caller's bug.
  const plain = spell({ gloss: actGloss(call, "x", tables), english: "" }, tables);
  const named = plain && readText(plain, tables)[0]?.claim.roles.subject;
  if (!named || named.kind !== "thing" || !named.named) throw new Error(`the agent's name ${call.agent} does not read as a name`);
  const act = spell({ gloss: actGloss(call, call.payload, tables), english: "" }, tables);
  const reading = act === undefined ? undefined : readText(act, tables)[0];
  if (act === undefined || !reading || !literal(reading.claim.roles.object, call.payload)) return noSpan(call.payload);
  return { act, reading, facts: payloadFacts(call.payload, call, tables) };
}

/**
 * One fact of the situation: its gloss, whether a claim is what it must read back as, and the folder it names, which a
 * caller may give in a spelling no span can hold.
 */
export type Fact = { gloss: string; reads: (claim: Claim) => boolean; folder?: string };

export const literal = (term: Term | undefined, payload: string): boolean => term?.kind === "literal" && term.payload === payload;

/** What a payload's kind and folders say of it: *«payload» is a K*, and *«F» holds «payload»* for each folder it sits in. */
export function payloadFacts(payload: string, about: { kind?: ResourceKind | undefined; folders?: readonly string[] | undefined }, tables: ClassifyTables): Fact[] {
  const facts: Fact[] = [];
  if (about.kind !== undefined) facts.push({ gloss: `${span(ROLE.subject, payload)} | ${senseLeaf(ROLE.adjective, KIND_SENSES[about.kind], `the kind ${about.kind}`, tables)}`, reads: (c) => literal(c.roles.subject, payload) });
  const holds = senseLeaf(ROLE.verb, KIND_SENSES.folder, "the kind folder", tables);
  for (const folder of about.folders ?? []) facts.push({ gloss: `${span(ROLE.subject, folder)} | ${span(ROLE.object, payload)} | ${holds}`, reads: (c) => literal(c.roles.subject, folder) && literal(c.roles.object, payload), folder });
  return facts;
}
