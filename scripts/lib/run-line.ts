// The fields every session line of tmp/state/full-runs.jsonl shares at schema 2 (scripts/lib/full-runs-line.ts): who
// the session is (`startFields`, written on the start line) and what it did (`endFields`, added at exit). The phase owner's
// launcher (scripts/conduct.ts) writes them, and the runner's agents do.
import { existsSync, readFileSync } from "node:fs";

import { parseStoryText } from "./backlog.ts";
import { RUN_LINE_SCHEMA } from "./full-runs-line.ts";
import { lineKinds } from "./git-line-stats.ts";
import { git, gitRaw, type GitRun } from "./git-run.ts";
import { storyFile } from "./plan-paths.ts";
import { heavyWaitMs } from "./run-line-join.ts";
import { agentsByType, sessionSubagents, unitCosts } from "./session-agents.ts";
import { readHeavyRuns } from "./token-report-story.ts";
import type { Checkout } from "./checkouts.ts";

/**
 * The epic of story `story` in `cwd`: the `epic` of its file's JSON frontmatter (`docs/backlog/stories/` first, then
 * `docs/backlog/done/`), null for a lone story; undefined when neither folder holds it. A file that does not parse throws.
 */
function storyEpic(cwd: Checkout, story: string): string | null | undefined {
  const file = storyFile(cwd, story);
  if (!existsSync(file)) return undefined;
  const { epic } = parseStoryText(readFileSync(file, "utf8")).front;
  return typeof epic === "string" ? epic : null;
}

/**
 * The start fields of a session line: `schema` 2, `role`, `story` (`id` without an `opt-` prefix) and `epic` (the
 * story file's, null for a lone story; absent when `cwd` has no story file of that id).
 */
export function startFields(cwd: Checkout, id: string, role: string): Record<string, unknown> {
  const story = id.replace(/^opt-/, "");
  const epic = storyEpic(cwd, story);
  return { schema: RUN_LINE_SCHEMA, role, story, ...(epic === undefined ? {} : { epic }) };
}

/** The commits in `from..to`; undefined when git fails. */
function commitCount(cwd: string, from: string, to: string, run: GitRun): number | undefined {
  const r = run(cwd, "rev-list", "--count", `${from}..${to}`);
  if (!r.ok) return undefined;
  const n = Number(r.out);
  return Number.isInteger(n) ? n : undefined;
}

export type EndInput = {
  /** A git runner for the commit count and the line diffs; default: the real ones. */
  git?: GitRun;
  /** The checkout the session ran in. */
  cwd: string;
  session: string;
  start: Date;
  end: Date;
  headStart: string | null;
  headEnd: string | null;
  /** The main checkout's root (`mainCheckoutRoot(cwd)`), where the heavy-run log and the transcripts' project folder are. */
  mainRoot: string;
  /** The folder of transcript project folders, for a test; `repoProjectDirs`'s default otherwise. */
  projects?: string;
  /** A phase's planned unit ids, for `units`; absent for a session that runs no plan units. */
  unitIds?: readonly string[];
};

/**
 * The exit fields of a session line: `wall_ms`; `commits` and `lines` (`lineKinds`) of `headStart..headEnd`, absent
 * when either head is null or git fails; `heavy_wait_ms`, the heavy-lock wait of `cwd`'s runs inside the session,
 * absent when there is no heavy-run log; `agents` (`agentsByType`), absent when no project folder holds the session; and,
 * given `unitIds`, `units` (`unitCosts`), absent likewise.
 */
export function endFields(o: EndInput): Record<string, unknown> {
  const fields: Record<string, unknown> = { wall_ms: o.end.getTime() - o.start.getTime() };
  if (o.headStart && o.headEnd) {
    const commits = commitCount(o.cwd, o.headStart, o.headEnd, o.git ?? git);
    if (commits !== undefined) fields["commits"] = commits;
    const lines = lineKinds(o.cwd, o.headStart, o.headEnd, o.git ?? gitRaw);
    if (lines) fields["lines"] = lines;
  }
  const wait = heavyWaitMs({ start: o.start.toISOString(), end: o.end.toISOString() }, o.cwd, readHeavyRuns(o.mainRoot));
  if (wait !== undefined) fields["heavy_wait_ms"] = wait;
  const subs = sessionSubagents(o.session, o.mainRoot, o.projects);
  if (subs !== undefined) {
    fields["agents"] = agentsByType(subs);
    if (o.unitIds?.length) fields["units"] = unitCosts(subs, o.unitIds);
  }
  return fields;
}
