/**
 * A story's areas (`story-areas.ts`) as the backlog reads them, and `npm run backlog -- areas`, which measures them
 * against what merged (`docs/meta/procedures/backlog.md#commands-and-checks`). A story's own `areas` replaces its
 * epic's **Areas:** line (`declaredAreas`); a global story counts as every area for the slot preference (`slotAreas`).
 * The measure reads the paths of a story's own commits (`ownPaths`): those its `<id>: merge run/<id>` commit on
 * `main`'s first-parent line brought in, or, for a story not merged yet, its run branch's since it left `main`; the
 * retro's and the optimize's commits on the branch (`isUpkeepCommit`) are left out, since they are no part of the
 * story's work.
 */
import type { Backlog, Story } from "./backlog.ts";
import { epicFile } from "./plan-paths.ts";
import { git, gitRaw, type GitRun } from "./git-run.ts";
import { type Area, AREAS, bucketByArea, isArea, undeclaredAreas } from "./story-areas.ts";

/** Story `s`'s areas: its own `areas`, else its epic's **Areas:** line; null when it has neither. */
export function declaredAreas(backlog: Backlog, s: Story): Area[] | null {
  if (s.areas) return [...s.areas];
  const epic = s.epic === null ? undefined : backlog.epics.get(epicFile(s.epic));
  return epic?.areas ? epic.areas.filter(isArea) : null;
}

/**
 * The areas story `s` holds while under way, as the slot preference counts them (`queues.md#slots`): every area for a
 * global story, none for one with no areas (taken up before areas existed), else its declared ones.
 */
export function slotAreas(backlog: Backlog, s: Story): readonly Area[] {
  if (s.global) return AREAS;
  return declaredAreas(backlog, s) ?? [];
}

/** Each story's merge commit on `main`'s first-parent line, by id, from its `<id>: merge run/<id>` subject; the newest when there are two. */
export function mergeCommits(root: string): Map<string, string> {
  const log = git(root, "log", "main", "--first-parent", "--merges", "--format=%H %s");
  if (!log.ok) throw new Error(`git log main failed: ${log.out}`);
  const out = new Map<string, string>();
  for (const line of log.out.split("\n")) {
    const m = line.match(/^([0-9a-f]+) (\S+): merge run\/(\S+)$/);
    if (m && m[2] === m[3] && !out.has(m[2]!)) out.set(m[2]!, m[1]!);
  }
  return out;
}

/**
 * Whether a run branch's commit with subject `subject` is upkeep the runner adds after the story's work, not the
 * story's own: the retro's idea (`retro of <file>`) and the optimize's fixes and ledger lines (`optimization …`,
 * `optimization-ledger: …`).
 */
export const isUpkeepCommit = (subject: string): boolean => /^(retro of |optimization(-ledger)?[: ])/.test(subject);

/**
 * The paths the commits in `range` (`base..tip`) changed, each once, in the order first met, leaving out the upkeep
 * commits (`isUpkeepCommit`) and merge commits; or why git could not say.
 */
export function readOwnPaths(cwd: string, range: string, run: GitRun = gitRaw): { ok: true; paths: string[] } | { ok: false; why: string } {
  const log = run(cwd, "log", "--no-merges", "--format=%x1e%s", "--name-only", range);
  if (!log.ok) return { ok: false, why: `git log ${range} failed: ${log.out}` };
  const out = new Set<string>();
  for (const commit of log.out.split("\x1e").slice(1)) {
    const [subject = "", ...paths] = commit.split("\n");
    if (isUpkeepCommit(subject)) continue;
    for (const p of paths) if (p.trim()) out.add(p.trim());
  }
  return { ok: true, paths: [...out] };
}

/** `readOwnPaths`'s paths; throws when git fails. */
export function ownPaths(cwd: string, range: string, run: GitRun = gitRaw): string[] {
  const read = readOwnPaths(cwd, range, run);
  if (!read.ok) throw new Error(read.why);
  return read.paths;
}

/** The paths story `id`'s own commits changed (`ownPaths`): those its merge commit brought in, else its run branch's since it left `main`; null with neither. */
export function storyPaths(root: string, id: string, merges: ReadonlyMap<string, string>): { from: string; paths: string[] } | null {
  const merge = merges.get(id);
  if (merge) return { from: `merge ${merge.slice(0, 12)}`, paths: ownPaths(root, `${merge}^1..${merge}^2`) };
  const branch = `run/${id}`;
  if (!git(root, "rev-parse", "--verify", "--quiet", `refs/heads/${branch}`).ok) return null;
  return { from: `branch ${branch}`, paths: ownPaths(root, `main..${branch}`) };
}

const list = (areas: readonly string[] | null): string => (areas === null ? "none" : areas.length ? areas.join(", ") : "none");

/** `areas <id>`: story `id`'s declared areas, then the areas its diff touched with their path counts, the undeclared ones, and the paths no area owns. */
export function storyAreasLines(root: string, backlog: Backlog, id: string): string[] {
  const s = backlog.stories.find((x) => x.id === id);
  if (!s) throw new Error(`no story \`${id}\``);
  const declared = declaredAreas(backlog, s);
  const out = [`${id}: declared ${list(declared)}${s.areas ? "" : declared ? " (its epic's)" : ""}`];
  const changed = storyPaths(root, id, mergeCommits(root));
  if (!changed) return [...out, "  no merge commit and no run branch: nothing to measure"];
  const b = bucketByArea(changed.paths);
  out.push(`  touched  ${[...b.areas].map(([a, p]) => `${a} (${p.length})`).join(", ") || "no area"}, from ${changed.from}`);
  const extra = undeclaredAreas(declared ?? [], changed.paths);
  if (extra.length) out.push(`  undeclared ${extra.map((e) => e.area).join(", ")}`);
  if (b.none.length) out.push(`  no area  ${b.none.length} path${b.none.length === 1 ? "" : "s"}`);
  for (const p of b.unowned) out.push(`  unowned  ${p}`);
  return out;
}

/**
 * `areas --done`: each done story's areas from its merge commit, one line each, a story with none named as such; then
 * each path no area owns, with a story that changed it; then how many measured stories touched no area, one, two, and
 * three or more.
 */
export function doneAreasLines(root: string, backlog: Backlog): string[] {
  const merges = mergeCommits(root);
  const out: string[] = [];
  const unowned = new Map<string, string>();
  const counts = [0, 0, 0, 0];
  let unmerged = 0;
  for (const s of backlog.stories.filter((x) => x.status === "done").sort((a, b) => a.id.localeCompare(b.id))) {
    const merge = merges.get(s.id);
    if (!merge) {
      unmerged++;
      continue;
    }
    const b = bucketByArea(ownPaths(root, `${merge}^1..${merge}^2`));
    for (const p of b.unowned) if (!unowned.has(p)) unowned.set(p, s.id);
    const areas = [...b.areas.keys()];
    counts[Math.min(areas.length, 3)]!++;
    out.push(`${s.id.padEnd(40)} ${areas.join(", ") || "no area"}`);
  }
  for (const [p, id] of unowned) out.push(`unowned  ${p} (${id})`);
  const measured = counts.reduce((a, b) => a + b, 0);
  const pct = (n: number): string => (measured ? `${Math.round((100 * n) / measured)}%` : "0%");
  out.push(
    `measured ${measured} done stories (${unmerged} with no merge commit left out): no area ${counts[0]}, one ${counts[1]} (${pct(counts[1]!)}), two ${counts[2]} (${pct(counts[2]!)}), three or more ${counts[3]} (${pct(counts[3]!)})`,
  );
  return out;
}

/**
 * The note lines for story `s` whose own commits changed `paths`: one per area it touched that it did not declare, its
 * own or its epic's (`undeclaredAreas`), with how many paths and the first few. None for a global story, which counts
 * as every area. The runner logs them after the merge and the retro pack names them (`queues.md#the-merge`).
 */
export function undeclaredAreaLines(backlog: Backlog, s: Story, paths: readonly string[]): string[] {
  if (s.global) return [];
  return undeclaredAreas(declaredAreas(backlog, s) ?? [], paths).map(({ area, paths: p }) => {
    const shown = p.slice(0, 3).join(", ");
    return `${s.id} touched area ${area}, which it did not declare (${p.length} path${p.length === 1 ? "" : "s"}: ${shown}${p.length > 3 ? ", …" : ""})`;
  });
}
