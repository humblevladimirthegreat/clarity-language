/**
 * The **Probe:** field of an optimization-ledger entry (`optimizations.md#ledger-entries`): a
 * short test of whether a run could have exercised the entry. It is one or more clauses, each in
 * backticks, joined by ` or `; the probe matches when any clause does:
 *
 *   `agent <type>`          a transcript of that agent type ran
 *   `hook <name>`           that hook fired
 *   `bash /<regex>/[i]`     a Bash call's command matches
 *   `read <glob>`           a Read, `cat` or `sed -n` of a matching repo-relative path
 *   `edit <glob>`           an Edit or Write of a matching repo-relative path
 *   `report /<regex>/[i]`   a phase report line matches
 *
 * Any clause but `agent` may be limited to one agent type, as `worker: bash /engine-diff/`; a
 * limited clause matches only evidence of that agent type. A phase session's type is `phase-owner` (an old
 * run's conductor too), and phase reports are its, so a limited `report` clause matches only as
 * `phase-owner: report /…/`.
 *
 * `storyEvidence` gathers a story's evidence (`optimization-ledger -- --triage`), and `matchProbe`
 * runs a probe over it.
 */
import fs from "node:fs";
import path from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { clipTo } from "./build-output.ts";
import { PHASE_OWNER } from "./full-runs-line.ts";
import { hookFiresIn, type Analysis } from "./token-report-parse.ts";
import type { StoryRun } from "./token-report-story.ts";

/** The clause kinds, in the order the grammar lists them. */
export const PROBE_KINDS = ["agent", "hook", "bash", "read", "edit", "report"] as const;
export type ProbeKind = (typeof PROBE_KINDS)[number];

/** One clause: its text as written (inside the backticks), its agent limit, and its argument. */
export type ProbeClause =
  | { kind: "agent"; text: string; agentType: null; type: string }
  | { kind: "hook"; text: string; agentType: string | null; name: string }
  | { kind: "bash" | "report"; text: string; agentType: string | null; regex: RegExp }
  | { kind: "read" | "edit"; text: string; agentType: string | null; glob: string };

/** A parsed probe: the field's text and its clauses, any of which matches. */
export interface Probe {
  text: string;
  clauses: ProbeClause[];
}

/** What a story's run left behind, for `matchProbe`: paths are repo-relative. */
export type ProbeEvidence = {
  agentTypes: string[];
  hooks: { hook: string; agentType: string | null }[];
  bash: { command: string; agentType: string }[];
  reads: { path: string; agentType: string }[];
  edits: { path: string; agentType: string }[];
  reportLines: string[];
  /** The story's sessions with no transcript on this machine (`StoryRun.missing`); absent when none is known missing. */
  missing?: string[];
  /** How many sessions the story resolved to on this machine (`StoryRun.sessions`); absent when not known. */
  sessions?: number;
};

const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const CLAUSE = /^(?:([a-z][a-z0-9-]*):\s+)?([a-z]+)(?:\s+(.*))?$/;
const REGEX_ARG = /^\/(.+)\/(i?)$/;

/** One clause, or the problem with it. */
function parseClause(text: string): ProbeClause | string {
  const m = CLAUSE.exec(text);
  if (!m) return `\`${text}\` is not \`[<agent type>: ]<kind> <argument>\``;
  const agentType = m[1] ?? null;
  const kind = m[2]!;
  const arg = (m[3] ?? "").trim();
  if (!(PROBE_KINDS as readonly string[]).includes(kind)) return `\`${text}\`: unknown kind \`${kind}\` (known: ${PROBE_KINDS.join(", ")})`;
  switch (kind) {
    case "agent":
      if (agentType) return `\`${text}\`: an \`agent\` clause takes no agent limit`;
      if (!NAME.test(arg)) return `\`${text}\`: \`agent\` needs one agent type`;
      return { kind, text, agentType: null, type: arg };
    case "hook":
      if (!NAME.test(arg)) return `\`${text}\`: \`hook\` needs one hook name`;
      return { kind, text, agentType, name: arg };
    case "bash":
    case "report": {
      const r = REGEX_ARG.exec(arg);
      if (!r) return `\`${text}\`: \`${kind}\` needs \`/<regex>/\` or \`/<regex>/i\``;
      try {
        return { kind, text, agentType, regex: new RegExp(r[1]!, r[2]) };
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        return `\`${text}\`: the regex does not compile (${(error as Error).message})`;
      }
    }
    default:
      if (!arg) return `\`${text}\`: \`${kind}\` needs a glob`;
      return { kind: kind as "read" | "edit", text, agentType, glob: arg };
  }
}

/**
 * Parses a **Probe:** field: one or more clauses in backticks joined by ` or `. Returns the probe,
 * or a message saying what is malformed.
 */
export function parseProbe(text: string): Probe | string {
  const source = text.trim();
  if (!source) return "the probe is empty";
  const clauses: ProbeClause[] = [];
  let rest = source;
  for (;;) {
    if (!rest.startsWith("`")) return `text outside backticks: \`${rest}\``;
    const close = rest.indexOf("`", 1);
    if (close < 0) return `an unclosed backtick: ${rest}`;
    const inner = rest.slice(1, close).trim();
    if (!inner) return "an empty clause";
    const clause = parseClause(inner);
    if (typeof clause === "string") return clause;
    clauses.push(clause);
    rest = rest.slice(close + 1);
    if (!rest) break;
    const joiner = /^ or (?=`)/.exec(rest);
    if (!joiner) return `text outside backticks: \`${rest.trim()}\` (join clauses with \` or \`)`;
    rest = rest.slice(joiner[0].length);
  }
  return { text: source, clauses };
}

// ── Matching ──

/** The width an evidence line is clipped to. */
const EVIDENCE_WIDTH = 200;

/** Whether a clause's agent limit lets evidence of `agentType` through. */
const allows = (clause: ProbeClause, agentType: string | null) => clause.agentType === null || clause.agentType === agentType;

/** The evidence lines one clause matches, in evidence order. */
function clauseLines(clause: ProbeClause, evidence: ProbeEvidence): string[] {
  const by = (agentType: string | null) => (agentType ? ` (${agentType})` : "");
  switch (clause.kind) {
    case "agent":
      return evidence.agentTypes.includes(clause.type) ? [`agent ${clause.type}`] : [];
    case "hook":
      return evidence.hooks.filter((h) => h.hook === clause.name && allows(clause, h.agentType)).map((h) => `hook ${h.hook}${by(h.agentType)}`);
    case "bash":
      return evidence.bash.filter((b) => allows(clause, b.agentType) && clause.regex.test(b.command)).map((b) => `bash${by(b.agentType)}: ${b.command}`);
    case "read":
    case "edit": {
      const rows = clause.kind === "read" ? evidence.reads : evidence.edits;
      return rows.filter((r) => allows(clause, r.agentType) && path.matchesGlob(r.path, clause.glob)).map((r) => `${clause.kind}${by(r.agentType)}: ${r.path}`);
    }
    case "report":
      return allows(clause, PHASE_OWNER) ? evidence.reportLines.filter((l) => clause.regex.test(l)).map((l) => `report: ${l.trim()}`) : [];
  }
}

/**
 * The evidence lines a probe matched, each once (with `(×N)` when it matched more than once),
 * clipped; empty when no clause matched.
 */
export function matchProbe(probe: Probe, evidence: ProbeEvidence): string[] {
  const counts = new Map<string, number>();
  for (const clause of probe.clauses) {
    for (const line of clauseLines(clause, evidence)) counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  return [...counts].map(([line, n]) => clipTo(line.replace(/\s+/g, " "), EVIDENCE_WIDTH) + (n > 1 ? ` (×${n})` : ""));
}

// ── A story's evidence ──

/** A Bash command's words and operators, quotes removed; a redirect is one token. */
const SHELL_TOKEN = /\d*>>?&?\d*|\d*<<?-?|&&|\|\||[|;&]|'[^']*'|"(?:[^"\\]|\\.)*"|[^\s'"|;&<>]+/g;
const OPERATOR = /^(?:&&|\|\||[|;&])$/;
const REDIRECT = /^\d*(?:>>?&?\d*|<<?-?)$/;
const unquote = (token: string) => (/^(['"]).*\1$/s.test(token) ? token.slice(1, -1) : token);

/**
 * The simple commands of a Bash command, split at `&&`, `||`, `|`, `;` and `&`: each one's words in
 * order, quotes removed, without its redirects and their targets.
 */
export function bashSimpleCommands(command: string): string[][] {
  const segments: string[][] = [[]];
  for (const token of command.match(SHELL_TOKEN) ?? []) {
    if (OPERATOR.test(token)) segments.push([]);
    else segments.at(-1)!.push(token);
  }
  return segments.map((segment) => {
    const words: string[] = [];
    for (let i = 0; i < segment.length; i++) {
      if (REDIRECT.test(segment[i]!)) {
        if (!/&\d+$/.test(segment[i]!)) i++;
        continue;
      }
      words.push(unquote(segment[i]!));
    }
    return words;
  });
}

/** The file operands of a `sed -n` (its arguments after the script or the `-e` scripts); none for another command, or a `sed -i`. */
export function sedPrintPaths(words: string[]): string[] {
  const [head, ...args] = words;
  // `-n` may share its word with other flags (`-nE`); a flag word with `i` is an in-place edit.
  if (head !== "sed" || !args.some((a) => /^-[A-Za-z]*n[A-Za-z]*$/.test(a)) || args.some((a) => /^-\w*i/.test(a))) return [];
  const operands = args.filter((a) => !a.startsWith("-"));
  return args.includes("-e") ? operands.slice(args.filter((a) => a === "-e").length) : operands.slice(1);
}

/** A heredoc with its body: the redirect, the rest of its line, the body, and the closing word on its own line. */
const HEREDOC = /<<-?[ \t]*(['"]?)([A-Za-z_]\w*)\1([^\n]*)\n(?:[\s\S]*?\n)?[ \t]*\2(?=\n|$)/g;

/** A Bash command for `bashSimpleCommands`: heredoc bodies dropped (they are text, not operands), continued lines joined, and each line break a `;`. */
export const oneLine = (command: string): string => command.replace(HEREDOC, "$3").replace(/\\\n/g, " ").replace(/\n/g, " ; ");

/** The paths a Bash command reads with `cat` or `sed -n`, as written; a heredoc's body is text, not a read. */
export function bashReadPaths(command: string): string[] {
  const paths: string[] = [];
  for (const words of bashSimpleCommands(oneLine(command))) {
    const [head, ...args] = words;
    if (head === "cat") paths.push(...args.filter((a) => !a.startsWith("-")));
    else paths.push(...sedPrintPaths(words));
  }
  return paths.filter(Boolean);
}

/** A path as the probes see it: relative to the checkout it was in (the main one, or a run or unit worktree under it). */
export function repoPath(file: string, mainRoot: string): string {
  if (!path.isAbsolute(file)) return file.replace(/^(?:\.\/)+/, "");
  const rel = path.relative(mainRoot, file);
  if (rel.startsWith("..") || path.isAbsolute(rel)) return file;
  return rel.replace(/^(?:\.claude|tmp)\/worktrees\/[^/]+\//, "");
}

/**
 * Story `run`'s evidence for `matchProbe`: the agent types of its sessions (a main session's is
 * its role) and subagents, the hook fires of its sessions from each log of `hookLogs` (by default the
 * main checkout's `tmp/state/hook-fires.jsonl`; `hookFireLogs` adds a run worktree's), each Bash
 * command, each Read, `cat` or `sed -n` path, each Edit or Write path, and each non-blank line of
 * its phase reports.
 */
export function storyEvidence(run: StoryRun, analyses: Analysis[], mainRoot: string, hookLogs: string[] = [path.join(mainRoot, tmpRel("state", "hook-fires.jsonl"))]): ProbeEvidence {
  const roleOf = new Map(run.sessions.map((s) => [s.id, s.role]));
  const evidence: ProbeEvidence = { agentTypes: [], hooks: [], bash: [], reads: [], edits: [], reportLines: [] };
  for (const a of analyses) {
    const agentType = a.sub ? a.type || "unknown" : (roleOf.get(a.session) ?? "unknown");
    if (!evidence.agentTypes.includes(agentType)) evidence.agentTypes.push(agentType);
    for (const call of a.toolCalls) {
      const file = typeof call.input.file_path === "string" ? call.input.file_path : "";
      if (call.name === "Bash" && typeof call.input.command === "string") {
        evidence.bash.push({ command: call.input.command, agentType });
        for (const p of bashReadPaths(call.input.command)) evidence.reads.push({ path: repoPath(p, mainRoot), agentType });
      } else if (call.name === "Read" && file) evidence.reads.push({ path: repoPath(file, mainRoot), agentType });
      else if ((call.name === "Edit" || call.name === "Write" || call.name === "NotebookEdit") && file) evidence.edits.push({ path: repoPath(file, mainRoot), agentType });
    }
  }
  const sessions = run.sessions.map((s) => s.id);
  if (sessions.length) {
    for (const f of hookFiresIn(hookLogs, sessions)) {
      evidence.hooks.push({ hook: f.hook, agentType: f.agentType || (f.agent ? null : (roleOf.get(f.session) ?? null)) });
    }
  }
  for (const report of run.reports) {
    if (!fs.existsSync(report)) continue;
    evidence.reportLines.push(...fs.readFileSync(report, "utf8").split("\n").filter((l) => l.trim()));
  }
  return evidence;
}
