/**
 * Open decisions in Markdown (docs/meta/procedures/conducting.md#open-decisions): the one shape of an **Open
 * decisions** section, read into decisions and checked for each way it departs from the shape, and the user's answer
 * written back into a story body or an epic.
 */

/** A confidence as a write-up states it, in `**Recommendation (high):**`. */
export type Confidence = "high" | "medium" | "low";

/**
 * The decision classes of conducting.md#decision-classes, each with the bold names of the tests that put a decision in
 * it; blocking also holds the two tests only conducting.md#audited-runs names. A decision's **Class:** line names one
 * class and, for a blocking decision, one of its tests. A test checks this against the bold leads of both sections.
 */
export const DECISION_CLASSES = {
  blocking: ["Language goals", "Contradiction", "Maintainability", "Weaker checks", "Process", "Public surface", "Spending", "Scope", "Language identity", "Overriding the user"],
  "review later": ["New learning", "Meanings", "Names", "Band"],
  autonomous: ["Combining readings", "Lexicon detail", "Following the grammar", "Writing", "Code shape", "Stated by an owner", "Pages and tools in line", "General fix or case by case"],
} as const satisfies Record<string, readonly string[]>;

export type DecisionClass = keyof typeof DECISION_CLASSES;

/** The test whose decisions write **Settled by owner:** in place of options. */
const BY_OWNER = "Stated by an owner";

/** One decision read from a write-up, as a park holds it. */
export interface DecisionInput {
  /** 1-based, in the order the write-up lists them. */
  n: number;
  /** The decision's Markdown as written, without its `1. ` number; later lines keep their indent. */
  text: string;
  recommendation: string | null;
  confidence: Confidence | null;
}

/** One lettered option, `(a)` …, of a decision: its letter and its text, continuation lines joined. */
export interface DecisionOption {
  letter: string;
  text: string;
}

/** A decision as a file holds it: what a park holds, its title, its options and its answer, if any. */
export interface FileDecision extends DecisionInput {
  /** The bold lead of its first line, without a closing `.` or `:`; null when it has none. */
  title: string | null;
  options: DecisionOption[];
  /** Its one `**User decision (date):**` line; null while it is open. */
  answer: { date: string; text: string } | null;
}

/** One way a section departs from the shape: the decision it is in (null for the section as a whole) and what is wrong. */
export interface Departure {
  item: number | null;
  reason: string;
}

/** What `withAnswer` writes. */
export interface AnswerInput {
  /** The decision answered; its title finds it in the file, and its whole text is written when the file lacks it. */
  decision: Pick<DecisionInput, "n" | "text">;
  answer: string;
  /** The day, `YYYY-MM-DD`. */
  date: string;
  /** For an epic, the target its **Status:** clause names; null for a story body. */
  epic: string | null;
}

const ITEM = /^(\d+)\.\s+(.*)$/;
const HEADING = /^(#+)\s/;
const HEAD = /^(#+)\s+Open decisions\s*$/i;
const LEAD = /^(\*\*Open decisions:?\*\*:?)\s*(.*)$/i;
/** An anchor or a comment line, which a section may hold anywhere. */
const ANCHOR = /^\s*(?:<a id="[^"]*"><\/a>|<!--.*-->)\s*$/;
const ANSWER = /^\s*\*\*User decision \((\d{4}-\d{2}-\d{2})\):\*\*\s*(.*)$/;
/** A line that reads as an answer, in the one spelling or another. */
const ANSWER_LIKE = /^\s*\*\*(?:User decision|Decided|Decision|Answer)\b/i;
const RECOMMENDATION = /^\s*\*\*Recommendation(?:\s*\((high|medium|low)\))?:\*\*\s*(.*)$/i;
const OPTION = /^(\s+)[-*]\s+\(([a-z])\)\s+(.*)$/;
const CLASS = /^\s*\*\*Class:\*\*\s*(.*)$/;

/** Whether a section's content is empty or *none*. */
function isNone(content: string): boolean {
  const text = content
    .split("\n")
    .filter((l) => !ANCHOR.test(l))
    .join(" ")
    .replace(/[*_.]/g, " ")
    .trim()
    .toLowerCase();
  return text === "" || text === "none";
}

/** The bold lead of a line, without a closing `.` or `:`; null when it opens with none. */
function titleOf(line: string): string | null {
  const m = line.trim().match(/^\*\*(.+?)\*\*/);
  return m ? m[1]!.trim().replace(/[.:]$/, "").trim() || null : null;
}

/** The key a decision is found by: its title, or its first line when it has none. */
export const keyOf = (text: string): string => {
  const first = text.split("\n")[0]!.trim();
  return titleOf(first) ?? first;
};

/** The paragraph a bold-lead line opens: its rest, then lines up to a blank line, a list item or another bold or italic lead. */
function paragraph(lines: string[], i: number, rest: string): string {
  const parts = [rest];
  for (let j = i + 1; j < lines.length; j++) {
    const l = lines[j]!.trim();
    if (!l || /^(?:\*\*|\*[^\s*]|[-*]\s|\d+\.\s)/.test(l)) break;
    parts.push(l);
  }
  return parts.join(" ").trim();
}

/** The lettered options of an item's lines, each with its continuation lines (indented deeper, up to a blank line). */
function optionsOf(lines: string[]): DecisionOption[] {
  const out: DecisionOption[] = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i]!.match(OPTION);
    if (!m) continue;
    const parts = [m[3]!.trim()];
    for (let j = i + 1; j < lines.length; j++) {
      const l = lines[j]!;
      if (!l.trim() || OPTION.test(l) || /^\s*[-*]\s/.test(l) || l.search(/\S/) <= m[1]!.length) break;
      parts.push(l.trim());
    }
    out.push({ letter: m[2]!, text: parts.join(" ") });
  }
  return out;
}

/** An item read: the decision, and each way it departs from the shape. */
type ReadItem = { decision: FileDecision; departures: string[] };

/** The decision of one numbered item, `lines[0]` without its number, and each departure: an answered item is checked only for its title and its one answer line. */
function readItem(n: number, written: number, lines: string[]): ReadItem {
  while (lines.length > 1 && lines[lines.length - 1]!.trim() === "") lines.pop();
  const text = lines.join("\n").trimEnd();
  const title = titleOf(lines[0]!);
  let recommendation: string | null = null;
  let confidence: Confidence | null = null;
  let spelled = false;
  const answers: { date: string; text: string }[] = [];
  let otherAnswer = false;
  let klass: string | null = null;
  let settledBy = false;
  let byOwner = false;
  let column0 = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]!;
    const answer = l.match(ANSWER);
    if (answer) answers.push({ date: answer[1]!, text: paragraph(lines, i, answer[2]!) });
    else if (ANSWER_LIKE.test(l)) otherAnswer = true;
    const r = l.match(RECOMMENDATION);
    if (r && recommendation === null) {
      recommendation = paragraph(lines, i, r[2]!) || null;
      confidence = (r[1]?.toLowerCase() ?? null) as Confidence | null;
    } else if (!r && /\*\*Recommendation\b/i.test(l)) spelled = true;
    const c = l.match(CLASS);
    if (c && klass === null) klass = c[1]!.trim();
    if (/^\s*\*\*Settled by:\*\*/.test(l)) settledBy = true;
    if (/^\s*\*\*Settled by owner:\*\*/.test(l)) byOwner = true;
    if (i > 0 && /^\S/.test(l)) column0 = true;
  }
  const options = optionsOf(lines);
  const decision: FileDecision = { n, text, recommendation, confidence, title, options, answer: answers[0] ?? null };
  const departures: string[] = [];
  if (written !== n) departures.push(`it is numbered ${written}, where ${n} comes next`);
  if (title === null) departures.push("its first line opens with no bold title");
  if (answers.length > 1) departures.push(`it has ${answers.length} **User decision (date):** lines, where one is the answer`);
  if (answers.length) return { decision, departures };
  if (otherAnswer) departures.push("an answer is written in another spelling than **User decision (YYYY-MM-DD):**");
  if (column0) departures.push("a line at column 0 inside the item, where its lines are indented");
  const test = classDepartures(klass, departures);
  if (test === BY_OWNER) {
    if (!byOwner) departures.push(`a decision of *${BY_OWNER}* has no **Settled by owner:** line`);
    return { decision, departures };
  }
  const letters = options.map((o) => o.letter).join("");
  if (options.length < 2) departures.push("it has fewer than two lettered options, `- (a) …`");
  else if (letters !== "abcdefghijklmnopqrstuvwxyz".slice(0, letters.length)) departures.push(`its options are lettered ${options.map((o) => `(${o.letter})`).join(", ")}, where they run from (a) in order`);
  if (recommendation === null) departures.push(spelled ? "its recommendation is written in another spelling than **Recommendation (high|medium|low):**" : "it has no **Recommendation (high|medium|low):** line");
  else {
    if (confidence === null) departures.push("its recommendation states no confidence: write **Recommendation (high|medium|low):**");
    const named = recommendation.match(/^\(([a-z])\)/);
    if (named ? options.length >= 2 && !letters.includes(named[1]!) : !/^none\b/i.test(recommendation)) departures.push("its recommendation opens with no option letter of the item, nor with *none*");
  }
  if (confidence === "low" && !settledBy) departures.push("a low-confidence recommendation has no **Settled by:** line");
  return { decision, departures };
}

/** The test a **Class:** line names (null when it names none), pushing each way the line departs onto `departures`. */
function classDepartures(line: string | null, departures: string[]): string | null {
  if (line === null) {
    departures.push("it has no **Class:** line");
    return null;
  }
  const [name, ...rest] = line.replace(/\.$/, "").split(",");
  const klass = name!.trim().toLowerCase();
  const test = rest.join(",").trim() || null;
  if (!Object.hasOwn(DECISION_CLASSES, klass)) {
    departures.push(`its class \`${name!.trim()}\` is not one of ${Object.keys(DECISION_CLASSES).join(", ")}`);
    return null;
  }
  const tests: readonly string[] = DECISION_CLASSES[klass as DecisionClass];
  if (test === null) {
    if (klass === "blocking") departures.push("its blocking class names no test, as **Class:** blocking, Weaker checks.");
    return null;
  }
  const found = tests.find((t) => t.toLowerCase() === test.toLowerCase());
  if (!found) departures.push(`\`${test}\` is not a test of the ${klass} class`);
  return found ?? null;
}

/** A section read: its decisions, whether it says *none*, and each departure, its item's number or null. */
type ReadSection = { decisions: FileDecision[]; none: boolean; departures: Departure[] };

/** The section whose content is `lines` (a bold lead's rest of line first, `""` for a heading). */
function readSection(lines: string[]): ReadSection {
  const starts = lines.flatMap((l, i) => (ITEM.test(l) ? [i] : []));
  const before = lines.slice(0, starts[0] ?? lines.length).join("\n");
  const departures: Departure[] = [];
  if (!starts.length) {
    const none = isNone(before);
    if (!none) {
      const heading = lines.some((l) => HEADING.test(l));
      departures.push({ item: null, reason: heading ? "a heading inside the section, where each decision is a numbered item" : "it holds text but no numbered item, where it holds numbered items or *none*" });
    }
    return { decisions: [], none, departures };
  }
  if (!isNone(before)) departures.push({ item: null, reason: "text before the first numbered item" });
  const decisions = starts.map((start, k) => {
    const item = lines.slice(start, starts[k + 1] ?? lines.length);
    const m = item[0]!.match(ITEM)!;
    item[0] = m[2]!;
    const read = readItem(k + 1, Number(m[1]), item);
    for (const reason of read.departures) departures.push({ item: k + 1, reason });
    return read.decision;
  });
  return { decisions, none: false, departures };
}

/** An **Open decisions** section of a file: its head line, where its content ends, and its bold lead when it is one. */
interface Section {
  head: number;
  end: number;
  lead: RegExpMatchArray | null;
}

/**
 * The file's **Open decisions** sections. A heading's runs to the next heading of its level or above, so a `###` inside
 * a `##` section stays in it; a bold lead's runs to the next heading or the next bold lead at column 0.
 */
function sections(lines: string[]): Section[] {
  const out: Section[] = [];
  for (let i = 0; i < lines.length; i++) {
    const heading = lines[i]!.match(HEAD);
    const lead = heading ? null : lines[i]!.match(LEAD);
    if (!heading && !lead) continue;
    let end = i + 1;
    const level = heading ? heading[1]!.length : 0;
    for (; end < lines.length; end++) {
      const h = lines[end]!.match(HEADING);
      if (h && (lead || h[1]!.length <= level)) break;
      if (lead && /^\*\*[^*]+\*\*/.test(lines[end]!)) break;
    }
    out.push({ head: i, end, lead });
  }
  return out;
}

/** A section's content lines: a bold lead's rest of line, then the lines up to its end. */
const contentOf = (lines: string[], s: Section): string[] => [s.lead?.[2] ?? "", ...lines.slice(s.head + 1, s.end)];

/**
 * The decisions of an **Open decisions** section's content: one per numbered item at column 0 (`1.`, `2.` …), each
 * running to the next item or the end, with its recommendation and confidence. None for a section that holds no
 * numbered item: `sectionDepartures` tells an empty section or *none* from one that departs from the shape.
 */
export function parseDecisions(section: string): DecisionInput[] {
  return readSection(section.split("\n")).decisions.map(({ n, text, recommendation, confidence }) => ({ n, text, recommendation, confidence }));
}

/** Each way an **Open decisions** section's content departs from the shape (docs/meta/procedures/conducting.md#open-decisions); none when it keeps it. */
export function sectionDepartures(section: string): Departure[] {
  return readSection(section.split("\n")).departures;
}

/** The decisions of every **Open decisions** section of a file, numbered in order across them. */
export function fileDecisions(text: string): FileDecision[] {
  const lines = text.split("\n");
  return sections(lines)
    .flatMap((s) => readSection(contentOf(lines, s)).decisions)
    .map((d, i) => ({ ...d, n: i + 1 }));
}

/** Whether the file has an **Open decisions** section, a heading or a bold lead. */
export const hasDecisionSection = (text: string): boolean => sections(text.split("\n")).length > 0;

/** Each way a file's **Open decisions** sections depart from the shape, a second such section included. */
export function fileDepartures(text: string): Departure[] {
  const lines = text.split("\n");
  const found = sections(lines);
  const out = found.flatMap((s) => readSection(contentOf(lines, s)).departures);
  if (found.length > 1) out.push({ item: null, reason: `${found.length} **Open decisions** sections, where a file has one` });
  return out;
}

/**
 * Whether a body has an open decision in an **Open decisions** section: a numbered item with no `**User decision
 * (date):**` line, or a section that holds anything but *none* and no numbered item (a `###` decision, prose), which
 * may hide one.
 */
export function hasOpenDecision(body: string): boolean {
  const lines = body.split("\n");
  return sections(lines).some((s) => {
    const read = readSection(contentOf(lines, s));
    return read.decisions.length ? read.decisions.some((d) => d.answer === null) : !read.none;
  });
}

/** The text of option `letter` of a decision, as `--pick` answers with it: `(b) …`; null when it has no such option. */
export function optionAnswer(decision: Pick<DecisionInput, "text">, letter: string): string | null {
  const option = optionsOf(decision.text.split("\n")).find((o) => o.letter === letter.toLowerCase());
  return option ? `(${option.letter}) ${option.text}` : null;
}

/** The line range `[start, end)` of the decision found by `key` (its title, or its first line), in one of the sections; null when absent. */
function findItem(lines: string[], key: string): { start: number; end: number } | null {
  for (const s of sections(lines)) {
    for (let i = s.head + 1; i < s.end; i++) {
      const m = lines[i]!.match(ITEM);
      if (!m || keyOf(m[2]!) !== key) continue;
      let end = i + 1;
      while (end < s.end && !ITEM.test(lines[end]!)) end++;
      return { start: i, end };
    }
  }
  return null;
}

/** Whether the file holds the decision, found by its title, with a `**User decision (date):**` line before the next decision. */
export function hasAnswer(text: string, decision: Pick<DecisionInput, "text">): boolean {
  const lines = text.split("\n");
  const item = findItem(lines, keyOf(decision.text));
  return !!item && lines.slice(item.start + 1, item.end).some((l) => ANSWER.test(l));
}

/** The answer's line under a decision, indented to sit inside its list item. */
const answerLine = (date: string, answer: string): string => `   **User decision (${date}):** ${answer.trim()}`;

/**
 * The decision's Markdown under the file's number `n`, and its answer line after a blank line. The number is the file's,
 * not the park's: a second park numbers its decisions from 1 again, and the file already holds the first park's.
 */
const answeredItem = (input: AnswerInput, n: number): string[] => [
  ...`${n}. ${input.decision.text.trim()}`.split("\n"),
  "",
  answerLine(input.date, input.answer),
];

/** The number of the section's last numbered item, 0 when it holds none. */
function lastItemNumber(lines: string[], s: Section): number {
  let last = 0;
  for (let i = s.head + 1; i < s.end; i++) {
    const m = lines[i]!.match(ITEM);
    if (m) last = Number(m[1]);
  }
  return last;
}

/** The lines with the decision and its answer added under **Open decisions**, made at the end when missing; an added decision is numbered after the section's last. */
function withItemAnswer(lines: string[], input: AnswerInput): string[] {
  const item = findItem(lines, keyOf(input.decision.text));
  if (item) {
    let last = item.end;
    while (last > item.start + 1 && lines[last - 1]!.trim() === "") last--;
    const after = lines.slice(item.end);
    return [...lines.slice(0, last), "", answerLine(input.date, input.answer), ...(after.length ? ["", ...after] : [""])];
  }
  const section = sections(lines)[0];
  const added = answeredItem(input, section ? lastItemNumber(lines, section) + 1 : 1);
  if (!section) {
    const kept = lines.join("\n").replace(/\s+$/, "");
    return [...(kept ? [...kept.split("\n"), ""] : []), "## Open decisions", "", ...added, ""];
  }
  const { head, end, lead } = section;
  const content = contentOf(lines, section).join("\n");
  const after = lines.slice(end);
  const tail = after.length ? ["", ...after] : [""];
  if (isNone(content)) {
    const anchors = lines.slice(head + 1, end).filter((l) => ANCHOR.test(l));
    return [...lines.slice(0, head), lead ? lead[1]! : lines[head]!, ...anchors, "", ...added, ...tail];
  }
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

/**
 * An epic's text with its **Status:** keyword `REFINING` (and the date after it) made `READY, <date>`, once no decision
 * of its **Open decisions** is open; unchanged while one is, or when the keyword is not `REFINING`.
 */
export function withReady(text: string, date: string): string {
  if (hasOpenDecision(text)) return text;
  return text.replace(/^\*\*Status:\*\*\s*REFINING(?:,\s*\d{4}-\d{2}-\d{2})?/m, `**Status:** READY, ${date}`);
}

/** The text with each line of its **Open decisions** sections blanked, so a check of the rest of the file skips them. */
export function outsideDecisions(text: string): string {
  const lines = text.split("\n");
  for (const s of sections(lines)) for (let i = s.head; i < s.end; i++) lines[i] = "";
  return lines.join("\n");
}
