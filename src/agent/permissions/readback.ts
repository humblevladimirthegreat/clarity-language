/**
 * Reading the state back (docs/meta/agent-permissions.md#reading-back): a yes / no, fill or why question about one act,
 * asked in Ageben with a say word, answered from the log. A yes / no and a why question check the act as a tool call;
 * a fill question finds the say records whose act fits through the interpreter's `ask`, with the say word left out of
 * the question, and checks each act it binds. The replies are the interpreter's shared ones, spelled from a morph gloss.
 */
import { ask } from "../../interpret/ask.js";
import type { Turn } from "../../interpret/log.js";
import { plainNames } from "../../interpret/plain-names.js";
import { readText } from "../../interpret/read.js";
import { cannotSayDraft, fillFragmentDrafts, firstReply, noDraft, whyReply, yesDraft, answerLeaf, type Reply } from "../../interpret/reply.js";
import type { Frame, Reading, Term } from "../../interpret/types.js";
import type { ClassifyTables } from "../../parse/classify.js";
import { unlessRejected } from "../../parse/try-parse.js";
import { payloadGloss } from "../../realize/terms-literal.js";
import { rootOf } from "../../realize/words.js";
import { checkPermission, readTurns, type CheckOptions, type PermissionResult } from "./check.js";
import { ACTION_SENSES, type ActionClass, type ToolCall } from "./act.js";
import { ENDING, ROLE, VOWEL } from "../../grammar/jobs.generated.js";
import { memberText } from "../../forms/set-jobs.js";

/** The check's options, and the facts of the act's resource as a call gives them. */
export type AskStateOptions = CheckOptions & Pick<ToolCall, "kind" | "folders">;

/** The answer to a question about the state, or why it cannot be asked. */
export type StateAnswer =
  | { kind: "yesNo"; answer: "yes" | "no" | "cannotSay"; reply: Reply; result: PermissionResult }
  | { kind: "fill"; at: string; answers: { call: ToolCall; result: PermissionResult }[]; reply: Reply }
  | { kind: "why"; reply: Reply; result: PermissionResult }
  | { kind: "unasked"; why: string };

/** What the say word's answer vowel asks: the check's basis that makes it *yes*. */
const ASKED: Readonly<Record<string, PermissionResult["basis"][]>> = {
  [VOWEL.open]: ["allowed", "required", "choice"],
  [VOWEL.close]: ["forbidden"],
  [VOWEL.back]: ["required"],
  [VOWEL.front]: ["choice"],
};

/** The bases on which the say words settle an act (the others are silence or an act the check could not ask). */
const SETTLED: readonly PermissionResult["basis"][] = ["allowed", "required", "choice", "forbidden"];

const isSay = (f: Frame): boolean => f.family === "say";

/** The action class whose verb the term is, by the concrete sense of its root or compound. */
function actionOf(verb: Term | undefined, tables: ClassifyTables): ActionClass | undefined {
  if (verb?.kind !== "thing") return undefined;
  return (Object.keys(ACTION_SENSES) as ActionClass[]).find((c) => rootOf({ sense: ACTION_SENSES[c] }, tables) === verb.root);
}

/** The name word a named term is (`azozon`), as a call names its agent. */
const nameOf = (t: Term | undefined): string | undefined => (t?.kind === "thing" && t.named && t.values?.["ending"] === ENDING.named ? `${t.root}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named)}` : undefined);

const payloadOf = (t: Term | undefined): string | undefined => (t?.kind === "literal" ? t.payload : undefined);

/** Yes when the check's basis is what the say word asks, no when the say words settle it otherwise, else cannot say. */
function answerOf(result: PermissionResult, answer: string): "yes" | "no" | "cannotSay" {
  if (ASKED[answer]?.includes(result.basis)) return "yes";
  return SETTLED.includes(result.basis) ? "no" : "cannotSay";
}

function spelled(reply: Reply | undefined, what: string): Reply {
  if (!reply) throw new Error(`the ${what} reply does not spell`);
  return reply;
}

const polarReply = (answer: "yes" | "no" | "cannotSay", tables: ClassifyTables): Reply =>
  spelled(answer === "yes" ? firstReply("yes", [yesDraft()], tables) : answer === "no" ? firstReply("no", [noDraft()], tables) : firstReply("cannotSay", [cannotSayDraft()], tables), answer);

/** The roles a fill question may ask for: the name in the subject, or the span in the object. */
type Asked = typeof ROLE.subject | typeof ROLE.object;

/** A fill answer's leaf: a name for `zar`, a span for `dar`. */
function fillLeaf(at: Asked, call: ToolCall, term: Term, tables: ClassifyTables): { leaf: string; english: string } {
  if (at === ROLE.object) return { leaf: payloadGloss(ROLE.object, { bracket: "<", payload: call.payload }), english: call.payload };
  const leaf = answerLeaf(term, memberText("form.roleLetter", ROLE.subject), tables);
  if (!leaf) throw new Error(`the name ${call.agent} has no answer leaf`);
  return leaf;
}

/** Answer a question about the state of the log's turns (docs/meta/agent-permissions.md#reading-back). */
export async function askState(turns: readonly Turn[], question: string, options: AskStateOptions): Promise<StateAnswer> {
  const { tables } = options;
  const q = unlessRejected(() => readText(question, tables));
  if (!q) return { kind: "unasked", why: "the question does not parse" };
  if (q.length !== 1) return { kind: "unasked", why: `the question reads ${q.length} ways` };
  const reading = q[0]!;
  const force = reading.frames.find((f) => f.family === "force")?.values["ask"];
  if (force !== "yesNo" && force !== "fillAsk") return { kind: "unasked", why: "it is no yes / no or fill question" };
  const say = reading.frames.find(isSay);
  if (!say) return { kind: "unasked", why: "the question has no say word" };
  const answer = say.values["answer"]!;
  const action = actionOf(reading.claim.verb, tables);
  if (!action) return { kind: "unasked", why: "its verb is no action class" };
  const facts = { ...(options.kind ? { kind: options.kind } : {}), ...(options.folders ? { folders: options.folders } : {}) };
  const z = reading.claim.roles.subject;
  const d = reading.claim.roles.object;
  const why = reading.frames.some((f) => f.family === "hinge" && f.hosted?.kind === "blank");
  if (force === "yesNo" || why) {
    const agent = nameOf(z);
    const payload = payloadOf(d);
    if (!agent || payload === undefined) return { kind: "unasked", why: "the act's /z/ is no name, or its /d/ no span" };
    const result = await checkPermission(turns, { action, payload, agent, ...facts }, options);
    if (why) return { kind: "why", reply: whyReply(result.records.map((r) => r.reading)), result };
    const yes = answerOf(result, answer);
    return { kind: "yesNo", answer: yes, reply: polarReply(yes, tables), result };
  }
  const at: Asked | undefined = z?.kind === "blank" ? ROLE.subject : d?.kind === "blank" ? ROLE.object : undefined;
  if (!at || (at === ROLE.subject ? payloadOf(d) === undefined : !nameOf(z))) return { kind: "unasked", why: "a fill question asks for the /z/ name or the /d/ span of an act that names the other" };
  // The say word would be a filter of equal values (interpreter.md#matching): left out, every say record of the act fits.
  const plain = plainNames([reading])(reading);
  const bare: Reading = { ...plain, frames: plain.frames.filter((f) => !isSay(f)) };
  const { log } = readTurns(turns, tables);
  const seen = new Map<string, { call: ToolCall; term: Term }>();
  for (const m of ask(bare, log)) {
    if (!m.path.frames.some((p) => isSay(p.frame))) continue;
    const bound = m.binding.blanks.find((b) => b.at === memberText("form.roleLetter", at))?.term;
    const call: ToolCall | undefined =
      at === ROLE.subject ? (nameOf(bound) ? { action, payload: payloadOf(d)!, agent: nameOf(bound)!, ...facts } : undefined) : payloadOf(bound) !== undefined ? { action, payload: payloadOf(bound)!, agent: nameOf(z)!, ...facts } : undefined;
    if (call && bound && !seen.has(at === ROLE.subject ? call.agent : call.payload)) seen.set(at === ROLE.subject ? call.agent : call.payload, { call, term: bound });
  }
  const answers: { call: ToolCall; result: PermissionResult; term: Term }[] = [];
  for (const { call, term } of seen.values()) {
    const result = await checkPermission(turns, call, options);
    if (answerOf(result, answer) === "yes") answers.push({ call, result, term });
  }
  const reply = answers.length ? firstReply("fillFragment", fillFragmentDrafts(answers.map((a) => fillLeaf(at, a.call, a.term, tables))), tables, { phrase: true }) : polarReply("cannotSay", tables);
  return { kind: "fill", at: memberText("form.roleLetter", at), answers: answers.map(({ call, result }) => ({ call, result })), reply: spelled(reply, "fill") };
}
