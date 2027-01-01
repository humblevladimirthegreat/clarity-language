/**
 * The permissions check (docs/meta/agent-permissions.md): a log of Ageben turns, a policy and a conversation, and one
 * tool call, or one command by its own claim, give allow, deny or ask, with the say records that decided it. The call is
 * read as the act *AGENT ACTION «payload»* (act.ts), the command as its claim with its roles resolved (command.ts), and
 * the say words' precedence is `sayStands`'s (docs/meta/solver.md#holders-and-say-words); this file only maps its verdict. It walks no parse tree and spells no word by hand: the act is spelled from its morph gloss.
 */
import { assertNever, invariant } from "../../assert.js";
import { appendTurn, emptyLog, type Log, type LogEntry, type Turn } from "../../interpret/log.js";
import { isDirected } from "../../interpret/kinds.js";
import { plainLog, plainNames } from "../../interpret/plain-names.js";
import { allReadings } from "../../interpret/read.js";
import { sayStands, type SayEntry, type SayStanding, type SayTest, type SayVerdict } from "../../interpret/solve-browser.js";
import { claimMemberLists, throughAntecedent, universalInstance, universalSet } from "../../interpret/steps.js";
import { saidAsData } from "../../interpret/translate-frames.js";
import { type LeftOut, leftWhole } from "../../interpret/translate-types.js";
import type { Reading, Term } from "../../interpret/types.js";
import { spell } from "../../interpret/reply.js";
import type { ClassifyTables } from "../../parse/classify.js";
import { project } from "../../realize/meaning.js";
import { questionFor, type Question } from "./question.js";
import { ENDING } from "../../grammar/jobs.generated.js";
import { callAct, literal, type Fact, type ToolCall } from "./act.js";
import { commandAct, type CommandCall } from "./command.js";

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
 * solver gave no standing) and `payload` (a payload or a folder cannot be written as an opaque
 * span, and no ban holds without it).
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

/** How far the turns are read once one of them is, which is kept as one text. */
type ReadSoFar = { turn: string; log: Log; unread: readonly Unread[] };
/** The turns last read with each tables: a run has every call checked after the turns of the call before and a few more, so only those few are read again. */
const lastRead = new WeakMap<ClassifyTables, readonly ReadSoFar[]>();

/**
 * The turns as a log, leaving out each turn that does not parse or that the reader leaves beyond. A file named with `@`
 * (`d@<README>`) is the one its path names, so a rule covers a call however it spells the file (plain-names.ts).
 */
export function readTurns(turns: readonly Turn[], tables: ClassifyTables): { log: Log; unread: Unread[] } {
  const before = lastRead.get(tables) ?? [];
  const given = turns.map((turn) => JSON.stringify(turn));
  const differs = before.findIndex(({ turn }, i) => turn !== given[i]);
  const read = before.slice(0, differs < 0 ? before.length : differs);
  for (const turn of turns.slice(read.length)) read.push({ turn: given[read.length]!, ...readNext(read.at(-1) ?? { log: emptyLog(), unread: [] }, turn, tables) });
  lastRead.set(tables, read);
  const { log, unread } = read.at(-1) ?? { log: emptyLog(), unread: [] };
  return { log: plainLog(log), unread: [...unread] };
}

/** The log and what is unread of it, with one more turn. */
function readNext({ log, unread }: Omit<ReadSoFar, "turn">, turn: Turn, tables: ClassifyTables): Omit<ReadSoFar, "turn"> {
  const next = appendTurn(log, turn, tables);
  if (next.rejected.length > log.rejected.length) return { log, unread: [...unread, { ...turn, outcome: "parse", why: [next.rejected[next.rejected.length - 1]!.error] }] };
  const why = unreadOf(next.entries[next.entries.length - 1]!);
  return why.length ? { log, unread: [...unread, { ...turn, outcome: "beyond", why }] } : { log: next, unread };
}

/** The facts' speaker: a speaker of its own, so that no caller's carried frame reaches a fact. */
const FACTS = "";

/**
 * The log with the act's facts after its turns, `at` after the last turn's, and the facts' reading ids; and the first
 * folder no opaque span can hold, each such fact left out. A fact is read alone, in a log of its own, so it answers no
 * question of the turns and binds to nothing in them. The act already read its payloads back, so a fact that names no folder, or that reads back wrong
 * or with anything unread for another reason, is the library's bug: it throws.
 */
function withFacts(log: Log, given: readonly Fact[], after: number, tables: ClassifyTables): { log: Log; facts: Set<string>; folder?: string } {
  const facts = new Set<string>();
  const entries: LogEntry[] = [];
  let folder: string | undefined;
  for (const [i, fact] of given.entries()) {
    const text = spell({ gloss: fact.gloss, english: "" }, tables);
    const entry = text === undefined ? undefined : appendTurn(emptyLog({ text: `fact${i}` }), { speaker: FACTS, at: after + 1 + i, text }, tables).entries[0];
    const claim = entry?.readings[0]?.claim;
    if (fact.folder !== undefined && !literal(claim?.roles.subject, fact.folder)) {
      folder ??= fact.folder;
      continue;
    }
    if (!entry || !claim || entry.text !== text || entry.readings.length !== 1 || !fact.reads(claim)) {
      throw new Error(`the fact ${fact.gloss} does not spell and read back${text ? ` (${text})` : ""}`);
    }
    const unread = unreadOf(entry);
    if (unread.length) throw new Error(`the fact ${text} reads with ${unread.join(", ")} unread`);
    for (const r of entry.readings) facts.add(r.id);
    // Its sentence and word ranges count the parse of its own log, not of this one.
    const { sentences: _sentences, words: _words, ...rest } = entry;
    entries.push(rest);
  }
  const all = { ...log, entries: [...log.entries, ...entries], readings: [...log.readings, ...entries.flatMap((e) => e.readings)] };
  return { log: all, facts, ...(folder === undefined ? {} : { folder }) };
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

/** Why a command or a prohibition is no rule: its act word covers any say word in it (permission-consent.md#say-words). */
export const NO_SAY = "a command or prohibition states no say";

/** Why the solver left a reading out, for whoever wrote the turn: of a command, not which row its act word lacks. */
const whyLeft = (log: Log, l: LeftOut): string => (l.key === "edge:force" && log.readings.some((r) => r.id === l.reading && isDirected(r)) ? NO_SAY : named(l));

/** The solver's left-out readings of the log as unread turns, one per turn. */
function leftTurns(log: Log, left: readonly LeftOut[]): Unread[] {
  const out = new Map<LogEntry, Unread>();
  for (const l of left) {
    if (isAct(l)) continue;
    const entry = turnOf(log, l.reading);
    const u = out.get(entry) ?? { ...turn(entry), outcome: "beyond" as const, why: [] };
    const why = whyLeft(log, l);
    if (!u.why.includes(why)) u.why.push(why);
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

/**
 * Why a say word's clause can miss an act it is about, though the solver reads it, or undefined; each is reported, as a
 * reading the solver leaves out is, since a ban among them must not look like silence:
 * - two joined lists that no *respectively* pairs: the solver keeps them whole (`claimMemberLists`) and gives no member
 *   its say (list-structure.md#respectively); a closed set (`zual`) beside one list, or beside another set, is read;
 * - a condition, a ground, MAY or a contrary zone after the say word: the say word covers it, so the solver keeps the
 *   sentence as data (`saidAsData`), which allows or bans no act by itself (permission-consent.md#say-words);
 * - a set whose kind is said with a function word (`dual gohel`, *door*'s adjective, which says *enough*): no fact can put
 *   a value in that kind (`saysKind`, command.ts);
 * - on a command, *us* in `/d/` or `/b/`: the solver keeps the pair apart from each name in it, which a command gives.
 */
function missedBy(r: Reading, command: boolean): string | undefined {
  if (!r.frames.some((f) => f.family === "say")) return undefined;
  const { object, extraNoun } = r.claim.roles;
  const lists = [...Object.values(r.claim.roles), ...r.claim.predicate].filter((t) => throughAntecedent(t).kind === "list");
  const sets = new Set(lists.map(throughAntecedent).filter((t) => universalInstance(t) ?? universalSet(t)));
  if (lists.length > 1 && claimMemberLists(r.claim, r, sets).size < lists.length - sets.size) return "two lists under one say word";
  const data = saidAsData(r);
  if (data) return data.family === "hinge" ? "a condition or ground under a say word" : "MAY or a contrary zone under a say word";
  if (lists.some((t) => functionWordKind(throughAntecedent(t)))) return "a kind said with a function word";
  if (command && [object, extraNoun].some((t) => t?.kind === "we")) return "*us* in a role under a say word";
  return undefined;
}

/** Whether a set's kind is a noun whose adjective is a function word. */
const functionWordKind = (t: Term): boolean => t.kind === "list" && (t.sharedDetails ?? []).some((d) => d.values["role"] === "kind" && d.words.some((w) => w.overlay));

/** The turns with a say word that {@link missedBy} names. */
function missedTurns(log: Log, command: boolean): Unread[] {
  return log.entries.flatMap((e) => {
    const why = e.readings.flatMap((r) => missedBy(r, command) ?? []);
    return why.length ? [{ ...turn(e), outcome: "beyond" as const, why }] : [];
  });
}

/**
 * Check one tool call, or one command by its own claim, against the log's turns (docs/meta/agent-permissions.md). Both
 * become an act and its facts, and everything after that is the same.
 */
export async function checkPermission(turns: readonly Turn[], call: ToolCall | CommandCall, options: CheckOptions): Promise<PermissionResult> {
  const { tables } = options;
  const read = readTurns(turns, tables);
  const { unread } = read;
  const asked = "claim" in call ? commandAct(call, tables) : callAct(call, tables);
  // With a payload no span can hold, only a ban that holds whatever it is settles the call: the act without it is asked.
  const asking = !("basis" in asked) ? asked : asked.basis === "payload" ? asked.without : undefined;
  if (!asking) {
    invariant("basis" in asked, "an act with no reading says why");
    return { verdict: "deny", basis: asked.basis, records: [], unread, reason: asked.reason };
  }
  const { act, reading } = asking;
  const shown = act === undefined ? {} : { act };
  // The facts go to the solver alone: never a record, never unread, and holding no say word.
  const { log, facts, folder } = withFacts(read.log, asking.facts, turns[turns.length - 1]?.at ?? 0, tables);
  const unheld = "basis" in asked ? asked.reason : folder === undefined ? undefined : `the folder ${JSON.stringify(folder)} cannot be written as an opaque span`;
  // A command may name a role with a span of its own, which is read as the log's are.
  const s = await sayStands(log, plainNames([reading])(reading), { lexicon: tables });
  const ofFact = (id: string): boolean => facts.has(id.split("/")[0]!);
  const factLeft = s.left.find((l) => leftWhole(l) && ofFact(l.reading));
  if (factLeft) throw new Error(`the solver leaves a fact out: ${named(factLeft)}`);
  invariant(!s.readings.some(ofFact), "a fact holds a say record");
  // A turn is named once, by the plainest reason: left out whole, then missed, then read but for a part (`dropped`).
  const all = [...unread];
  for (const turns of [leftTurns(log, s.left.filter(leftWhole)), missedTurns(read.log, "claim" in call), leftTurns(log, s.left.filter((l) => !leftWhole(l)))]) {
    all.push(...turns.filter((u) => !all.some((l) => l.at === u.at && l.text === u.text)));
  }
  if (unheld !== undefined && s.verdict !== "forbidden") return { verdict: "deny", basis: "payload", ...("basis" in asked ? {} : shown), records: [], unread: all, reason: unheld };
  if (s.refused !== undefined) return { verdict: "deny", basis: "refused", ...shown, records: [], unread: all, reason: s.refused };
  const out: PermissionResult = { ...verdictFor(s, options.silence ?? "deny"), ...shown, say: s.verdict, records: recordsOf(log, s), unread: all };
  if (s.test) out.test = s.test;
  if (s.verdict === "beyond") out.reason = s.left.filter((l) => leftWhole(l) && isAct(l)).map(named).join("; ");
  if (out.verdict === "ask") out.question = questionFor(project([reading], tables)[0]!, tables);
  return out;
}
