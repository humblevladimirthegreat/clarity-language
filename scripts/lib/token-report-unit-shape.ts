// The retro pack's *Unit shape* (`token-report --story <id> --retro`): each phase's units as the plan stood at the
// commit its conductor started from, with the sizes `npm run brief` no longer warns on: the items, the **May edit**
// files outside the editor notes and the reproduction lines (`unitSize`, and `split` when they make planning.md's
// *When a unit splits* shape), the size of the **May edit** files at that commit (`editSizeAt`), and the *Procedure*
// part, named when it is over `PROCEDURE_LIMIT_TOKENS`. A size is never an action item for the planner; the retro
// judges from the unit's transcripts whether it cost anything. The procedure part is measured against the meta pages
// as they stand now, not as they stood then.
import { spawnSync } from "node:child_process";
import { posix } from "node:path";

import { jobsFor, splitShape, unitSize, type UnitSize } from "../brief.ts";
import { parsePlan, resolveSection } from "./brief-plan.ts";
import { PROCEDURE_LIMIT_TOKENS, procedureOverrun, procedurePart } from "./brief-procedure.ts";
import { editPaths, runScripts, type RuleContext } from "./brief-rules.ts";
import { lineRole, phaseLabel } from "./full-runs-line.ts";
import { PLAN_DIRS } from "./plan-paths.ts";
import { CHARS_PER_TOKEN } from "./token-report-parse.ts";
import type { StoryRun } from "./token-report-story.ts";

/** The plan `proposal` at commit `sha`, with its repo path, or null when neither plan folder holds it there. */
export function planAt(root: string, sha: string, proposal: string): { path: string; text: string } | null {
  for (const dir of PLAN_DIRS) {
    const path = `${dir}/${proposal}`;
    const r = spawnSync("git", ["show", `${sha}:${path}`], { cwd: root, encoding: "utf8" });
    if (r.status === 0) return { path, text: r.stdout };
  }
  return null;
}

/**
 * The size at commit `sha` of the **May edit** entries `paths`, editor notes included: `tokens` sums the files an
 * entry names (a glob's matches, each file once) at `CHARS_PER_TOKEN` bytes a token; `added` counts the plain file
 * entries that are not in the tree there (the unit creates them); `dirs` counts the entries that end in `/`, which
 * are not sized, since a unit edits a few of a folder's files, not all of them.
 */
export type EditSize = { tokens: number; added: number; dirs: number };

/** Each commit's blobs, path to bytes; `git ls-tree` takes no glob pathspec, so the whole tree is listed once. */
const trees = new Map<string, Map<string, number>>();

function treeAt(root: string, sha: string): Map<string, number> {
  const key = `${root}\0${sha}`;
  let tree = trees.get(key);
  if (tree) return tree;
  tree = new Map();
  const r = spawnSync("git", ["ls-tree", "-r", "-l", "--full-tree", sha], { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  for (const line of r.status === 0 ? r.stdout.split("\n") : []) {
    const m = /^\S+ blob \S+\s+(\d+)\t(.+)$/.exec(line);
    if (m) tree.set(m[2]!, Number(m[1]));
  }
  trees.set(key, tree);
  return tree;
}

const isGlob = (p: string): boolean => /[*?]/.test(p);

/** A **May edit** glob as a regular expression over repo paths: `**` crosses folders, `*` and `?` do not. */
export function globRegExp(glob: string): RegExp {
  const body = glob
    .split(/(\*\*\/?|\*|\?)/)
    .map((part) => (part.startsWith("**") ? "(?:.*/)?" + (part.endsWith("/") ? "" : "[^/]*") : part === "*" ? "[^/]*" : part === "?" ? "[^/]" : part.replace(/[.+^${}()|[\]\\]/g, "\\$&")))
    .join("");
  return new RegExp(`^${body}$`);
}

export function editSizeAt(root: string, sha: string, paths: readonly string[]): EditSize {
  const files = paths.filter((p) => !p.endsWith("/"));
  const size: EditSize = { tokens: 0, added: 0, dirs: paths.length - files.length };
  if (files.length === 0) return size;
  const tree = treeAt(root, sha);
  const matched = new Set<string>();
  for (const p of files) {
    if (!isGlob(p)) {
      if (tree.has(p)) matched.add(p);
      else size.added++;
      continue;
    }
    const re = globRegExp(p);
    for (const file of tree.keys()) if (re.test(file)) matched.add(file);
  }
  let bytes = 0;
  for (const file of matched) bytes += tree.get(file)!;
  size.tokens = Math.ceil(bytes / CHARS_PER_TOKEN);
  return size;
}

/** One unit of a phase as the plan stood at the phase's start commit. */
export type UnitShape = { id: string; tail: boolean; size: UnitSize; edit: EditSize; procedureTokens: number; tags: string[] };

/** The units of the phase that started at `sha`, or a line saying why there are none. */
export function phaseUnitShapes(root: string, phase: string, sha: string, proposal: string): UnitShape[] | string {
  const plan = planAt(root, sha, proposal);
  if (!plan) return `no plan ${proposal} at ${sha.slice(0, 9)}`;
  const parsed = parsePlan(plan.text);
  const checks = resolveSection(plan.text, "checks")?.text ?? null;
  let jobs;
  try {
    jobs = jobsFor(parsed, phase, []);
  } catch (error) {
    return (error as Error).message;
  }
  return jobs.map(({ unit, tail }) => {
    const size = unitSize(unit);
    const ctx: RuleContext = { unit, checks, digest: parsed.digest?.text ?? null, stubs: [] };
    const part = procedurePart(unit.agentLine, posix.dirname(plan.path), null, root, { edits: editPaths(ctx), runs: runScripts(ctx) });
    const overrun = procedureOverrun(part);
    const tags = [...(splitShape(size) ? ["split"] : []), ...(overrun ? [overrun] : [])];
    return { id: unit.id, tail, size, edit: editSizeAt(root, sha, unit.mayEdit ?? []), procedureTokens: part.tokens, tags };
  });
}

/** `~12k` for 12,345 tokens, `~800` under a thousand. */
export const kTokens = (n: number): string => (n >= 1000 ? `~${Math.round(n / 1000)}k` : `~${n}`);

/** One line per unit of the phase that started at `sha`. */
export function phaseShapeLines(root: string, phase: string, sha: string, proposal: string): string[] {
  const shapes = phaseUnitShapes(root, phase, sha, proposal);
  if (typeof shapes === "string") return [`  ${phase}: ${shapes}`];
  return shapes.map(({ id, tail, size, edit, procedureTokens, tags }) => {
    const extra = [...(edit.added ? [`${edit.added} new`] : []), ...(edit.dirs ? [`${edit.dirs} folders unsized`] : [])];
    const sized = `May edit ${kTokens(edit.tokens)}t${extra.length ? ` (${extra.join(", ")})` : ""}`;
    const counts = `${size.items} items, ${size.files} files, ${size.reproductions} reproductions, ${sized}, procedure ~${procedureTokens}t`;
    return `  ${phase} ${id}${tail ? " (tail)" : ""}: ${counts}${tags.length ? `  ${tags.map((t) => `[${t}]`).join(" ")}` : ""}`;
  });
}

/** The phase lines `unitShapeLines` reads: each phase's first run (a rest has the same units) with its start commit. */
export const phaseStarts = (run: Pick<StoryRun, "fullRuns">) => run.fullRuns.filter((l) => lineRole(l) === "phase" && !l.rest && l.head_start);

/** The section: a heading, then each phase's first run in order. */
export function unitShapeLines(run: StoryRun, root: string): string[] {
  const lines = phaseStarts(run).flatMap((l) => phaseShapeLines(root, phaseLabel(l.phase) ?? "P?", l.head_start!, l.proposal));
  const heading =
    `\n## Unit shape at each phase's start: items, files on May edit outside the editor notes, reproduction lines, ` +
    `the May edit files' size at that commit (editor notes included), procedure part; ` +
    `[split] is planning.md#when-a-unit-splits's shape, [procedure] a part over ${PROCEDURE_LIMIT_TOKENS}t. ` +
    "Brief warns on neither: judge from the unit's transcripts whether its size cost anything";
  return [heading, ...(lines.length ? lines : ["  no phase line with a start commit"])];
}
