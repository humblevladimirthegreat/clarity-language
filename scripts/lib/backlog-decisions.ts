/**
 * Open decisions in Markdown (docs/meta/procedures/conducting.md#open-decisions): the decisions a write-up holds, each
 * with its **Recommendation:** and confidence, and the user's answer written back into a story body or an epic.
 */

/** A confidence as a write-up states it, after **Recommendation:**. */
export type Confidence = "high" | "medium" | "low";

/** One decision read from a write-up, before any answer. */
export interface DecisionInput {
  /** 1-based, in the order the write-up lists them. */
  n: number;
  /** The decision's Markdown as written, without its `1. ` number; later lines keep their indent. */
  text: string;
  recommendation: string | null;
  confidence: Confidence | null;
}

/** What `withAnswer` writes. */
export interface AnswerInput {
  /** The decision answered; its first line finds it in the file, and its whole text is written when the file lacks it. */
  decision: Pick<DecisionInput, "n" | "text">;
  answer: string;
  /** The day, `YYYY-MM-DD`. */
  date: string;
  /** For an epic, the target its **Status:** clause names; null for a story body. */
  epic: string | null;
}

const ITEM = /^(\d+)\.\s+(.*)$/;

/** Whether a section's content is empty or *none*, read the way `hasOpenDecision` in backlog.ts reads it. */
function isNone(content: string): boolean {
  const text = content.replace(/[*_.]/g, " ").trim().toLowerCase();
  return text === "" || text === "none";
}

/**
 * The recommendation and confidence an item states: its **Recommendation:** paragraph, up to a blank line, a list item
 * or a bold or italic lead. The confidence is read from `**Recommendation (high):**` or a leading `(high)` or `**(high)**`.
 */
function recommendationOf(lines: string[]): Pick<DecisionInput, "recommendation" | "confidence"> {
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i]!.match(/\*\*Recommendation(?:\s*\((high|medium|low)\))?:?\*\*:?\s*(.*)$/i);
    if (!m) continue;
    const parts = [m[2]!];
    for (let j = i + 1; j < lines.length; j++) {
      const l = lines[j]!.trim();
      if (!l || /^(?:\*\*|\*[^\s*]|[-*]\s|\d+\.\s)/.test(l)) break;
      parts.push(l);
    }
    let rest = parts.join(" ").trim();
    let confidence = (m[1]?.toLowerCase() ?? null) as Confidence | null;
    const lead = rest.match(/^(?:\*\*\((high|medium|low)\)\*\*|\((high|medium|low)\))\s*/i);
    if (lead) {
      confidence ??= (lead[1] ?? lead[2])!.toLowerCase() as Confidence;
      rest = rest.slice(lead[0].length).trim();
    }
    return { recommendation: rest || null, confidence };
  }
  return { recommendation: null, confidence: null };
}

/**
 * The decisions of an **Open decisions** section's content: one per numbered item at column 0 (`1.`, `2.` …), each
 * running to the next item or the end, with its recommendation and confidence; text before the first item is left out.
 * With no numbered item, the whole text as one decision, so that a blocker written as prose still parks; none for an
 * empty section or one that says *none*.
 */
export function parseDecisions(section: string): DecisionInput[] {
  const lines = section.split("\n");
  const starts = lines.flatMap((l, i) => (ITEM.test(l) ? [i] : []));
  if (!starts.length) {
    if (isNone(section)) return [];
    const text = section.trim();
    return [{ n: 1, text, ...recommendationOf(text.split("\n")) }];
  }
  return starts.map((start, k) => {
    const item = lines.slice(start, starts[k + 1] ?? lines.length);
    item[0] = item[0]!.match(ITEM)![2]!;
    while (item.length > 1 && item[item.length - 1]!.trim() === "") item.pop();
    return { n: k + 1, text: item.join("\n").trimEnd(), ...recommendationOf(item) };
  });
}

/** An **Open decisions** section: its head line, where its content starts and ends, and whether it is a bold lead. */
interface Section {
  head: number;
  end: number;
  lead: RegExpMatchArray | null;
}

/** The file's **Open decisions** sections, a heading's running to the next heading and a lead's also to the next bold lead. */
function sections(lines: string[]): Section[] {
  const out: Section[] = [];
  for (let i = 0; i < lines.length; i++) {
    const heading = /^#+\s+Open decisions\s*$/i.test(lines[i]!);
    const lead = lines[i]!.match(/^(\*\*Open decisions:?\*\*:?)\s*(.*)$/i);
    if (!heading && !lead) continue;
    let end = i + 1;
    while (end < lines.length && !/^#+\s/.test(lines[end]!) && !(lead && /^\*\*[^*]+:?\*\*/.test(lines[end]!))) end++;
    out.push({ head: i, end, lead });
  }
  return out;
}

const firstLine = (text: string): string => text.split("\n")[0]!.trim();

/** The line range `[start, end)` of the decision whose first line is `first`, in one of the sections; null when absent. */
function findItem(lines: string[], first: string): { start: number; end: number } | null {
  for (const s of sections(lines)) {
    for (let i = s.head + 1; i < s.end; i++) {
      const m = lines[i]!.match(ITEM);
      if (!m || m[2]!.trim() !== first) continue;
      let end = i + 1;
      while (end < s.end && !ITEM.test(lines[end]!)) end++;
      return { start: i, end };
    }
  }
  return null;
}

/** Whether the file holds the decision, found by its first line, with a **User decision** line before the next decision. */
export function hasAnswer(text: string, decision: Pick<DecisionInput, "text">): boolean {
  const lines = text.split("\n");
  const item = findItem(lines, firstLine(decision.text));
  return !!item && lines.slice(item.start + 1, item.end).some((l) => /^\s*\*\*User decision/.test(l));
}

/** The answer's line under a decision, indented to sit inside its list item. */
const answerLine = (date: string, answer: string): string => `   **User decision (${date}):** ${answer.trim()}`;

/** The decision's Markdown with its number, and its answer line after a blank line. */
const answeredItem = (input: AnswerInput): string[] => [
  ...`${input.decision.n}. ${input.decision.text.trim()}`.split("\n"),
  "",
  answerLine(input.date, input.answer),
];

/** The lines with the decision and its answer added under **Open decisions**, made at the end when missing. */
function withItemAnswer(lines: string[], input: AnswerInput): string[] {
  const item = findItem(lines, firstLine(input.decision.text));
  if (item) {
    let last = item.end;
    while (last > item.start + 1 && lines[last - 1]!.trim() === "") last--;
    const after = lines.slice(item.end);
    return [...lines.slice(0, last), "", answerLine(input.date, input.answer), ...(after.length ? ["", ...after] : [""])];
  }
  const added = answeredItem(input);
  const section = sections(lines)[0];
  if (!section) {
    const kept = lines.join("\n").replace(/\s+$/, "");
    return [...(kept ? [...kept.split("\n"), ""] : []), "## Open decisions", "", ...added, ""];
  }
  const { head, end, lead } = section;
  const content = [lead?.[2] ?? "", ...lines.slice(head + 1, end)].join("\n");
  const after = lines.slice(end);
  const tail = after.length ? ["", ...after] : [""];
  if (isNone(content)) return [...lines.slice(0, head), lead ? lead[1]! : lines[head]!, "", ...added, ...tail];
  let last = end;
  while (last > head + 1 && lines[last - 1]!.trim() === "") last--;
  return [...lines.slice(0, last), "", ...added, ...tail];
}

/** An epic's **Status:** clause for the answer. */
const statusClause = (input: AnswerInput, target: string): string => {
  const answer = input.answer.trim();
  const end = /[.!?]$/.test(answer) ? "" : ".";
  return `User decision (${input.date}), ${target}, decision ${input.decision.n}: ${answer}${end}`;
};

/** The lines with the clause at the end of the **Status:** line, unless it is there already; unchanged with no such line. */
function withStatusClause(lines: string[], clause: string): string[] {
  const i = lines.findIndex((l) => /^\*\*Status:\*\*/.test(l));
  if (i < 0 || lines[i]!.includes(clause)) return lines;
  const line = lines[i]!.trimEnd();
  const out = [...lines];
  out[i] = `${line}${/[.!?]$/.test(line) ? "" : "."} ${clause}`;
  return out;
}

/**
 * The file's text with the user's answer to one decision: a `**User decision (date):**` line under the decision in its
 * **Open decisions** section, after the decision's Markdown is added when the file lacks it (in a `## Open decisions`
 * section made at the end when there is none); for an epic, also a clause at the end of its **Status:** line. Each part
 * is written only when missing, so the function run on its own output changes nothing.
 */
export function withAnswer(text: string, input: AnswerInput): string {
  let lines = text.split("\n");
  if (!hasAnswer(text, input.decision)) lines = withItemAnswer(lines, input);
  if (input.epic !== null) lines = withStatusClause(lines, statusClause(input, input.epic));
  return lines.join("\n");
}
