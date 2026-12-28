/**
 * The refinement report, `npm run backlog -- refine` (`docs/meta/procedures/refinement.md#refinement`): what a refinement sitting with
 * the user walks, one section per question. Git dates come from one `git log` call per file set: the stories' and the
 * epics' last edits, and the ideas' first commits (renames followed). Who set a priority, an epic's priority and what a
 * story spent come from the backlog's store. Read-only.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { opportunitySummary } from "../run-queue.ts";
import { type Backlog, epicDependencies, finishedEpic, hasDone, NO_DONE, readiness, type Story } from "./backlog.ts";
import type { BacklogRecords } from "./backlog-commands.ts";
import { EPIC_MOVE_SUBJECT, MIGRATION_SUBJECT, readEpicFile } from "./backlog-files.ts";
import { gitRaw, type GitRun } from "./git-run.ts";
import { lineRole, lineStory, phaseLabel, readRunLines, type RunLine } from "./full-runs-line.ts";
import { awaitingReview, epicPassesAge, FOLLOW_UPS_EPIC, followUpClusters, lastRefill, openRefill, REFILL_KIND, urgentItems, urgentSummary, urgentWords } from "./backlog-standing.ts";
import { firstEstimate, mapForecast, phasesRan } from "./backlog-sizes.ts";
import { passesWords } from "./check-passes.ts";
import { recordsOf, stateOf, StoreRecordError, storeFor } from "./backlog-store-for.ts";
import { ATTRIBUTION } from "./this-project.ts";
import { AGENT_DECISIONS_LEDGER, type EpicFile, epicFile, epicFiles as listEpics, epicRel, IDEAS_DIR, REJECTED_DIR, STORIES_DIR } from "./plan-paths.ts";
import { stepPoints } from "./step-readings.ts";
import { parseDecisions, refinementSummary } from "./agent-decisions.ts";
import { readRequired } from "../../src/fs-required.ts";

const folderName = (dir: string): string => `${dir.split("/").pop()}/`;
const day = (seconds: number): string => new Date(seconds * 1000).toISOString().slice(0, 10);
const DAY = 86400;

/** The folder of root-cause ideas, each a cause that several fixes made one case at a time share (`ideas.md`). */
export const ROOT_CAUSE_DIR = `${IDEAS_DIR}/root-cause`;

/** How old an idea may get with no epic before refinement lists it. */
export const IDEA_AGE_DAYS = 30;

/** `run`'s output of a `git log`, untrimmed; empty when git fails (no repository, or no commit yet). */
function log(root: string, run: GitRun, args: string[]): string {
  const r = run(root, ...args);
  return r.ok ? r.out : "";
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

/**
 * Each of `rels`' (repo-relative paths under `dirs`) last commit time, in seconds, from one `git log`; a file git has
 * no commit of is left out. The commit `migrate --write` made is passed over: it touched every story and epic at once,
 * so with it counted no epic would read as changed after its story, and the report would differ across the migration.
 * `run` runs the `git log`, untrimmed.
 */
export function lastEdits(root: string, dirs: readonly string[], run: GitRun = gitRaw): Map<string, number> {
  const out = new Map<string, number>();
  if (!dirs.length) return out;
  const args = ["log", "--relative", "--format=%x00%ct", "--name-only", "--fixed-strings", "--invert-grep", `--grep=${MIGRATION_SUBJECT}`, `--grep=${EPIC_MOVE_SUBJECT}`];
  for (const c of commits(log(root, run, [...args, "--", ...dirs])))
    for (const file of c.lines) if (!out.has(file)) out.set(file, c.time);
  return out;
}

/**
 * Each of `rels`' first commit time, in seconds, following renames, from one `git log` of the whole history (`run`,
 * untrimmed); null when git has none.
 */
export function firstAdded(root: string, rels: string[], run: GitRun = gitRaw): Map<string, number | null> {
  const out = new Map<string, number | null>(rels.map((r) => [r, null]));
  if (!rels.length) return out;
  const history = commits(log(root, run, ["log", "--relative", "-M", "--diff-filter=AR", "--name-status", "--format=%x00%ct"]));
  for (const rel of rels) {
    let name = rel;
    let date: number | null = null;
    walk: for (const c of history)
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

/**
 * Whether a commit is an AI commit: one of `coAuthors`, the values of its trailers of the attribution's key with a
 * space between, starts as the attribution's does (`ATTRIBUTION`), or (before the trailer was the mark) its subject ends `[skip-cd]`. Its one caller is the migration's reader (`backlog-legacy.ts`), which counts a
 * priority commit with this mark, and not known by its subject as the auditor's or the runner's, as an agent's.
 */
export const aiCommit = (subject: string, coAuthors: string): boolean => ` ${coAuthors}`.toLowerCase().includes(` ${ATTRIBUTION.value.toLowerCase()}`) || subject.trimEnd().endsWith("[skip-cd]");

const mdFiles = (root: string, dir: string): string[] => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((f) => f.endsWith(".md")).sort() : []);

const rejected = (root: string, epic: string): boolean => existsSync(join(root, REJECTED_DIR, epicFile(epic)));

const p = (n: number | null): string => (n === null ? "no priority" : `p${n}`);

/** The not-done stories in or behind a cycle of `after` links: they wait on a story that waits on them. */
function behindCycle(backlog: Backlog): Set<string> {
  const open = new Map<string, Story>(backlog.stories.filter((s) => s.status !== "done").map((s) => [s.id, s]));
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
    if (rejected(backlog.root, s.epic)) out.push(`epic ${epicFile(s.epic)} rejected`);
    for (const dep of epicDependencies(backlog.root, s.epic)) if (rejected(backlog.root, dep)) out.push(`epic depends on ${dep}, rejected`);
  }
  if (cycle.has(s.id)) out.push("an `after` cycle");
  return out;
}

/**
 * What a done story spent, from its record: the units its phases launched (a rest phase's again), the phases, and the
 * points they used; then its size against its run (`planning.md#phases`): its first estimate, its map forecast when
 * phase 1 made one, its final size and the phases it ran (`phasesRan`).
 */
function spent(backlog: Backlog, s: Story): string {
  let state;
  let sizes;
  try {
    state = stateOf(backlog.root, s.id);
    sizes = storeFor(backlog.root).story(s.id)?.sizes ?? [];
  } catch (e) {
    if (!(e instanceof StoreRecordError)) throw e;
    return "spent unknown (its record does not parse)";
  }
  const forecast = mapForecast(sizes);
  const ranPhases = phasesRan(state);
  const measures = `; first estimate ${firstEstimate(s.size, sizes) ?? "none"}${forecast === null ? "" : `, map forecast ${forecast}`}, final size ${s.size ?? "none"}, ran ${ranPhases ?? "?"}`;
  const phases = ranPhases ?? undefined;
  if (phases === undefined) return `spent unknown${measures}`;
  const units = state.costs?.length ? state.costs.reduce((sum, c) => sum + c.units, 0) : undefined;
  const points = (state.spent ?? []).reduce((sum, c) => sum + (stepPoints(c) ?? 0), 0);
  const phaseWord = `${phases} phase${phases === 1 ? "" : "s"}`;
  const ran = units === undefined ? phaseWord : `${units} unit${units === 1 ? "" : "s"} in ${phaseWord}`;
  return `spent ${ran}${points ? `, ${Math.round(points * 10) / 10} points` : ""}${measures}`;
}

/**
 * The efforts story `id`'s phase owners ran at, by its run lines (`lines`), in phase order: each phase's distinct
 * efforts, `/`-joined in the order its lines were written (a crashed launch, a rest or a handoff fix may add one), an
 * effort a line does not hold read as `?`; empty when no phase line names the story.
 */
function phaseEfforts(lines: RunLine[], id: string): string {
  const phases = new Map<string, { order: number; efforts: string[] }>();
  for (const line of lines) {
    if (lineRole(line) !== "phase" || lineStory(line) !== id) continue;
    const label = phaseLabel(line.phase) ?? "?";
    const order = line.phase_index ?? Number(/\d+/.exec(label)?.[0] ?? Infinity);
    const phase = phases.get(label) ?? { order, efforts: [] };
    phases.set(label, phase);
    const effort = line.effort ?? "?";
    if (!phase.efforts.includes(effort)) phase.efforts.push(effort);
  }
  const ordered = [...phases.values()].sort((a, b) => a.order - b.order);
  return ordered.map((p) => p.efforts.join("/")).join(", ");
}

const section = (title: string, lines: string[]): string[] => [title, ...(lines.length ? lines.map((l) => `  ${l}`) : ["  none"])];

/**
 * The report's section on the agent decisions ledger (`refinement.md#agent-decisions`): how many lines are unreviewed, and
 * each line an agent marked reviewed, for the user to confirm, with its verdict and date. Throws when the checkout has
 * no ledger or a line of it does not parse.
 */
function decisionsSection(root: string): string[] {
  const { decisions, problems } = parseDecisions(readRequired(join(root, AGENT_DECISIONS_LEDGER)));
  if (problems.length) throw new Error(`${AGENT_DECISIONS_LEDGER} does not parse: ${problems.map((q) => `line ${q.line}: ${q.message}`).join("; ")}`);
  const { unreviewed, byAgent } = refinementSummary(decisions);
  const title = `agent decisions: ${unreviewed} unreviewed in ${AGENT_DECISIONS_LEDGER} (\`npm run backlog -- review\` lists them); reviewed by an agent:`;
  return section(title, byAgent.map((d) => `${d.id} ${d.topic}: ${d.verdict}, ${d.reviewed!.date}`));
}

/**
 * Each standing epic's state (`standing-epics.md#refill`): ready stories, stories awaiting review, its open refill, its
 * open urgent refill when there is one, and its last refill's outcome; with its **Source:** file's urgent count and
 * oldest item's age when the file has tagged items (`backlog.md#follow-ups`), each tagged item on a line of its own
 * under the epic's; and with how old its checks' last full pass is when it has a **Passes:** line.
 */
export function standingLines(backlog: Backlog): string[] {
  const out: string[] = [];
  for (const [name, info] of [...backlog.epics].sort(([a], [b]) => a.localeCompare(b))) {
    if (!info.standing) continue;
    const stories = backlog.stories.filter((s) => s.epic !== null && epicFile(s.epic) === name && s.status !== "done");
    const ready = stories.filter((s) => readiness(backlog, s).ready).length;
    const awaiting = awaitingReview(backlog, name).length;
    const open = openRefill(backlog, name);
    const openUrgent = openRefill(backlog, name, "urgent");
    const last = lastRefill(backlog, name);
    const urgent = urgentSummary(backlog, name);
    const passes = epicPassesAge(backlog, name);
    const never = info.priority === null ? ", never next until it has one" : "";
    const refill = (open ? `open refill ${open.id}` : "no open refill") + (openUrgent ? `; open urgent refill ${openUrgent.id}` : "");
    const outcome = last ? `last refill ${last.at.slice(0, 10)}: ${last.written} written, ${last.auto} auto` : "no refill yet";
    out.push(`${name} (${p(info.priority)}${never}): ${ready} ready, ${awaiting} awaiting review; ${refill}; ${outcome}${urgent ? `, ${urgentWords(urgent)}` : ""}${passes ? `, ${passesWords(passes)}` : ""}`);
    if (urgent) for (const item of urgentItems(backlog.root, info.standing.source!)) out.push(`  urgent ${item.date}: ${item.reason}`);
  }
  return out;
}

/** The standing epics' stories not done with no priority, with their kind and `audit` label (`backlog.md#who-sets-a-priority`). */
function awaitingLines(backlog: Backlog, open: Story[]): string[] {
  const standing = (s: Story) => s.epic !== null && !!backlog.epics.get(epicFile(s.epic))?.standing;
  return open
    .filter((s) => standing(s) && s.priority === null && s.kind !== REFILL_KIND)
    .sort((a, b) => epicFile(a.epic!).localeCompare(epicFile(b.epic!)) || a.id.localeCompare(b.id))
    .map((s) => `${s.id.padEnd(32)} ${epicFile(s.epic!)}, kind ${s.kind ?? "none"}, ${s.audit ?? "no audit label"}`);
}

/**
 * The stories not done whose priority an agent set last, by their records: the priority and the day it was set
 * (`backlog.md#who-sets-a-priority`).
 */
function agentSetLines(records: BacklogRecords, open: Story[]): string[] {
  return [...open]
    .sort((a, b) => a.id.localeCompare(b.id))
    .flatMap((s) => {
      const priority = Object.hasOwn(records.stories, s.id) ? records.stories[s.id]!.priority : null;
      return priority?.by === "agent" ? [`${s.id} (${p(priority.value)}): set ${priority.at.slice(0, 10)}`] : [];
    });
}

/**
 * The report's **shared causes** section's lines (`refinement.md#refinement`): each idea under {@link ROOT_CAUSE_DIR} that
 * no epic names (by its file name, in its text or as its own), whatever its age, then each cluster of the follow-ups
 * epic's items (`followUpClusters`), with its item count and shared names.
 */
export function sharedCauseLines(backlog: Backlog): string[] {
  const { root } = backlog;
  const epicTexts = listEpics(root).map((e) => ({ name: e.name as string, text: readFileSync(join(root, epicRel(e.name)), "utf8") }));
  const ideas = mdFiles(root, ROOT_CAUSE_DIR).filter((name) => !epicTexts.some((e) => e.name === name || e.text.includes(name)));
  const source = backlog.epics.get(FOLLOW_UPS_EPIC)?.standing?.source;
  const clusters = source === undefined ? [] : followUpClusters(root, source);
  return [
    ...ideas.map((name) => `idea ${folderName(ROOT_CAUSE_DIR)}${name}`),
    ...clusters.map((c) => `cluster ${c.file}: ${c.items.length} items${c.shared.length ? `, sharing ${c.shared.map((n) => `\`${n}\``).join(", ")}` : ""}`),
  ];
}

/**
 * The refinement report's lines; `ledgerFile` is the optimization ledger (the repo's by default), `run` runs its
 * `git log`s, and `runsFile` holds the run lines a done story's phase efforts are read from (the backlog root's
 * `tmp/state/full-runs.jsonl` by default).
 */
export function refineReport(backlog: Backlog, ledgerFile?: string, run: GitRun = gitRaw, runsFile?: string): string[] {
  const { root } = backlog;
  const runLines = readRunLines(runsFile ?? join(root, "tmp", "state", "full-runs.jsonl"));
  const open = backlog.stories.filter((s) => s.status !== "done");
  const epicFiles = listEpics(root).map((e) => ({ ...e, status: readEpicFile(root, e.name).status }));
  const epicAt = new Map<string, (typeof epicFiles)[number]>(epicFiles.map((e) => [e.name, e]));
  const storyEdits = lastEdits(root, [STORIES_DIR], run);
  // An epic's last edit in any epic folder, by its name: one that moved between folders keeps the edits made before.
  const epicEdits = new Map<string, number>();
  for (const [file, time] of lastEdits(root, epicFiles.map((e) => epicRel(e.name)), run)) {
    const name = file.split("/").pop()!;
    if ((epicEdits.get(name) ?? -1) < time) epicEdits.set(name, time);
  }

  const recheck: string[] = [];
  for (const s of open) {
    if (s.epic === null) continue;
    const epic = epicAt.get(epicFile(s.epic));
    if (epic?.status === "REFINING") recheck.push(`${s.id}: epic ${epic.name} refining`);
    else if (!epic && rejected(root, s.epic)) recheck.push(`${s.id}: epic ${epicFile(s.epic)} in ${folderName(REJECTED_DIR)}`);
    if (!epic) continue;
    const storyDate = storyEdits.get(`${STORIES_DIR}/${s.id}.md`);
    const epicDate = epicEdits.get(epic.name);
    if (storyDate !== undefined && epicDate !== undefined && epicDate > storyDate) recheck.push(`${s.id}: epic ${epic.name} changed ${day(epicDate)}, after the story (${day(storyDate)})`);
  }

  // The backlog holds the epics a story names and the standing ones; the store's record gives the priority of any other.
  const { records } = recordsOf(root, open.map((s) => s.id), epicFiles.map((e) => e.name));
  const epicPriority = (name: EpicFile): number | null => {
    const info = backlog.epics.get(name);
    if (info) return info.priority;
    return Object.hasOwn(records.epics, name) ? (records.epics[name]!.priority?.value ?? null) : null;
  };

  const noPriority = [
    ...epicFiles.filter((e) => epicPriority(e.name) === null).map((e) => `epic ${e.name} (${e.status ?? "no Status keyword"})`),
    ...open.filter((s) => s.epic === null && s.priority === null).map((s) => `story ${s.id}`),
  ];

  const named = new Set<EpicFile>(backlog.stories.flatMap((s) => (s.epic === null ? [] : [epicFile(s.epic)])));
  const emptyEpics = epicFiles.filter((e) => e.status === "READY" && !named.has(e.name)).map((e) => e.name);
  const finished = epicFiles.filter((e) => e.status === "READY" && finishedEpic(backlog, e.name)).map((e) => e.name);
  const ideas = mdFiles(root, IDEAS_DIR).filter((name) => !epicAt.has(name));
  const added = firstAdded(root, ideas.map((name) => `${IDEAS_DIR}/${name}`), run);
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
    const stories = open.filter((s) => s.epic !== null && epicFile(s.epic) === name);
    if (stories.length && stories.every((s) => !readiness(backlog, s).ready)) allBlocked.push(`${name}: ${stories.length} open, none ready`);
  }

  const sizes: string[] = [];
  const doneSpent = (s: Story): string => {
    const efforts = phaseEfforts(runLines, s.id);
    return ` ${spent(backlog, s)}${efforts ? `; phases at ${efforts}` : ""}`;
  };
  const sizeLine = (s: Story) => `  ${s.id.padEnd(32)} ${s.status.padEnd(8)} size ${String(s.size ?? "none").padEnd(5)} effort ${(s.effort ?? "none").padEnd(6)}${s.status === "done" ? doneSpent(s) : ""}`.trimEnd();
  const byPriority = (a: Story, b: Story) => (a.priority ?? Infinity) - (b.priority ?? Infinity) || a.id.localeCompare(b.id);
  for (const name of [...named].sort()) {
    sizes.push(`epic ${name} (${p(epicAt.has(name) ? epicPriority(name) : null)})`);
    sizes.push(...backlog.stories.filter((s) => s.epic !== null && epicFile(s.epic) === name).sort(byPriority).map(sizeLine));
  }
  const lone = backlog.stories.filter((s) => s.epic === null).sort(byPriority);
  if (lone.length) sizes.push("lone stories", ...lone.map(sizeLine));

  return [
    ...section("stories to recheck against their epic:", recheck),
    ...section("no priority, not ready until they get one:", noPriority),
    ...section(`${NO_DONE}, not ready until they get one:`, open.filter((s) => s.status === "todo" && !hasDone(root, s)).map((s) => `${s.id} (${s.epic === null ? "lone" : epicFile(s.epic)})`)),
    ...section("ready epics with no story:", emptyEpics),
    ...section("finished epics, every story done (`npm run backlog -- close-epic NAME` deletes it):", finished),
    ...decisionsSection(root),
    ...section(`ideas older than ${IDEA_AGE_DAYS} days with no epic:`, oldIdeas),
    ...section("shared causes, root-cause ideas with no epic and clusters of follow-up items (`npm run backlog -- follow-ups-prune --clusters`):", sharedCauseLines(backlog)),
    ...section("stories blocked on what will never land:", never),
    ...section("epics whose open stories are all blocked:", allBlocked),
    ...section("size against spent:", sizes),
    ...section("above high, efforts for the user to confirm:", open.filter((s) => s.effort === "xhigh" || s.effort === "max").sort((a, b) => a.id.localeCompare(b.id)).map((s) => `${s.id} (${s.effort}, ${s.epic === null ? "lone" : epicFile(s.epic)})`)),
    ...section("standing epics:", standingLines(backlog)),
    ...section("awaiting review, a priority or a turn-down:", awaitingLines(backlog, open)),
    ...section("agent-set priorities:", agentSetLines(records, open)),
    ...section("no retro (skipRetro):", open.filter((s) => s.skipRetro === true).map((s) => `${s.id} (${s.epic === null ? "lone" : epicFile(s.epic)})`)),
    ...opportunitySummary(ledgerFile),
  ];
}
