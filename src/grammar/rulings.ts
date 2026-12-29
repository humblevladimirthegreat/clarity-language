/**
 * The agent rulings ledger (src/grammar/agent-rulings.tsv): one line per decision an agent settled in an audited run
 * (.runner/node_modules/story-runner/docs/decisions.md#audited-runs), kept for the user's audit. `npm run grammar-rows -- --rulings`
 * lists and checks it. The file merges by union (.gitattributes), so lines are only ever appended or have their
 * `reviewed` cell filled, and their order carries no meaning.
 */
import type { GrammarFile } from "./types.js";

/** The ledger's path from the repo root. */
export const RULINGS_FILE = "src/grammar/agent-rulings.tsv";

/** The default rule or the kind of decision a ruling applied, the closed list of decisions.md#ruling-rules. */
export const RULING_RULES = [
  "page-wins",
  "rule-covers",
  "no-reading",
  "loosen-page",
  "precedent",
  "new-form",
  "meaning",
  "name",
  "band",
] as const;
export type RulingRule = (typeof RULING_RULES)[number];

export const RULING_CONFIDENCES = ["high", "medium", "low"] as const;
/** `tentative`: settled on a premise the work tests; the note names the tripwire that would show it faulty. */
export const RULING_MARKS = ["flagged", "load-bearing", "tentative"] as const;
export type RulingMark = (typeof RULING_MARKS)[number];

/** The cells of a line, in order, tab-separated. */
export const RULING_COLUMNS = ["date", "plan", "target", "rule", "confidence", "marks", "reviewed", "note"] as const;

export const RULINGS_HEADER = [
  "# Decisions an agent settled in an audited run (.runner/node_modules/story-runner/docs/decisions.md#audited-runs), for the user's audit.",
  `# Cells, tab-separated: ${RULING_COLUMNS.join(", ")}. List and check with \`npm run grammar-rows -- --rulings\`.`,
  "# Merges by union: append lines, never reorder or rewrite one; the audit fills `reviewed` with its date.",
];

/** One ledger line as `parseRulings` reads it: its cells, and where it stands in the file. */
export type Ruling = {
  /** The line's number in the ledger, from 1. */
  line: number;
  /** The day the ruling was settled, `YYYY-MM-DD`. */
  date: string;
  /** The plan's filename (`name.md`). */
  plan: string;
  /** A row id (a word rule, a construction row, an every-program rule, `family NAME`), or `page.md#id` for a decision no row holds. */
  target: string;
  /** The default rule or the kind of decision the ruling applied ({@link RULING_RULES}). */
  rule: RulingRule;
  /** How sure the agent was: `high`, `medium` or `low` (a `low` ruling is flagged). */
  confidence: (typeof RULING_CONFIDENCES)[number];
  /** What the audit should weigh first: `flagged`, `load-bearing`, `tentative`; empty for none. */
  marks: RulingMark[];
  /** The date the user reviewed it; empty until then. */
  reviewed: string;
  /** What was decided, in a clause; a `tentative` ruling's note names the tripwire that would show it faulty. */
  note: string;
};

export type RulingProblem = { line: number; message: string };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isOneOf = <T extends string>(list: readonly T[], value: string): value is T => (list as readonly string[]).includes(value);

/** The ids a ruling's target can name: every word rule, construction row and every-program rule, and `family NAME`. */
export function rulingTargets(files: readonly GrammarFile[]): Set<string> {
  const ids = new Set<string>();
  for (const f of files) {
    for (const r of f.wordRules ?? []) {
      ids.add(r.id);
      for (const e of r.exceptions ?? []) if (e.id) ids.add(e.id);
    }
    for (const r of f.constructions ?? []) ids.add(r.id);
    for (const r of f.everyProgram ?? []) ids.add(r.id);
    for (const r of f.families ?? []) ids.add(`family ${r.family}`);
  }
  return ids;
}

/**
 * Parse the ledger. A line with a wrong cell is a problem and is left out of the rulings. `hasTarget` says whether a
 * target exists: a row id, or a `page.md#id` whose page exists.
 */
export function parseRulings(text: string, hasTarget: (target: string) => boolean): { rulings: Ruling[]; problems: RulingProblem[] } {
  const rulings: Ruling[] = [];
  const problems: RulingProblem[] = [];
  const seen = new Set<string>();
  text.split("\n").forEach((raw, i) => {
    const line = i + 1;
    if (!raw.trim() || raw.startsWith("#")) return;
    if (seen.has(raw)) return; // a union merge can keep the same line from both sides
    seen.add(raw);
    const cells = raw.split("\t");
    const bad = (message: string) => problems.push({ line, message });
    if (cells.length !== RULING_COLUMNS.length) return void bad(`${cells.length} cells, not ${RULING_COLUMNS.length} (${RULING_COLUMNS.join(", ")})`);
    const [date, plan, target, rule, confidence, marksCell, reviewed, note] = cells as [string, string, string, string, string, string, string, string];
    const marks = marksCell ? marksCell.split(",") : [];
    const before = problems.length;
    if (!DATE.test(date)) bad(`date ${JSON.stringify(date)} is not YYYY-MM-DD`);
    if (!/^[\w.-]+\.md$/.test(plan)) bad(`plan ${JSON.stringify(plan)} is not a filename ending in .md`);
    if (!hasTarget(target)) bad(`target ${JSON.stringify(target)} is no row id and no page.md#id of an existing page`);
    if (!isOneOf(RULING_RULES, rule)) bad(`rule ${JSON.stringify(rule)} is not one of ${RULING_RULES.join(", ")}`);
    if (!isOneOf(RULING_CONFIDENCES, confidence)) bad(`confidence ${JSON.stringify(confidence)} is not one of ${RULING_CONFIDENCES.join(", ")}`);
    const unknown = marks.filter((m) => !isOneOf(RULING_MARKS, m));
    if (unknown.length) bad(`marks ${JSON.stringify(marksCell)}: use ${RULING_MARKS.join(", ")}, comma-separated, or leave empty`);
    if (reviewed && !DATE.test(reviewed)) bad(`reviewed ${JSON.stringify(reviewed)} is not YYYY-MM-DD or empty`);
    if (!note.trim()) bad("the note is empty: say what was decided, in a clause");
    // What the policy fixes: a loosened page is always flagged, a precedent always load-bearing, low confidence flagged.
    if (rule === "loosen-page" && !marks.includes("flagged")) bad("a loosen-page ruling is marked flagged");
    if (rule === "precedent" && !marks.includes("load-bearing")) bad("a precedent ruling is marked load-bearing");
    if (confidence === "low" && !marks.includes("flagged")) bad("a low-confidence ruling is marked flagged");
    if (marks.includes("tentative") && !marks.includes("flagged")) bad("a tentative ruling is marked flagged");
    if (problems.length > before) return;
    rulings.push({ line, date, plan, target, rule: rule as RulingRule, confidence: confidence as Ruling["confidence"], marks: marks as RulingMark[], reviewed, note });
  });
  return { rulings, problems };
}

/** The audit's reading order: unreviewed first; within them load-bearing, then flagged, then the rest; each by rule, then date. */
export function auditOrder(rulings: readonly Ruling[]): Ruling[] {
  const weight = (r: Ruling) => (r.reviewed ? 3 : r.marks.includes("load-bearing") ? 0 : r.marks.includes("flagged") ? 1 : 2);
  const text = (r: Ruling) => `${weight(r)}\t${String(RULING_RULES.indexOf(r.rule)).padStart(2, "0")}\t${r.date}\t${String(r.line).padStart(8, "0")}`;
  return [...rulings].sort((a, b) => (text(a) < text(b) ? -1 : text(a) > text(b) ? 1 : 0));
}

/** One ruling as the list prints it. */
export function rulingLine(r: Ruling): string {
  const marks = r.marks.length ? ` [${r.marks.join(", ")}]` : "";
  return `${r.reviewed ? `reviewed ${r.reviewed}` : "unreviewed"} ${r.rule} (${r.confidence})${marks} ${r.target}: ${r.note} (${r.plan}, ${r.date})`;
}
