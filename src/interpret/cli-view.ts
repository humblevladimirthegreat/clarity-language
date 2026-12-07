/** The `reading` CLI's party views: `view`, and what `ask --as` prints for each match (view.ts). */
import { readFileSync } from "node:fs";

import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/index.js";
import { readActions, type ActionRecord } from "./actions.js";
import { buildLog, readQuestion, type Log } from "./log.js";
import { parseProbe, type ProbeCase } from "./probe.js";
import type { Reading } from "./types.js";
import { askView, view as partyView, type PartyEvidence, type View, type ViewMatch } from "./view.js";

/** A view match, with the turns of antecedents outside the view when the view marks them. */
type Marked = ViewMatch & { unseen?: number[] };

const firstLine = (error: unknown): string => (error instanceof Error ? error.message : String(error)).split("\n")[0]!;

/** A party's evidence as text: `own`, `MEMORY`, `REPORTED from azozon #2`. */
export function evidenceText(e: PartyEvidence): string {
  if (e.kind === "own") return "own";
  return `${e.channel}${e.source ? ` from ${e.source}` : ""}${e.hand === undefined ? "" : ` #${e.hand}`}`;
}

/** The view-only lines of one match: its access, its evidence, and any unseen antecedent turns. */
export function viewMatchLines(m: Marked, indent = "  "): string[] {
  const out = [`${indent}access ${m.access} from ${m.from}`, `${indent}evidence ${evidenceText(m.evidence)}`];
  if (m.unseen?.length) out.push(`${indent}unseen ${m.unseen.join(" ")}`);
  return out;
}

/** One match as JSON: its reading, turn, access, evidence, and `unseen` when set. */
const matchJson = (m: Marked) => ({
  reading: m.reading.id,
  turn: m.turn,
  access: m.access,
  from: m.from,
  evidence: m.evidence,
  ...(m.unseen?.length ? { unseen: m.unseen } : {}),
});

/** The records of an action-description file (actions.ts), or exit 1 when it cannot be read. */
export function actionsFile(file: string, tables: ClassifyTables): ActionRecord[] {
  try {
    return readActions(readFileSync(file, "utf8"), tables);
  } catch (error) {
    console.error(`--actions ${file}: ${firstLine(error)}`);
    process.exit(1);
  }
}

/** One line per turn the party has: `[turn] access from speaker: text`, a `told` entry's reading id after the access. */
export function formatView(v: View, log: Log, indent = "  "): string[] {
  return v.entries.map((e) => {
    const entry = log.entries[e.turn]!;
    return `${indent}[${e.turn}] ${e.access}${e.reading ? ` ${e.reading.id}` : ""} from ${e.from}: ${entry.text}`;
  });
}

type CaseResult = {
  label: string;
  line: number;
  rejected: { line: number; text: string; error: string }[];
  parties: {
    party: string;
    entries: { turn: number; access: string; from: string; reading?: string }[];
    questions: { text: string; line: number; matches?: ReturnType<typeof matchJson>[]; error?: string }[];
  }[];
};

/** One case for `view`: its log, then each party's accessed turns and the answers to its questions over that view. */
function viewCase(c: ProbeCase, parties: string[], tables: ClassifyTables, actions: ActionRecord[] | undefined): { result: CaseResult; text: string[] } {
  const log = buildLog(c.turns.map(({ speaker, at, text, witnesses }) => ({ speaker, at, text, ...(witnesses ? { witnesses } : {}) })), tables);
  const result: CaseResult = { label: c.label, line: c.line, rejected: log.rejected.map((r) => ({ line: c.turns[r.at]!.line, text: r.text, error: r.error.split("\n")[0]! })), parties: [] };
  const text: string[] = result.rejected.map((x) => `skipped line ${x.line}: ${x.text}: ${x.error}`);
  const questions = c.questions.map((q): { q: ProbeCase["questions"][number]; question?: Reading; error?: string } => {
    try {
      const question = readQuestion(log, q.text, tables)[0];
      return question ? { q, question } : { q, error: "holds no sentence" };
    } catch (error) {
      return { q, error: firstLine(error) };
    }
  });
  for (const party of parties) {
    const v = partyView(log, party, actions ? { actions } : {});
    const answers = questions.map(({ q, question, error }) => {
      if (!question) return { text: q.text, line: q.line, error: error! };
      try {
        return { text: q.text, line: q.line, matches: (askView(question, v, log, { lexicon: tables }) as Marked[]).map(matchJson) };
      } catch (e) {
        return { text: q.text, line: q.line, error: firstLine(e) };
      }
    });
    result.parties.push({ party, entries: v.entries.map((e) => ({ turn: e.turn, access: e.access, from: e.from, ...(e.reading ? { reading: e.reading.id } : {}) })), questions: answers });
    text.push(`party ${party}`, ...formatView(v, log));
    if (!v.entries.length) text.push("  no turns");
    for (const a of answers) {
      text.push(`  ? ${a.text}`);
      if (a.error) text.push(`    error ${a.error}`);
      else if (!a.matches!.length) text.push("    no match");
      for (const m of a.matches ?? []) {
        text.push(`    match ${m.reading} [${m.turn}] ${m.access} from ${m.from}, evidence ${evidenceText(m.evidence)}${m.unseen ? `, unseen ${m.unseen.join(" ")}` : ""}`);
      }
    }
  }
  return { result, text };
}

/** `view [--json] [--case N|LABEL] [--actions FILE] FILE PARTY…`: FILE read as `probe` reads it. */
export function viewCommand(raw: string[], usage: string): void {
  let json = false;
  let chosenCase: string | undefined;
  let actionsPath: string | undefined;
  const args: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const arg = raw[i]!;
    if (arg === "--json") json = true;
    else if (arg === "--case" || arg.startsWith("--case=")) {
      chosenCase = arg === "--case" ? raw[++i] : arg.slice("--case=".length);
      if (!chosenCase) (console.error(`--case needs a number or a label\n${usage}`), process.exit(1));
    } else if (arg === "--actions") {
      actionsPath = raw[++i];
      if (!actionsPath) (console.error(`--actions needs a file\n${usage}`), process.exit(1));
    } else if (arg.startsWith("--")) (console.error(`unknown flag ${arg}\n${usage}`), process.exit(1));
    else args.push(arg);
  }
  if (args.length < 2) (console.error(usage), process.exit(1));
  const [file, ...parties] = args as [string, ...string[]];
  let cases: ProbeCase[];
  try {
    cases = parseProbe(readFileSync(file, "utf8"));
  } catch (error) {
    console.error(`${file}: ${firstLine(error)}`);
    process.exit(1);
  }
  const tables = loadDefaultTables();
  const actions = actionsPath === undefined ? undefined : actionsFile(actionsPath, tables);
  const chosen = chosenCase === undefined ? undefined : /^\d+$/.test(chosenCase) ? Number(chosenCase) - 1 : cases.findIndex((c) => c.label === chosenCase);
  if (chosen !== undefined && !cases[chosen]) (console.error(`--case ${chosenCase}: no such case (the file has ${cases.length})`), process.exit(1));
  for (const [i, c] of cases.entries()) {
    if (chosen !== undefined && i !== chosen) continue;
    const { result, text } = viewCase(c, parties, tables, actions);
    console.log(json ? JSON.stringify(result) : [`=== ${c.label || `case ${i + 1}`} (line ${c.line})`, ...text].join("\n"));
  }
}
