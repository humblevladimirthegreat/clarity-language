#!/usr/bin/env tsx
/**
 * Writes subagent briefs from a plan (docs/meta/procedures/conducting.md, *Running with subagents*, step 2).
 *
 *   npm run -s brief -- PLAN --phase ID --write DIR [--notes DIR]
 *   npm run -s brief -- PLAN UNIT… --write DIR [--notes DIR]
 *   npm run -s brief -- PLAN UNIT
 *   npm run -s brief -- PLAN UNIT --as ID --write DIR [--notes DIR]
 *
 *   PLAN         the plan file, relative to the current folder
 *   --phase ID   brief every unit of phase ID (`1` or `P1`) and its tail; give it or UNIT…, not both
 *   UNIT…        brief these plan units only
 *   --as ID      brief the one named UNIT as the continuation ID (see below)
 *   --write DIR  write each brief to DIR/brief-<ID>.md and print a summary line per brief; default none,
 *                which prints the one brief itself to stdout (more than one unit then is an error)
 *   --notes DIR  add DIR/<ID>.md, when it exists, under *Conductor notes*; default none
 *   --help, -h   print this comment and exit
 *
 * With `--phase` it refuses a wave over this machine's unit cap
 * (`MAX_WORKERS`; scripts/lib/unit-cap.ts). `--as ID` takes no `--phase`, and ID is no plan unit's id; it
 * briefs the unit under the id ID: the brief file, the notes file and the worktree path use ID, the
 * heading names both, and the paragraph, wave, **Reserved** list and warnings stay the plan unit's. The summary
 * line per brief holds the path, its size in lines, and its
 * warnings (`large`, `survey`, `realize`, `shared`, `shape`, `link`, `cite`, `checks`), which go on that line only, never into the brief. After those lines
 * it prints on stderr one line per `large` unit, saying what the tag asks for (`largeAdvice`). The stdout
 * brief is for a person; a conductor never prints a finished brief.
 *
 * A brief holds, in order: a *Read … now* line per stub (a **May edit** file of at most 20 lines that
 * exists in the unit's worktree, or in the checkout before `unit-worktree add`), then the `stub` rule's
 * text (scripts/lib/brief-rules.ts); the plan's path, with the
 * line its *Open decisions* heading starts on; the worktree path, from
 * the same function `npm run -s unit-worktree -- path <ID>…` calls, for the whole wave at once, and its
 * path rules (a tail unit gets none); the unit's paragraph; each same-page section it links to; under
 * *Epic sections* (or *Story sections*), each section of the epic (or lone story) it cites as `` `name.md#id` ``
 * (only when the plan has an **Epic:** or **Story:** header line; an epic is found with `epicFile`, ready then
 * refining, and a lone story with `storyFile`, which resolves only the **Story:** line's own file; a backtick anchor
 * whose file it does not find, other than the header line's, is not a cite and is left alone; a cite to a missing
 * section, or to a missing epic or story file, gets the warning `cite`). A tooling-only plan with neither line has
 * none. Then, under *Procedure*, the procedure sections its agent line cites (scripts/lib/brief-procedure.ts): a cite
 * is a backticked span that holds the arguments of one `npm run -s procedure --` call, a page and tasks
 * (`` `backlog write-story` ``) or sections by id (`` `planning#cites` ``), and a link to a meta page with an anchor
 * is an id cite. The part also holds the matched sections: those of every tagged meta page whose `when:` tag has an
 * `edits` glob that matches a **May edit** path (a folder on that list matches through the files git tracks under
 * it) or a `runs` name that is an `npm run` script the unit's items or the plan's *Checks* section name. The part
 * holds one block per page, the cited pages first, as that command prints it: the page's cited and matched sections,
 * read from the checkout the plan is in and each printed once, then the list of the sections it left out. The
 * block's first line names what was cited, then, after *matched*, the matched sections. A page named with no task
 * and no id gets one line and no section, and with no cite and no matched section the part is one line. A cite
 * whose page, task or id does not resolve gets the warning `cite`. A part's size, and a unit's item and file counts
 * (`splitShape`), get no warning: they are never an action item for the planner, and the retro pack's *Unit shape*
 * names them (scripts/lib/token-report-unit-shape.ts). Then the
 * **Reserved** list; the turn cap; the rule digest; under *Rules for this unit*, each conditional rule of scripts/lib/brief-rules.ts that the unit's items,
 * **May edit** paths, or the plan's *Checks* section and digest trigger (no heading when none does); and
 * `--notes DIR/<ID>.md` when it exists, under *Conductor notes*.
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  resolveSection,
  sameLinks,
  type LinkedSection,
} from "./lib/page-section.ts";
import {
  findPhase,
  noWaveWords,
  parsePlan, type Plan,
  type PlanUnit
} from "./lib/old-plans.ts";
import { procedurePart } from "./lib/brief-procedure.ts";
import { briefRules, editPaths, runScripts, type RuleContext } from "./lib/brief-rules.ts";
import { epicFile, isEditorNote, storyFile } from "./lib/plan-paths.ts";
import { UNIT_CAP_ENV, phaseOverCap, unitCap } from "./lib/unit-cap.ts";
import { checkoutRoot, unitPaths, UnitWorktreeError } from "./unit-worktree.ts";

/** A **May edit** file this short counts as a stub the worker must Read before its first Write. */
export const STUB_MAX_LINES = 20;

export const TURN_CAP =
  "At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report **left:** and **read:**.";

/** The registry files step 2 of *Running with subagents* reserves when the digest names none. */
export const DEFAULT_RESERVED =
  "the lexicon CSVs, `docs/meta/interpreter.md`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, the drill allowlist, level reviews, the round-trip ratchet, `scripts/lib/test-doc-reads.json`, `AGENTS.md`";

const USAGE = "usage: npm run -s brief -- PLAN (--phase ID | UNIT… | UNIT --as ID) [--write DIR] [--notes DIR]";

/** Lines in a file's text, not counting a final newline. */
export function lineCount(text: string): number {
  return text === "" ? 0 : text.replace(/\n$/, "").split("\n").length;
}

/** The **May edit** files that exist under `base` as files of at most STUB_MAX_LINES lines, as absolute paths. */
export function stubFiles(files: readonly string[], base: string): string[] {
  return files
    .map((file) => join(base, file))
    .filter((path) => existsSync(path) && statSync(path).isFile() && lineCount(readFileSync(path, "utf8")) <= STUB_MAX_LINES);
}

/** A unit whose **May edit** line names more files than this outside the editor notes gets the warning `large`. */
export const LARGE_MAX_FILES = 15;

/** The line `brief` prints on stderr, after the summary lines, for a unit with the warning `large`: what the tag asks of the planner. */
export function largeAdvice(unit: PlanUnit): string {
  const count = (unit.mayEdit ?? []).filter(outsideEditorNotes).length;
  return (
    `${unit.id}: ${count} files on May edit. Units this wide have needed a second worker. Split it into units that share no file, ` +
    `or move its tests to a unit of the next wave, or say on its line why one worker finishes it.`
  );
}

const outsideEditorNotes = (file: string): boolean => !isEditorNote(file);

const STORE_SCHEMAS = "scripts/lib/backlog-schemas.ts";
const STORE_VERSION = "scripts/lib/backlog-store-version.json";

/** The line `brief` prints on stderr for a unit with the warning `store`: the version raise a schema change needs. */
export function storeAdvice(unit: PlanUnit): string {
  return (
    `${unit.id}: a schema change raises the store version and adds an upgrade step (backlog.md, The store): ` +
    `list \`backlog-store-version.json\` and \`backlog-store.ts\` on May edit, or say why the schema change needs no raise.`
  );
}

const overlaps = (a: string, b: string): boolean =>
  a === b || (a.endsWith("/") && b.startsWith(a)) || (b.endsWith("/") && a.startsWith(b));

/** A **May edit** path that reaches the reader or the solver: `src/interpret/read*.ts`, `translate*.ts`, `src/grammar/joins/`, or a folder holding them. */
const reachesReader = (file: string): boolean =>
  /^src\/interpret\/(?:read|translate)[^/]*\.ts$/.test(file) ||
  overlaps(file, "src/grammar/joins/") ||
  (file.endsWith("/") && "src/interpret/".startsWith(file));

/** The backticked paths under `src/` or `scripts/` an item names, each cut at its first space, `:` or `#`. */
const codePaths = (item: string): Set<string> =>
  new Set(
    [...item.matchAll(/`([^`]+)`/g)]
      .map((m) => m[1]!.split(/[\s:#]/)[0]!)
      .filter((path) => path.startsWith("src/") || path.startsWith("scripts/")),
  );

/**
 * A read-only survey: two or more items, each naming code under `src/` or `scripts/` that no other item names
 * and that is not on the unit's **May edit** line, so each item reads different code.
 */
const isSurvey = (unit: PlanUnit, files: readonly string[]): boolean => {
  if (unit.items.length < 2) return false;
  const named = unit.items.map(codePaths);
  if (named.some((paths) => paths.size === 0)) return false;
  const seen = new Set<string>();
  for (const paths of named)
    for (const path of paths) {
      if (seen.has(path) || files.some((file) => overlaps(file, path))) return false;
      seen.add(path);
    }
  return true;
};

/** A reproduction line: `→` after a backticked command (`npm run`, `npm test`, `node scripts/`, `npx `). */
const isReproduction = (line: string): boolean => /`(?:npm run|npm test|node scripts\/|npx )[^`]*`.*→/.test(line);

/** A sentence that opens with the word *Commit*, right after an item marker (`(1)`, `1.`) or a sentence end. */
const tellsToCommit = (paragraph: string): boolean => /(?:\(\d+\)|[.!?])\s+Commit\b/.test(paragraph);

/** A backticked `npm run verify` with none of the scoped or baseline flags: the phase's one full verify. */
const FULL_VERIFY = /`npm run verify\b(?![^`]*--(?:changed|since|baseline|last)\b)[^`]*`/;

/**
 * The warnings `checks`, once per plan, for each top-level bullet of its *Checks* section that repeats a check
 * conducting.md's commit order already runs (#commits): `round-trip -- --check` (or `--variants --check`) after
 * `--lower` of the same kind, which makes the same comparison (step 3), or `npm test --` before the full `verify`,
 * whose `test` job runs the suite (step 6).
 */
export function checksWarnings(planText: string): string[] {
  const body = resolveSection(planText, "checks")?.text;
  if (!body) return [];
  const out = new Set<string>();
  for (const step of body.split(/\n(?=[-*] )/)) {
    for (const kind of ["", "--variants "]) {
      const lower = step.indexOf(`round-trip -- ${kind}--lower`);
      if (lower >= 0 && step.indexOf(`round-trip -- ${kind}--check`, lower) > lower)
        out.add(`checks: round-trip ${kind}--check after ${kind}--lower, which makes the same comparison (conducting.md#commits, step 3)`);
    }
    const full = step.search(FULL_VERIFY);
    const test = step.search(/`npm test -- /);
    if (full >= 0 && test >= 0 && test < full)
      out.add("checks: npm test -- before the full verify, whose test job runs it (conducting.md#commits, step 6)");
  }
  return [...out];
}

/** A unit's size: its items, its **May edit** files outside the editor notes, and its reproduction lines. */
export type UnitSize = { items: number; files: number; reproductions: number };

export function unitSize(unit: PlanUnit): UnitSize {
  return {
    items: unit.items.length,
    files: (unit.mayEdit ?? []).filter(outsideEditorNotes).length,
    reproductions: unit.paragraph.split("\n").filter(isReproduction).length,
  };
}

/**
 * The shape planning.md's *When a unit splits* names: more than two items over more than one file outside the editor
 * notes, or two or more reproduction lines over more than five. Not a brief warning: the retro pack names it.
 */
export function splitShape(size: UnitSize): boolean {
  return (size.items > 2 && size.files > 1) || (size.reproductions >= 2 && size.files > 5);
}

/** The summary-line warnings for `unit`; `wave` holds the other units of its wave (none for a tail unit). */
export function unitWarnings(unit: PlanUnit, wave: readonly PlanUnit[]): string[] {
  const out: string[] = [];
  const files = unit.mayEdit ?? [];
  const outside = unitSize(unit).files;
  if (outside > LARGE_MAX_FILES) out.push("large");
  if (isSurvey(unit, files)) out.push("survey");
  if (files.some(reachesReader) && !files.some((file) => overlaps(file, "src/realize/"))) out.push("realize");
  if (files.some((file) => overlaps(file, STORE_SCHEMAS)) && !files.some((file) => overlaps(file, STORE_VERSION))) out.push("store");
  for (const other of wave) {
    if (other.id === unit.id) continue;
    for (const file of files) if ((other.mayEdit ?? []).some((f) => overlaps(f, file))) out.push(`shared ${file} (${other.id})`);
  }
  if (unit.mayEdit === null) out.push("shape: no May edit line");
  if (!unit.agentLine) out.push("shape: no agent line");
  else {
    if (!/\bmodel\b/.test(unit.agentLine)) out.push("shape: agent line without model");
    if (!/\beffort\b/i.test(unit.agentLine)) out.push("shape: agent line without effort");
  }
  if (!unit.conductor && tellsToCommit(unit.paragraph)) out.push("shape: an item tells the worker to commit");
  return out;
}

/** The **Reserved** part: the other wave units' files, then the digest's *Reserved* line or the defaults. */
export function reservedLines(plan: Plan, unit: PlanUnit, wave: readonly PlanUnit[], planPath: string): string[] {
  const others: string[] = [];
  for (const other of wave)
    if (other.id !== unit.id) for (const file of other.mayEdit ?? []) if (!others.includes(file)) others.push(file);
  const lines = ["You may not edit these files:", ""];
  if (others.length) lines.push(`- the other wave units' files: ${others.map((f) => `\`${f}\``).join(", ")}`);
  const digestLine = plan.digest?.reserved;
  if (digestLine) {
    lines.push(`- from the plan's digest: ${digestLine.replace(/^(\*\*|\*)?Reserved(\*\*|\*)?\s*(\([^)]*\))?:?\s*/, "")}`);
    if (/this proposal/.test(digestLine)) lines.push(`- this proposal is \`${planPath}\``);
  } else lines.push(`- the registry files: ${DEFAULT_RESERVED}`);
  return lines;
}

export type BriefInput = {
  planName: string;
  /** The plan's repo path. */
  planPath: string;
  /** The 1-based line of the plan's *Open decisions* heading; null when it has none. */
  openDecisionsLine: number | null;
  unit: PlanUnit;
  /** The id the unit is briefed under with `--as` (a continuation); absent for the plan unit's own id. */
  as?: string;
  /** The unit's worktree path; null for a tail unit. */
  worktree: string | null;
  stubs: readonly string[];
  linked: readonly LinkedSection[];
  /** The epic or story sections the unit's paragraph cites, and which of the two; none when the plan has neither line. */
  cited?: { kind: SourceKind; sections: readonly LinkedSection[] } | undefined;
  procedure: readonly string[];
  reserved: readonly string[];
  digest: string | null;
  /** The plan's *Checks* section body, which the conditional rules read; null when it has none. */
  checks: string | null;
  notes: string | null;
};

/** The brief's text, its twelve parts in order. */
export function briefText(input: BriefInput): string {
  const parts: string[] = [`# Brief: ${input.unit.id}, ${input.as ? `continuation ${input.as}, ` : ""}${input.planName}`];
  const rules = briefRules({ unit: input.unit, checks: input.checks, digest: input.digest, stubs: input.stubs });
  const stubRule = rules.find((rule) => rule.id === "stub");
  const unitRules = rules.filter((rule) => rule.id !== "stub");
  if (input.stubs.length)
    parts.push(
      [...input.stubs.map((path) => `Read \`${path}\` now, before anything else.`), ...(stubRule ? [stubRule.text] : [])].join("\n"),
    );
  const open = input.openDecisionsLine;
  parts.push(`The plan: \`${input.planPath}\`${open === null ? "." : `; its Open decisions start at line ${open}.`}`);
  const wt = input.worktree;
  if (wt)
    parts.push(
      `## Worktree\n\nYour worktree is \`${wt}\` (call it \`<wt>\`). Every Bash command starts \`cd ${wt} && \`; every Read, Edit and Write path starts \`${wt}/\`. Never \`cd\` anywhere else, and never edit the main checkout.`,
    );
  parts.push(`## Your unit (from the plan)\n\n${input.unit.paragraph}`);
  if (input.linked.length)
    parts.push(`## Linked sections\n\n${input.linked.map((s) => `### ${s.heading}\n\n${s.text}`).join("\n\n")}`);
  if (input.cited?.sections.length)
    parts.push(`## ${input.cited.kind === "epic" ? "Epic" : "Story"} sections\n\n${input.cited.sections.map((s) => `### ${s.heading}\n\n${s.text}`).join("\n\n")}`);
  parts.push(`## Procedure\n\n${input.procedure.join("\n")}`);
  parts.push(`## Reserved\n\n${input.reserved.join("\n")}`);
  parts.push(`## Turn cap\n\n${TURN_CAP}`);
  if (input.digest) parts.push(`## Rule digest\n\n${input.digest}`);
  if (unitRules.length) parts.push(`## Rules for this unit\n\n${unitRules.map((rule) => `- ${rule.text}`).join("\n")}`);
  if (input.notes !== null) parts.push(`## Conductor notes\n\n${input.notes.trim()}`);
  return parts.join("\n\n") + "\n";
}

/** The same-page sections a unit's paragraph links to, and the ids that resolve to none. */
export function linkedSections(planText: string, unit: PlanUnit): { sections: LinkedSection[]; missing: string[] } {
  const sections: LinkedSection[] = [];
  const missing: string[] = [];
  for (const id of sameLinks(unit.paragraph)) {
    const section = resolveSection(planText, id);
    if (section) sections.push(section);
    else missing.push(id);
  }
  return { sections: outermost(sections), missing };
}

/** The sections not inside another of `sections` (a subsection of a linked heading is already in the brief). */
function outermost<T extends LinkedSection>(sections: readonly T[], same: (a: T, b: T) => boolean = () => true): T[] {
  const inside = (a: T, b: T): boolean => {
    if (a === b || !same(a, b) || b.start > a.start || a.end > b.end) return false;
    return a.start !== b.start || a.end !== b.end || sections.indexOf(a) > sections.indexOf(b);
  };
  return sections.filter((a) => !sections.some((b) => inside(a, b)));
}

/** Where a plan's cites resolve: an epic, or a lone story. */
export type SourceKind = "epic" | "story";

/**
 * The epic a plan's **Epic:** header line names, or the lone story its **Story:** line names (the line's first
 * backtick `.md` file, without its folder), or null when the header has neither (a tooling-only plan).
 */
export function planSource(planText: string): { kind: SourceKind; file: string } | null {
  for (const line of planText.split("\n")) {
    if (/^##\s/.test(line)) break;
    const m = /^\*\*(Epic|Story):\*\*.*?`([^`\s]+\.md)`/.exec(line);
    if (m) return { kind: m[1] === "Epic" ? "epic" : "story", file: m[2]!.replace(/^.*\//, "") };
  }
  return null;
}

/** Cites (`` `name.md#id` ``) in `text`, in order of first use. */
export function sourceCites(text: string): { file: string; id: string }[] {
  const out: { file: string; id: string }[] = [];
  for (const m of text.matchAll(/`([^`\s/#]+\.md)#([^`\s]+)`/g))
    if (!out.some((c) => c.file === m[1] && c.id === m[2])) out.push({ file: m[1]!, id: m[2]! });
  return out;
}

/**
 * The epic or story sections a unit's paragraph cites, found under the checkout at `root`, and the cites that
 * resolve to no file or no section (`name.md#id: no such epic` / `story` / `section`), led by the header line's own
 * file when it resolves to none. A plan with neither an **Epic:** nor a **Story:** line has none of either. An epic
 * plan resolves a cite's file with `epicFile`; a story plan resolves only its own story's file, with `storyFile`.
 * A backtick anchor whose file is not found and that the header line does not name (a grammar page's
 * `` `causation.md#if` ``) is not a cite and is left alone.
 */
export function citedSections(
  planText: string,
  unit: PlanUnit,
  root: string,
): { kind: SourceKind | null; sections: LinkedSection[]; missing: string[] } {
  const source = planSource(planText);
  if (source === null) return { kind: null, sections: [], missing: [] };
  const { kind, file: header } = source;
  const find = (file: string): string | null => {
    if (kind === "epic") return epicFile(root, file);
    const path = storyFile(root, file.replace(/\.md$/, ""));
    return file === header && existsSync(path) ? path : null;
  };
  const line = kind === "epic" ? "**Epic:**" : "**Story:**";
  const found: (LinkedSection & { file: string })[] = [];
  const missing: string[] = find(header) ? [] : [`${header}: no such ${kind} (the ${line} line)`];
  const texts = new Map<string, string | null>();
  for (const { file, id } of sourceCites(unit.paragraph)) {
    if (!texts.has(file)) {
      const path = find(file);
      texts.set(file, path ? readFileSync(path, "utf8") : null);
    }
    const text = texts.get(file);
    if (text == null && file !== header) continue;
    const section = text == null ? null : resolveSection(text, id);
    if (section) found.push({ ...section, file });
    else missing.push(`${file}#${id}: no such ${text == null ? kind : "section"}`);
  }
  return { kind, sections: outermost(found, (a, b) => a.file === b.file).map(({ file: _file, ...s }) => s), missing };
}

export type Job = { unit: PlanUnit; wave: PlanUnit[]; tail: boolean };

/** The units to brief, each with its wave: a phase's wave and tail, or the named units. */
export function jobsFor(plan: Plan, phaseArg: string | null, ids: readonly string[]): Job[] {
  const byId = new Map(plan.units.map((u) => [u.id, u]));
  const get = (id: string): PlanUnit => {
    const unit = byId.get(id);
    if (!unit) throw new BriefError(`no unit paragraph for ${id} under ### Units`);
    return unit;
  };
  if (phaseArg !== null) {
    const phase = findPhase(plan, phaseArg);
    if (!phase) throw new BriefError(`no phase ${phaseArg} (phases: ${plan.phases.map((p) => p.id).join(", ") || "none"})`);
    if (plan.hasWaveLine && !phase.wave.length && !phase.tail.length && !phase.noWave)
      throw new BriefError(`phase ${phase.id}: no units in its wave line; name them as Units: A1, A2., or write no units for a phase with none`);
    const wave = phase.wave.map(get);
    return [...wave.map((unit) => ({ unit, wave, tail: false })), ...phase.tail.map((id) => ({ unit: get(id), wave: [], tail: true }))];
  }
  const named = ids.map(get);
  return named.map((unit) => {
    const phase = plan.phases.find((p) => p.wave.includes(unit.id));
    if (phase) return { unit, wave: phase.wave.map(get), tail: false };
    if (plan.phases.some((p) => p.tail.includes(unit.id))) return { unit, wave: [], tail: true };
    return { unit, wave: named.filter((u) => !plan.phases.some((p) => p.tail.includes(u.id))), tail: false };
  });
}

export class BriefError extends Error {}

type Args = { plan: string; phase: string | null; units: string[]; as: string | null; write: string | null; notes: string | null };

function parseArgs(argv: readonly string[]): Args {
  const args: Args = { plan: "", phase: null, units: [], as: null, write: null, notes: null };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    const value = (): string => {
      const v = argv[++i];
      if (v === undefined) throw new BriefError(`${arg} needs a value\n${USAGE}`);
      return v;
    };
    if (arg === "--phase") args.phase = value();
    else if (arg === "--as") args.as = value();
    else if (arg === "--write") args.write = value();
    else if (arg === "--notes") args.notes = value();
    else if (arg.startsWith("--")) throw new BriefError(`unknown flag ${arg}\n${USAGE}`);
    else if (!args.plan) args.plan = arg;
    else args.units.push(arg);
  }
  if (!args.plan || (args.phase === null) === (args.units.length === 0)) throw new BriefError(USAGE);
  if (args.as !== null && args.phase !== null) throw new BriefError(`--as briefs one named unit, not a phase\n${USAGE}`);
  if (args.as !== null && args.units.length !== 1) throw new BriefError(`--as briefs one unit, not ${args.units.length}\n${USAGE}`);
  return args;
}

export function main(argv: readonly string[], cwd = process.cwd()): number {
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log(readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]!.replace(/^#!.*\n|^\/\*\*\n?|^ \* ?/gm, ""));
    return 0;
  }
  try {
    const args = parseArgs(argv);
    const planFile = resolve(cwd, args.plan);
    if (!existsSync(planFile)) throw new BriefError(`no plan at ${args.plan}`);
    const root = checkoutRoot(cwd);
    const planPath = relative(root, planFile).split("\\").join("/");
    const planText = readFileSync(planFile, "utf8");
    const plan = parsePlan(planText);
    if (args.as !== null && plan.units.some((u) => u.id === args.as))
      throw new BriefError(`--as ${args.as}: already a unit of the plan; pick an id no unit has`);
    if (args.phase !== null) {
      const capped = phaseOverCap(planText, args.phase, unitCap());
      if (capped) throw new BriefError(`${capped}; run it where ${UNIT_CAP_ENV} is higher, or replan the phase`);
    }
    const jobs = jobsFor(plan, args.phase, args.units);
    if (args.phase !== null && !jobs.length) {
      const phase = findPhase(plan, args.phase);
      const words = phase?.noWave ? noWaveWords(planText, phase.id) : null;
      const holds = words ? `it says "${words}"` : `it holds "no wave", "no unit" or "no units"`;
      const why = phase?.noWave ? `; its line reads as no wave (${holds}); if the phase has units, reword that line` : "";
      console.error(`phase ${args.phase}: no units to brief${why}`);
    }
    if (!args.write && jobs.length !== 1) throw new BriefError(`${jobs.length} briefs: name one unit, or pass --write DIR`);
    const idOf = (job: Job): string => args.as ?? job.unit.id;
    const waveIds = jobs.filter((j) => !j.tail).map(idOf);
    const paths = waveIds.length ? unitPaths(cwd, waveIds) : [];
    const worktreeOf = new Map(waveIds.map((id, i) => [id, paths[i]!]));
    const advice: string[] = [];
    const checks = checksWarnings(planText);
    const checksText = resolveSection(planText, "checks")?.text ?? null;
    for (const job of jobs) {
      const id = idOf(job);
      const wt = job.tail ? null : worktreeOf.get(id)!;
      const base = wt && existsSync(wt) ? wt : root;
      const { sections, missing } = linkedSections(planText, job.unit);
      const cited = citedSections(planText, job.unit, root);
      const stubs = stubFiles(job.unit.mayEdit ?? [], base);
      const ctx: RuleContext = { unit: job.unit, checks: checksText, digest: plan.digest?.text ?? null, stubs };
      const procedure = procedurePart(job.unit.agentLine, posix.dirname(planPath), wt, root, { edits: editPaths(ctx), runs: runScripts(ctx) });
      const notesFile = args.notes ? resolve(cwd, args.notes, `${id}.md`) : null;
      const text = briefText({
        planName: planPath.replace(/^.*\//, "").replace(/\.md$/, ""),
        planPath,
        openDecisionsLine: plan.openDecisionsLine,
        unit: job.unit,
        ...(args.as !== null ? { as: args.as } : {}),
        worktree: wt,
        stubs,
        linked: sections,
        cited: cited.kind ? { kind: cited.kind, sections: cited.sections } : undefined,
        procedure: procedure.lines,
        reserved: reservedLines(plan, job.unit, job.wave, planPath),
        digest: ctx.digest,
        checks: ctx.checks,
        notes: notesFile && existsSync(notesFile) ? readFileSync(notesFile, "utf8") : null,
      });
      const warnings = [
        ...unitWarnings(job.unit, job.wave),
        ...missing.map((id) => `link #${id} not found`),
        ...cited.missing.map((cite) => `cite ${cite}`),
        ...procedure.missing.map((cite) => `cite ${cite}`),
        ...checks,
      ];
      if (warnings.includes("large")) advice.push(largeAdvice(job.unit));
      if (warnings.includes("store")) advice.push(storeAdvice(job.unit));
      if (!args.write) {
        process.stdout.write(text);
        if (warnings.length) console.error(`warnings: ${warnings.join("; ")}`);
        continue;
      }
      const out = join(args.write, `brief-${id}.md`);
      const outFile = isAbsolute(out) ? out : resolve(cwd, out);
      mkdirSync(dirname(outFile), { recursive: true });
      writeFileSync(outFile, text);
      console.log(`${out} ${text.split("\n").length - 1} lines${warnings.length ? `  ${warnings.map((w) => `[${w}]`).join(" ")}` : ""}`);
    }
    for (const line of advice) console.error(line);
    return 0;
  } catch (error) {
    if (!(error instanceof BriefError) && !(error instanceof UnitWorktreeError)) throw error;
    console.error(error.message);
    return 2;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
