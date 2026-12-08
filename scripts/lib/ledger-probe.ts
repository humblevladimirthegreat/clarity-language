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
 * Any clause but `agent` may be limited to one agent type, as `worker: bash /engine-diff/`.
 */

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
