#!/usr/bin/env node
/** The `reading` CLI: prints the interpreter's readings of Ageben text (docs/meta/procedures/read-ageben.md). */
import { readFileSync } from "node:fs";
import { basename } from "node:path";

import type { CliIo } from "../define-cli.mjs";

import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { isParseRejection } from "../parse/try-parse.js";
import type { LexWord } from "../parse/types.js";
import { ask, type Match } from "./ask.js";
import { cli, type CommandLine } from "./cli-args.js";
import { actionsFile, viewCommand, viewMatchLines } from "./cli-view.js";
import { parseConversation, type Conversation } from "./conversation.js";
import { buildLog, readQuestion, type Addressee, type Log, type LogEntry, type Turn } from "./log.js";
import { throughAntecedent } from "./match.js";
import { formatProbe, isFillAsk, parseProbe, probeJson, runProbeCase, type ProgramView } from "./probe.js";
import { readText } from "./read.js";
import { impliedDenial } from "./read-clauses.js";
import { cannotSayDraft, clashReply, fillAnswerReply, firstReply, giveUpReply, noDraft, whyReply, yesDraft, type Reply } from "./reply.js";
import { clashes, fill, giveUp, stands, type Answer, type Clash, type FillAnswer, type GiveUpResult, type Semantics, type SolveOptions, type StandsResult } from "./solve.js";
import { couldBe, follows } from "./solve-questions.js";
import { SEVERAL, wholeQuestion } from "./translate-next-sentence.js";
import type { LeftOut } from "./translate-types.js";
import type { Claim, Detail, Frame, Link, Reading, StanceList, Term } from "./types.js";
import { askView, nameKey, view, type ViewMatch } from "./view.js";
import { formatSearch } from "../search/format.js";
import { search } from "../search/search.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { memberText } from "../forms/set-jobs.js";
import { ROLE } from "../grammar/jobs.generated.js";

const word = (w: LexWord): string => w.raw;
const words = (ws: LexWord[]): string => ws.map(word).join(" ");

/** One line for a term; a nested clause or quote shows its reading ids. */
/** A share's part (pronouns.md#share): whose part it is and the event's reading, never an antecedent arrow. */
const sharePart = (share: { of: Term; event?: Reading }): string => ` part of ${formatTerm(share.of)}${share.event ? ` in ${share.event.id}` : ""}`;

/**
 * What a word's `-x` says where its values name it: an indefinite group on a first mention of a kind, the list
 * as one group on a pointer over a joined list (plurality.md#associative), and the unnamed co-agents of a
 * collective act (collectives.md#verbs-v).
 */
const groupMarks = (values: Record<string, string> | undefined): string =>
  (values?.["group"] === "indefinite" ? " (indefinite group)" : values?.["group"] === "list" ? " (the list as one group)" : "") +
  (values?.["coAgents"] === "unnamed" ? " (with unnamed others)" : "");

export function formatTerm(term: Term | undefined): string {
  if (!term) return "-";
  const tail = (details?: Detail[], frames: Frame[] | undefined = "frames" in term ? term.frames : undefined): string =>
    (details?.length ? ` {${details.map(formatDetail).join("; ")}}` : "") + (frames?.length ? ` (${frames.map(formatFrame).join("; ")})` : "");
  switch (term.kind) {
    case "thing":
      return `${term.head.raw}${term.named ? " (named)" : ""}${groupMarks(term.values)}${tail(term.details)}`;
    case "speaker":
    case "listener":
    case "we":
      return `${term.kind} ${term.word.raw}${term.values?.["hedge"] === "share" ? " (hedged share)" : ""}${tail(term.details)}`;
    case "pronoun":
      return `pronoun ${term.word.raw}${groupMarks(term.values)}${term.antecedent ? ` -> ${formatTerm(term.antecedent)}` : ""}${term.share ? sharePart(term.share) : ""}${tail(term.details)}`;
    case "blank":
      return `blank ${term.word.raw}${tail(term.details)}`;
    case "literal":
      return `literal ${term.word.raw}${term.content ? ` [${term.content.map((r) => r.id).join(" ")}]` : ""}${tail(term.details)}`;
    case "number":
      return `number ${term.word.raw}${tail(term.details)}`;
    case "list":
      return `${formatListTree(term)}${term.values["title"] ? " (named)" : ""}${groupMarks(term.values)}${term.sharedDetails ? term.sharedDetails.map((d) => ` shared ${d.values["role"] ?? "-"} ${formatDetail(d)}`).join("") : term.shared.map((s) => ` shared ${s.role} ${s.shared.word.raw}`).join("")}${term.bound ? ` {${formatDetail(term.bound)}}` : ""}`;
    case "clause":
      return `clause ${term.reading.id}${tail(term.details)}`;
    case "quote":
      return `quote ${term.word.raw} [${term.readings.map((r) => r.id).join(" ")}]${tail(term.details)}`;
  }
}

/**
 * A list by its parts (joins.md#right-close): each fence's join closes everything before it, so a whole-list denial
 * prints as `list gul(list gal(a, b))`, apart from a list of denied items, `list gul(a, b)`. A clause join stands
 * between its clauses, so its last part has no join: each join there takes the group so far and the next part. The
 * denial `xun` puts on its next clause has no join word: it prints the word it spells in parentheses, `list (vul)(…)`.
 */
function formatListTree(term: Extract<Term, { kind: "list" }>): string {
  const implied = impliedDenial(term);
  const group = (join: LexWord | undefined, items: string[]): string => `list ${join ? join.raw : implied ? `(${implied})` : "?"}(${items.join(", ")})`;
  const parts = term.parts;
  if (!parts.length) return group(term.join, term.members.map(formatTerm));
  let tree: string[] = [];
  if (parts.length > 1 && !parts.at(-1)!.join) {
    tree = parts[0]!.members.map(formatTerm);
    for (let i = 1; i < parts.length; i++) tree = [group(parts[i - 1]!.join, [...tree, ...parts[i]!.members.map(formatTerm)])];
  } else for (const part of parts) tree = [group(part.join, [...tree, ...part.members.map(formatTerm)])];
  return tree[0]!;
}

function formatDetail(d: Detail): string {
  const parts = [`${d.kind} ${d.key}${d.values["job"] ? ` job:${d.values["job"]}` : ""}`, words(d.words)];
  if (d.hosted) parts.push(`of ${formatTerm(d.hosted)}`);
  if (d.details?.length) parts.push(`{${d.details.map(formatDetail).join("; ")}}`);
  if (d.content?.length) parts.push(`[${d.content.map((r) => r.id).join(" ")}]`);
  if (d.frames?.length) parts.push(`(${d.frames.map(formatFrame).join("; ")})`);
  return parts.join(" ");
}

function formatFrame(f: Frame): string {
  const parts = [f.family, f.key, `"${words(f.words)}"`];
  // A tone mark has no word of its own (tone-marks.md#showing-your-tone).
  if (f.key === "edge:tone") parts.push(`mark ${f.values["mark"]} ${f.values["scope"]}`);
  if (f.party) parts.push(`party ${formatTerm(f.party)}`);
  if (f.hosted) parts.push(`hosted ${formatTerm(f.hosted)}`);
  if (f.member) parts.push(`member ${f.member}`);
  if (f.holderHost) parts.push("holderHost");
  if (f.occasions?.length) parts.push(`occasions "${words(f.occasions.flatMap((d) => d.words))}"`);
  if (f.content?.length) parts.push(`content [${f.content.map((r) => r.id).join(" ")}]`);
  if (f.inner?.length) parts.push(`inner (${f.inner.map(formatFrame).join("; ")})`);
  if (f.details?.length) parts.push(`{${f.details.map(formatDetail).join("; ")}}`);
  return parts.join(" ");
}

/** A stance list: its join, its members by word (an earlier list by its join), and the join's frame over the list. */
function formatStanceList(l: StanceList): string {
  const member = (m: Frame | StanceList): string => ("kind" in m ? `list ${word(m.join)}` : `"${words(m.words)}"`);
  const parts = [l.key, `"${word(l.join)}"`, `[${l.members.map(member).join(" | ")}]`];
  if (l.inner?.length) parts.push(`inner (${l.inner.map(formatFrame).join("; ")})`);
  if (l.details?.length) parts.push(`{${l.details.map(formatDetail).join("; ")}}`);
  return parts.join(" ");
}

const frameName = (f: Frame): string => `${f.key}${f.member ? `:${f.member}` : ""}`;

function formatClaim(c: Claim): string[] {
  const out: string[] = [];
  const bits = [`verb ${formatTerm(c.verb)}`];
  for (const role of CLAIM_ROLES) if (c.roles[role]) bits.push(`${memberText("form.roleLetter", role)} ${formatTerm(c.roles[role])}`);
  // The subject an instruction to the one told leaves out (stand-in-vowels.md#stand-in).
  if (c.told) bits.push(`${memberText("form.roleLetter", ROLE.subject)} told ${formatTerm(c.told)}`);
  if (c.predicate.length) bits.push(`pred ${c.predicate.map(formatTerm).join(", ")}`);
  out.push(`claim ${bits.join(" | ")}`);
  if (c.clauses) out.push(`clauses ${formatTerm(c.clauses)}`);
  // A claim's detail with a role (a hosted `/h/` relation after a joined subject, `distribute`) names it, as a SHARED detail does.
  for (const d of c.details) out.push(`detail ${d.values["role"] ? `${d.values["role"]} ` : ""}${formatDetail(d)}`);
  return out;
}

/** The links whose details stand nowhere else in the printed reading. */
const DESCRIBED_LINKS: ReadonlySet<Link["kind"]> = new Set(["linker", "discourse", "hookResume"]);

function formatLink(l: Link): string {
  const covarying = l.kind === "covarying" ? ` ${l.values?.["direction"]} scales:${l.values?.["scales"]}` : "";
  // A topic word's adjectives (`topicDetails`), and what grades a hook (`gradeLink`); another link's details stand in the claim or on the word already.
  const described = DESCRIBED_LINKS.has(l.kind) && l.details?.length ? ` {${l.details.map(formatDetail).join("; ")}}` : "";
  return `link ${l.kind} ${l.key}${l.values?.["job"] ? ` job:${l.values["job"]}` : ""}${covarying} "${words(l.words)}"${described}${l.to ? ` -> ${l.to}` : ""}${l.partners?.length ? ` with ${l.partners.map(formatTerm).join(", ")}` : ""}${l.frames?.length ? ` (${l.frames.map(formatFrame).join("; ")})` : ""}`;
}

/** Compact text for readings, nested readings (frame contents, details, terms) printed indented after their parent. */
export function formatReadings(readings: Reading[], indent = 0): string[] {
  const pad = "  ".repeat(indent);
  const out: string[] = [];
  for (const r of readings) {
    out.push(`${pad}${r.id}`);
    for (const f of r.frames) out.push(`${pad}  frame ${formatFrame(f)}`);
    for (const o of r.order) out.push(`${pad}  order ${frameName(o.over)} > ${frameName(o.under)} (${o.kind})`);
    for (const [a, b] of r.unordered) out.push(`${pad}  unordered ${frameName(a)} | ${frameName(b)}`);
    for (const l of r.stanceLists ?? []) out.push(`${pad}  stanceList ${formatStanceList(l)}`);
    for (const line of formatClaim(r.claim)) out.push(`${pad}  ${line}`);
    for (const l of r.links) out.push(`${pad}  ${formatLink(l)}`);
    for (const u of r.unread) out.push(`${pad}  unread ${u.construction}${u.key ? ` ${u.key}` : ""}${u.word ? ` "${u.word.raw}"` : ""} (${u.reason})`);
    for (const nested of nestedReadings(r)) out.push(...formatReadings([nested], indent + 1));
  }
  return out;
}

/** The readings held directly inside one reading, once each, in the order the lines above name them. */
function nestedReadings(r: Reading): Reading[] {
  const found: Reading[] = [];
  const seen = new Set<Reading>();
  const add = (list?: Reading[]): void => {
    for (const x of list ?? []) if (!seen.has(x)) (seen.add(x), found.push(x));
  };
  const term = (t: Term | undefined): void => {
    if (!t) return;
    if (t.kind === "clause") add([t.reading]);
    else if (t.kind === "quote") add(t.readings);
    else if (t.kind === "list") {
      t.members.forEach(term);
      if (t.bound) detail(t.bound);
      t.sharedDetails?.forEach(detail);
    }
    if ("details" in t) t.details?.forEach(detail);
  };
  const frame = (f: Frame): void => {
    add(f.content);
    term(f.party);
    term(f.hosted);
    f.inner?.forEach(frame);
    f.details?.forEach(detail);
  };
  const detail = (d: Detail): void => {
    add(d.content);
    term(d.hosted);
    d.details?.forEach(detail);
    d.frames?.forEach(frame);
  };
  r.frames.forEach(frame);
  term(r.claim.verb);
  Object.values(r.claim.roles).forEach(term);
  r.claim.predicate.forEach(term);
  r.claim.details.forEach(detail);
  term(r.claim.clauses);
  return found;
}

/** JSON replacer: a LexWord becomes `{ at, text }`; the parse-tree clause pointer is dropped. */
export function jsonReplacer(key: string, value: unknown): unknown {
  if (key === "source" && value && typeof value === "object") {
    const s = value as { utterance: number; body: number };
    return { utterance: s.utterance, body: s.body };
  }
  if (value && typeof value === "object" && "raw" in value && "reading" in value && "family" in value) {
    const w = value as LexWord;
    return { at: w.at, text: w.raw };
  }
  return value;
}

/** Circular-safe stringify: a repeated object prints as its id or `[seen]`. */
export function readingsJson(readings: Reading[]): string {
  return circularJson(readings);
}

function circularJson(value: unknown): string {
  const stack: unknown[] = [];
  return JSON.stringify(
    value,
    function (this: unknown, key: string, value: unknown) {
      const v = jsonReplacer(key, value);
      if (v && typeof v === "object") {
        while (stack.length && stack[stack.length - 1] !== this) stack.pop();
        if (stack.includes(v)) return "[seen]";
        stack.push(v);
      }
      return v;
    },
    2,
  );
}

/**
 * A line's morph gloss. Each line here (a logged turn, a query) was read with the turns before it, but no gloss takes
 * them, so a line that fails alone (a point-back whose landmark an earlier turn set) says so: `(this line alone) no
 * gloss: …`.
 */
const glossOf = (text: string, tables: ClassifyTables): string => {
  try {
    return morphGlossLine(text, tables, { strict: true });
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return `(this line alone) no gloss: ${error.message.split("\n")[0]}`;
  }
};

/** Build the log of a conversation file; a turn that does not parse is reported on stderr with its line and skipped. */
export function conversationLog(file: string, tables: ClassifyTables, window?: number): Log {
  let read: Conversation;
  try {
    read = parseConversation(readFileSync(file, "utf8"));
  } catch (error) {
    console.error(`${file}: ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`);
    process.exit(1);
  }
  const { names, turns } = read;
  const log = buildLog(turns, tables, { ...(window === undefined ? {} : { window }), ...(names.length ? { participants: names } : {}) });
  for (const r of log.rejected) console.error(`${file}:${turns[r.at]!.line}: skipped: ${r.error.split("\n")[0]}`);
  return log;
}

/** An addressee as a speaker key: a call's party by the name word it spells (view.ts `nameKey`), else its term. */
const addresseeName = (a: Addressee): string => (a.kind === "speaker" ? a.speaker : (nameKey(a.party) ?? formatTerm(throughAntecedent(a.party))));

/** A turn's addressees and witnesses as JSON: each call's party by `addresseeName`, with the turn that made the call. */
function turnJson(e: LogEntry): object {
  const to = e.addressees?.to.map((a) => (a.kind === "speaker" ? a : { kind: a.kind, party: addresseeName(a), turn: a.turn }));
  return { speaker: e.speaker, at: e.at, text: e.text, ...(e.addressees ? { addressees: { by: e.addressees.by, to } } : {}), ...(e.witnesses ? { witnesses: e.witnesses } : {}) };
}

/** Text for `log`: each turn, its addressees and witnesses, then its readings. */
export function formatLog(log: Log, tables: ClassifyTables): string[] {
  const out: string[] = [];
  for (const e of log.entries) {
    out.push(`[${e.at}] ${e.speaker}: ${e.text}`, `  gloss ${glossOf(e.text, tables)}`);
    if (e.addressees) out.push(`  addressed by ${e.addressees.by}: ${e.addressees.to.map(addresseeName).join(", ")}`);
    if (e.witnesses?.length) out.push(`  witnesses ${e.witnesses.map((w) => `${w.party} ${w.how}`).join(", ")}`);
    out.push(...formatReadings(e.readings).map((l) => `  ${l}`));
  }
  return out;
}

const showTerm = (t: Term): string => formatTerm(throughAntecedent(t));

/** Text for one match of `ask`. */
export function formatMatch(m: Match, query: string, tables: ClassifyTables): string[] {
  const out = [`match ${m.reading.id}${m.entry ? ` [${m.entry.at}] ${m.entry.speaker}` : ""}`];
  for (const b of m.binding.blanks) out.push(`  bound ${b.at} = ${showTerm(b.term)}`);
  m.path.frames.forEach((pf, i) => {
    const lists = pf.lists.map((l) => ` ${l.standing}${l.rank ? `#${l.rank}` : ""}`).join("");
    out.push(`  path ${i + 1} ${pf.how === "carried" ? "carried " : ""}${pf.reading.id}: ${formatFrame(pf.frame)}${lists}`);
  });
  for (const [a, b] of m.unsettled) out.push(`  unsettled ${frameName(a)} | ${frameName(b)}`);
  if (m.switches.length) out.push(`  switches ${m.switches.join(", ")}`);
  out.push(`  query gloss ${glossOf(query, tables)}`);
  if (m.entry) out.push(`  sentence gloss ${glossOf(m.entry.text, tables)}`);
  return out;
}

/** A `--window` value, checked a whole number by the spec. */
const windowOf = (value: string | undefined): number | undefined => (value === undefined ? undefined : Number(value));

function conversation(line: CommandLine<"log" | "ask">, io: CliIo): void {
  const { json } = line.flags;
  const window = windowOf(line.flags.window);
  const asked = line.command === "ask" ? line.flags : undefined;
  const as = asked?.as;
  const actionsPath = asked?.actions;
  if (actionsPath !== undefined && as === undefined) cli.refuse("--actions needs --as", io, line.command);
  if (asked?.grouped && as !== undefined) cli.refuse("--grouped asks the whole log; it takes no --as", io, line.command);
  const tables = loadDefaultTables();
  const log = conversationLog(line.args.file, tables, window);
  const plain = (e: Turn): Turn => ({ speaker: e.speaker, at: e.at, text: e.text, ...(e.witnesses ? { witnesses: e.witnesses } : {}) });
  if (line.command === "log") {
    if (json) console.log(circularJson({ turns: log.entries.map((e) => ({ ...turnJson(e), readings: e.readings })), rejected: log.rejected }));
    else for (const l of formatLog(log, tables)) console.log(l);
    return;
  }
  const query = line.args.question.trim();
  let question: Reading | undefined;
  try {
    question = readQuestion(log, query, tables)[0];
  } catch (error) {
    console.error(`query: ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`);
    process.exit(1);
  }
  if (!question) (console.error("query: holds no sentence"), process.exit(1));
  if (asked?.grouped) {
    const result = search(query, [{ id: line.args.file, log }], { tables });
    if (json) console.log(circularJson(result));
    else for (const l of formatSearch(result)) console.log(l);
    return;
  }
  const host = { lexicon: tables, switches: { widen: line.flags.widen, infer: line.flags.infer } };
  let matches: Match[];
  if (as === undefined) matches = ask(question, log, host);
  else {
    const actions = actionsPath === undefined ? undefined : actionsFile(actionsPath, tables);
    matches = askView(question, view(log, as, actions ? { actions } : {}), log, host);
  }
  if (json) console.log(circularJson(matches.map((m) => ({ ...m, entry: m.entry ? plain(m.entry) : undefined }))));
  else if (matches.length === 0) console.log("no match");
  else for (const m of matches) for (const l of [...formatMatch(m, query, tables), ...(as === undefined ? [] : viewMatchLines(m as ViewMatch))]) console.log(l);
}

/** The solver's options a solve, clashes, stands or probe command names, with its FILE and question. */
type SolveFlags = { json: boolean; possible: boolean; defaults: boolean; closed: boolean; giveUp: boolean; program?: ProgramView; case?: string; semantics?: Semantics; window?: number | undefined; as?: string | undefined; file: string; question?: string };

type SolveCommand = "solve" | "clashes" | "stands" | "probe";

/** The solver's options a solve command's line names, read from its spec (cli-args.ts). */
function solveFlags(line: CommandLine<SolveCommand>): SolveFlags {
  const base = { json: line.flags.json, possible: false, defaults: false, closed: false, giveUp: false, file: line.args.file };
  switch (line.command) {
    case "solve": {
      const { possible, defaults, closed } = line.flags;
      return { ...base, possible, defaults, closed, window: windowOf(line.flags.window), as: line.flags.as, question: line.args.question };
    }
    case "clashes":
      return { ...base, giveUp: line.flags["give-up"], window: windowOf(line.flags.window) };
    case "stands":
      return { ...base, semantics: line.flags.semantics as Semantics, window: windowOf(line.flags.window) };
    case "probe": {
      const { possible, defaults, closed, program, terms } = line.flags;
      // --terms implies --program; --program=full keeps the generic rules.
      const view: ProgramView | undefined =
        program === undefined && terms === undefined
          ? undefined
          : { ...(program === "full" ? { full: true } : {}), ...(terms === undefined ? {} : { terms: terms.split(",").map((t) => t.trim()).filter(Boolean) }) };
      return { ...base, possible, defaults, closed, ...(view ? { program: view } : {}), ...(line.flags.case === undefined ? {} : { case: line.flags.case }) };
    }
  }
}

/** The reply to a solver answer: yes, no, or cannot say spelled; *these cannot all hold* for `both`; else its English. */
export function answerReply(answer: Answer, tables: ClassifyTables): Reply | undefined {
  if (answer.verdict === "yes") return firstReply("yes", [yesDraft()], tables);
  if (answer.verdict === "no") return firstReply("no", [noDraft()], tables);
  if (answer.verdict === "unknown") return firstReply("cannotSay", [cannotSayDraft()], tables);
  if (answer.verdict === "both") return clashReply(answer.because);
  return undefined;
}

/** One line per reading id: the id, then its turn when the log has it. */
function readingLines(ids: readonly string[], log: Log, indent: string): string[] {
  const turnOf = new Map(log.entries.flatMap((e) => e.readings.map((r) => [r.id, e] as const)));
  return ids.map((id) => {
    const e = turnOf.get(id);
    return `${indent}${id}${e ? ` [${e.at}] ${e.speaker}: ${e.text}` : ""}`;
  });
}

const leftLines = (left: readonly LeftOut[]): string[] => left.map((l) => `left ${l.reading} ${l.construction}: ${l.reason}`);

/** Text for `solve`: verdict, reply, why with each deciding turn, switches, readings left out. */
export function formatAnswer(answer: Answer, log: Log, tables: ClassifyTables): string[] {
  const out = [`verdict ${answer.verdict}`];
  const reply = answerReply(answer, tables);
  if (reply) out.push(`reply ${reply.english}${reply.ageben ? ` ${reply.ageben}` : ""}`);
  if (answer.english) out.push(`english ${answer.english}`);
  if (answer.because.length && answer.verdict !== "both") out.push(`why ${whyReply(answer.because).english}`);
  out.push(...readingLines(answer.because, log, "  "));
  if (answer.switches.length) out.push(`switches ${answer.switches.join(", ")}`);
  out.push(...leftLines(answer.left));
  return out;
}

/** One line per reading id as `[at] speaker: text`, joined; the id alone when the log lacks it. */
function turnText(ids: readonly string[], log: Log): string {
  const turnOf = new Map(log.entries.flatMap((e) => e.readings.map((r) => [r.id, e] as const)));
  return ids.map((id) => {
    const e = turnOf.get(id);
    return e ? `[${e.at}] ${e.speaker}: ${e.text}` : id;
  }).join("; ");
}

/** Text for a fill question under `solve`: verdict, reply, english, each filler with why, an existence's why, switches, left. */
export function formatFillAnswer(answer: FillAnswer, log: Log, tables: ClassifyTables, asker?: string): string[] {
  const out = [`verdict ${answer.verdict}`];
  const reply = fillAnswerReply(answer, tables, asker === undefined ? undefined : { log, asker });
  if (reply) out.push(`reply ${reply.english}${reply.ageben ? ` ${reply.ageben}` : ""}`);
  if (answer.english) out.push(`english ${answer.english}`);
  for (const f of answer.fillers) out.push(`filler ${f.term.join(", ")} — why: ${turnText(f.because, log)}`);
  if (!answer.fillers.length && answer.because.length) out.push(`why ${whyReply(answer.because).english}`, ...readingLines(answer.because, log, "  "));
  if (answer.switches.length) out.push(`switches ${answer.switches.join(", ")}`);
  out.push(...leftLines(answer.left));
  return out;
}

/** Text for `stands`: each reading with its label and turn, the attacks, and the extensions. */
export function formatStands(result: StandsResult, log: Log): string[] {
  const out: string[] = [];
  if (result.refused) out.push(`refused ${result.refused}`);
  else {
    out.push(`semantics ${result.semantics}`);
    if (result.english) out.push(`english ${result.english}`);
    for (const s of result.stands) out.push(...readingLines([s.reading], log, `${s.label}${s.credulous && s.label !== "in" ? " (credulous)" : ""} `));
    for (const [a, b] of result.attacks) out.push(`attack ${a} -> ${b}`);
    for (const e of result.extensions) out.push(`extension {${e.join(", ")}}`);
  }
  out.push(...leftLines(result.left));
  return out;
}

/** Text for `clashes`: each clash's reply, atom, switches and readings; then the set to give up, when asked. */
export function formatClashes(result: { clashes: Clash[]; left: LeftOut[]; refused?: string | undefined }, log: Log, give?: GiveUpResult): string[] {
  const out: string[] = [];
  if (result.refused) out.push(`refused ${result.refused}`);
  else if (result.clashes.length === 0) out.push("no clash");
  for (const c of result.clashes) {
    out.push(`clash ${c.english}`, `  atom ${c.atom}`);
    if (c.switches.length) out.push(`  switches ${c.switches.join(", ")}`);
    out.push(...readingLines(c.readings, log, "  "));
  }
  if (give) {
    if (give.refused) out.push(`give up refused ${give.refused}`);
    else out.push(`give up ${giveUpReply(give.giveUp).english}`, ...readingLines(give.giveUp, log, "  "));
  }
  out.push(...leftLines(result.left));
  return out;
}

async function solveCommand(line: CommandLine<SolveCommand>): Promise<void> {
  const { command } = line;
  const flags = solveFlags(line);
  if (command === "probe") return probeCommand(flags);
  const tables = loadDefaultTables();
  const log = conversationLog(flags.file, tables, flags.window);
  const options: SolveOptions = { lexicon: tables, defaults: flags.defaults, closedWorld: flags.closed };
  if (command === "stands") {
    const result = await stands(log, { ...options, semantics: flags.semantics });
    if (flags.json) console.log(JSON.stringify(result, null, 2));
    else for (const l of formatStands(result, log)) console.log(l);
    if (result.refused) process.exitCode = 1;
    return;
  }
  if (command === "clashes") {
    const result = await clashes(log, options);
    const give = flags.giveUp ? await giveUp(log, options) : undefined;
    if (flags.json) console.log(JSON.stringify({ ...result, ...(give ? { giveUp: give } : {}) }, null, 2));
    else for (const l of formatClashes(result, log, give)) console.log(l);
    if (result.refused) process.exitCode = 1;
    return;
  }
  const query = flags.question!.trim();
  let question: ReturnType<typeof wholeQuestion>;
  try {
    question = wholeQuestion(readQuestion(log, query, tables));
  } catch (error) {
    console.error(`query: ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`);
    process.exit(1);
  }
  if (!question || question === "several") (console.error(`query: ${question ? SEVERAL : "holds no sentence"}`), process.exit(1));
  // Who asks: the question's *I* is that speaker's, as a probe's question has the speaker of the line before it.
  const asker = flags.as ?? log.entries.at(-1)?.speaker;
  const asked: SolveOptions = { ...options, ...(asker === undefined ? {} : { asker }) };
  if (isFillAsk(question)) {
    const filled = await fill(log, question, { ...asked, possible: flags.possible });
    const reply = fillAnswerReply(filled, tables, asker === undefined ? undefined : { log, asker });
    if (flags.json) console.log(JSON.stringify({ ...filled, fillers: filled.fillers.map(({ person: _, ...f }) => f), reply }, null, 2));
    else for (const l of formatFillAnswer(filled, log, tables, asker)) console.log(l);
    if (filled.verdict === "refused") process.exitCode = 1;
    return;
  }
  const answer = await (flags.possible ? couldBe : follows)(log, question, asked);
  if (flags.json) console.log(JSON.stringify({ ...answer, reply: answerReply(answer, tables) }, null, 2));
  else for (const l of formatAnswer(answer, log, tables)) console.log(l);
  if (answer.verdict === "refused") process.exitCode = 1;
}

/**
 * `probe`: each case of the FILE run on its own, every case printed. Exits 1 when a case crashed (its `error`), the FILE
 * is unreadable, or --case names no case.
 */
async function probeCommand(flags: SolveFlags): Promise<void> {
  let text: string;
  try {
    text = readFileSync(flags.file, "utf8");
  } catch (error) {
    console.error(`${flags.file}: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
  const tables = loadDefaultTables();
  const options: SolveOptions = { lexicon: tables, defaults: flags.defaults, closedWorld: flags.closed };
  const cases = parseProbe(text, flags.possible);
  // --case N is the 1-based index among the file's cases; otherwise the case whose label is exactly LABEL.
  const chosen = flags.case === undefined ? undefined : /^\d+$/.test(flags.case) ? Number(flags.case) - 1 : cases.findIndex((c) => c.label === flags.case);
  if (chosen !== undefined && !cases[chosen]) (console.error(`--case ${flags.case}: no such case (the file has ${cases.length})`), process.exit(1));
  for (const [i, c] of cases.entries()) {
    if (chosen !== undefined && i !== chosen) continue;
    const result = await runProbeCase(c, tables, options, flags.program);
    console.log(flags.json ? probeJson(result) : formatProbe(result, i).join("\n"));
    if (result.error !== undefined) process.exitCode = 1;
  }
}

/** The CLI on its arguments; the tests call it in-process with their own. */
export async function main(raw: string[] = process.argv.slice(2), io: CliIo = {}): Promise<void> {
  const line = cli.parse(raw, io);
  switch (line.command) {
    case "log":
    case "ask":
      return conversation(line, io);
    case "view":
      return viewCommand(line);
    case "solve":
    case "clashes":
    case "stands":
    case "probe":
      return solveCommand(line);
  }
  const { json, file } = line.flags;
  const args = line.args.text;
  const readStdin = args.includes("-") || (!file && args.length === 0 && !process.stdin.isTTY);
  const inputs = [
    ...args.filter((a) => a !== "-"),
    ...(file ? readFileSync(file, "utf8").split("\n") : []),
    ...(readStdin ? readFileSync(0, "utf8").split("\n") : []),
  ]
    .map((t) => t.trim())
    .filter(Boolean);
  if (inputs.length === 0) cli.refuse("give at least one Ageben input, --file PATH, or - to read them from stdin", io);
  const tables = loadDefaultTables();
  let failed = false;
  const results = inputs.map((input) => {
    try {
      return { input, readings: readText(input, tables), error: undefined };
    } catch (error) {
      if (!isParseRejection(error)) throw error;
      failed = true;
      return { input, readings: undefined, error: error.message };
    }
  });
  if (json) {
    const objs = results.map((r) => (r.readings ? { input: r.input, readings: JSON.parse(readingsJson(r.readings)) } : r));
    console.log(JSON.stringify(objs.length === 1 ? objs[0] : objs, null, 2));
  } else {
    for (const r of results) {
      console.log(r.input);
      console.log(!r.readings ? `  ERROR ${r.error}` : formatReadings(r.readings).map((l) => `  ${l}`).join("\n"));
    }
  }
  if (failed) process.exit(1);
}

if (/^(reading\.mjs|cli\.bundle\.mjs)$/.test(basename(process.argv[1] ?? ""))) await main();
