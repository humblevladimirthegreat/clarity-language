/**
 * A story's areas (`story-areas.ts`) as the backlog reads them, and `npm run backlog -- areas`, which measures them
 * against what merged (`docs/meta/procedures/backlog.md#areas`). A story's own `areas` replaces its epic's **Areas:**
 * line (`declaredAreas`); a global story counts as every area for the slot preference (`slotAreas`). The measure reads
 * the patch of a story's own commits (`readOwnChanges`): those its `<id>: merge run/<id>` commit on `main`'s
 * first-parent line brought in, or, for a story not merged yet, its run branch's since it left `main`; the retro's and
 * the optimize's commits on the branch (`isUpkeepCommit`) are left out, since they are no part of the story's work.
 * Each area those commits touched is measured major or minor (`measureAreas`): major past a line limit outside test
 * files, or on a rename, a delete or a change of shape (`backlog.md#areas`); the merge note and the retro pack name an undeclared
 * major area, and the retro pack a declared minor one (`areaVerdicts`).
 */
import { readFileSync } from "node:fs";
import type { Backlog, Story } from "./backlog.ts";
import { parseStoryFile, writeStoryFile } from "./backlog-files.ts";
import { epicFile, storyFile, storyId } from "./plan-paths.ts";
import { git, gitRaw, type GitRun } from "./git-run.ts";
import { type Area, AREAS, areaOf, bucketByArea, isArea, isGeneratedPath, isTestPath, MAJOR_LINES } from "./story-areas.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/** Story `s`'s areas: its own `areas`, else its epic's **Areas:** line; null when it has neither. */
export function declaredAreas(backlog: Backlog, s: Story): Area[] | null {
  if (s.areas) return [...s.areas];
  return epicAreas(backlog, s);
}

/** The areas on story `s`'s epic's **Areas:** line; null for a lone story or an epic with no such line. */
function epicAreas(backlog: Backlog, s: Story): Area[] | null {
  const epic = s.epic === null ? undefined : backlog.epics.get(epicFile(s.epic));
  return epic?.areas ? epic.areas.filter(isArea) : null;
}

/**
 * The areas story `s` holds while under way, as the slot preference counts them (`slots.md#slots`): every area for a
 * global story, none for one with no areas (taken up before areas existed), else its declared ones.
 */
export function slotAreas(backlog: Backlog, s: Story): readonly Area[] {
  if (s.global) return AREAS;
  return declaredAreas(backlog, s) ?? [];
}

/** Each story's merge commit on `main`'s first-parent line, by id, from its `<id>: merge run/<id>` subject; the newest when there are two. */
export function mergeCommits(root: string, run: GitRun = git): Map<string, string> {
  const log = run(root, "log", MAIN_BRANCH, "--first-parent", "--merges", "--format=%H %s");
  if (!log.ok) throw new Error(`git log ${MAIN_BRANCH} failed: ${log.out}`);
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

// ── The measure ──

/** What a story's own commits changed in one area, as the measure counts it; a generated file counts toward none of it. */
export type AreaChange = {
  /** Lines added plus lines removed, outside test files. */
  lines: number;
  /** Lines added plus lines removed in test files (`*.test.*`), which count toward no criterion. */
  testLines: number;
  /** The paths changed. */
  files: Set<string>;
  /** Renames from or to a path in the area. */
  renames: number;
  /** Paths deleted. */
  deletes: number;
  /** Markdown heading lines added or removed. */
  headings: number;
  /** Markdown `<a id>` lines removed. */
  anchors: number;
  /** `export` lines removed or changed, in `.ts` and `.mjs`. */
  exports: number;
};

/**
 * One area's measured weight (`weighArea`): major by size (over `MAJOR_LINES` outside test files), by shape (a rename,
 * a delete, or a change of shape: `byShape` covers structure and shape), or both; minor otherwise. `reasons` says why,
 * as `major: 2 renames, 118 lines` or `minor: 12 lines, 2 files`.
 */
export type AreaWeight = { area: Area; major: boolean; bySize: boolean; byShape: boolean; reasons: string; change: AreaChange };

const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Area `area`'s weight from what changed there (`AreaWeight`). */
export function weighArea(area: Area, c: AreaChange): AreaWeight {
  const counted = (pairs: [number, string][]): string[] => pairs.filter(([n]) => n > 0).map(([n, word]) => plural(n, word));
  const shape = counted([[c.renames, "rename"], [c.deletes, "delete"], [c.headings, "heading line"], [c.anchors, "removed anchor"], [c.exports, "export line"]]);
  const size = counted([[c.lines > MAJOR_LINES ? c.lines : 0, "line"]]);
  const major = shape.length > 0 || size.length > 0;
  const reasons = major ? `major: ${[...shape, ...size].join(", ")}` : `minor: ${plural(c.lines, "line")}, ${plural(c.files.size, "file")}`;
  return { area, major, bySize: size.length > 0, byShape: shape.length > 0, reasons, change: c };
}

const emptyChange = (): AreaChange => ({ lines: 0, testLines: 0, files: new Set(), renames: 0, deletes: 0, headings: 0, anchors: 0, exports: 0 });

/** What `readOwnChanges` reads: the paths the story's own commits changed, each once in the order first met, and each touched area's weight, in `AREAS` order. */
export type OwnChanges = { paths: string[]; weights: AreaWeight[] };

/**
 * The paths and area weights of a `git log -p -U0` with each commit headed `\x1e<subject>` (`OWN_LOG_ARGS`), leaving out
 * the upkeep commits (`isUpkeepCommit`). The paths are those `--name-only` gives: a rename's new path, a delete's old one.
 */
export function measureAreas(log: string): OwnChanges {
  const paths = new Set<string>();
  const changes = new Map<Area, AreaChange>();
  const at = (path: string): AreaChange | null => {
    const area = isGeneratedPath(path) ? null : areaOf(path);
    if (area === null) return null;
    if (!changes.has(area)) changes.set(area, emptyChange());
    return changes.get(area)!;
  };
  for (const commit of log.split("\x1e").slice(1)) {
    const nl = commit.indexOf("\n");
    if (isUpkeepCommit(nl < 0 ? commit : commit.slice(0, nl))) continue;
    for (const diff of commit.split(/^diff --git /m).slice(1)) {
      const file = readFileDiff(diff);
      const path = file.status === "D" ? file.from : file.to;
      paths.add(path);
      const c = at(path);
      if (file.status === "R") {
        const from = at(file.from);
        if (from) from.renames++;
        if (c && c !== from) c.renames++;
      }
      if (!c) continue;
      c.files.add(path);
      if (file.status === "D") c.deletes++;
      if (isTestPath(path)) c.testLines += file.lines.length;
      else c.lines += file.lines.length;
      if (path.endsWith(".md")) {
        c.headings += file.lines.filter((l) => /^[+-]#{1,6}(\s|$)/.test(l)).length;
        c.anchors += file.lines.filter((l) => l.startsWith("-") && l.includes("<a id=")).length;
      } else if (/\.(ts|mjs)$/.test(path)) {
        c.exports += file.lines.filter((l) => /^-\s*export\b/.test(l)).length;
      }
    }
  }
  const weights = AREAS.flatMap((a) => (changes.has(a) ? [weighArea(a, changes.get(a)!)] : []));
  return { paths: [...paths], weights };
}

/** One file's part of a patch, after its `diff --git ` (`a/X b/Y`): its paths, its status (modified, added, deleted, renamed), and its `+` and `-` lines. */
function readFileDiff(diff: string): { from: string; to: string; status: "M" | "A" | "D" | "R"; lines: string[] } {
  const lines = diff.split("\n");
  const head = lines[0]!;
  // `a/X b/X` when the paths are the same; a rename names its paths on its own lines.
  const mid = (head.length - 1) / 2;
  const half = head.startsWith("a/") && head.slice(mid) === ` b/${head.slice(2, mid)}` ? head.slice(2, mid) : "";
  let from = half;
  let to = half;
  let status: "M" | "A" | "D" | "R" = "M";
  const changed: string[] = [];
  let inHunk = false;
  for (const line of lines.slice(1)) {
    if (inHunk) {
      if (line.startsWith("+") || line.startsWith("-")) changed.push(line);
      continue;
    }
    if (line.startsWith("@@")) inHunk = true;
    else if (line.startsWith("rename from ")) [from, status] = [line.slice(12), "R"];
    else if (line.startsWith("rename to ")) to = line.slice(10);
    else if (line.startsWith("deleted file mode")) status = "D";
    else if (line.startsWith("new file mode")) status = "A";
    else if (line.startsWith("--- a/")) from = line.slice(6);
    else if (line.startsWith("+++ b/")) to = line.slice(6);
  }
  if (!from || !to) throw new Error(`a patch header git wrote that the measure cannot read: diff --git ${head}`);
  return { from, to, status, lines: changed };
}

/** The `git log` that `readOwnChanges` reads: each commit's subject after `\x1e`, then its patch with no context, renames found. */
export const OWN_LOG_ARGS = ["-c", "core.quotePath=false", "log", "--no-merges", "-M", "-p", "-U0", "--no-color", "--no-ext-diff", "--src-prefix=a/", "--dst-prefix=b/", "--format=%x1e%s"];

/** The paths and area weights (`measureAreas`) of the commits in `range` (`base..tip`), leaving out upkeep and merge commits; or why git could not say. */
export function readOwnChanges(cwd: string, range: string, run: GitRun = gitRaw): ({ ok: true } & OwnChanges) | { ok: false; why: string } {
  const log = run(cwd, ...OWN_LOG_ARGS, range);
  if (!log.ok) return { ok: false, why: `git log ${range} failed: ${log.out}` };
  return { ok: true, ...measureAreas(log.out) };
}

/** `readOwnChanges`'s result; throws when git fails. */
export function ownChanges(cwd: string, range: string, run: GitRun = gitRaw): OwnChanges {
  const read = readOwnChanges(cwd, range, run);
  if (!read.ok) throw new Error(read.why);
  return { paths: read.paths, weights: read.weights };
}

/** What story `id`'s own commits changed (`ownChanges`): those its merge commit brought in, else its run branch's since it left `main`; null with neither. */
export function storyChanges(root: string, id: string, merges: ReadonlyMap<string, string>, run: GitRun = gitRaw): ({ from: string } & OwnChanges) | null {
  const merge = merges.get(id);
  if (merge) return { from: `merge ${merge.slice(0, 12)}`, ...ownChanges(root, `${merge}^1..${merge}^2`, run) };
  const branch = `run/${id}`;
  if (!run(root, "rev-parse", "--verify", "--quiet", `refs/heads/${branch}`).ok) return null;
  return { from: `branch ${branch}`, ...ownChanges(root, `${MAIN_BRANCH}..${branch}`, run) };
}

/**
 * Story `s`'s declared areas against the measure: each area it did not declare that measured major, and each area it
 * declared that measured minor, a declared area its commits never touched among them (`minor: not touched`). Both
 * empty for a global story, which counts as every area.
 */
export function areaVerdicts(backlog: Backlog, s: Story, weights: readonly AreaWeight[]): { undeclaredMajor: AreaWeight[]; declaredMinor: AreaWeight[] } {
  if (s.global) return { undeclaredMajor: [], declaredMinor: [] };
  const declared = declaredAreas(backlog, s) ?? [];
  const undeclaredMajor = weights.filter((w) => w.major && !declared.includes(w.area));
  const declaredMinor = AREAS.filter((a) => declared.includes(a)).flatMap((a) => {
    const w = weights.find((x) => x.area === a);
    if (w) return w.major ? [] : [w];
    return [{ ...weighArea(a, emptyChange()), reasons: "minor: not touched" }];
  });
  return { undeclaredMajor, declaredMinor };
}

/**
 * The note lines for story `s` whose own commits weigh `weights`: one per area it did not declare, its own or its
 * epic's, that measured major, with its reasons (`areaVerdicts`). An undeclared minor touch gives none. The runner
 * logs them after the merge and the retro pack names them (`queues.md#the-merge`).
 */
export function undeclaredAreaLines(backlog: Backlog, s: Story, weights: readonly AreaWeight[]): string[] {
  return areaVerdicts(backlog, s, weights).undeclaredMajor.map((w) => `${s.id} changed area ${w.area} in substance, which it did not declare (${w.reasons})`);
}

/** The retro pack's lines for each area story `s` declared that measured minor (`areaVerdicts`), each a possible over-tag. */
export function overTagLines(backlog: Backlog, s: Story, weights: readonly AreaWeight[]): string[] {
  return areaVerdicts(backlog, s, weights).declaredMinor.map((w) => `${s.id} declared area ${w.area}, which measured minor (${w.reasons}): a possible over-tag`);
}

// ── `areas` ──

const list = (areas: readonly string[] | null): string => (areas === null ? "none" : areas.length ? areas.join(", ") : "none");

/**
 * `areas <id>`: story `id`'s declared areas; then the areas its own commits touched with their path counts, each
 * touched area's weight and reasons, the undeclared areas that measured major, the declared areas that measured minor,
 * and the paths no area owns.
 */
export function storyAreasLines(root: string, backlog: Backlog, id: string, run: GitRun = gitRaw): string[] {
  const s = backlog.stories.find((x) => x.id === id);
  if (!s) throw new Error(`no story \`${id}\``);
  const declared = declaredAreas(backlog, s);
  const out = [`${id}: declared ${list(declared)}${s.areas ? "" : declared ? " (its epic's)" : ""}${s.global ? ", global" : ""}`];
  const changed = storyChanges(root, id, mergeCommits(root, run), run);
  if (!changed) return [...out, "  no merge commit and no run branch: nothing to measure"];
  const b = bucketByArea(changed.paths);
  out.push(`  touched  ${[...b.areas].map(([a, p]) => `${a} (${p.length})`).join(", ") || "no area"}, from ${changed.from}`);
  for (const w of changed.weights) out.push(`  ${w.area.padEnd(9)}${w.reasons}`);
  const { undeclaredMajor, declaredMinor } = areaVerdicts(backlog, s, changed.weights);
  if (undeclaredMajor.length) out.push(`  undeclared major ${undeclaredMajor.map((w) => w.area).join(", ")}`);
  if (declaredMinor.length) out.push(`  declared minor ${declaredMinor.map((w) => w.area).join(", ")}`);
  if (b.none.length) out.push(`  no area  ${b.none.length} path${b.none.length === 1 ? "" : "s"}`);
  for (const p of b.unowned) out.push(`  unowned  ${p}`);
  return out;
}

/** Counts by bucket (none, one, two, three or more) as `areas --done`'s summary prints them, each with its share of `total`. */
function countText(counts: readonly number[], total: number): string {
  const pct = (n: number): string => (total ? `${Math.round((100 * n) / total)}%` : "0%");
  return `no area ${counts[0]}, one ${counts[1]} (${pct(counts[1]!)}), two ${counts[2]} (${pct(counts[2]!)}), three or more ${counts[3]} (${pct(counts[3]!)})`;
}

/**
 * `areas --done`: each done story's areas from its merge commit with their weights, one line each; then each path no
 * area owns, with a story that changed it; then how many measured stories touched no area, one, two, and three or
 * more, and how many had that many measured-major areas. With `disagree`, in place of the story lines, the areas where
 * the size limit and the other criteria disagree: major by structure or shape under the size limit, or over the size
 * limit with no structure or shape change (`backlog.md#areas`, the calibration).
 */
export function doneAreasLines(root: string, backlog: Backlog, disagree = false, run: GitRun = gitRaw): string[] {
  const merges = mergeCommits(root, run);
  const out: string[] = [];
  const unowned = new Map<string, string>();
  const touched = [0, 0, 0, 0];
  const major = [0, 0, 0, 0];
  let unmerged = 0;
  let cases = 0;
  for (const s of backlog.stories.filter((x) => x.status === "done").sort((a, b) => a.id.localeCompare(b.id))) {
    const merge = merges.get(s.id);
    if (!merge) {
      unmerged++;
      continue;
    }
    const changed = ownChanges(root, `${merge}^1..${merge}^2`, run);
    const b = bucketByArea(changed.paths);
    for (const p of b.unowned) if (!unowned.has(p)) unowned.set(p, s.id);
    touched[Math.min(b.areas.size, 3)]!++;
    major[Math.min(changed.weights.filter((w) => w.major).length, 3)]!++;
    if (!disagree) {
      out.push(`${s.id.padEnd(40)} ${changed.weights.map((w) => `${w.area} ${w.major ? "major" : "minor"}`).join(", ") || "no area"}`);
      continue;
    }
    for (const w of changed.weights.filter((x) => x.bySize !== x.byShape)) {
      cases++;
      const c = w.change;
      const why = w.byShape ? `structure or shape under the size limit (${plural(c.lines, "line")}, ${plural(c.files.size, "file")})` : "over the size limit with no structure or shape change";
      out.push(`${s.id.padEnd(40)} ${w.area.padEnd(9)}${w.reasons}; ${why}`);
    }
  }
  if (!disagree) for (const [p, id] of unowned) out.push(`unowned  ${p} (${id})`);
  const measured = touched.reduce((a, b) => a + b, 0);
  if (disagree) out.push(`${cases} areas where size and structure or shape disagree`);
  out.push(`measured ${measured} done stories (${unmerged} with no merge commit left out): ${countText(touched, measured)}`);
  out.push(`measured major: ${countText(major, measured)}`);
  return out;
}

/**
 * `areas <id> --set A,B`: writes story `id`'s own `areas` in its file, in the canonical shape (`writeStoryFile`), or
 * with `areas` empty removes them, so its epic's **Areas:** line applies. Refused for a story not found, a done story,
 * and an empty list for a story whose epic has no **Areas:** line (or that has no epic). The caller has checked each
 * name is an area.
 */
export function setStoryAreas(backlog: Backlog, id: string, areas: readonly Area[]): string[] {
  const s = backlog.stories.find((x) => x.id === id);
  if (!s) throw new Error(`no story \`${id}\``);
  if (s.status === "done") throw new Error(`story \`${id}\` is done: its areas are not rewritten`);
  if (!areas.length && !epicAreas(backlog, s)) {
    throw new Error(`story \`${id}\` keeps its own areas: ${s.epic === null ? "it has no epic" : `epic \`${s.epic}\` has no **Areas:** line`} to fall back on`);
  }
  const path = storyFile(backlog.root, id);
  const { file } = parseStoryFile(storyId(id), readFileSync(path, "utf8"), false);
  const { areas: _old, ...rest } = file;
  writeStoryFile(backlog.root, areas.length ? { ...rest, areas: [...areas] } : rest);
  const after = areas.length ? areas.join(", ") : `none of its own (its epic's ${list(epicAreas(backlog, s))})`;
  return [`${id}: areas ${list(s.areas ?? null)} → ${after}`];
}
