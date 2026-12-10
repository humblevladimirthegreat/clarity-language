// The retro pack's *Unit shape* (`token-report --story <id> --retro`): each phase's units as the plan stood at the
// commit its conductor started from, with the sizes `npm run brief` no longer warns on: the items, the **May edit**
// files outside the editor notes and the reproduction lines (`unitSize`, and `split` when they make planning.md's
// *When a unit splits* shape), and the *Procedure* part, named when it is over `PROCEDURE_LIMIT_TOKENS`. A size is
// never an action item for the planner; the retro judges from the unit's transcripts whether it cost anything.
// The procedure part is measured against the meta pages as they stand now, not as they stood then.
import { spawnSync } from "node:child_process";
import { posix } from "node:path";

import { jobsFor, splitShape, unitSize } from "../brief.ts";
import { parsePlan, resolveSection } from "./brief-plan.ts";
import { PROCEDURE_LIMIT_TOKENS, procedureOverrun, procedurePart } from "./brief-procedure.ts";
import { editPaths, runScripts, type RuleContext } from "./brief-rules.ts";
import { lineRole, phaseLabel } from "./full-runs-line.ts";
import { PLAN_DIRS } from "./plan-paths.ts";
import type { StoryRun } from "./token-report-story.ts";

/** The plan `proposal` at commit `sha`, with its repo path, or null when neither plan folder holds it there. */
function planAt(root: string, sha: string, proposal: string): { path: string; text: string } | null {
  for (const dir of PLAN_DIRS) {
    const path = `${dir}/${proposal}`;
    const r = spawnSync("git", ["show", `${sha}:${path}`], { cwd: root, encoding: "utf8" });
    if (r.status === 0) return { path, text: r.stdout };
  }
  return null;
}

/** One line per unit of the phase that started at `sha`. */
export function phaseShapeLines(root: string, phase: string, sha: string, proposal: string): string[] {
  const plan = planAt(root, sha, proposal);
  if (!plan) return [`  ${phase}: no plan ${proposal} at ${sha.slice(0, 9)}`];
  const parsed = parsePlan(plan.text);
  const checks = resolveSection(plan.text, "checks")?.text ?? null;
  let jobs;
  try {
    jobs = jobsFor(parsed, phase, []);
  } catch (error) {
    return [`  ${phase}: ${(error as Error).message}`];
  }
  return jobs.map(({ unit, tail }) => {
    const size = unitSize(unit);
    const ctx: RuleContext = { unit, checks, digest: parsed.digest?.text ?? null, stubs: [] };
    const part = procedurePart(unit.agentLine, posix.dirname(plan.path), null, root, { edits: editPaths(ctx), runs: runScripts(ctx) });
    const overrun = procedureOverrun(part);
    const tags = [...(splitShape(size) ? ["split"] : []), ...(overrun ? [overrun] : [])];
    const counts = `${size.items} items, ${size.files} files, ${size.reproductions} reproductions, procedure ~${part.tokens}t`;
    return `  ${phase} ${unit.id}${tail ? " (tail)" : ""}: ${counts}${tags.length ? `  ${tags.map((t) => `[${t}]`).join(" ")}` : ""}`;
  });
}

/** The section: a heading, then each phase's first run (a rest has the same units) in order. */
export function unitShapeLines(run: StoryRun, root: string): string[] {
  const starts = run.fullRuns.filter((l) => lineRole(l) === "phase" && !l.rest && l.head_start);
  const lines = starts.flatMap((l) => phaseShapeLines(root, phaseLabel(l.phase) ?? "P?", l.head_start!, l.proposal));
  const heading =
    `\n## Unit shape at each phase's start: items, files on May edit outside the editor notes, reproduction lines, procedure part; ` +
    `[split] is planning.md#when-a-unit-splits's shape, [procedure] a part over ${PROCEDURE_LIMIT_TOKENS}t. ` +
    "Brief warns on neither: judge from the unit's transcripts whether its size cost anything";
  return [heading, ...(lines.length ? lines : ["  no phase line with a start commit"])];
}
