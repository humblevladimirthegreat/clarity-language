/**
 * The scripted plan check of `npm run run-queue` (docs/meta/procedures/queues.md#the-plan-check): what a plan must
 * hold before its first phase starts, checked with no model. Every phase's units have a paragraph, an agent line with
 * `model` and effort and a **May edit** line; no two units of one wave share a file; and each same-page link and
 * each cite of the plan's epic or story resolves, as does each procedure cite of a unit's agent line. A repo path the
 * plan names that is neither in the worktree nor one a unit may edit is a note, not an issue.
 *
 * Usage: npm run -s plan-check -- PLAN   (prints each issue and note, or `ok`; exits 1 on an issue)
 */
import { existsSync, readFileSync } from "node:fs";
import { join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { BriefError, citedSections, jobsFor, linkedSections, unitWarnings } from "../brief.ts";
import { parsePlan, type PlanUnit } from "./brief-plan.ts";
import { procedurePart } from "./brief-procedure.ts";
import { isNoLinkPath } from "./plan-paths.ts";

/** A backticked repo path: under a tracked top folder, with no placeholder or glob; a `:LINE` or `#id` after it is dropped. */
const REPO_PATH = /`((?:src|scripts|docs|data|\.claude)\/[A-Za-z0-9_./-]+?)(?::\d+(?:-\d+)?|#[^`\s]*)?`/g;

/** Whether a **May edit** entry (a file, a folder ending in `/`, or a glob) takes in `path`, a file or a folder. */
export function covers(mayEdit: string, path: string): boolean {
  const star = mayEdit.indexOf("*");
  const prefix = star >= 0 ? mayEdit.slice(0, star) : mayEdit;
  if (star >= 0 || prefix.endsWith("/")) return path.startsWith(prefix) || `${path.replace(/\/$/, "")}/` === prefix;
  return prefix === path;
}

/**
 * The repo paths `text` names in backticks that are not under `root` and that no unit may edit (a file a unit
 * creates is on its **May edit** line). Backlog files and plans are left out: they move between folders, and a plan
 * names them by file name.
 */
export function missingPaths(text: string, units: readonly PlanUnit[], root: string): string[] {
  const mayEdit = units.flatMap((u) => u.mayEdit ?? []);
  const out: string[] = [];
  for (const m of text.matchAll(REPO_PATH)) {
    const path = m[1]!.replace(/\.$/, "");
    if (out.includes(path) || isNoLinkPath(path) || existsSync(join(root, path))) continue;
    if (mayEdit.some((file) => covers(file, path))) continue;
    out.push(path);
  }
  return out;
}

/**
 * What the check found: `issues` the plan must fix before it runs, and `notes`, the paths it names that are neither
 * in the worktree nor on a **May edit** line. A note goes to the planner with the issues but never holds a plan
 * back, since a plan may name a file its conductor creates.
 */
export type PlanCheck = { issues: string[]; notes: string[] };

/** Checks the plan at `planFile` in the checkout `root`; each issue and note is one string the planner can act on. */
export function planIssues(root: string, planFile: string): PlanCheck {
  const text = readFileSync(planFile, "utf8");
  const plan = parsePlan(text);
  const issues: string[] = [];
  const planDir = posix.dirname(relative(root, planFile).split("\\").join("/"));
  for (const phase of plan.phases) {
    let jobs;
    try {
      jobs = jobsFor(plan, phase.id, []);
    } catch (error) {
      if (!(error instanceof BriefError)) throw error;
      const prefix = `phase ${phase.id}: `;
      issues.push(error.message.startsWith(prefix) ? error.message : prefix + error.message);
      continue;
    }
    for (const job of jobs) {
      const where = `unit ${job.unit.id} (phase ${phase.id})`;
      for (const w of unitWarnings(job.unit, job.wave))
        if (w.startsWith("shape") || /^shared \S+[^/\s] \(/.test(w)) issues.push(`${where}: ${w.replace(/^shape: /, "").replace(/^shared (\S+) \((\S+)\)$/, "shares `$1` with unit $2 of the same wave")}`);
      for (const id of linkedSections(text, job.unit).missing) issues.push(`${where}: the same-page link \`#${id}\` resolves to no section of the plan`);
      for (const cite of citedSections(text, job.unit, root).missing) issues.push(`${where}: cite ${cite}`);
      for (const cite of procedurePart(job.unit.agentLine, planDir, null, root).missing) issues.push(`${where}: cite ${cite}`);
    }
  }
  const notes = missingPaths(text, plan.units, root).map((path) => `\`${path}\` is not in the worktree and on no unit's **May edit** line: name the path that exists, or add it to the unit that creates it`);
  return { issues, notes };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: npm run -s plan-check -- PLAN");
    process.exit(2);
  }
  const { issues, notes } = planIssues(process.cwd(), resolve(file));
  for (const i of issues) console.log(`- ${i}`);
  for (const n of notes) console.log(`- note: ${n}`);
  if (!issues.length) console.log(notes.length ? "ok, with notes" : "ok");
  process.exitCode = issues.length ? 1 : 0;
}
