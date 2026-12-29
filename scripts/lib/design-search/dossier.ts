/**
 * The dossier (docs/meta/design-search.md): one built candidate written as an idea file, per the ideas procedure
 * (.runner/node_modules/story-runner/docs/ideas.md). It holds, in order, the move and its route, the cost terms before and after, the
 * oracle's counts, how it lands and what that respells, the design decisions it touches and the limits near it, the draft, the
 * simulated learner, and the feature criteria, unanswered. The dossier is where the tools stop: it writes the idea file
 * and nothing else, sets no priority and writes no epic.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { invariant } from "../../../src/assert.js";
import { formOfJob } from "../../../src/forms/inventory.js";
import { decisionLink } from "../../../src/grammar/render-reserved.js";
import type { Reject } from "../../../src/grammar/types.js";
import { REPO_ROOT } from "../../../src/repo-paths.js";
import { githubSlug } from "../../lint-anchors.js";
import { IDEAS_DIR } from "../../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";
import { DECISIONS_PAGE, readBacktest, type BacktestEntry } from "./backtest.js";
import type { BuildRecord, Landing, LearnerResult } from "./build-record.js";
import { RANKED_TERMS, REPORTED_TERMS, type Candidate, type Design } from "./cost.js";
import { CRITERIA_PAGE, featureCriteria } from "./feature.js";
import { familySets, familySpace, setsNamed, type SetSpace } from "./form-space.js";
import { treeRates } from "./frequency.js";
import type { LandingEdit } from "./landing.js";
import { bareWord } from "./letters.js";
import { VERDICTS } from "./oracle.js";
import { readPins, resolvePins, type Pinned } from "./pins.js";

/** Where `--dossier` writes its idea file. */
export const DOSSIER_DIR = IDEAS_DIR;

/** The idea file of a built candidate: `docs/backlog/ideas/design-search-<id>.md` under `root`. */
export function dossierPath(record: BuildRecord, root = REPO_ROOT): string {
  return join(root, DOSSIER_DIR, `design-search-${record.id}.md`);
}

/** What the dossier is written from: the build's record, how it lands, the learner's run or why it did not run, the base design, and the date. */
export type DossierInput = { record: BuildRecord; landing: Landing; learner: LearnerResult | { notRun: string }; design: Design; date: string };

/** A link from the ideas folder to a page under `docs/`. */
const fromIdeas = (page: string, id?: string): string => `${relative(DOSSIER_DIR, page)}${id ? `#${id}` : ""}`;
/** A decision link as the reserved list writes it from `docs/meta/`, rebased to the ideas folder. */
const decisionFromIdeas = (decision: string): string => decisionLink(decision).replace("](", `](${relative(DOSSIER_DIR, dirname(DECISIONS_PAGE))}/`);

const tradedSets = (c: Candidate): string[] => Object.keys(c.trade ?? {});
const rowIds = (c: Candidate): string[] => [...(c.rows?.remove ?? []), ...(c.rows?.add ?? []).map((a) => a.row.id)];

/** A traded member's spelling in the base design: a candidate trades only members the design has. */
function baseSpelling(design: Design, set: string, job: string): string {
  return formOfJob(design.inventory, set, job);
}

/** The spellings a candidate moves: each traded member's spelling in the base design and the one it takes. */
function movedSpellings(c: Candidate, design: Design): Set<string> {
  const out = new Set<string>();
  for (const [set, byJob] of Object.entries(c.trade ?? {})) for (const [job, form] of Object.entries(byJob)) out.add(form).add(baseSpelling(design, set, job));
  return out;
}

/** The anchor of a `###` heading of the decisions page: its `{#id}`, else its GitHub slug; undefined when no heading has the title. */
function headingAnchor(page: string, title: string): string | undefined {
  for (const line of page.split("\n")) {
    const m = /^### (.+?)(?:\s*\{#([^}]+)\})?\s*$/.exec(line);
    if (m && m[1] === title) return m[2] ?? githubSlug(title);
  }
  return undefined;
}

const words = (r: Reject): string[] => (typeof r === "string" ? r : r.text).split(/\s+/).map(bareWord);

export type DecisionOptions = { backtest?: readonly BacktestEntry[]; decisionsPage?: string };

/**
 * Each design decision the candidate touches, one line each with its link: a backtest entry whose chosen or rejected
 * candidate trades a set the candidate trades, or adds or removes a row it adds or removes; and each closed reservation
 * row (a construction row or a word rule) that names a traded set or spells a moved spelling as a witness word.
 */
export function touchedDecisions(record: BuildRecord, design: Design, options: DecisionOptions = {}): string[] {
  const sets = new Set(tradedSets(record.candidate));
  const rows = new Set(rowIds(record.candidate));
  const page = options.decisionsPage ?? readFileSync(join(REPO_ROOT, DECISIONS_PAGE), "utf8");
  const out: string[] = [];
  for (const entry of options.backtest ?? readBacktest()) {
    const sides = [entry.chosen, entry.rejected].filter((c): c is Candidate => c !== undefined);
    const shared = [...new Set(sides.flatMap((c) => [...tradedSets(c).filter((s) => sets.has(s)), ...rowIds(c).filter((r) => rows.has(r))]))];
    if (!shared.length) continue;
    const id = headingAnchor(page, entry.entry);
    out.push(`[${entry.entry}](${fromIdeas(DECISIONS_PAGE, id)}): backtest entry (${entry.tag}), whose designs also move ${shared.map((s) => `\`${s}\``).join(", ")}`);
  }
  const moved = movedSpellings(record.candidate, design);
  for (const file of design.files) {
    for (const row of [...(file.constructions ?? []), ...(file.wordRules ?? [])]) {
      if (row.status !== "closed") continue;
      const named = "shape" in row ? setsNamed(row).filter((s) => sets.has(s)) : [];
      const spelled = [...new Set(row.reject.flatMap(words).filter((w) => moved.has(w)))];
      if (!named.length && !spelled.length) continue;
      invariant(row.decision, () => `design search: closed row ${row.id} has no decision`);
      const what = [...named.map((s) => `names \`${s}\``), ...spelled.map((w) => `spells \`${w}\``)].join(", ");
      out.push(`${decisionFromIdeas(row.decision)}: closed row \`${row.id}\` ${what}`);
    }
  }
  return out;
}

export type LimitOptions = { pinned?: Pinned; space?: (family: string) => SetSpace[] };

/** Each pin on a set the candidate trades, with its why, each pinned spelling the candidate moves a member to, and each closed cell of the traded sets. */
export function nearbyLimits(record: BuildRecord, design: Design, options: LimitOptions = {}): string[] {
  const trade = record.candidate.trade ?? {};
  const sets = new Set(Object.keys(trade));
  if (!sets.size) return [];
  const pinned = options.pinned ?? resolvePins(design, readPins());
  const out = pinned.jobs.filter((j) => sets.has(j.set)).map((j) => `pin: \`${j.set}\`.\`${j.job}\` keeps its spelling: ${j.why}`);
  const targets = new Set(Object.values(trade).flatMap((byJob) => Object.values(byJob)));
  out.push(...pinned.forms.filter((f) => targets.has(f.form)).map((f) => `pin: the spelling \`${f.form}\` is pinned: ${f.why}`));
  const extra = Object.fromEntries(Object.entries(trade).map(([set, byJob]) => [set, Object.values(byJob)]));
  const space = options.space ?? ((family: string) => familySpace(design, family, { table: treeRates(), extra }));
  for (const [family, named] of familySets(design)) {
    if (!named.some((s) => sets.has(s))) continue;
    for (const s of space(family)) {
      if (!sets.has(s.set)) continue;
      for (const c of s.cells.filter((cell) => cell.state === "closed")) {
        const decision = c.decision ? `, ${decisionFromIdeas(c.decision)}` : "";
        out.push(`closed cell: \`${c.set}\` \`${c.spelling}\` (${c.position}), row \`${c.row}\`${decision}`);
      }
    }
  }
  return out;
}

const round = (n: number): number => Math.round(n * 100) / 100;
const signed = (n: number): string => (n > 0 ? `+${round(n)}` : `${round(n)}`);
const usd = (n: number): string => `$${n.toFixed(2)}`;
const list = (lines: readonly string[]): string[] => (lines.length ? lines.map((l) => `- ${l}`) : ["none"]);
const fence = (lang: string, lines: readonly string[]): string[] => ["```" + lang, ...lines, "```"];

function termLines(record: BuildRecord): string[] {
  const rows = [...RANKED_TERMS, ...REPORTED_TERMS].map((t) => {
    const ranks = (RANKED_TERMS as readonly string[]).includes(t) ? t : `${t} (reported)`;
    return `| ${ranks} | ${round(record.before[t])} | ${round(record.after[t])} | ${signed(record.after[t] - record.before[t])} |`;
  });
  const v = record.verdict;
  const by = v.term ? `, decided by ${v.term}${v.by !== undefined ? ` (${signed(v.by)})` : ""}` : "";
  const robust = record.robust ? "Robust: it stays an improvement on every frequency estimate." : "Not robust: on some frequency estimate it is no improvement.";
  return ["| Term | Before | After | Change |", "|------|--------|-------|--------|", ...rows, "", `Verdict: **${v.verdict}**${by}. ${robust}`];
}

function oracleLines(record: BuildRecord): string[] {
  const o = record.oracle;
  const counts = VERDICTS.map((v) => `${v} ${o.counts[v]}`).join(", ");
  return [
    `- counts: ${counts}; skipped ${o.skipped}; declared ${o.declared}`,
    `- sweep: ${o.sweep ?? "no sweep ran"}`,
    `- passes: ${o.passes ? "yes" : "no"}`,
    "",
    ...(o.failures.length ? ["Failures:", "", ...fence("text", o.failures)] : ["Failures: none"]),
  ];
}

/** The closed-form retie's commands, as docs/meta/procedures/retie.md#closed-forms gives them. */
const RETIE_COMMANDS = [
  "npm run forms -- --map REV   # REV: the commit before the edits",
  "npm run retie-docs -- --forms tmp/state/forms-map.json   # the dry run: read its lines",
  "npm run retie-docs -- --forms tmp/state/forms-map.json --write",
];

const plural = (n: number, noun: string): string => `${n} ${noun}${n === 1 ? "" : "s"}`;

function editLine(e: LandingEdit): string {
  const letter = e.letter ? `, written there as \`same: "${e.letter}"\`: write \`form: "${e.to}"\` in its place` : "";
  const along = e.moves.filter((ref) => ref !== `${e.set}.${e.job}`);
  return `\`${e.file}\`: \`${e.set}\`.\`${e.job}\`: \`${e.from}\` → \`${e.to}\`${letter}${along.length ? `; moves with it: ${along.map((ref) => `\`${ref}\``).join(", ")}` : ""}`;
}

function landingLines(landing: Landing): string[] {
  if (landing.kind === "structural") return ["### Doc examples", "", `It respells ${plural(landing.count, "doc example")}.`, "", ...(landing.commands.length ? fence("sh", landing.commands) : ["Commands: none"])];
  if (landing.edits.length === 0) return ["### Landing", "", "It moves no spelling, so there is no inventory edit and nothing to retie."];
  const { count, files, reviews } = landing.respelled;
  return [
    "### Landing",
    "",
    "Edit each moved member where it is spelled, and commit the edits:",
    "",
    ...list(landing.edits.map(editLine)),
    "",
    `Then [the closed-form retie](${fromIdeas("docs/meta/procedures/retie.md", "closed-forms")}) respells ${plural(count, "place")} in ${plural(files, "file")}: pages, fixtures, data, row witnesses and tests. It leaves ${plural(reviews, "line")} to review by hand.`,
    "",
    ...fence("sh", RETIE_COMMANDS),
  ];
}

function draftLines(record: BuildRecord, design: Design): string[] {
  const c = record.candidate;
  const inventory = Object.entries(c.trade ?? {}).flatMap(([set, byJob]) => Object.entries(byJob).map(([job, form]) => `\`${set}\`.\`${job}\`: \`${baseSpelling(design, set, job)}\` → \`${form}\``));
  const removed = (c.rows?.remove ?? []).map((id) => `removes \`${id}\``);
  const added = (c.rows?.add ?? []).map((a) => `adds \`${a.row.id}\` to \`${a.file}\``);
  const declared = (c.declare ?? []).map((d) => `${d.verdict}: \`${d.text}\``);
  const out = ["Inventory change:", "", ...list(inventory), "", "Row change:", "", ...list([...removed, ...added])];
  for (const a of c.rows?.add ?? []) out.push("", ...fence("json", JSON.stringify(a.row, null, 2).split("\n")));
  out.push("", "Declared reading changes:", "", ...list(declared), "");
  if (record.kind === "structural") {
    invariant(record.worktree && record.cost, () => `design search: structural build ${record.id} has no worktree or cost`);
    out.push(`Structural: branch \`${record.worktree.branch}\` (worktree \`${record.worktree.path}\`), estimated ${usd(record.cost.estimateUsd)}, spent ${usd(record.cost.spentUsd)}.`);
  } else out.push("Searched: built in process by `--build`, with no worktree or branch.");
  return out;
}

function learnerLines(learner: DossierInput["learner"]): string[] {
  if ("notRun" in learner) return [`Did not run: ${learner.notRun}.`];
  const k = learner.predicted.length;
  const n = learner.witnesses.length;
  const share = n ? ` (${Math.round((k / n) * 100)}%)` : "";
  const predictions = learner.predictions.map((p) => `${p.verdict} \`${p.sentence}\`${p.english ? ` (${p.english})` : ""}: ${p.restsOn}`);
  return [
    `The fresh reader predicted ${k} of ${n} witnesses${share}; estimated ${usd(learner.estimateUsd)}, spent ${usd(learner.spentUsd)}.`,
    "",
    "The draft:",
    "",
    ...learner.draft.paragraph.split("\n").map((l) => `> ${l}`),
    "",
    ...list(learner.draft.examples.map((e) => `\`${e.ageben}\`: ${e.english}`)),
    "",
    "<details><summary>The fresh reader's predictions</summary>",
    "",
    ...list(predictions),
    "",
    "</details>",
  ];
}

export type DossierOptions = DecisionOptions & LimitOptions;

/** The dossier's whole idea file: the header lines, then the move, the terms, the oracle, the landing, the decisions and limits, the draft, the learner, and the feature criteria last. */
export function dossierMarkdown(input: DossierInput, options: DossierOptions = {}): string {
  const { record, landing, design } = input;
  const lines = [
    `# Design search: ${record.id}`,
    "",
    `**Status:** IDEA, ${input.date}: written by the design search's \`--dossier ${record.id}\` from the build of ${record.builtAt}; no user decision yet.`,
    "",
    `**Related:** [design search](${fromIdeas("docs/meta/design-search.md")}), [design decisions](${fromIdeas(DECISIONS_PAGE)}), [feature criteria](${fromIdeas(CRITERIA_PAGE)})`,
    "",
    "## Problem",
    "",
    `${record.move} (family \`${record.family}\`).`,
    "",
    `Route: ${record.route}.`,
    "",
    "## Sketch",
    "",
    "### Cost terms",
    "",
    ...termLines(record),
    "",
    "### Oracle",
    "",
    ...oracleLines(record),
    "",
    ...landingLines(landing),
    "",
    "### Decisions and limits",
    "",
    "Design decisions it touches:",
    "",
    ...list(touchedDecisions(record, design, options)),
    "",
    "Pins and closed cells near it:",
    "",
    ...list(nearbyLimits(record, design, options)),
    "",
    "### Draft",
    "",
    ...draftLines(record, design),
    "",
    "### Simulated learner",
    "",
    ...learnerLines(input.learner),
    "",
    "## Open questions",
    "",
    `The [feature criteria](${fromIdeas(CRITERIA_PAGE)}), unanswered: the user's to judge.`,
    "",
    ...featureCriteria().map((c) => `- [ ] ${c}`),
  ];
  return `${lines.join("\n")}\n`;
}

/** A dossier whose idea file is already there: a rerun never overwrites an idea the user may have edited. */
export class DossierExistsError extends Error {}

/** Writes the dossier's idea file and returns its path; throws `DossierExistsError` when the file is already there. It writes nothing else. */
export function writeDossier(input: DossierInput, root = REPO_ROOT, options: DossierOptions = {}): string {
  const path = dossierPath(input.record, root);
  if (existsSync(path)) throw new DossierExistsError(`${relative(root, path)} exists already: the dossier never overwrites an idea`);
  const text = dossierMarkdown(input, options);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text, { flag: "wx" });
  return path;
}
