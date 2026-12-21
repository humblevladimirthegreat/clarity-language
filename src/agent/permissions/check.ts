/**
 * The permissions check (docs/meta/agent-permissions.md): a log of Ageben turns, a policy and a conversation, and one
 * tool call give allow, deny or ask, with the say records that decided it. The call is read as the act *AGENT ACTION
 * «payload»*, and the say words' precedence is `sayStands`'s (docs/meta/solver.md#holders-and-say-words); this file
 * only maps its verdict. It walks no parse tree and spells no word by hand: the act is spelled from its morph gloss.
 */
import { assertNever, invariant } from "../../assert.js";
import { appendTurn, emptyLog, type Log, type LogEntry, type Turn } from "../../interpret/log.js";
import { allReadings, readText } from "../../interpret/read.js";
import { sayStands, type SayEntry, type SayStanding, type SayTest, type SayVerdict } from "../../interpret/solve-browser.js";
import type { LeftOut } from "../../interpret/translate-types.js";
import type { Reading, Term } from "../../interpret/types.js";
import { spell } from "../../interpret/reply.js";
import type { ClassifyTables } from "../../parse/classify.js";
import { project } from "../../realize/meaning.js";
import { payloadGloss } from "../../realize/terms-literal.js";
import { leaf, rootOf, wordLeaf } from "../../realize/words.js";
import { questionFor, type Question } from "./question.js";
import { ENDING } from "../../parse/ending-jobs.js";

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

/** What silence gives (`none`, `unsettled`, and *their call* on the tacit ending): ask the person, or deny. */
export type Silence = "ask" | "deny";

export type CheckOptions = {
  /** The parser's tables. */
  tables: ClassifyTables;
  /** What silence gives; `deny` by default. */
  silence?: Silence;
};

/** A turn the check could not read: it does not parse (`parse`), or the reader or the solver leaves part of it out (`beyond`). */
export type Unread = Turn & { outcome: "parse" | "beyond"; why: string[] };

/** A say record behind the verdict: the turn that holds it, and the say word itself when it is one of those that hold. */
export type DecidingRecord = Turn & { reading: string; say?: SayEntry; withdrew?: string[] };

/**
 * Why the verdict is what it is: `allowed`, `required` (allowed and must be done), `choice` (*their call*: the agent
 * decides), `forbidden`, `silence` (the silence setting gave it), `beyond` (the act cannot be asked), `refused` (the
 * solver gave no standing) and `payload` (the payload cannot be written as an opaque span).
 */
export type Basis = "allowed" | "required" | "choice" | "forbidden" | "silence" | "beyond" | "refused" | "payload";

export type PermissionResult = {
  verdict: "allow" | "deny" | "ask";
  basis: Basis;
  /** The act as Ageben, when it could be written. */
  act?: string;
  /** On `ask`, the question to put to the person, or the realizer's gap (docs/meta/agent-permissions.md#the-question). */
  question?: Question;
  /** `sayStands`'s verdict, and the last test that set a say word aside. */
  say?: SayVerdict;
  test?: SayTest;
  /** The records behind the verdict, in log order. */
  records: DecidingRecord[];
  /** The turns the check could not read, each changing nothing. */
  unread: Unread[];
  /** Why there is no standing (`refused`), or what of the act was not read (`beyond`). */
  reason?: string;
};

/** What the reader leaves out of a turn's readings: each unread construction and each unordered pair. */
const unreadOf = (entry: LogEntry): string[] =>
  allReadings(entry.readings).flatMap((r) => [...r.unread.map((u) => u.construction), ...r.unordered.map(([a, b]) => `${a.key} / ${b.key}`)]);

/** The turns as a log, leaving out each turn that does not parse or that the reader leaves beyond. */
export function readTurns(turns: readonly Turn[], tables: ClassifyTables): { log: Log; unread: Unread[] } {
  let log = emptyLog();
  const unread: Unread[] = [];
  for (const turn of turns) {
    const next = appendTurn(log, turn, tables);
    if (next.rejected.length > log.rejected.length) {
      unread.push({ ...turn, outcome: "parse", why: [next.rejected[next.rejected.length - 1]!.error] });
      continue;
    }
    const entry = next.entries[next.entries.length - 1]!;
    const why = unreadOf(entry);
    if (why.length) unread.push({ ...turn, outcome: "beyond", why });
    else log = next;
  }
  return { log, unread };
}

/** The leaf gloss on `-l` under `pos` of the published root with `sense`, the sense of `what`. */
function senseLeaf(pos: string, sense: string | undefined, what: string, tables: ClassifyTables): string {
  invariant(sense !== undefined, () => `no sense for ${what}`);
  const root = rootOf({ sense }, tables);
  invariant(root !== undefined, () => `no published root has the sense ${sense}`);
  const word = leaf(pos, root, ENDING.concrete as Parameters<typeof leaf>[2], tables);
  invariant(word !== undefined, () => `the root ${root} has no ${pos}- form`);
  return word;
}

const span = (pos: string, payload: string): string => payloadGloss(pos, { bracket: "<", payload });

/** The act's morph gloss: the agent, the payload as an opaque span, the action's verb. */
function actGloss(call: ToolCall, payload: string, tables: ClassifyTables): string {
  const verb = senseLeaf("v", ACTION_SENSES[call.action], `the action class ${call.action}`, tables);
  const agent = wordLeaf(`z${call.agent}`, tables);
  if (agent === undefined) throw new Error(`the agent's name ${call.agent} is no name word`);
  return `${agent} | ${span("d", payload)} | ${verb}`;
}

/** The act as a reading, or undefined when the payload cannot be written as an opaque span that reads back exactly. */
function actOf(call: ToolCall, tables: ClassifyTables): { ageben: string; reading: Reading } | undefined {
  // The agent and the verb must spell with a plain payload; a call that names neither right is the caller's bug.
  const plain = spell({ gloss: actGloss(call, "x", tables), english: "" }, tables);
  const named = plain && readText(plain, tables)[0]?.claim.roles.z;
  if (!named || named.kind !== "thing" || !named.named) throw new Error(`the agent's name ${call.agent} does not read as a name`);
  const ageben = spell({ gloss: actGloss(call, call.payload, tables), english: "" }, tables);
  if (!ageben) return undefined;
  const reading = readText(ageben, tables)[0];
  const object = reading?.claim.roles.d;
  return reading && object?.kind === "literal" && object.payload === call.payload ? { ageben, reading } : undefined;
}

/** The facts' speaker: a speaker of its own, so that no caller's carried frame reaches a fact. */
const FACTS = "";

/** One fact of the situation: its gloss, the payloads its `z` and `d` must read back as, and the folder it names. */
type Fact = { gloss: string; z: string; d?: string; folder?: string };

/** The call's facts: *«payload» is a K* for its kind, and *«F» holds «payload»* for each folder it sits in. */
function factsOf(call: ToolCall, tables: ClassifyTables): Fact[] {
  const facts: Fact[] = [];
  if (call.kind !== undefined) facts.push({ gloss: `${span("z", call.payload)} | ${senseLeaf("g", KIND_SENSES[call.kind], `the kind ${call.kind}`, tables)}`, z: call.payload });
  const holds = senseLeaf("v", KIND_SENSES.folder, "the kind folder", tables);
  for (const folder of call.folders ?? []) facts.push({ gloss: `${span("z", folder)} | ${span("d", call.payload)} | ${holds}`, z: folder, d: call.payload, folder });
  return facts;
}

const literal = (term: Term | undefined, payload: string): boolean => term?.kind === "literal" && term.payload === payload;

/**
 * The log with the call's facts after its turns, `at` after the last turn's, and the facts' reading ids; or the folder
 * no opaque span can hold. The act already read the payload back, so a fact that names no folder, or that reads back
 * wrong or with anything unread for another reason, is the library's bug: it throws.
 */
function withFacts(log: Log, call: ToolCall, after: number, tables: ClassifyTables): { log: Log; facts: Set<string> } | { folder: string } {
  const facts = new Set<string>();
  for (const [i, fact] of factsOf(call, tables).entries()) {
    const text = spell({ gloss: fact.gloss, english: "" }, tables);
    const next = text === undefined ? undefined : appendTurn(log, { speaker: FACTS, at: after + 1 + i, text }, tables);
    const entry = next && next.rejected.length === log.rejected.length ? next.entries[next.entries.length - 1] : undefined;
    const claim = entry?.readings[0]?.claim;
    if (fact.folder !== undefined && !literal(claim?.roles.z, fact.folder)) return { folder: fact.folder };
    if (!entry || !next || entry.text !== text || entry.readings.length !== 1 || !literal(claim?.roles.z, fact.z) || (fact.d !== undefined && !literal(claim?.roles.d, fact.d))) {
      throw new Error(`the fact ${fact.gloss} does not spell and read back${text ? ` (${text})` : ""}`);
    }
    const unread = unreadOf(entry);
    if (unread.length) throw new Error(`the fact ${text} reads with ${unread.join(", ")} unread`);
    for (const r of entry.readings) facts.add(r.id);
    log = next;
  }
  return { log, facts };
}

/** The turn a reading id of the log belongs to (a nested reading's by its top-level id). */
function turnOf(log: Log, id: string): LogEntry {
  const top = id.split("/")[0];
  const entry = log.entries.find((e) => e.readings.some((r) => r.id === top));
  invariant(entry, () => `no turn of the log holds the reading ${id}`);
  return entry;
}

const turn = (e: LogEntry): Turn => ({ speaker: e.speaker, at: e.at, text: e.text });

/** The records behind a standing: each reading of `readings` with the say words of it that hold, or the ones it withdrew. */
function recordsOf(log: Log, s: SayStanding): DecidingRecord[] {
  return s.readings.map((id) => {
    const say = s.holds.find((h) => h.reading === id);
    const withdrew = s.withdrawn.filter((w) => w.by === id).map((w) => w.entry.reading);
    return { ...turn(turnOf(log, id)), reading: id, ...(say ? { say } : {}), ...(withdrew.length ? { withdrew } : {}) };
  });
}

/** The act's own reading ids start with `?` (`prepare`, solve-questions.ts). */
const isAct = (l: LeftOut): boolean => l.reading.startsWith("?");

const named = (l: LeftOut): string => `${l.construction} (${l.reason})`;

/** The solver's left-out readings of the log as unread turns, one per turn. */
function leftTurns(log: Log, left: readonly LeftOut[]): Unread[] {
  const out = new Map<LogEntry, Unread>();
  for (const l of left) {
    if (isAct(l)) continue;
    const entry = turnOf(log, l.reading);
    const u = out.get(entry) ?? { ...turn(entry), outcome: "beyond" as const, why: [] };
    u.why.push(named(l));
    out.set(entry, u);
  }
  return [...out.values()];
}

/** `sayStands`'s verdict as the library's (docs/meta/agent-permissions.md#the-verdict). */
export function verdictFor(s: SayStanding, silence: Silence): Pick<PermissionResult, "verdict" | "basis"> {
  const quiet = { verdict: silence, basis: "silence" } as const;
  switch (s.verdict) {
    case "allowed":
      return { verdict: "allow", basis: "allowed" };
    case "required":
      return { verdict: "allow", basis: "required" };
    case "forbidden":
      return { verdict: "deny", basis: "forbidden" };
    case "open":
      // Their call is the agent's own choice only when someone said it: the tacit ending is nobody's say.
      return s.holds.some((h) => h.ending !== ENDING.resume) ? { verdict: "allow", basis: "choice" } : quiet;
    case "none":
    case "unsettled":
      return quiet;
    case "beyond":
      return { verdict: "deny", basis: "beyond" };
    default:
      return assertNever(s.verdict, "say verdict");
  }
}

/** Check one tool call against the log's turns (docs/meta/agent-permissions.md). */
export async function checkPermission(turns: readonly Turn[], call: ToolCall, options: CheckOptions): Promise<PermissionResult> {
  const { tables } = options;
  const read = readTurns(turns, tables);
  const { unread } = read;
  const act = actOf(call, tables);
  if (!act) return { verdict: "deny", basis: "payload", records: [], unread, reason: `the payload ${JSON.stringify(call.payload)} cannot be written as an opaque span` };
  // The facts go to the solver alone: never a record, never unread, and holding no say word.
  const situated = withFacts(read.log, call, turns[turns.length - 1]?.at ?? 0, tables);
  if ("folder" in situated) return { verdict: "deny", basis: "payload", act: act.ageben, records: [], unread, reason: `the folder ${JSON.stringify(situated.folder)} cannot be written as an opaque span` };
  const { log, facts } = situated;
  const s = await sayStands(log, act.reading, { lexicon: tables });
  const ofFact = (id: string): boolean => facts.has(id.split("/")[0]!);
  const factLeft = s.left.find((l) => ofFact(l.reading));
  if (factLeft) throw new Error(`the solver leaves a fact out: ${named(factLeft)}`);
  invariant(!s.readings.some(ofFact), "a fact holds a say record");
  const all = [...unread, ...leftTurns(log, s.left)];
  if (s.refused !== undefined) return { verdict: "deny", basis: "refused", act: act.ageben, records: [], unread: all, reason: s.refused };
  const out: PermissionResult = { ...verdictFor(s, options.silence ?? "deny"), act: act.ageben, say: s.verdict, records: recordsOf(log, s), unread: all };
  if (s.test) out.test = s.test;
  if (s.verdict === "beyond") out.reason = s.left.filter(isAct).map(named).join("; ");
  if (out.verdict === "ask") out.question = questionFor(project([act.reading], tables)[0]!, tables);
  return out;
}
