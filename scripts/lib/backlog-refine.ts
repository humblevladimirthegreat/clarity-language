/**
 * The refinement report, `npm run backlog -- refine` (`docs/meta/procedures/backlog.md#refinement`): what a refinement sitting with
 * the user walks, one section per question. Git dates come from one `git log` call per file set: the stories' and the
 * epics' last edits, and the ideas' first commits (renames followed); the commits that last set the stories' priorities
 * from one `git log -G`. Read-only.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { opportunitySummary } from "../run-queue.ts";
import { agentDecisionSections, type Backlog, epicDependencies, epicPriority, finishedEpic, readiness, readStoryState, type Story } from "./backlog.ts";
import { backOffUntil, REFILL_KIND, refillDue, setsPriorityByRule } from "./backlog-standing.ts";
import { AGENT_DECISIONS_FILE, EPIC_DIRS, EPICS_READY_DIR, EPICS_REFINING_DIR, IDEAS_DIR, REJECTED_DIR, STORIES_DIR } from "./plan-paths.ts";

const md = (name: string): string => (name.endsWith(".md") ? name : `${name}.md`);
const folderName = (dir: string): string => `${dir.split("/").pop()}/`;
const day = (seconds: number): string => new Date(seconds * 1000).toISOString().slice(0, 10);
const DAY = 86400;

/** How old an idea may get with no epic before refinement lists it. */
export const IDEA_AGE_DAYS = 30;

function git(root: string, args: string[]): string {
  const run = spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return run.status === 0 ? run.stdout : "";
}

/** Each commit of `git log --format=%x00%ct` output: its time and its file lines. */
function commits(out: string): { time: number; lines: string[] }[] {
  return out
    .split("\0")
    .slice(1)
    .map((chunk) => {
      const [time, ...lines] = chunk.split("\n");
      return { time: Number(time), lines: lines.filter(Boolean) };
    });
}

/** Each of `rels`' (repo-relative paths under `dirs`) last commit time, in seconds, from one `git log`; a file git has no commit of is left out. */
export function lastEdits(root: string, dirs: readonly string[]): Map<string, number> {
  const out = new Map<string, number>();
  if (!dirs.length) return out;
  for (const c of commits(git(root, ["log", "--relative", "--format=%x00%ct", "--name-only", "--", ...dirs])))
    for (const file of c.lines) if (!out.has(file)) out.set(file, c.time);
  return out;
}

/** Each of `rels`' first commit time, in seconds, following renames, from one `git log` of the whole history; null when git has none. */
export function firstAdded(root: string, rels: string[]): Map<string, number | null> {
  const out = new Map<string, number | null>(rels.map((r) => [r, null]));
  if (!rels.length) return out;
  const log = commits(git(root, ["log", "--relative", "-M", "--diff-filter=AR", "--name-status", "--format=%x00%ct"]));
  for (const rel of rels) {
    let name = rel;
    let date: number | null = null;
    walk: for (const c of log)
      for (const line of c.lines) {
        const [status, a, b] = line.split("\t");
        if ((status === "A" ? a : b) !== name) continue;
        date = c.time;
        if (status === "A" || !a) break walk;
        name = a;
      }
    out.set(rel, date);
  }
  return out;
}

/** A commit that changed a story's priority: its short hash, its subject, and whether an AI made it. */
type PriorityCommit = { hash: string; subject: string; ai: boolean };

/**
 * Whether a commit is an AI commit: it has a `Co-Authored-By` trailer naming Claude, or (before the trailer was the
 * mark) its subject ends `[skip-cd]`. The runner's own commits carry neither; the ones that may set a priority are
 * matched by `setsPriorityByRule`.
 */
export const aiCommit = (subject: string, coAuthors: string): boolean => /\bclaude\b/i.test(coAuthors) || subject.trimEnd().endsWith("[skip-cd]");

/**
 * Each of `rels`' (repo-relative paths) last commit that changed its `"priority"` line, from one `git log -G`; a file
 * with no such commit is left out (`backlog.md#who-sets-a-priority`).
 */
export function lastPriorityCommits(root: string, rels: readonly string[]): Map<string, PriorityCommit> {
  const out = new Map<string, PriorityCommit>();
  if (!rels.length) return out;
  const format = "--format=%x00%h%x01%(trailers:key=Co-Authored-By,valueonly,separator=%x20)%x01%s";
  for (const chunk of git(root, ["log", "--relative", '-G"priority":', format, "--name-only", "--", ...rels]).split("\0").slice(1)) {
    const [head, ...files] = chunk.split("\n");
    const [hash, coAuthors, subject] = head!.split("\x01") as [string, string, string];
    const commit = { hash, subject, ai: aiCommit(subject, coAuthors) };
    for (const file of files) if (file && !out.has(file)) out.set(file, commit);
  }
  return out;
}

const mdFiles = (root: string, dir: string): string[] => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((f) => f.endsWith(".md")).sort() : []);

const rejected = (root: string, epic: string): boolean => existsSync(join(root, REJECTED_DIR, md(epic)));

const p = (n: number | null): string => (n === null ? "no priority" : `p${n}`);

/** The not-done stories in or behind a cycle of `after` links: they wait on a story that waits on them. */
function behindCycle(backlog: Backlog): Set<string> {
  const open = new Map(backlog.stories.filter((s) => s.status !== "done").map((s) => [s.id, s]));
  const reach = (id: string): Set<string> => {
    const seen = new Set<string>();
    const todo = [...(open.get(id)?.after ?? [])];
    while (todo.length) {
      const dep = todo.pop()!;
      if (seen.has(dep) || !open.has(dep)) continue;
      seen.add(dep);
      todo.push(...open.get(dep)!.after);
    }
    return seen;
  };
  const reaches = new Map([...open.keys()].map((id) => [id, reach(id)]));
  const onCycle = new Set([...open.keys()].filter((id) => reaches.get(id)!.has(id)));
  return new Set([...open.keys()].filter((id) => onCycle.has(id) || [...reaches.get(id)!].some((d) => onCycle.has(d))));
}

/** What story `s` waits on that will never land: a rejected epic, an epic depending on one, or a cycle. */
function neverLands(backlog: Backlog, s: Story, cycle: Set<string>): string[] {
  const out: string[] = [];
  if (s.epic !== null) {
    if (rejected(backlog.root, s.epic)) out.push(`epic ${md(s.epic)} rejected`);
    for (const dep of epicDependencies(backlog.root, s.epic)) if (rejected(backlog.root, dep)) out.push(`epic depends on ${dep}, rejected`);
  }
  if (cycle.has(s.id)) out.push("an `after` cycle");
  return out;
}

/** What a done story spent, from its state file: the phases it ran and the points they used. */
function spent(backlog: Backlog, s: Story): string {
  let state;
  try {
    state = readStoryState(backlog.root, s.id);
  } catch {
    return "spent unknown (state file does not parse)";
  }
  const phases = state.costs?.length ? new Set(state.costs.map((c) => c.phase)).size : state.phases?.length;
  if (phases === undefined) return "spent unknown";
  const points = (state.spent ?? []).reduce((sum, c) => sum + (c.points ?? 0), 0);
  return `spent ${phases} phase${phases === 1 ? "" : "s"}${points ? `, ${Math.round(points * 10) / 10} points` : ""}`;
}

const section = (title: string, lines: string[]): string[] => [title, ...(lines.length ? lines.map((l) => `  ${l}`) : ["  none"])];

/** Each standing epic's refill state (`backlog.md#refill`): ready stories, due, or the condition that holds it; then its back-off. */
function standingLines(backlog: Backlog): string[] {
  const out: string[] = [];
  for (const [name, info] of [...backlog.epics].sort(([a], [b]) => a.localeCompare(b))) {
    if (!info.standing) continue;
    const stories = backlog.stories.filter((s) => s.epic !== null && md(s.epic) === name && s.status !== "done");
    const ready = stories.filter((s) => readiness(backlog, s).ready).length;
    const due = refillDue(backlog, name, info.standing);
    const state = ready ? `${ready} ready, no refill needed` : due.due ? "due a refill" : `not due: ${due.reason}`;
    const wait = backOffUntil(backlog, name, info.standing);
    const backOff = wait ? `back-off until ${wait.until} after ${wait.empty ? "an empty refill" : "a refill that wrote stories"}` : "no back-off";
    const never = info.priority === null ? ", never next until it has one" : "";
    out.push(`${name} (${p(info.priority)}${never}): ${state}, ${due.awaiting} awaiting review; back-off ${info.standing.backOff} days, ${backOff}`);
  }
  return out;
}

/** The standing epics' stories not done with no priority, with their kind and `audit` label (`backlog.md#who-sets-a-priority`). */
function awaitingLines(backlog: Backlog, open: Story[]): string[] {
  const standing = (s: Story) => s.epic !== null && !!backlog.epics.get(md(s.epic))?.standing;
  return open
    .filter((s) => standing(s) && s.priority === null && s.kind !== REFILL_KIND)
    .sort((a, b) => md(a.epic!).localeCompare(md(b.epic!)) || a.id.localeCompare(b.id))
    .map((s) => `${s.id.padEnd(32)} ${md(s.epic!)}, kind ${s.kind ?? "none"}, ${s.audit ?? "no audit label"}`);
}

/**
 * The stories not done whose priority an AI commit (`aiCommit`) set last, other than the runner's
 * carryover or refill commit and an auditor's (`backlog.md#who-sets-a-priority`).
 */
function agentSetLines(backlog: Backlog, open: Story[]): string[] {
  const rel = (s: Story) => `${STORIES_DIR}/${s.id}.md`;
  const withPriority = open.filter((s) => s.priority !== null).sort((a, b) => a.id.localeCompare(b.id));
  const commits = lastPriorityCommits(backlog.root, withPriority.map(rel));
  return withPriority.flatMap((s) => {
    const c = commits.get(rel(s));
    return c && c.ai && !setsPriorityByRule(c.subject) ? [`${s.id} (${p(s.priority)}): ${c.hash} ${c.subject}`] : [];
  });
}

/** The refinement report's lines; `ledgerFile` is the optimization ledger (the repo's by default). */
export function refineReport(backlog: Backlog, ledgerFile?: string): string[] {
  const { root } = backlog;
  const open = backlog.stories.filter((s) => s.status !== "done");
  const epicFiles = EPIC_DIRS.flatMap((dir) => mdFiles(root, dir).map((name) => ({ name, dir, rel: `${dir}/${name}` })));
  const epicAt = new Map(epicFiles.map((e) => [e.name, e]));
  const storyEdits = lastEdits(root, [STORIES_DIR]);
  const epicEdits = lastEdits(root, EPIC_DIRS);

  const recheck: string[] = [];
  for (const s of open) {
    if (s.epic === null) continue;
    const epic = epicAt.get(md(s.epic));
    if (epic?.dir === EPICS_REFINING_DIR) recheck.push(`${s.id}: epic ${epic.name} in ${folderName(EPICS_REFINING_DIR)}`);
    else if (!epic && rejected(root, s.epic)) recheck.push(`${s.id}: epic ${md(s.epic)} in ${folderName(REJECTED_DIR)}`);
    if (!epic) continue;
    const storyDate = storyEdits.get(`${STORIES_DIR}/${s.id}.md`);
    const epicDate = epicEdits.get(epic.rel);
    if (storyDate !== undefined && epicDate !== undefined && epicDate > storyDate) recheck.push(`${s.id}: epic ${epic.name} changed ${day(epicDate)}, after the story (${day(storyDate)})`);
  }

  const noPriority = [
    ...epicFiles.filter((e) => epicPriority(root, e.name) === null).map((e) => `epic ${e.name} (${folderName(e.dir)})`),
    ...open.filter((s) => s.epic === null && s.priority === null).map((s) => `story ${s.id}`),
  ];

  const named = new Set(backlog.stories.flatMap((s) => (s.epic === null ? [] : [md(s.epic)])));
  const emptyEpics = epicFiles.filter((e) => e.dir === EPICS_READY_DIR && !named.has(e.name)).map((e) => e.name);
  const finished = epicFiles.filter((e) => e.dir === EPICS_READY_DIR && finishedEpic(backlog, e.name)).map((e) => e.name);
  const ideas = mdFiles(root, IDEAS_DIR).filter((name) => !epicAt.has(name));
  const added = firstAdded(root, ideas.map((name) => `${IDEAS_DIR}/${name}`));
  const now = Date.parse(`${backlog.today}T00:00:00Z`) / 1000;
  const oldIdeas = ideas.flatMap((name) => {
    const t = added.get(`${IDEAS_DIR}/${name}`);
    const age = t === null || t === undefined ? 0 : Math.floor((now - t) / DAY);
    return age > IDEA_AGE_DAYS ? [`${name} (${age} days, since ${day(t!)})`] : [];
  });

  const cycle = behindCycle(backlog);
  const never = open.flatMap((s) => {
    const why = neverLands(backlog, s, cycle);
    return why.length ? [`${s.id}: ${why.join("; ")}`] : [];
  });
  const allBlocked: string[] = [];
  for (const name of [...named].sort()) {
    const stories = open.filter((s) => s.epic !== null && md(s.epic) === name);
    if (stories.length && stories.every((s) => !readiness(backlog, s).ready)) allBlocked.push(`${name}: ${stories.length} open, none ready`);
  }

  const sizes: string[] = [];
  const sizeLine = (s: Story) => `  ${s.id.padEnd(32)} ${s.status.padEnd(8)} size ${String(s.size ?? "none").padEnd(5)}${s.status === "done" ? ` ${spent(backlog, s)}` : ""}`.trimEnd();
  const byPriority = (a: Story, b: Story) => (a.priority ?? Infinity) - (b.priority ?? Infinity) || a.id.localeCompare(b.id);
  for (const name of [...named].sort()) {
    sizes.push(`epic ${name} (${p(epicAt.has(name) ? epicPriority(root, name) : null)})`);
    sizes.push(...backlog.stories.filter((s) => s.epic !== null && md(s.epic) === name).sort(byPriority).map(sizeLine));
  }
  const lone = backlog.stories.filter((s) => s.epic === null).sort(byPriority);
  if (lone.length) sizes.push("lone stories", ...lone.map(sizeLine));

  return [
    ...section("stories to recheck against their epic:", recheck),
    ...section("no priority, not ready until they get one:", noPriority),
    ...section("ready epics with no story:", emptyEpics),
    ...section("finished epics, every story done (`npm run backlog -- close-epic NAME` moves its Decided by agent entries to the audit log and deletes it):", finished),
    ...section(`agent decisions to review, in ${AGENT_DECISIONS_FILE}:`, agentDecisionSections(root)),
    ...section(`ideas older than ${IDEA_AGE_DAYS} days with no epic:`, oldIdeas),
    ...section("stories blocked on what will never land:", never),
    ...section("epics whose open stories are all blocked:", allBlocked),
    ...section("size against spent:", sizes),
    ...section("standing epics:", standingLines(backlog)),
    ...section("awaiting review, a priority or a turn-down:", awaitingLines(backlog, open)),
    ...section("agent-set priorities:", agentSetLines(backlog, open)),
    ...section("no retro (skipRetro):", open.filter((s) => s.skipRetro === true).map((s) => `${s.id} (${s.epic === null ? "lone" : md(s.epic)})`)),
    ...opportunitySummary(ledgerFile),
  ];
}
