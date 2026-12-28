/**
 * The agent decisions ledger (`AGENT_DECISIONS_LEDGER`, docs/backlog/agent-decisions.tsv): one line per decision an agent
 * settled for the user's later review (docs/meta/procedures/refinement.md#agent-decisions). `npm run backlog -- review`
 * lists and reviews it, and `npm test` checks it. The file merges by union (.gitattributes), so lines are only ever
 * appended or have their review cells filled, and their order carries no meaning.
 */

/**
 * A decision's class: `review-later`, `autonomous` for a flagged autonomous decision, or `blocking` for one a phase owner
 * accepted at high confidence (decisions.md#decision-classes, decisions.md#high-confidence-blocking).
 */
export const DECISION_CLASSES = ["review-later", "autonomous", "blocking"] as const;
export type DecisionClass = (typeof DECISION_CLASSES)[number];
export const DECISION_CONFIDENCES = ["high", "medium", "low"] as const;
export type DecisionConfidence = (typeof DECISION_CONFIDENCES)[number];
/** What the review weighs first: `flagged` (the agent asks for a look), `load-bearing` (later work builds on it). */
export const DECISION_MARKS = ["flagged", "load-bearing"] as const;
export type DecisionMark = (typeof DECISION_MARKS)[number];
/** A review's verdict: `ok` keeps the decision, `revert` adds a follow-up to undo it. */
export const DECISION_VERDICTS = ["ok", "revert"] as const;
export type DecisionVerdict = (typeof DECISION_VERDICTS)[number];

/** The cells of a line, in order, tab-separated; each one's meaning is on {@link AgentDecision}. */
export const DECISION_COLUMNS = ["id", "date", "story", "epic", "class", "topic", "decision", "confidence", "marks", "commits", "reviewed", "verdict", "note"] as const;

/** An empty cell: never an empty string, so an editor that trims trailing tabs drops no cell. */
export const NONE = "-";

/** What separates the items of the `commits` cell: a subject can hold a comma, so they are not comma-separated. */
export const COMMIT_SEPARATOR = "; ";

export const AGENT_DECISIONS_HEADER = [
  "# Decisions an agent settled for the user's later review (docs/meta/procedures/refinement.md#agent-decisions).",
  `# Cells, tab-separated, \`${NONE}\` for none: ${DECISION_COLUMNS.join(", ")}. List with \`npm run backlog -- review\`; \`npm test\` checks the file.`,
  "# Merges by union: append lines, never reorder or rewrite one; only `review <id> --ok|--revert` fills reviewed, verdict and note.",
];

/** A review of a line: its date, `YYYY-MM-DD`, and who made it (`user`, `agent`). */
export type DecisionReview = { date: string; by: string };

/** One ledger line as `parseDecisions` reads it: its cells, and where it stands in the file. */
export type AgentDecision = {
  /** The line's number in the ledger, from 1. */
  line: number;
  /** `<story>-<n>`, unique; `n` counts the story's lines from 1, in the order they were appended. */
  id: string;
  /** The day the decision was settled, `YYYY-MM-DD`. */
  date: string;
  /** The story's id, a lowercase kebab-case name (`STORY_ID_FORM`); its file may since have moved or gone. */
  story: string;
  /** The epic's file name (`name.md`); null for a lone story. */
  epic: string | null;
  /** `review-later`, or `autonomous` for a flagged autonomous decision. */
  class: DecisionClass;
  /** A few words, as in the decision commit's subject, `<story>: decide <topic> (agent, <confidence>)`. */
  topic: string;
  /** The decision and its reason, in a sentence or two. */
  decision: string;
  /** How sure the agent was: `high`, `medium` or `low`. */
  confidence: DecisionConfidence;
  /** `flagged`, `load-bearing`, both, or none. */
  marks: DecisionMark[];
  /**
   * The commits that carry it out, each a hash or a subject (`COMMIT_SEPARATOR` between them): a line written in a run
   * names its decision commit by subject, since the runner's rebases change its hash; `review` finds the hash.
   */
  commits: string[];
  /** The review's date and who made it; null until reviewed. */
  reviewed: DecisionReview | null;
  /** `ok` or `revert`; null until reviewed. */
  verdict: DecisionVerdict | null;
  /** The reviewer's note; null for none. */
  note: string | null;
};

export type DecisionProblem = { line: number; message: string };

/** A story id as a ledger line names it: lowercase kebab-case. A story whose file moved to `ideas/` or was rejected keeps its lines. */
export const STORY_ID_FORM = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HASH = /^[0-9a-f]{7,40}$/;
const isOneOf = <T extends string>(list: readonly T[], value: string): value is T => (list as readonly string[]).includes(value);
const cell = (text: string): string | null => (text === NONE ? null : text);

/** Parse the ledger. A line with a wrong cell is a problem and is left out; a line a union merge doubled is read once. */
export function parseDecisions(text: string): { decisions: AgentDecision[]; problems: DecisionProblem[] } {
  const decisions: AgentDecision[] = [];
  const problems: DecisionProblem[] = [];
  const seen = new Set<string>();
  const idLine = new Map<string, number>();
  text.split("\n").forEach((raw, i) => {
    const line = i + 1;
    if (!raw.trim() || raw.startsWith("#")) return;
    if (seen.has(raw)) return;
    seen.add(raw);
    const cells = raw.split("\t");
    const bad = (message: string) => problems.push({ line, message });
    if (cells.length !== DECISION_COLUMNS.length) return void bad(`${cells.length} cells, not ${DECISION_COLUMNS.length} (${DECISION_COLUMNS.join(", ")})`);
    const [id, date, story, epic, klass, topic, decision, confidence, marksCell, commitsCell, reviewedCell, verdict, note] = cells as [string, string, string, string, string, string, string, string, string, string, string, string, string];
    const empty = DECISION_COLUMNS.filter((_, k) => !cells[k]!.trim());
    if (empty.length) return void bad(`empty cell${empty.length === 1 ? "" : "s"} ${empty.join(", ")}: write \`${NONE}\` for none`);
    const before = problems.length;
    if (!DATE.test(date)) bad(`date ${JSON.stringify(date)} is not YYYY-MM-DD`);
    if (!STORY_ID_FORM.test(story)) bad(`story ${JSON.stringify(story)} is not a story id (lowercase kebab-case)`);
    if (!id.startsWith(`${story}-`) || !/^[1-9]\d*$/.test(id.slice(story.length + 1))) bad(`id ${JSON.stringify(id)} is not <story>-<n> (${story}-1, ${story}-2, …)`);
    const first = idLine.get(id);
    if (first !== undefined) bad(`id ${JSON.stringify(id)} is on line ${first} too`);
    else idLine.set(id, line);
    if (epic !== NONE && !/^[a-z0-9][a-z0-9.-]*\.md$/.test(epic)) bad(`epic ${JSON.stringify(epic)} is not an epic's file name (name.md) or ${NONE}`);
    if (!isOneOf(DECISION_CLASSES, klass)) bad(`class ${JSON.stringify(klass)} is not one of ${DECISION_CLASSES.join(", ")}`);
    if (topic === NONE) bad("the topic is empty: name it in a few words");
    if (decision === NONE) bad("the decision is empty: say what was decided and why");
    if (!isOneOf(DECISION_CONFIDENCES, confidence)) bad(`confidence ${JSON.stringify(confidence)} is not one of ${DECISION_CONFIDENCES.join(", ")}`);
    const marks = marksCell === NONE ? [] : marksCell.split(",");
    if (marks.some((m) => !isOneOf(DECISION_MARKS, m)) || new Set(marks).size < marks.length) bad(`marks ${JSON.stringify(marksCell)}: use ${DECISION_MARKS.join(", ")}, comma-separated, or ${NONE}`);
    const commits = commitsCell === NONE ? [] : commitsCell.split(COMMIT_SEPARATOR.trim()).map((c) => c.trim());
    if (commits.some((c) => !c)) bad(`commits ${JSON.stringify(commitsCell)} has an empty item: separate hashes or subjects with "${COMMIT_SEPARATOR}"`);
    const review = /^(\d{4}-\d{2}-\d{2}) ([a-z-]+)$/.exec(reviewedCell);
    if (reviewedCell !== NONE && !review) bad(`reviewed ${JSON.stringify(reviewedCell)} is not "YYYY-MM-DD <who>" or ${NONE}`);
    if (verdict !== NONE && !isOneOf(DECISION_VERDICTS, verdict)) bad(`verdict ${JSON.stringify(verdict)} is not one of ${DECISION_VERDICTS.join(", ")} or ${NONE}`);
    if ((reviewedCell === NONE) !== (verdict === NONE)) bad("reviewed and verdict are filled together, or neither is");
    if (reviewedCell === NONE && note !== NONE) bad("a note is a reviewer's: it is filled only with reviewed and verdict");
    if (problems.length > before) return;
    decisions.push({
      line,
      id,
      date,
      story,
      epic: cell(epic),
      class: klass as DecisionClass,
      topic,
      decision,
      confidence: confidence as DecisionConfidence,
      marks: marks as DecisionMark[],
      commits,
      reviewed: review ? { date: review[1]!, by: review[2]! } : null,
      verdict: cell(verdict) as DecisionVerdict | null,
      note: cell(note),
    });
  });
  return { decisions, problems };
}

/** A line's cells as the ledger writes them, `NONE` for each empty one. */
export function decisionRow(d: Omit<AgentDecision, "line">): string {
  const cells = [
    d.id,
    d.date,
    d.story,
    d.epic ?? NONE,
    d.class,
    d.topic,
    d.decision,
    d.confidence,
    d.marks.length ? d.marks.join(",") : NONE,
    d.commits.length ? d.commits.join(COMMIT_SEPARATOR) : NONE,
    d.reviewed ? `${d.reviewed.date} ${d.reviewed.by}` : NONE,
    d.verdict ?? NONE,
    d.note ?? NONE,
  ];
  const bad = cells.find((c) => /[\t\n\r]/.test(c));
  if (bad !== undefined) throw new Error(`a ledger cell holds no tab or line break: ${JSON.stringify(bad)}`);
  return cells.join("\t");
}

/** The id the next line of story `story` takes: one past the highest `n` its lines have. */
export function nextDecisionId(decisions: readonly AgentDecision[], story: string): string {
  const ns = decisions.filter((d) => d.story === story).map((d) => Number(d.id.slice(story.length + 1)));
  return `${story}-${Math.max(0, ...ns) + 1}`;
}

/** A line's place in the review: flagged first, then low, medium, high confidence; reviewed lines last; then by `n`. */
function urgency(d: AgentDecision): number[] {
  return [d.reviewed ? 1 : 0, d.marks.includes("flagged") ? 0 : 1, DECISION_CONFIDENCES.length - 1 - DECISION_CONFIDENCES.indexOf(d.confidence), Number(d.id.slice(d.story.length + 1))];
}

const compare = (a: number[], b: number[]): number => {
  for (let k = 0; k < Math.max(a.length, b.length); k++) if ((a[k] ?? 0) !== (b[k] ?? 0)) return (a[k] ?? 0) - (b[k] ?? 0);
  return 0;
};

/** One story's lines in the review. */
export type ReviewGroup = { story: string; epic: string | null; decisions: AgentDecision[] };

/**
 * The review's order: the unreviewed lines (every line with `all`) grouped by story; each group's lines in order of
 * urgency (flagged first, then low, medium, high confidence), and the groups by their most urgent line, then by story.
 */
export function reviewGroups(decisions: readonly AgentDecision[], all = false): ReviewGroup[] {
  const groups = new Map<string, ReviewGroup>();
  for (const d of decisions) {
    if (d.reviewed && !all) continue;
    const g = groups.get(d.story) ?? { story: d.story, epic: d.epic, decisions: [] };
    g.decisions.push(d);
    groups.set(d.story, g);
  }
  for (const g of groups.values()) g.decisions.sort((a, b) => compare(urgency(a), urgency(b)));
  return [...groups.values()].sort((a, b) => compare(urgency(a.decisions[0]!), urgency(b.decisions[0]!)) || (a.story < b.story ? -1 : a.story > b.story ? 1 : 0));
}

/** A `commits` item as the review shows it: a subject with the hash `hashOf` finds for it, or why it finds none. */
export function commitText(item: string, hashOf: (subject: string) => string | null): string {
  if (HASH.test(item)) return item;
  const hash = hashOf(item);
  return `${item} (${hash ?? "no commit with this subject here"})`;
}

/** The lines `review` prints for one line: its id, marks and confidence, topic, the decision, its commits, its review. */
export function decisionLines(d: AgentDecision, hashOf: (subject: string) => string | null): string[] {
  const marks = d.marks.length ? ` [${d.marks.join(", ")}]` : "";
  const lines = [`${d.id}${marks} ${d.confidence}, ${d.class}, ${d.date}: ${d.topic}`, `    ${d.decision}`];
  if (d.commits.length) lines.push(`    commits: ${d.commits.map((c) => commitText(c, hashOf)).join(COMMIT_SEPARATOR)}`);
  if (d.reviewed) lines.push(`    reviewed ${d.reviewed.date} by ${d.reviewed.by}: ${d.verdict}${d.note ? `, ${d.note}` : ""}`);
  return lines;
}

/** A review to write: the verdict, who made it and when, and an optional note. */
export type ReviewInput = { id: string; verdict: DecisionVerdict; by: string; date: string; note: string | null };

/**
 * The ledger's text with line `id`'s review cells filled, every other byte kept; and the line as it now reads. A reason
 * instead when the ledger has no such line, the line is reviewed already, or the note holds a tab or a line break.
 */
export function withReview(text: string, input: ReviewInput): { text: string; decision: AgentDecision } | string {
  if (input.note !== null && /[\t\n\r]/.test(input.note)) return "the note holds a tab or a line break";
  if (input.note !== null && !input.note.trim()) return "the note is empty";
  const { decisions } = parseDecisions(text);
  const found = decisions.find((d) => d.id === input.id);
  if (!found) return `the ledger has no line \`${input.id}\` (\`npm run backlog -- review --all\` lists them)`;
  if (found.reviewed) return `\`${input.id}\` was reviewed on ${found.reviewed.date} by ${found.reviewed.by} (${found.verdict})`;
  const decision: AgentDecision = { ...found, reviewed: { date: input.date, by: input.by }, verdict: input.verdict, note: input.note?.trim() ?? null };
  const lines = text.split("\n");
  lines[found.line - 1] = decisionRow(decision);
  return { text: lines.join("\n"), decision };
}

/**
 * The follow-up a `--revert` review adds (backlog.md#follow-ups): the date, `(review of <id>)`, then the line's topic,
 * decision and commits, each subject with its hash (`commitText`), and the reviewer's note.
 */
export function revertFollowUp(d: AgentDecision, date: string, hashOf: (subject: string) => string | null): string {
  const commits = d.commits.length ? ` Its commits: ${d.commits.map((c) => commitText(c, hashOf)).join(COMMIT_SEPARATOR)}.` : " Its line names no commit.";
  const note = d.note ? ` The reviewer's note: ${d.note.replace(/\.$/, "")}.` : "";
  const decision = d.decision.replace(/\s+$/, "");
  return `- ${date} (review of \`${d.id}\`): revert the agent decision *${d.topic}* of \`${d.story}\`: ${decision}${/[.!?]$/.test(decision) ? "" : "."}${commits}${note}`;
}

/** Follow-ups text `text` with `item` added as the last bullet of `## Items`; throws when the text has no such section. */
export function withFollowUp(text: string, item: string): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.trim() === "## Items");
  if (at < 0) throw new Error("the follow-ups file has no `## Items` section");
  const next = lines.findIndex((l, i) => i > at && /^#{1,2} /.test(l));
  const end = next < 0 ? lines.length : next;
  let last = end - 1;
  while (last > at && !lines[last]!.trim()) last--;
  lines.splice(last + 1, 0, item);
  return lines.join("\n");
}

/** What the refinement report says of the ledger: how many lines are unreviewed, and each line an agent marked reviewed. */
export function refinementSummary(decisions: readonly AgentDecision[]): { unreviewed: number; byAgent: AgentDecision[] } {
  return { unreviewed: decisions.filter((d) => !d.reviewed).length, byAgent: decisions.filter((d) => d.reviewed?.by === "agent") };
}
