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
import type { Reading } from "../../interpret/types.js";
import { spell } from "../../interpret/reply.js";
import type { ClassifyTables } from "../../parse/classify.js";
import { payloadGloss } from "../../realize/terms-literal.js";
import { leaf, rootOf, wordLeaf } from "../../realize/words.js";

/** What a tool call does: read a file, write one, run a command, send a message. */
export type ActionClass = "read" | "write" | "run" | "send";

/**
 * Each action class's verb, by the concrete sense of its published root. No root has *read* or *run a program* as its
 * sense, so those take the nearest: *eye* (its verb *see*) and *play-button* (it begins the action).
 */
export const ACTION_SENSES: Readonly<Record<ActionClass, string>> = { read: "eye", write: "write", run: "play-button", send: "post-box" };

/** One tool call: its action class, the exact command or path, and the agent's name, a name word such as `azozon`. */
export type ToolCall = { action: ActionClass; payload: string; agent: string };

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
    const why = allReadings(entry.readings).flatMap((r) => [...r.unread.map((u) => u.construction), ...r.unordered.map(([a, b]) => `${a.key} / ${b.key}`)]);
    if (why.length) unread.push({ ...turn, outcome: "beyond", why });
    else log = next;
  }
  return { log, unread };
}

/** The act's morph gloss: the agent, the payload as an opaque span, the action's verb. */
function actGloss(call: ToolCall, payload: string, tables: ClassifyTables): string {
  const sense = ACTION_SENSES[call.action];
  invariant(sense !== undefined, () => `no action class ${call.action}`);
  const root = rootOf({ sense }, tables);
  invariant(root !== undefined, () => `no published root has the sense ${sense}`);
  const verb = leaf("v", root, "l", tables);
  invariant(verb !== undefined, () => `the root ${root} has no verb form`);
  const agent = wordLeaf(`z${call.agent}`, tables);
  if (agent === undefined) throw new Error(`the agent's name ${call.agent} is no name word`);
  return `${agent} | ${payloadGloss("d", { bracket: "<", payload })} | ${verb}`;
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
      return s.holds.some((h) => h.ending !== "r") ? { verdict: "allow", basis: "choice" } : quiet;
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
  const { log, unread } = readTurns(turns, tables);
  const act = actOf(call, tables);
  if (!act) return { verdict: "deny", basis: "payload", records: [], unread, reason: `the payload ${JSON.stringify(call.payload)} cannot be written as an opaque span` };
  const s = await sayStands(log, act.reading, { lexicon: tables });
  const all = [...unread, ...leftTurns(log, s.left)];
  if (s.refused !== undefined) return { verdict: "deny", basis: "refused", act: act.ageben, records: [], unread: all, reason: s.refused };
  const out: PermissionResult = { ...verdictFor(s, options.silence ?? "deny"), act: act.ageben, say: s.verdict, records: recordsOf(log, s), unread: all };
  if (s.test) out.test = s.test;
  if (s.verdict === "beyond") out.reason = s.left.filter(isAct).map(named).join("; ");
  return out;
}
