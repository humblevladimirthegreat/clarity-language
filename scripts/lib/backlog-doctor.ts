/**
 * The backlog's doctor: compares the store with what is on disk and in git, and gives each mismatch as a line naming
 * the command that settles it. `npm run backlog -- doctor` prints the lines; the runner reads them at each start and
 * resume. Run as `tsx scripts/lib/backlog-doctor.ts <root>`, it prints the lines for the checkout at `<root>` as one
 * JSON array: the runner UI runs it so in a child process, which keeps its git calls off the server's event loop. Each check reads git and files only through its deps, so a test builds its fixture from fakes.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { invariant } from "../../src/assert.ts";
import { defineCli } from "../../src/define-cli.mjs";

import type { BacklogRecords, BacklogSubject, Command } from "./backlog-commands.ts";
import { hasAnswer } from "./backlog-decisions.ts";
import type { Cloud, SessionBuild, StoryRecord } from "./backlog-record.ts";
import { JOURNAL_STEPS, type JournalEntry, type JournalStep, type Park } from "./backlog-schemas.ts";
import { readSnapshotEvents, type SnapshotGit } from "./backlog-snapshot.ts";
import { lagReported } from "./backlog-store-backup.ts";
import { storeFor } from "./backlog-store-for.ts";
import { DONE_STORIES_DIR, epicFile, epicPath, movedEpicPath, oldEpicFolders, runBranch, STORIES_DIR, STORY_DIRS, storyId } from "./plan-paths.ts";
import { remoteTip, worktreePath } from "./run-queue-procs.ts";
import { git, gitInput, type GitRun } from "./git-run.ts";
import { parkOf } from "./run-queue-life.ts";
import { activityText, CLAIMED, claimActivity, type ClaimReadOptions, isStale } from "./run-story-claim.ts";
import { landingLive, liveWatchers } from "./run-story-record.ts";
import { isRunning, readLock } from "./runner-lock.ts";
import type { RunStep } from "./story-stage.ts";
import { type Checkout, checkoutAt } from "./checkouts.ts";
import { gitAttributeDrivers } from "./git-attributes.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/**
 * What a doctor line compares: a record with its story file's folder or existence, a story under way with its
 * worktree or branch (and the branch with the one epic folder), a journal entry with git, a park's answers with its file's **User decision** lines, a
 * story in the cloud with its branch on `origin` or with its watcher, a story claimed by a session build with its
 * worktree, its branch and its sessions' activity, the store with its backup, each merge driver `.gitattributes`
 * names with git's config, and a story file's `size` with its last `resize`.
 */
export type DoctorCheck = "folder" | "story-file" | "worktree" | "branch" | "epic-folder" | "journal" | "decision" | "cloud" | "watcher" | "claim" | "backup" | "merge-driver" | "size";

/**
 * One mismatch: the check that found it, its subject (a story id, an epic's file name, or `store` for the backup),
 * what is wrong, the command line that settles it (`fix`), a store command the runner may apply itself (`settle`), and,
 * on the backup's line when the backup only trails the store, how many events it lacks (`behind`).
 * The runner applies a line's `settle`, stops on any other `stop` line, and goes on past a `note`.
 */
export type DoctorLine = { check: DoctorCheck; subject: string; problem: string; fix: string; settle?: Command; severity: "stop" | "note"; behind?: number };

/**
 * What the doctor reads: git (trimmed stdout), whether a path exists, a file's text (null when it cannot be read), the
 * store's records, the watchers alive, whether a story's landing is under way, the step a live runner's lock names for
 * a story (null with no live runner or no step), the store's last event number (0 with none), the backup's last
 * event number (0 with no event, null when the clone has no snapshot), the time of the store's event `seq` (which it
 * must have), and the clock and transcripts' root folder a claim's activity is read with (`claims`, the real ones
 * when not given); the backup's age is read with the same clock.
 */
export type DoctorDeps = {
  git: GitRun;
  exists: (path: string) => boolean;
  read: (path: string) => string | null;
  records: () => BacklogRecords;
  watchers: () => { id: string; pid: number }[];
  landing: (id: string) => boolean;
  runnerStep: (id: string) => RunStep | null;
  lastEvent: () => number;
  backedEvent: () => number | null;
  eventAt: (seq: number) => string;
  claims: Omit<ClaimReadOptions, "git">;
};

/** The steps of a story's end that come after its merge commit, so a store that names one says main holds the merge. */
const AFTER_MERGE: readonly JournalStep[] = JOURNAL_STEPS.slice(JOURNAL_STEPS.indexOf("merge") + 1);

const short = (commit: string): string => commit.slice(0, 12);

/** The statuses whose run has a worktree and a branch. */
const UNDER_WAY = new Set(["planned", "running", "finishing"]);

/** What one check reads: the root, its deps, and a cache of the git reads several checks share. */
type Ctx = { root: Checkout; deps: DoctorDeps; tips: Map<string, string | null> };

/** The commit branch `run/<id>` is at, or null when there is no such branch. */
function branchTip(ctx: Ctx, id: string): string | null {
  if (!ctx.tips.has(id)) {
    const r = ctx.deps.git(ctx.root, "rev-parse", "--verify", "--quiet", `refs/heads/${runBranch(id)}^{commit}`);
    ctx.tips.set(id, r.ok && r.out ? r.out : null);
  }
  return ctx.tips.get(id) ?? null;
}

/** Whether `main` holds `commit`. */
const inMain = (ctx: Ctx, commit: string): boolean => ctx.deps.git(ctx.root, "merge-base", "--is-ancestor", commit, MAIN_BRANCH).ok;

/** The command that brings a deleted file at `rel` back from the last commit that had it. */
const restoreCommand = (rel: string): string => `git checkout "$(git rev-list -1 HEAD -- ${rel})^" -- ${rel}`;

/** Each record's status against its story file's folder, and each record against a story file that exists. */
function storyFiles(ctx: Ctx, id: string, record: StoryRecord): DoctorLine[] {
  const open = `${STORIES_DIR}/${id}.md`;
  const done = `${DONE_STORIES_DIR}/${id}.md`;
  const inOpen = ctx.deps.exists(join(ctx.root, open));
  const inDone = ctx.deps.exists(join(ctx.root, done));
  const status = record.life.status;
  if (!inOpen && !inDone) {
    const rel = status === "done" ? done : open;
    const severity = UNDER_WAY.has(status) ? "stop" : "note";
    return [{ check: "story-file", subject: id, problem: `the store holds a ${status} record of ${id}, and neither ${STORIES_DIR}/ nor ${DONE_STORIES_DIR}/ has its file`, fix: severity === "stop" ? restoreCommand(rel) : `${restoreCommand(rel)}, or, when it was deleted on purpose, npm run backlog -- forget ${id}`, severity }];
  }
  if (status === "done" && !inDone) {
    return [{ check: "folder", subject: id, problem: `${id} is done in the store, and its file is in ${STORIES_DIR}/`, fix: `git mv ${open} ${done}`, severity: "note" }];
  }
  if (status !== "done" && !inOpen) {
    // A finishing story's merge moves its file before the store records it done: the runner carries that end on.
    if (status === "finishing") return [{ check: "folder", subject: id, problem: `${id} is finishing in the store, and its file is in ${DONE_STORIES_DIR}/: its merge landed before the store recorded it done`, fix: "npm run run-queue", severity: "note" }];
    return [{ check: "folder", subject: id, problem: `${id} is ${status} in the store, and its file is in ${DONE_STORIES_DIR}/`, fix: `git mv ${done} ${open}`, severity: "note" }];
  }
  return [];
}

/** Whether a finishing story's merge commit is on main by the store's account or by git's: past it, its worktree and branch may be gone. */
function mergeLanded(ctx: Ctx, id: string, record: StoryRecord): boolean {
  const life = record.life;
  if (life.status !== "finishing") return false;
  if (life.end && AFTER_MERGE.includes(life.end.step)) return true;
  const tip = branchTip(ctx, id) ?? life.end?.tip;
  return tip !== undefined && inMain(ctx, tip);
}

/**
 * A story planned, running or finishing against its worktree and its branch `run/<id>`, and the branch against the one
 * epic folder: an epic the branch still has in an old one (`oldEpicFolders`, from before the store's upgrade to version
 * 5) is a stop, since no lookup finds it there and the merge would bring the old folder back. Its handoff is not
 * checked: a running story has none before its first phase's preflight commit or after its last phase removes it, and
 * the runner checks for one after each phase that hands off.
 */
function underWay(ctx: Ctx, id: string, record: StoryRecord): DoctorLine[] {
  const life = record.life;
  if (!UNDER_WAY.has(life.status) || mergeLanded(ctx, id, record)) return [];
  const wt = worktreePath(id, ctx.root);
  const wtRel = relative(ctx.root, wt);
  const branch = runBranch(id);
  const hasWorktree = ctx.deps.exists(wt);
  const tip = branchTip(ctx, id);
  const out: DoctorLine[] = [];
  // A finishing story's journal entry has the tip to rebuild a lost branch from, and the journal check reports it.
  const journaled = life.status === "finishing" && life.end !== undefined;
  if (tip === null && !journaled) {
    const fix = hasWorktree ? `git -C ${wtRel} switch -c ${branch}` : `git branch ${branch} <commit> (the run's last commit, from \`git reflog\`)`;
    out.push({ check: "branch", subject: id, problem: `${id} is ${life.status} in the store, and there is no branch ${branch}`, fix, severity: "stop" });
  }
  if (!hasWorktree) {
    // With the branch gone too, its own line settles that first.
    out.push({ check: "worktree", subject: id, problem: `${id} is ${life.status} in the store, and its worktree ${wtRel} is missing`, fix: `git worktree add ${wtRel} ${branch}`, severity: "stop" });
    return out;
  }
  if (tip !== null) out.push(...oldEpics(ctx, id, tip, wtRel));
  return out;
}

/** The step the runner lock records while the journal names `step`: the lock's `merge` spans the rebase to the merge. */
const lockStep = (step: JournalStep): RunStep => (step === "audit" || step === "retro" || step === "optimize" ? step : "merge");

/** Each epic run branch `id`'s tip `tip` still has in an old epic folder, with the `git mv` in its worktree that settles it. */
function oldEpics(ctx: Ctx, id: string, tip: string, wtRel: string): DoctorLine[] {
  const listed = ctx.deps.git(ctx.root, "ls-tree", "-r", "--name-only", tip, "--", ...oldEpicFolders());
  if (!listed.ok) return [];
  return listed.out
    .split("\n")
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const to = movedEpicPath(file);
      const fix = `git -C ${wtRel} mv ${file} ${to} && git -C ${wtRel} commit -m "${id}: ${to} in the one epic folder"`;
      return { check: "epic-folder" as const, subject: id, problem: `${runBranch(id)} has the epic ${file} in an old folder`, fix, severity: "stop" as const };
    });
}

/** A finishing story's journal entry against git: whether main holds the merge, and where the branch is. */
function journal(ctx: Ctx, id: string, end: JournalEntry): DoctorLine[] {
  const branch = runBranch(id);
  const tip = branchTip(ctx, id);
  const merged = inMain(ctx, tip ?? end.tip);
  const began = `the journal has ${end.step} about to run (begun ${end.at})`;
  if (AFTER_MERGE.includes(end.step)) {
    if (merged) return [];
    return [{ check: "journal", subject: id, problem: `${began}, past the merge, and ${MAIN_BRANCH} does not hold ${tip === null ? short(end.tip) : branch}`, fix: `git merge --no-ff ${tip === null ? end.tip : branch}`, severity: "stop" }];
  }
  // A live runner in the step has done its work and not ended the step yet: a moved branch, or a merge commit before
  // its record, comes before the journal's end.
  const live = ctx.deps.runnerStep(id) === lockStep(end.step);
  if (merged) {
    if (live) return [];
    const what = end.step === "merge" ? "its record" : "the steps before it";
    return [{ check: "journal", subject: id, problem: `${began}, and ${MAIN_BRANCH} already holds ${branch}: the merge landed before ${what}`, fix: "npm run run-queue", severity: "note" }];
  }
  if (tip === null) {
    return [{ check: "journal", subject: id, problem: `${began}, and there is no branch ${branch}, nor does ${MAIN_BRANCH} hold its tip ${short(end.tip)}`, fix: `git branch ${branch} ${end.tip}`, severity: "stop" }];
  }
  if (tip !== end.tip && !live) {
    return [{ check: "journal", subject: id, problem: `${began} with ${branch} at ${short(end.tip)}, and it is at ${short(tip)}: the step moved the branch and did not end`, fix: "npm run run-queue", severity: "note" }];
  }
  return [];
}

/** A numbered item of an **Open decisions** section: its number, then its first line. */
const ITEM = /^(\d+)\.\s+(.*)$/;

/** A **User decision (date):** line: its day, then the answer. */
const ANSWER_LINE = /^\s*\*\*User decision \((\d{4}-\d{2}-\d{2})\):\*\*\s*(.*)$/;

/** `text` in double quotes for a shell command line. */
const quoted = (text: string): string => `"${text.replace(/["\\$`]/g, "\\$&")}"`;

/** The file of a story or an epic, absolute, from the folders it may be in; null when none has it. */
function subjectFile(ctx: Ctx, subject: BacklogSubject): string | null {
  const files = subject.kind === "story" ? STORY_DIRS.map((dir) => join(ctx.root, dir, `${subject.id}.md`)) : [epicPath(ctx.root, epicFile(subject.id))];
  return files.find((file) => ctx.deps.exists(file)) ?? null;
}

/**
 * The answer of the **User decision (date):** line under `decision` in `text`, the decision found by its first line:
 * its day and text; null when the file has no such line, or one with no day.
 */
function fileAnswer(text: string, decision: Park["decisions"][number]): { date: string; text: string } | null {
  if (!hasAnswer(text, decision)) return null;
  const lines = text.split("\n");
  const first = decision.text.split("\n")[0]!.trim();
  const start = lines.findIndex((l) => ITEM.exec(l)?.[2]!.trim() === first);
  for (let i = start + 1; start >= 0 && i < lines.length && !ITEM.test(lines[i]!); i++) {
    const m = ANSWER_LINE.exec(lines[i]!);
    if (m) return { date: m[1]!, text: m[2]!.trim() };
  }
  return null;
}

/**
 * A park's decisions against the **User decision** lines of its story's or epic's file: a line the store has no answer
 * for is settled by the `decision-answered` it gives, the answer accepted when it is the recommendation; an answer the
 * file has no line for stops, for `decide` to write it.
 */
function decisions(ctx: Ctx, subject: BacklogSubject, park: Park): DoctorLine[] {
  const file = subjectFile(ctx, subject);
  const text = file === null ? null : ctx.deps.read(file);
  if (file === null || text === null) return [];
  const rel = relative(ctx.root, file);
  const id = subject.id;
  const decide = (n: number, answer: string): string => `npm run backlog -- decide ${id} ${n} ${answer}`;
  const out: DoctorLine[] = [];
  for (const d of park.decisions) {
    const answered = hasAnswer(text, d);
    if (d.answer !== undefined) {
      if (!answered) out.push({ check: "decision", subject: id, problem: `the store answers decision ${d.n} of ${id}'s park (${d.answer.at.slice(0, 10)}), and ${rel} has no **User decision** line for it`, fix: decide(d.n, quoted(d.answer.text)), severity: "stop" });
      continue;
    }
    if (!answered) continue;
    const given = fileAnswer(text, d);
    if (given === null) {
      out.push({ check: "decision", subject: id, problem: `${rel} answers decision ${d.n} of ${id}'s park on a **User decision** line with no day, and the store has no answer`, fix: decide(d.n, '"<answer>"'), severity: "stop" });
      continue;
    }
    const accepted = d.recommendation !== null && given.text === d.recommendation.trim();
    const settle: Command = { kind: "decision-answered", subject, n: d.n, text: given.text, accepted, at: `${given.date}T00:00:00.000Z` };
    out.push({ check: "decision", subject: id, problem: `${rel} answers decision ${d.n} of ${id}'s park (${given.date}), and the store has no answer`, fix: decide(d.n, accepted ? "--accept" : quoted(given.text)), settle, severity: "note" });
  }
  return out;
}

const messageOf = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/**
 * A story in the cloud against its branch `run/<id>` on `origin`, once fired and until its landing deleted the
 * branch, and against its watcher, which is alive while the story has no stop and no landing under way.
 */
function cloudRun(ctx: Ctx, id: string, cloud: Cloud, watching: ReadonlySet<string>): DoctorLine[] {
  const branch = runBranch(id);
  const out: DoctorLine[] = [];
  let tip: string | null = null;
  if (cloud.fired !== null && cloud.landing !== "branch-deleted") {
    try {
      tip = remoteTip(ctx.root, `refs/heads/${branch}`, ctx.deps.git);
      // fallback: an unreadable origin is reported as a doctor line with its error, never passed
    } catch (e) {
      out.push({ check: "cloud", subject: id, problem: `${id} is in the cloud, and ${branch} on origin could not be read: ${messageOf(e)}`, fix: `git ls-remote origin refs/heads/${branch}`, severity: "note" });
    }
    if (tip === null && out.length === 0 && cloud.tip !== undefined) {
      out.push({ check: "cloud", subject: id, problem: `${id} is in the cloud with ${branch} last copied at ${short(cloud.tip)}, and origin has no ${branch}`, fix: `git push origin ${cloud.tip}:refs/heads/${branch}`, severity: "note" });
    }
  }
  if (cloud.stop === undefined && !ctx.deps.landing(id) && !watching.has(id)) {
    const ahead = tip === null || tip === cloud.tip ? "" : `, and ${branch} on origin is at ${short(tip)}, ${cloud.tip === undefined ? "never copied" : `past the copied ${short(cloud.tip)}`}`;
    out.push({ check: "watcher", subject: id, problem: `${id} is in the cloud with no stop and no landing under way, and no watcher is alive${ahead}`, fix: `npm run run-story -- --watch ${id}`, severity: "note" });
  }
  return out;
}

/**
 * A story file's `size` against the new size of the record's last change (`resize`): a `note` when they differ. A
 * change made in the story's own run is on its run branch until the merge, so it is left out until the story is done.
 */
function sizeCheck(ctx: Ctx, id: string, record: StoryRecord): DoctorLine[] {
  const last = record.sizes?.at(-1);
  if (!last || (last.phase !== null && record.life.status !== "done")) return [];
  const text = ctx.deps.read(join(ctx.root, `${STORIES_DIR}/${id}.md`)) ?? ctx.deps.read(join(ctx.root, `${DONE_STORIES_DIR}/${id}.md`));
  if (text === null) return [];
  const size = /^\s*"size": (null|\d+)/m.exec(text)?.[1] ?? "none";
  if (size === String(last.to)) return [];
  return [{ check: "size", subject: id, problem: `${id}'s file has size ${size}, and its last resize (${last.at}) set ${last.to}`, fix: `npm run backlog -- resize ${id} <n> --reason "<why>", or set the file's size to ${last.to}`, severity: "note" }];
}

/** The main checkout of the clone `ctx.root` is in, read from git's common folder; `ctx.root` itself when git cannot say. */
function mainRoot(ctx: Ctx): string {
  const r = ctx.deps.git(ctx.root, "rev-parse", "--path-format=absolute", "--git-common-dir");
  return r.ok && r.out ? dirname(r.out) : ctx.root;
}

/**
 * A story claimed by a session build against its worktree (`claim.worktree`, under the main checkout) and its
 * branch `run/<id>`, a stop when either is missing, until its landing has merged, past which both may be gone; and
 * against its sessions' transcripts, a note when the claim is stale (no activity for `STALE_MS`).
 */
function claimRun(ctx: Ctx, id: string, claim: SessionBuild): DoctorLine[] {
  const out: DoctorLine[] = [];
  const main = mainRoot(ctx);
  const branch = runBranch(id);
  const release = `npm run run-story -- ${id} --release`;
  if (claim.landing === undefined) {
    const hasWorktree = ctx.deps.exists(join(main, claim.worktree));
    if (branchTip(ctx, id) === null) {
      const fix = hasWorktree ? `git -C ${claim.worktree} switch -c ${branch}` : `git branch ${branch} <commit> (the claim's last commit, from \`git reflog\`), or ${release}`;
      out.push({ check: "branch", subject: id, problem: `${id} is ${CLAIMED}, and there is no branch ${branch}`, fix, severity: "stop" });
    }
    if (!hasWorktree) out.push({ check: "worktree", subject: id, problem: `${id} is ${CLAIMED}, and its worktree ${claim.worktree} is missing`, fix: `git worktree add ${claim.worktree} ${branch}`, severity: "stop" });
  }
  const now = ctx.deps.claims.now ?? new Date();
  const active = claimActivity(main, claim.sessions, ctx.deps.claims.projects);
  if (isStale(claim.claimed, active, now)) {
    out.push({ check: "claim", subject: id, problem: `${id} is ${CLAIMED} since ${claim.claimed}, and its sessions are stale (${activityText({ active, stale: true }, now)})`, fix: `resume one of its sessions (${claim.sessions.join(", ")}), or ${release}`, severity: "note" });
  }
  return out;
}

/** The store's last event against the backup's: a note when the backup is missing, ahead, or behind past the limits (`lagReported`). */
function backupDistance(ctx: Ctx): DoctorLine[] {
  const line = (problem: string, fix: string, behind?: number): DoctorLine[] => [{ check: "backup", subject: "store", problem, fix, severity: "note", ...(behind === undefined ? {} : { behind }) }];
  const last = ctx.deps.lastEvent();
  let backed: number;
  try {
    const seq = ctx.deps.backedEvent();
    if (seq === null) return last === 0 ? [] : line(`the store has ${last} events, and the clone has no backup of it`, "npm run backlog -- backup");
    backed = seq;
    // fallback: an unreadable backup is reported as a doctor line with its error, never passed
  } catch (e) {
    return line(`the backup could not be read: ${messageOf(e)}`, "npm run backlog -- backup");
  }
  if (backed < last) {
    const behind = last - backed;
    const oldest = ctx.deps.eventAt(backed + 1);
    if (!lagReported({ events: behind, oldest }, ctx.deps.claims.now ?? new Date())) return [];
    return line(`the store's last event is ${last}, and the backup's ${backed}: ${behind} events are not backed up, the oldest from ${oldest}`, "npm run backlog -- backup", behind);
  }
  if (backed > last) return line(`the backup's last event is ${backed}, past the store's ${last}: the store lacks events the backup holds`, "npm run backlog -- state-log");
  return [];
}

/** The backup's last event number in the clone at `root`, read from its events alone: 0 with no event, null with no snapshot. */
function backedEvent(root: string, git?: SnapshotGit): number | null {
  const events = readSnapshotEvents(root, git);
  return events === null ? null : (events.at(-1)?.seq ?? 0);
}

/**
 * Each merge driver `.gitattributes` names that git's config lacks (`merge.<name>.driver`): without it git merges the
 * file as text without a word, so a run's rebase may conflict where the driver would have merged clean.
 */
function mergeDrivers(ctx: Ctx): DoctorLine[] {
  const attributes = ctx.deps.read(join(ctx.root, ".gitattributes"));
  if (attributes === null) return [];
  // npm runs a package's `prepare` at each install, so a project that has one sets its drivers there.
  const prepare = /"prepare"\s*:/.test(ctx.deps.read(join(ctx.root, "package.json")) ?? "");
  const out: DoctorLine[] = [];
  for (const name of gitAttributeDrivers(attributes)) {
    const set = ctx.deps.git(ctx.root, "config", "--get", `merge.${name}.driver`);
    if (set.ok && set.out) continue;
    const fix = prepare ? "npm run prepare" : `git config merge.${name}.driver '<command> %O %A %B'`;
    out.push({ check: "merge-driver", subject: name, problem: `.gitattributes names merge driver ${name}, which git's config does not define, so git merges its files as text`, fix, severity: "stop" });
  }
  return out;
}

/** The deps of the checkout at `root`: its git, its files, its store, its watchers and landings, and its backup. */
export function doctorDeps(root: Checkout): DoctorDeps {
  const read = (path: string): string | null => {
    try {
      return readFileSync(path, "utf8");
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw e;
    }
  };
  return {
    git,
    exists: existsSync,
    read,
    records: () => storeFor(root).all(),
    watchers: () => liveWatchers(root),
    landing: (id) => landingLive(root, id),
    runnerStep: (id) => (isRunning(root).running ? (readLock(root)?.steps?.[id] ?? null) : null),
    lastEvent: () => storeFor(root).events().at(-1)?.seq ?? 0,
    backedEvent: () => backedEvent(root),
    eventAt: (seq) => {
      const event = storeFor(root).events().find((e) => e.seq === seq);
      invariant(event, `the store has no event ${seq}`);
      return event.at;
    },
    claims: {},
  };
}

/**
 * Every mismatch between the store of the checkout at `root` and its files and git, story by story in id order, then
 * each epic's park, each watcher of a story not in the cloud, the backup, and the merge drivers; empty on a clean backlog. A deps field
 * not given is the checkout's own (`doctorDeps`).
 */
export function doctor(root: Checkout, deps: Partial<DoctorDeps> = {}): DoctorLine[] {
  // A caller's git reads the backup too, unless it gives the backup's last event itself.
  const own = deps.git !== undefined && deps.backedEvent === undefined ? { backedEvent: () => backedEvent(root, { run: deps.git!, input: gitInput }) } : {};
  const ctx: Ctx = { root, deps: { ...doctorDeps(root), ...own, ...deps }, tips: new Map() };
  const { stories, epics } = ctx.deps.records();
  const watchers = ctx.deps.watchers();
  const watching = new Set(watchers.map((w) => w.id));
  const out: DoctorLine[] = [];
  for (const id of Object.keys(stories).sort().map(storyId)) {
    const record = stories[id]!;
    out.push(...storyFiles(ctx, id, record));
    out.push(...sizeCheck(ctx, id, record));
    const park = parkOf(record.life);
    if (park !== undefined) out.push(...decisions(ctx, { kind: "story", id }, park));
    // A story in the cloud has its run there, with no worktree or branch here.
    if (record.cloud) {
      out.push(...cloudRun(ctx, id, record.cloud, watching));
      continue;
    }
    // A claimed story has its run in its session's worktree, which owns its lifecycle and its landing.
    if (record.sessionBuild) {
      out.push(...claimRun(ctx, id, record.sessionBuild));
      continue;
    }
    out.push(...underWay(ctx, id, record));
    if (record.life.status === "finishing" && record.life.end) out.push(...journal(ctx, id, record.life.end));
  }
  for (const file of Object.keys(epics).sort().map(epicFile)) {
    const park = epics[file]!.park;
    if (park !== undefined) out.push(...decisions(ctx, { kind: "epic", id: file }, park));
  }
  for (const w of watchers) {
    if (Object.hasOwn(stories, w.id) && stories[storyId(w.id)]!.cloud) continue;
    out.push({ check: "watcher", subject: w.id, problem: `a watcher (pid ${w.pid}) is alive for ${w.id}, which is not in the cloud`, fix: `kill ${w.pid}`, severity: "note" });
  }
  out.push(...backupDistance(ctx));
  out.push(...mergeDrivers(ctx));
  return out;
}

/** A doctor line as the CLI prints it: its severity, check and subject, the problem, then the fix on its own line. */
export function doctorText(line: DoctorLine): string[] {
  return [`${line.severity} ${line.check} ${line.subject}: ${line.problem}`, `  fix: ${line.fix}`];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const cli = defineCli({
    summary: "Check the backlog records of the checkout at ROOT and print the findings as one line of JSON.",
    args: [{ name: "ROOT", help: "The checkout's root folder." }],
    exits: {},
  });
  const { ROOT: root } = cli.parse(process.argv.slice(2)).args;
  process.stdout.write(`${JSON.stringify(doctor(checkoutAt(root)))}\n`);
}
