/**
 * The product backlog from the command line (`docs/meta/procedures/backlog.md#commands-and-checks`): the next
 * story, the ready ones, a story and its record, the epic tree, new stories and their priorities, parks and stops,
 * marking a story done or turned down, the review of agent decisions, the store's log, backup, restore and doctor. The library is
 * `scripts/lib/backlog.ts`; this file reads the command line and prints.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.ts";
import { tmpPath, tmpRel } from "../src/tmp-paths.ts";
import {
  type Backlog,
  closeFinishedEpic,
  finishedEpic,
  loadBacklog,
  type Story,
} from "./lib/backlog.ts";
import { CLOUD_OWNED, type Command, SESSION_OWNED } from "./lib/backlog-commands.ts";
import { readEpicFile, type StoryFile, writeStoryFile } from "./lib/backlog-files.ts";
import { EPIC_REFINING, epicStatus } from "./lib/epic-status.ts";
import { migrateDryRun } from "./lib/backlog-migrate.ts";
import { upgradeDryRun } from "./lib/backlog-store-upgrade-dry-run.ts";
import { decide } from "./lib/backlog-decide.ts";
import { type AgentDecision, decisionLines, parseDecisions, reviewGroups, revertFollowUp, withFollowUp, withReview } from "./lib/agent-decisions.ts";
import { writeRefill } from "./lib/backlog-refill.ts";
import type { Who } from "./lib/backlog-record.ts";
import { refineReport } from "./lib/backlog-refine.ts";
import { resize } from "./lib/backlog-resize.ts";
import { candidatesLines, sizeHintLines, storeSizeReader } from "./lib/backlog-sizes.ts";
import { CLUSTER_MIN, epicKinds, FOLLOW_UPS_EPIC, followUpClusters, type Kind, pruneQuotedItems, REFILL_KIND, staleItems } from "./lib/backlog-standing.ts";
import { type BackupOutcome, backupStore, restoreStore, storePath } from "./lib/backlog-store-backup.ts";
import { openForReading, stateOf, storeFor, versionFor } from "./lib/backlog-store-for.ts";
import { clip } from "./lib/build-output.ts";
import { doctor, doctorText } from "./lib/backlog-doctor.ts";
import { type Checkout, checkoutAt, mainCheckout } from "./lib/checkouts.ts";
import { commitFiles } from "./lib/main-commit.ts";
import { AGENT_DECISIONS_LEDGER, DONE_STORIES_DIR, epicFile, findEpic, PLANS_ACTIVE_DIR, RUN_STATE_DIR, runBranch, STORIES_DIR, storyFile, storyId } from "./lib/plan-paths.ts";
import { LEDGER_PATH, parseLedger, setOpportunityStatus, withOpportunityStatus } from "./optimization-ledger.ts";
import { worktreePath } from "./lib/run-queue-procs.ts";
import { trackedFiles } from "./lib/git-files.ts";
import { git as realGit, gitInput, type GitInputRun, gitRaw, type GitRun } from "./lib/git-run.ts";
import { doneAreasLines, setStoryAreas, storyAreasLines } from "./lib/backlog-areas.ts";
import { AREAS } from "./lib/story-areas.ts";
import { foldRunState } from "./fold-run-state.ts";
import { PLAN_ID } from "./lib/run-queue-state.ts";
import { isRunning, readLock } from "./lib/runner-lock.ts";
import { inCloud } from "./lib/run-story-cloud.ts";
import { clearCut, readCut, readPause, setPause, writeCut } from "./lib/story-cut.ts";
import { abortRun, type AbortMark, ideaPath, readAbort, storyToIdea, writeAbort } from "./lib/story-abort.ts";
import { landableCut } from "./lib/handoff-check.ts";
import { assertNever } from "../src/assert.ts";
import { claimOf } from "./lib/run-story-claim.ts";
import { migrateToStore } from "./lib/backlog-migration-views.ts";
import { md, p, queueLines, nextLines, urgentLines, readyLines, showJson, showLines, graphLines } from "./lib/backlog-views.ts";
import { type BacklogArgs, backlogArgs, cli, type Key, parseArgs, type Subject } from "./lib/backlog-cli.ts";
import { MAIN_BRANCH } from "./lib/this-project.ts";


/**
 * A standing epic's story names a kind of its `## Kinds` table, and is labelled `auto` only for a kind whose tier is
 * `auto` (`standing-epics.md`). An epic with no `## Kinds` table takes any kind.
 */
function checkKind(args: Extract<BacklogArgs, { command: "new" }>, kinds: Kind[]): void {
  if (!kinds.length || args.kind === REFILL_KIND) return;
  const row = args.kind === null ? undefined : kinds.find((k) => k.kind === args.kind);
  if (args.kind !== null && !row) throw new Error(`epic \`${args.epic}\` has no kind \`${args.kind}\` (kinds: ${kinds.map((k) => k.kind).join(", ")})`);
  if (args.audit === "auto" && row?.tier !== "auto") throw new Error(`\`--audit auto\` needs a kind whose tier is \`auto\`${row ? `; \`${row.kind}\` is \`${row.tier}\`` : ""}`);
}

/** Who a write from this command line is by when no flag names one: an agent inside a Claude Code session, else the user. */
const writerOf = (env: NodeJS.ProcessEnv): Who => (env["CLAUDECODE"] ? "agent" : "user");

/**
 * Sends `command` to the store of the checkout at `root` as `by`. A refusal changes nothing and throws its line. `git`
 * finds the store when none is open (`storeFor`), the real one by default.
 */
function send(root: Checkout, command: Command, by: Who, git?: GitRun): void {
  const result = storeFor(root, { git }).apply(command, by);
  if (!result.ok) throw new Error(result.refusal);
}

const removed = (kind: "story" | "epic", id: string): Command => ({ kind: "removed", subject: { kind, id } });

/** Whether a live runner holds story `id` in one of its slots. */
const heldByRunner = (root: Checkout, id: string): boolean => isRunning(root).running && (readLock(root)?.stories ?? []).includes(id);

/**
 * Why `what` (a command's name) is refused for story `id` in the cloud or claimed by a session build, with what to do
 * instead (`backlog.md#turning-down`); null for a story that is neither.
 */
function ownedRefusal(root: Checkout, id: string, what: string): string | null {
  if (inCloud(root, id)) return `story ${id}: ${what} refused: ${CLOUD_OWNED}; stop that session from its URL and let its watcher land or stop it (\`cloud-runs.md\`), or end a launch that never fired with \`npm run run-story -- ${id} --cancel\`, then ${what} it here`;
  if (claimOf(root, id)) return `story ${id}: ${what} refused: ${SESSION_OWNED}; have that session stop (\`npm run run-story -- ${id} --session --stop\`) or hand the story to the runner (\`--session --release\`), then ${what} it here`;
  return null;
}

/** Throws `ownedRefusal`'s line when there is one. */
function refuseOwned(root: Checkout, id: string, what: string): void {
  const why = ownedRefusal(root, id, what);
  if (why) throw new Error(why);
}

/** Story `id` of `backlog`, or a throw naming a story that does not parse or is missing. */
function storyNamed(backlog: Backlog, id: string): Story {
  const s = backlog.stories.find((x) => x.id === id);
  if (!s) throw new Error(backlog.unparsed.includes(id) ? `story \`${id}\` does not parse` : `no story \`${id}\``);
  return s;
}

/** The stories of `backlog` whose `after` names story `id`. */
const namedInAfter = (backlog: Backlog, id: string): string[] => backlog.stories.filter((x) => x.after.includes(id)).map((x) => x.id);

/**
 * The command that gives story `id` priority `value` (null takes it away). A story whose file `main` does not
 * have yet, set from the run branch `run/<parent>` that wrote it, gets no record of its own: the priority is staged
 * on `<parent>`'s record and becomes the story's when `<parent>` is done. Every other story's is set on its record.
 */
function storyPriority(root: Checkout, id: string, value: number | null, git: GitRun): Command {
  const set: Command = { kind: "priority-set", subject: { kind: "story", id }, value };
  const path = relative(root, storyFile(root, id)).replace(/\\/g, "/");
  if (git(root, "cat-file", "-e", `${MAIN_BRANCH}:${path}`).ok) return set;
  const branch = git(root, "branch", "--show-current");
  const parent = branch.ok && branch.out.startsWith("run/") ? branch.out.slice("run/".length) : "";
  return parent && parent !== id ? { kind: "priority-staged", id: parent, story: id, value } : set;
}

/** Writes story `args.id`'s file, then its priority and its skipped retro, when asked for, as commands by `by`. */
function newStory(root: Checkout, backlog: Backlog, args: Extract<BacklogArgs, { command: "new" }>, by: Who, git: GitRun): string[] {
  if (!PLAN_ID.test(args.id)) throw new Error(`\`${args.id}\` is not a story id (lowercase letters, digits, \`-\` and \`_\`)`);
  if (existsSync(storyFile(root, args.id)) || backlog.stories.some((s) => s.id.toLowerCase() === args.id.toLowerCase())) throw new Error(`story \`${args.id}\` exists`);
  if (args.epic !== null) {
    const found = findEpic(root, epicFile(args.epic));
    if (!found) throw new Error(`no epic \`${args.epic}\` in an epic folder`);
    const text = readFileSync(found, "utf8");
    // A REFINING epic takes stories for its settled parts; its block keeps them from running (`backlog.md#frontmatter-fields`).
    if (epicStatus(text) === null) throw new Error(`epic \`${args.epic}\` has no **Status:** keyword: a story is a part of a READY or REFINING epic`);
    checkKind(args, epicKinds(text));
  }
  if (!args.areas?.length && !(args.epic !== null && readEpicFile(root, args.epic).areas)) {
    throw new Error(`story \`${args.id}\` needs \`--areas\`${args.epic ? `: epic \`${args.epic}\` has no **Areas:** line` : ""} (areas: ${AREAS.join(", ")})`);
  }
  const known = new Set([...backlog.stories.map((s) => s.id), ...backlog.unparsed]);
  const missing = args.after.filter((id) => !known.has(id));
  if (missing.length) throw new Error(`\`--after\` names no story: ${missing.join(", ")}`);
  const story: StoryFile = {
    id: storyId(args.id),
    body: args.part,
    done: false,
    epic: args.epic,
    after: args.after,
    related: [],
    effort: args.effort,
    ...(args.model ? { model: args.model } : {}),
    size: null,
    defer_until: null,
    ...(args.kind ? { kind: args.kind } : {}),
    ...(args.audit ? { audit: args.audit } : {}),
    ...(args.opportunity ? { opportunity: args.opportunity } : {}),
    ...(args.reload ? { reload: true } : {}),
    cloud: args.cloud,
    ...(args.global ? { global: true } : {}),
    ...(args.areas?.length ? { areas: args.areas } : {}),
  };
  const file = writeStoryFile(root, story);
  const out = [`wrote ${relative(root, file).replace(/\\/g, "/")} (${args.epic ?? "lone"}, ${p(args.priority)})`];
  if (args.epic !== null && readEpicFile(root, args.epic).status === "REFINING") {
    out.push(`epic ${epicFile(args.epic)} is REFINING: ${args.id} is not ready (\`${EPIC_REFINING}\`) until its open decisions are answered`);
  }
  try {
    if (args.priority !== null) {
      const command = storyPriority(root, args.id, args.priority, git);
      send(root, command, by);
      if (command.kind === "priority-staged") out.push(`staged its priority on ${command.id}, to be set when ${command.id} is done`);
    }
    if (args.skipRetro) send(root, { kind: "skip-retro-set", id: args.id, on: true }, by);
  } catch (e) {
    // The story was not made as asked for, so its file does not stay.
    rmSync(file);
    throw e;
  }
  // The hint for sizing it (`planning.md#phases`), read from the backlog with the new file in it.
  out.push(...sizeHintLines(loadBacklog(root, new Date(), git), args.id, storeSizeReader(root)));
  return out;
}

/** The lines of `text` with section `## title`'s body run through `edit`; throws when the text has no such section. */
function editSection(text: string, title: string, what: string, edit: (body: string[]) => string[]): string {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const start = lines.findIndex((l) => l.trim() === `## ${title}`);
  if (start < 0) throw new Error(`${what} has no \`## ${title}\` section`);
  let end = lines.findIndex((l, i) => i > start && /^#{1,2}\s/.test(l));
  if (end < 0) end = lines.length;
  return [...lines.slice(0, start + 1), ...edit(lines.slice(start + 1, end)), ...lines.slice(end)].join("\n");
}

/** Section `## Turned down` with one more line: the placeholder `None yet.` goes, a blank line keeps the list apart from what follows. */
const addTurnedDown = (line: string) => (body: string[]): string[] => {
  const kept = body.filter((l) => !/^None( yet)?\.$/.test(l.trim()));
  while (kept.length && !kept.at(-1)!.trim()) kept.pop();
  if (kept.length && !kept.at(-1)!.startsWith("- ")) kept.push("");
  return [...kept, line, ""];
};

/** Section `## Kinds` with kind `kind`'s tier set to `review`; throws when the table has no such row. */
const setReviewTier = (kind: string, what: string) => (body: string[]): string[] => {
  let found = false;
  const out = body.map((row) => {
    const m = /^(\s*\|\s*)([^|]*?)(\s*\|\s*)([^|]*?)(\s*\|.*)$/.exec(row);
    if (!m || m[2]!.replace(/^`(.*)`$/, "$1") !== kind) return row;
    found = true;
    return `${m[1]}${m[2]}${m[3]}review${m[5]}`;
  });
  if (!found) throw new Error(`${what} has no kind \`${kind}\` in \`## Kinds\``);
  return out;
};

/**
 * Turns down refill story `s`: deletes it and its record when it is todo and its record has no `takenUp`, and writes no
 * `## Turned down` line, since a refill is only the epic asking for more stories. Refuses one that has started, and one named
 * in another story's `after`.
 */
function turnDownRefill(root: Checkout, backlog: Backlog, s: Story, by: Who, force = false): string[] {
  if (s.status !== "todo" || stateOf(root, s.id).takenUp !== undefined) throw new Error(`refill ${s.id} has started`);
  const blocked = namedInAfter(backlog, s.id);
  if (blocked.length && !force) throw new Error(`story \`${s.id}\` is named in \`after\` by ${blocked.join(", ")}`);
  send(root, removed("story", s.id), by);
  rmSync(storyFile(root, s.id));
  return [`deleted refill ${s.id}`];
}

/**
 * The epic that turns story `s` down: its name, its file and how a refusal names it. Throws for a lone story, an epic
 * with no file, and one with no `## Turned down` section, writing nothing.
 */
function turnDownEpic(root: Checkout, s: Story): { epic: string; file: string; what: string } {
  if (s.epic === null) throw new Error(`story \`${s.id}\` is a lone story: only a standing epic's story is turned down`);
  const epic = md(s.epic);
  const file = findEpic(root, epicFile(epic));
  if (!file) throw new Error(`no epic \`${epic}\` in an epic folder`);
  const what = `epic \`${epic}\``;
  editSection(readFileSync(file, "utf8"), "Turned down", what, (lines) => lines);
  return { epic, file, what };
}

/**
 * Turns story `id` down (`backlog.md#turning-down`): deletes a story that has not started, and its record, adds its
 * line to its epic's `## Turned down`, and sets its ledger opportunity, if it names one, to `dismissed`. With `reverted`, for a done
 * `auto` story whose merge the user reverted, keeps the story file and sets its kind's tier to `review` in `## Kinds`.
 * A refill story takes `turnDownRefill`. A story in the cloud or claimed by a session build is refused whichever
 * way, in the store's words, since its session owns its run. Checks everything before it writes; `ledger` is the ledger page.
 * `force`, from an abort's `--force`, turns down a story another names in `after`.
 */
function turnDown(root: Checkout, backlog: Backlog, args: Extract<BacklogArgs, { command: "turn-down" }>, ledger: string, by: Who, force = false): string[] {
  const s = storyNamed(backlog, args.id);
  const owned = inCloud(root, s.id) ? CLOUD_OWNED : claimOf(root, s.id) ? SESSION_OWNED : null;
  if (owned) throw new Error(`story ${s.id}: ${args.reverted && s.kind !== REFILL_KIND ? "turn-down --reverted" : "removed"} refused: ${owned}`);
  if (s.kind === REFILL_KIND) return turnDownRefill(root, backlog, s, by, force);
  if (args.reverted) {
    if (s.status !== "done" || s.audit !== "auto") throw new Error(`story \`${s.id}\` is ${s.status}${s.audit ? `, \`${s.audit}\`` : ""}: \`--reverted\` records a done \`auto\` story whose merge was reverted`);
    if (!s.kind) throw new Error(`story \`${s.id}\` names no kind, so \`--reverted\` has no tier to set`);
  } else {
    if (s.status !== "todo") throw new Error(`story \`${s.id}\` is ${s.status}: only a story that has not started is turned down${s.status === "done" ? " (a reverted one takes `--reverted`)" : `; one under way is turned down through \`npm run backlog -- abort ${s.id} "<reason>" --turn-down\``}`);
    const blocked = namedInAfter(backlog, s.id);
    if (blocked.length && !force) throw new Error(`story \`${s.id}\` is named in \`after\` by ${blocked.join(", ")}`);
  }
  const { epic, file, what } = turnDownEpic(root, s);
  const line = `- ${backlog.today}, \`${s.id}\`, ${s.kind ? `\`${s.kind}\`` : "no kind"}${args.reverted ? ", reverted" : ""}: ${args.reason}`;
  let text = editSection(readFileSync(file, "utf8"), "Turned down", what, addTurnedDown(line));
  if (args.reverted) text = editSection(text, "Kinds", what, setReviewTier(s.kind!, what));
  if (s.opportunity) setOpportunityStatus(s.opportunity, "dismissed", ledger);
  writeFileSync(file, text);
  const out = [`added to ${epic}'s Turned down: ${line.slice(2)}`];
  if (args.reverted) out.push(`set kind \`${s.kind}\`'s tier to review in ${epic}'s Kinds`);
  else {
    const file = storyFile(root, s.id);
    send(root, removed("story", s.id), by);
    rmSync(file);
    out.push(`deleted ${relative(root, file).replace(/\\/g, "/")}`);
  }
  if (s.opportunity) out.push(`set opportunity ${s.opportunity} to dismissed`);
  return out;
}

/**
 * Removes story `args.id`, as `by` (`backlog.md#turning-down`): deletes its file in one commit on main, `<id>: removed
 * (<reason>)`, then its record from the store, and writes no `## Turned down` line. With `mergedInto`, the story it was
 * merged into takes its priority when it has none. Refuses a story that has started, one in the cloud, claimed by a
 * session build or held by the live runner, and one another story names in `after`. Checks everything before it writes.
 * `abort`, from an abort that has removed the run, skips the live runner's check, and with `force` the `after` one.
 */
function removeStory(root: Checkout, backlog: Backlog, args: Extract<BacklogArgs, { command: "remove" }>, by: Who, git: GitRun, abort: { force: boolean } | null = null): string[] {
  const s = storyNamed(backlog, args.id);
  if (s.status !== "todo") throw new Error(`story \`${s.id}\` is ${s.status}: only a story that has not started is removed${s.status === "done" ? "" : `; one under way is removed through \`npm run backlog -- abort ${s.id} "<reason>" --remove\``}`);
  if (inCloud(root, s.id)) throw new Error(`story ${s.id}: removed refused: ${CLOUD_OWNED}`);
  if (claimOf(root, s.id)) throw new Error(`story ${s.id}: removed refused: ${SESSION_OWNED}`);
  if (!abort && heldByRunner(root, s.id)) throw new Error(`story \`${s.id}\` is under way in the live runner: stop it first`);
  const blocked = namedInAfter(backlog, s.id);
  if (blocked.length && !abort?.force) throw new Error(`story \`${s.id}\` is named in \`after\` by ${blocked.join(", ")}`);
  let target: Story | null = null;
  if (args.mergedInto !== null) {
    if (args.mergedInto === s.id) throw new Error(`\`--merged-into\` names \`${s.id}\` itself`);
    target = backlog.stories.find((x) => x.id === args.mergedInto) ?? null;
    if (!target) throw new Error(`\`--merged-into\`: no story \`${args.mergedInto}\``);
  }
  const path = `${STORIES_DIR}/${s.id}.md`;
  const r = commitFiles(git, mainCheckout(root), { writes: [], deletes: [path], message: `${s.id}: removed (${args.reason})` });
  if (!r.ok) throw new Error(`the commit deleting ${path} failed, so the store is unchanged: ${r.reason}`);
  const commit = r.commit.slice(0, 12);
  const out = [`story ${s.id} is removed, by ${by}: ${args.reason}`, `  committed ${commit}: deleted ${path}`];
  try {
    send(root, removed("story", s.id), by, git);
    if (target && target.priority === null && s.priority !== null) {
      send(root, { kind: "priority-set", subject: { kind: "story", id: target.id }, value: s.priority }, by, git);
      out.push(`  story ${target.id} takes its priority, ${s.priority}`);
    } else if (target) out.push(`  story ${target.id} keeps its priority${target.priority === null ? " (none)" : `, ${target.priority}`}`);
  } catch (e) {
    throw new Error(`committed ${commit}, but ${(e as Error).message}`);
  }
  return out;
}

/** What takes the rest of a cut, as `cut` says it: `rest`'s words. */
const REST_WORDS: Record<CutCommand["rest"], string> = { story: "a new story takes the rest", idea: "the rest is cut back to an idea", drop: "the rest is dropped" };

type CutCommand = Extract<BacklogArgs, { command: "cut" }>;

/** The **Landable cut:** line of story `id`'s handoff as `run/<id>` commits it, or null when the branch has no handoff or the handoff no such line. */
function branchLandableCut(root: Checkout, id: string, git: GitRun): string | null {
  const shown = git(root, "show", `refs/heads/${runBranch(id)}:${PLANS_ACTIVE_DIR}/${id}.md`);
  return shown.ok ? landableCut(shown.out) : null;
}

/**
 * Cuts story `args.id`, as `by` (`stops.md#cutting-a-story`): writes its cut mark on its record in the store, which the
 * runner reads before the story's next phase and runs that phase as its final one; with `clear`, takes the mark off.
 * Refuses a story that has not started, is merging or is done, and one in the cloud or claimed by a session build,
 * whose runs read no mark (`ownedRefusal`). A mark there already is replaced, so a cut phase that reached no landable
 * cut gets another. With `now`, the live runner ends the phase under way at once and lands the landable cut its
 * handoff names: refused for a story no live runner holds, and for a handoff on `run/<id>` that names no cluster as its
 * **Landable cut:** (`branchLandableCut`). Its first line says that uncommitted work in the run worktree is thrown away.
 */
function cutStory(root: Checkout, backlog: Backlog, args: CutCommand, by: Who, git: GitRun, now: () => Date): string[] {
  const s = storyNamed(backlog, args.id);
  if (args.clear) {
    if (!clearCut(root, s.id, by)) throw new Error(`story \`${s.id}\` has no cut to clear`);
    return [`story ${s.id}'s cut is taken off, by ${by}: it runs on from its next phase`];
  }
  if (s.status === "todo") throw new Error(`story \`${s.id}\` has not started: drop it with \`remove\` or \`turn-down\` instead`);
  if (s.status === "finishing") throw new Error(`story \`${s.id}\` is merging already: its phases are done`);
  if (s.status === "done") throw new Error(`story \`${s.id}\` is done`);
  refuseOwned(root, s.id, "cut");
  const held = heldByRunner(root, s.id);
  const out: string[] = [];
  if (args.now) {
    const other = `plain \`npm run backlog -- cut ${s.id} "<reason>"\` runs its next phase as its final one, and \`abort\` lands nothing`;
    if (!held) throw new Error(`story \`${s.id}\` has no phase under way in a live runner, so \`--now\` has nothing to end: ${other}`);
    const cut = branchLandableCut(root, s.id, git);
    const cluster = cut === null ? null : /^(C\d+)\b/.exec(cut)?.[1] ?? null;
    if (cluster === null) throw new Error(`story \`${s.id}\`'s handoff on ${runBranch(s.id)} ${cut === null ? "has no **Landable cut:** line" : `names no landable cut (\`${cut}\`)`}, so \`--now\` has nothing to land: ${other}`);
    const at = relative(root, worktreePath(s.id, root)).replace(/\\/g, "/");
    out.push(`uncommitted work in ${at} is thrown away: the live runner ends the phase under way now and resets ${runBranch(s.id)} to ${cluster}'s last commit`);
  }
  const before = readCut(root, s.id);
  writeCut(root, s.id, { reason: args.reason!, rest: args.rest, by, at: now().toISOString(), ...(args.now ? { now: true as const } : {}) }, by);
  out.push(`story ${s.id} is cut${args.now ? " now" : ""}, by ${by}: ${args.reason}${before ? ` (replacing its cut${before.phase ? ` at phase ${before.phase}` : ""})` : ""}`);
  out.push(`  recorded in the store: ${args.now ? "the branch lands at its landable cut once the gate passes" : "its next phase runs as its final one"}, and ${REST_WORDS[args.rest]}`);
  if (held && !args.now) out.push("  the live runner reads the mark before the story's next phase; a phase under way runs on to its end first, and a runner launched before `backlog cut` existed needs a reload (`npm run run-queue -- --reload`)");
  return out;
}

/**
 * Pauses story `id` (`on`) or takes its pause off, as `by` (`stops.md#cutting-a-story`): the runner holds a paused
 * story at its next step boundary, with no stop recorded and its slot freed, and takes it up again once the pause is
 * off. With `now` the step under way ends at once and the story holds there, its work kept, so a phase goes on as its
 * rest once the pause is off; a plain pause there is raised to one with `now`. Refuses a story that has not started,
 * is merging (with `now`, once its end steps have reached the merge) or is done, one paused already, one in the cloud
 * or claimed by a session build (`ownedRefusal`), and an unpause of a story with no pause.
 */
function pauseStory(root: Checkout, backlog: Backlog, id: string, on: boolean, by: Who, now = false): string[] {
  const s = storyNamed(backlog, id);
  const pause = readPause(root, s.id);
  if (!on) {
    if (pause === null) throw new Error(`story \`${s.id}\` is not paused`);
    setPause(root, s.id, false, by);
    return [`story ${s.id}'s pause is taken off, by ${by}: the runner takes it up again at its next pick`];
  }
  if (s.status === "todo") throw new Error(`story \`${s.id}\` has not started, so it has nothing to pause: \`priority ${s.id} none\` or \`last ${s.id} on\` holds a story back`);
  if (s.status === "finishing" && !(now && beforeMerge(root, s.id))) throw new Error(`story \`${s.id}\` is merging: a merge once begun runs on`);
  if (s.status === "done") throw new Error(`story \`${s.id}\` is done`);
  refuseOwned(root, s.id, "pause");
  if (pause !== null && (pause.now || !now)) throw new Error(`story \`${s.id}\` is paused already${pause.now ? " now" : ""}, by ${pause.by} at ${pause.at}`);
  setPause(root, s.id, true, by, now);
  const unpause = `\`npm run backlog -- unpause ${s.id}\` takes it up again`;
  const out = now
    ? [`story ${s.id} is paused now, by ${by}: the step under way ends at once, its work kept, with no stop recorded and its slot freed; ${unpause}, a phase going on as its rest`]
    : [`story ${s.id} is paused, by ${by}: it holds at its next step boundary, with no stop recorded and its slot freed; ${unpause}`];
  if (heldByRunner(root, s.id)) out.push(now ? "  the live runner ends its step within 15 seconds; a runner launched before `backlog pause --now` existed needs a reload (`npm run run-queue -- --reload`), and holds it only once the step ends" : "  the live runner holds it once the step under way ends; a runner launched before `backlog pause` existed needs a reload (`npm run run-queue -- --reload`)");
  return out;
}

/**
 * Whether finishing story `id`'s end steps have not reached the merge: its journal names no step, or the audit, the
 * retro or the optimize. The runner UI's **Pause now** (`pauseNowControl` in `scripts/runner-ui/stop-controls.ts`)
 * keeps the same rule over the slot's step: change the two together.
 */
function beforeMerge(root: Checkout, id: string): boolean {
  const life = storeFor(root).story(storyId(id))?.life;
  const step = life?.status === "finishing" ? life.end?.step : undefined;
  return step === undefined || step === "audit" || step === "retro" || step === "optimize";
}

type AbortCommand = Extract<BacklogArgs, { command: "abort" }>;

/** What an abort leaves of the story, as its lines say it. */
const THEN_WORDS: Record<AbortMark["then"], string> = { requeue: "todo again with its priority", remove: "removed", "turn-down": "turned down", "to-idea": "cut back to an idea" };

/**
 * Aborts story `args.id`, as `by` (`stops.md#cutting-a-story`): lands nothing, and leaves the story as `args.then`
 * says. Refuses a story that has not started or is done, one in the cloud or claimed by a session build
 * (`ownedRefusal`), one merging in the live runner or whose branch `main` holds already, one another story names in
 * `after` unless `force`, and an outcome that would be refused (`turnDownEpic`; an idea file there already), having
 * written nothing. A story a live runner holds, or an abort with `retro`, is recorded as the story's abort mark for the
 * runner, which ends a phase under way at once and runs `finishAbort`; any other is carried out here. Its first line
 * says that uncommitted work in the run worktree is thrown away.
 */
function abortStory(root: Checkout, backlog: Backlog, args: AbortCommand, by: Who, git: GitRun, now: () => Date): string[] {
  const s = storyNamed(backlog, args.id);
  if (s.status === "todo") throw new Error(`story \`${s.id}\` has not started, so it has no run to abort: \`remove\` or \`turn-down\` drops it`);
  if (s.status === "done") throw new Error(`story \`${s.id}\` is done`);
  refuseOwned(root, s.id, "abort");
  const held = heldByRunner(root, s.id);
  if (s.status === "finishing" && held) throw new Error(`story \`${s.id}\` is merging in the live runner: a merge once begun runs on`);
  if (s.status === "finishing" && git(root, "merge-base", "--is-ancestor", `refs/heads/${runBranch(s.id)}`, `refs/heads/${MAIN_BRANCH}`).ok) throw new Error(`story \`${s.id}\`'s branch is in \`${MAIN_BRANCH}\` already: settle it with \`npm run backlog -- doctor\``);
  const blocked = namedInAfter(backlog, s.id);
  if (blocked.length && !args.force) throw new Error(`story \`${s.id}\` is named in \`after\` by ${blocked.join(", ")}: \`--force\` aborts it all the same`);
  if (args.then === "turn-down" && s.kind !== REFILL_KIND) turnDownEpic(root, s);
  if (args.then === "to-idea" && existsSync(join(root, ideaPath(s.id)))) throw new Error(`${ideaPath(s.id)} exists already, so story \`${s.id}\` cannot be cut back to it`);
  const mark: AbortMark = { reason: args.reason, then: args.then, ...(args.force ? { force: true as const } : {}), ...(args.retro ? { retro: true as const } : {}), by, at: now().toISOString() };
  const at = relative(root, worktreePath(s.id, root)).replace(/\\/g, "/");
  const out = [
    `uncommitted work in ${at} is thrown away, and ${runBranch(s.id)} is deleted once its tip is tagged \`aborted/${s.id}/<date>\``,
    `story ${s.id} is aborted, by ${by}: ${args.reason}; it is left ${THEN_WORDS[args.then]}`,
  ];
  if (blocked.length) out.push(`  ${blocked.join(", ")} still name${blocked.length === 1 ? "s" : ""} it in \`after\``);
  if (held || args.retro) {
    writeAbort(root, s.id, mark, by, git);
    const runner = held ? "the live runner ends its phase under way at once, then" : isRunning(root).running ? "the live runner, at its next pick," : "no runner is live, so the abort waits for the runner's next start, which";
    out.push(`  recorded in the store: ${runner} ${args.retro ? "runs its retro and " : ""}carries it out${held ? "; a runner launched before `backlog abort` existed needs a reload (`npm run run-queue -- --reload`)" : ""}`);
    return out;
  }
  return [...out, ...finishAbort(root, s.id, git, now, mark)];
}

/**
 * Carries out story `id`'s abort, `mark` or the one on its record (`readAbort`), once no phase of it is under way: the
 * run goes (`abortRun`, which leaves the story `todo`), then the story is left as `mark.then` says, as `mark.by`:
 * requeued, removed (`removeStory`), turned down (`turnDown`) or cut back to an idea (`storyToIdea`). The runner calls
 * it for a mark it holds (C4, after the retro of an abort with `retro`). An outcome that fails after the run is gone
 * throws, naming the command that finishes it. Gives a line for each step.
 */
export function finishAbort(root: Checkout, id: string, git: GitRun = realGit, now: () => Date = () => new Date(), given: AbortMark | null = null): string[] {
  const mark = given ?? readAbort(root, id, git);
  if (mark === null) throw new Error(`story \`${id}\` has no abort to carry out`);
  const out = abortRun(root, id, mark, git, now);
  const reason = `aborted: ${mark.reason}`;
  const finish = (command: string, step: () => string[]): string[] => {
    try {
      return step().map((line) => (line.startsWith("  ") ? line : `  ${line}`));
    } catch (e) {
      throw new Error(`${out.map((l) => l.trim()).join("; ")}; story ${id} is todo again, but ${(e as Error).message}: finish with \`npm run backlog -- ${command}\``);
    }
  };
  const then = mark.then;
  switch (then) {
    case "requeue": {
      const priority = storeFor(root, { git }).story(storyId(id))?.priority?.value ?? null;
      return [...out, `  story ${id} is todo again, ${priority === null ? "with no priority" : `priority ${priority}`}`];
    }
    case "remove":
      return [...out, ...finish(`remove ${id} "<reason>"`, () => removeStory(root, loadBacklog(root, now(), git), { command: "remove", id, reason, mergedInto: null }, mark.by, git, { force: mark.force === true }))];
    case "turn-down":
      return [...out, ...finish(`turn-down ${id} "<reason>"`, () => turnDown(root, loadBacklog(root, now(), git), { command: "turn-down", id, reason, reverted: false }, join(root, relative(REPO_ROOT, LEDGER_PATH)), mark.by, mark.force === true))];
    case "to-idea":
      return [...out, ...finish(`abort ${id}`, () => storyToIdea(root, id, mark.reason, mark.by, git, now))];
    default:
      return assertNever(then, "abort outcome");
  }
}

/**
 * Marks story `args.id` done by hand (`backlog.md#marking-a-story-done`), for a story built outside the runner, as
 * `--by` names or as `writerOf` says (`--by user` and `--by ui` refused in a Claude Code session, as `priority` refuses
 * them). Its file moves to the done stories' folder, its handoff, if any, is deleted, and its ledger opportunity, if it
 * names one, is set to `done` (`closingLedger`), those paths alone committed in the checkout at `root`; then the store
 * records it done. A ledger that refuses the change leaves the rest to go on, with a line that says why. Checks everything before it writes: a story done
 * already, one in the cloud, and one a live runner holds are refused. A refused commit leaves the store unchanged.
 */
function markStoryDone(root: Checkout, backlog: Backlog, args: Extract<BacklogArgs, { command: "done" }>, env: NodeJS.ProcessEnv, git: GitRun): string[] {
  if (env["CLAUDECODE"] && (args.by === "user" || args.by === "ui")) throw new Error(`\`--by ${args.by}\` is refused in a Claude Code session (\`CLAUDECODE\` is set): an agent marks a story done as \`agent\``);
  const by = args.by ?? writerOf(env);
  const s = backlog.stories.find((x) => x.id === args.id);
  if (!s) throw new Error(backlog.unparsed.includes(args.id) ? `story \`${args.id}\` does not parse` : `no story \`${args.id}\``);
  if (s.status === "done") throw new Error(`story \`${s.id}\` is done already`);
  // The store refuses a story in the cloud or claimed by a session build; said here, in its words, before any file is written.
  if (inCloud(root, s.id)) throw new Error(`story ${s.id}: marked-done refused: ${CLOUD_OWNED}`);
  if (claimOf(root, s.id)) throw new Error(`story ${s.id}: marked-done refused: ${SESSION_OWNED}`);
  if (heldByRunner(root, s.id)) throw new Error(`story \`${s.id}\` is under way in the live runner: stop it first`);
  const from = `${STORIES_DIR}/${s.id}.md`;
  const to = `${DONE_STORIES_DIR}/${s.id}.md`;
  const handoff = `${PLANS_ACTIVE_DIR}/${s.id}.md`;
  const runState = trackedFiles(root, git, `${RUN_STATE_DIR}/${s.id}`);
  const ledger = closingLedger(root, s);
  const writes = [...(existsSync(join(root, from)) ? [{ path: to, text: readFileSync(join(root, from), "utf8") }] : []), ...(ledger.write ? [ledger.write] : [])];
  const moved = writes.some((w) => w.path === to);
  const gone = [...(existsSync(join(root, handoff)) ? [handoff] : []), ...runState];
  const deletes = [...(moved ? [from] : []), ...gone];
  let commit: string | null = null;
  if (writes.length || deletes.length) {
    const parts = [...(moved ? [`its story file moved to ${DONE_STORIES_DIR}/`] : []), ...(gone.includes(handoff) ? ["its handoff deleted"] : []), ...(runState.length ? ["its run state deleted"] : []), ...(ledger.write ? [`its ledger opportunity ${s.opportunity} set to done`] : [])];
    const message = `${s.id}: done by hand, ${parts.join(" and ")}`;
    const r = commitFiles(git, mainCheckout(root), { writes, deletes, message });
    if (!r.ok) throw new Error(`the commit of ${[...writes.map((w) => w.path), ...deletes].join(", ")} failed, so the store is unchanged: ${r.reason}`);
    commit = r.commit;
    // Git deletes files, not folders: the run state's folder, left empty, goes too.
    if (runState.length) rmEmptyDirs(join(root, RUN_STATE_DIR, s.id));
  }
  try {
    send(root, { kind: "marked-done", id: s.id, reason: args.reason }, by);
  } catch (e) {
    throw new Error(`${commit ? `committed ${commit.slice(0, 12)}, but ` : ""}${(e as Error).message}`);
  }
  const out = [`story ${s.id} is done, by ${by}: ${args.reason}`];
  out.push(commit ? `  committed ${commit.slice(0, 12)}: ${[...(moved ? [`${from} → ${to}`] : []), ...(gone.includes(handoff) ? [`deleted ${handoff}`] : []), ...(runState.length ? [`deleted ${RUN_STATE_DIR}/${s.id}/`] : []), ...(ledger.write ? [`ledger opportunity ${s.opportunity} set to done`] : [])].join(", ")}` : `  no commit: its file is in ${DONE_STORIES_DIR}/ and it has no handoff`);
  out.push(...cleanUpRun(root, s.id, git));
  if (s.epic !== null && finishedEpic(backlog, md(s.epic), s.id)) out.push(`  epic ${md(s.epic)} is finished: close it with \`npm run backlog -- close-epic ${md(s.epic)}\``);
  if (ledger.note) out.push(`  ${ledger.note}`);
  return out;
}

/**
 * The ledger page, in the checkout at `root`, with story `s`'s opportunity set to `done`, as one write of `done`'s
 * commit (`optimizations.md#ledger-opportunities`), as the runner's merge closes it: none when `s` names no
 * opportunity or it reads `done` already. A ledger that is missing or refuses the change gives no write and a note.
 */
function closingLedger(root: Checkout, s: Story): { write: { path: string; text: string } | null; note: string | null } {
  const key = s.opportunity;
  if (!key) return { write: null, note: null };
  const path = relative(REPO_ROOT, LEDGER_PATH).replace(/\\/g, "/");
  const file = join(root, path);
  const byHand = `set it by hand with \`npm run -s optimization-ledger -- --set ${key} done\``;
  if (!existsSync(file)) return { write: null, note: `no ${path}, so its ledger opportunity ${key} is unchanged: ${byHand}` };
  const text = readFileSync(file, "utf8");
  if (parseLedger(text).opportunities.some((o) => o.key === key && o.status === "done")) return { write: null, note: null };
  try {
    return { write: { path, text: withOpportunityStatus(text, key, "done", path) }, note: null };
    // fallback: user input that is reported: a hand-edited ledger with no such opportunity (or no Status field) is a note naming the by-hand command
  } catch (e) {
    return { write: null, note: `could not set its ledger opportunity ${key} to done (${(e as Error).message}): ${byHand}` };
  }
}

/** Deletes `dir` and the folders under it when they hold no file; a folder with a file in it stays. */
function rmEmptyDirs(dir: string): void {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return;
  for (const name of readdirSync(dir)) rmEmptyDirs(join(dir, name));
  if (readdirSync(dir).length === 0) rmdirSync(dir);
}

/**
 * Removes story `id`'s run worktree and branch once it is done by hand, as the runner's cleanup does: the worktree's
 * run state folded into the checkout's first, so no session line or hook fire is lost, then `git worktree remove` and
 * `git branch -d`, neither forced, so git keeps a worktree with uncommitted or untracked work and a branch that holds
 * commits the checkout's branch lacks. Gives a line for each step, and for each one refused what to do by hand.
 */
function cleanUpRun(root: Checkout, id: string, git: GitRun): string[] {
  const out: string[] = [];
  const dir = worktreePath(id, root);
  const at = relative(root, dir).replace(/\\/g, "/");
  const branch = runBranch(id);
  const firstLine = (text: string): string => text.trim().split("\n")[0] ?? "";
  if (existsSync(dir)) {
    let folded = true;
    if (existsSync(join(dir, "tmp", "state"))) {
      try {
        out.push(`  ${foldRunState(dir, join(root, tmpRel("state")))}`);
      } catch (e) { // fallback: best-effort cleanup: a run state that does not fold keeps its worktree, and the line says how to fold it
        folded = false;
        out.push(`  kept worktree ${at}: its run state did not fold (${(e as Error).message}); fold it with \`npm run fold-run-state -- ${at}\`, then remove it`);
      }
    }
    if (folded) {
      const r = git(root, "worktree", "remove", dir);
      out.push(r.ok ? `  removed worktree ${at}` : `  kept worktree ${at}: git worktree remove refused: ${firstLine(r.out)}`);
    }
  }
  if (git(root, "rev-parse", "--verify", "--quiet", `refs/heads/${branch}`).ok) {
    const r = git(root, "branch", "-d", branch);
    out.push(r.ok ? `  deleted branch ${branch}` : `  kept branch ${branch}: git branch -d refused: ${firstLine(r.out)}`);
  }
  return out;
}

/** Closes finished epic `epic` (`closeFinishedEpic`, `refinement.md#finished-epics`), its record with its file; refuses one that is not finished. */
function closeEpic(root: Checkout, backlog: Backlog, epic: string, by: Who): string[] {
  if (findEpic(root, epicFile(epic)) === null) throw new Error(`no epic \`${epic}\` in an epic folder`);
  if (!finishedEpic(backlog, epic)) throw new Error(`epic \`${epic}\` is not finished: it is not \`READY\`, is standing, has no story, or has a story not done`);
  send(root, removed("epic", epic), by);
  return closeFinishedEpic(root, epic).files.map((f) => `deleted ${f}`);
}

/** The `follow-ups.md` epic's **Source:** items a story already quotes, one line each, and their count; `write` removes them. */
function followUpsPrune(root: Checkout, backlog: Backlog, write: boolean): string[] {
  const epic = backlog.epics.get(FOLLOW_UPS_EPIC);
  if (!epic?.standing) return [`no standing epic \`${FOLLOW_UPS_EPIC}\` that is \`READY\``];
  const source = epic.standing.source;
  if (source === undefined) return [`epic \`${FOLLOW_UPS_EPIC}\` has no **Source:** line`];
  const { quoted, text } = pruneQuotedItems(root, source);
  const out = quoted.map((q) => `${q.date} (${q.where}): quoted by ${q.story}`);
  out.push(`${quoted.length} item(s) of ${source} a story already quotes`);
  if (write) {
    if (quoted.length) writeFileSync(join(root, source), text);
    out.push(`removed ${quoted.length}`);
  }
  return out;
}

/** The `follow-ups.md` epic's **Source:** items likely stale (`staleItems`), one line each, and their count; writes nothing. */
function followUpsStale(root: Checkout, backlog: Backlog, git: GitRun): string[] {
  const source = backlog.epics.get(FOLLOW_UPS_EPIC)?.standing?.source;
  if (source === undefined) return followUpsPrune(root, backlog, false).slice(0, 1);
  const deletedIn = (path: string): string | null => {
    const r = git(root, "log", "--diff-filter=D", "-1", "--format=%h", "--", path);
    return r.ok && r.out ? r.out : null;
  };
  const stale = staleItems(root, source, deletedIn);
  return [...stale.map((s) => `item ${s.n}, ${s.date} (${s.where}): ${s.why}`), `${stale.length} item(s) of ${source} likely stale`];
}

/**
 * The `follow-ups.md` epic's clusters (`followUpClusters`): each file with its item count and shared names, then each
 * item indented, and their count; writes nothing.
 */
function followUpsClusters(root: Checkout, backlog: Backlog): string[] {
  const source = backlog.epics.get(FOLLOW_UPS_EPIC)?.standing?.source;
  if (source === undefined) return followUpsPrune(root, backlog, false).slice(0, 1);
  const clusters = followUpClusters(root, source);
  return [
    ...clusters.flatMap((c) => [
      `${c.file}: ${c.items.length} items; shared: ${c.shared.length ? c.shared.map((n) => `\`${n}\``).join(", ") : "none"}`,
      ...c.items.map((i) => `  ${i}`),
    ]),
    `${clusters.length} source file(s) named by ${CLUSTER_MIN} or more items of ${source} and the stories not done`,
  ];
}

/** Whether story `id` has a file in the checkout at `root`, open or done. */
const hasStory = (root: Checkout, id: string): boolean => PLAN_ID.test(id) && existsSync(storyFile(root, id));

/**
 * Sets the priority of a story or an epic that has a file, as `--by` names or as `writerOf` says. In a Claude Code
 * session `--by user` and `--by ui` are refused, so an agent's priority is never recorded as a person's, and the store
 * refuses an epic's from any other writer, so an agent sets none.
 */
function setPriority(root: Checkout, args: Extract<BacklogArgs, { command: "priority" }>, env: NodeJS.ProcessEnv, git: GitRun): string[] {
  if (env["CLAUDECODE"] && (args.by === "user" || args.by === "ui")) throw new Error(`\`--by ${args.by}\` is refused in a Claude Code session (\`CLAUDECODE\` is set): an agent sets a priority as \`agent\``);
  const by = args.by ?? writerOf(env);
  const { kind, id } = args.subject;
  if (kind === "epic") {
    if (findEpic(root, epicFile(id)) === null) throw new Error(`no epic \`${id}\` in an epic folder`);
    send(root, { kind: "priority-set", subject: args.subject, value: args.value }, by, git);
    return [`set epic ${id} to ${p(args.value)}, by ${by}`];
  }
  if (!hasStory(root, id)) throw new Error(`no story \`${id}\``);
  const command = storyPriority(root, id, args.value, git);
  send(root, command, by, git);
  if (command.kind !== "priority-staged") return [`set story ${id} to ${p(args.value)}, by ${by}`];
  return [`staged story ${id}'s ${p(args.value)} on ${command.id}, by ${by}: it is set when ${command.id} is done`];
}

/**
 * Answers decisions of a story or an epic, parked or not (`decide` of backlog-decide.ts), as `--by` names or as `writerOf`
 * says, with `--by user` and `--by ui` refused in a Claude Code session as `priority` refuses them. A refusal or a
 * refused commit throws its reason, having changed nothing in the store. Each command the answers leave to run (a
 * *Scope* decision's `cut`) is printed after the commit line as `next: <command>`.
 */
function answerDecisions(root: Checkout, args: Extract<BacklogArgs, { command: "decide" }>, env: NodeJS.ProcessEnv, git: GitRun, now: () => Date): string[] {
  if (env["CLAUDECODE"] && (args.by === "user" || args.by === "ui")) throw new Error(`\`--by ${args.by}\` is refused in a Claude Code session (\`CLAUDECODE\` is set): an agent answers as \`agent\``);
  const by = args.by ?? writerOf(env);
  const r = decide(root, { target: args.target, n: args.n, answer: args.answer }, by, { git, now });
  if (!r.ok) throw new Error(r.reason);
  const kind = args.target.endsWith(".md") ? "epic" : "story";
  const list = (ns: number[]): string => `decision${ns.length === 1 ? "" : "s"} ${ns.join(", ")}`;
  const lines = [r.answered.length ? `answered ${list(r.answered)} of ${kind} ${args.target}, by ${by}` : `${kind} ${args.target}: nothing to record`];
  if (r.already.length) lines.push(`  ${list(r.already)} answered already`);
  lines.push(r.commit ? `  committed ${r.commit.slice(0, 12)}` : "  no commit: the file holds the answers");
  for (const command of r.next) lines.push(`  next: ${command}`);
  if (r.lifted) lines.push(kind === "epic" ? "  the epic's park is gone" : "  the park is lifted");
  if (r.ready) lines.push("  the epic is READY: no decision is left open");
  return lines;
}

/** The agent decisions ledger in the checkout at `root`: its text and lines; throws when it is missing or a line does not parse. */
function readDecisions(root: Checkout): { text: string; decisions: AgentDecision[] } {
  const file = join(root, AGENT_DECISIONS_LEDGER);
  if (!existsSync(file)) throw new Error(`no ledger \`${AGENT_DECISIONS_LEDGER}\` in the checkout`);
  const text = readFileSync(file, "utf8");
  const { decisions, problems } = parseDecisions(text);
  if (problems.length) throw new Error(`${AGENT_DECISIONS_LEDGER} does not parse: ${problems.map((q) => `line ${q.line}: ${q.message}`).join("; ")}`);
  return { text, decisions };
}

/**
 * A commit subject's hash in the checkout at `root`, the newest commit's with that subject, or null: one `git log`
 * read on the first call, since a line written in a run names its commit by subject (agent-decisions.ts).
 */
function subjectHashes(root: Checkout, git: GitRun): (subject: string) => string | null {
  let bySubject: Map<string, string> | null = null;
  return (subject) => {
    if (bySubject === null) {
      const r = git(root, "log", "--format=%h%x09%s");
      if (!r.ok) throw new Error(`git log failed (${r.reason}), so no commit subject could be matched: ${r.out.trim().split("\n")[0]}`);
      bySubject = new Map();
      for (const line of r.out.split("\n")) {
        const tab = line.indexOf("\t");
        if (tab > 0 && !bySubject.has(line.slice(tab + 1))) bySubject.set(line.slice(tab + 1), line.slice(0, tab));
      }
    }
    return bySubject.get(subject) ?? null;
  };
}

/**
 * `review`: with no id, the ledger's unreviewed lines (every line with `--all`) grouped by story (`reviewGroups`),
 * each group headed by its story and epic. With an id, fills that line's review cells as `--by` names or as `writerOf`
 * says (`--by user` and `--by ui` refused in a Claude Code session, as `priority` refuses them), with `--revert` adds
 * the follow-up to undo it, and commits those files alone on `main`, `<story>: review <id>, <verdict> (<who>)`; it never
 * runs `git revert`. A refusal throws its reason, having written nothing.
 */
function reviewDecisions(root: Checkout, args: Extract<BacklogArgs, { command: "review" }>, env: NodeJS.ProcessEnv, git: GitRun, now: () => Date): string[] {
  if (args.id !== null && env["CLAUDECODE"] && (args.by === "user" || args.by === "ui")) throw new Error(`\`--by ${args.by}\` is refused in a Claude Code session (\`CLAUDECODE\` is set): an agent reviews as \`agent\``);
  const { text, decisions } = readDecisions(root);
  const hashOf = subjectHashes(root, git);
  if (args.id === null || args.verdict === null) {
    const groups = reviewGroups(decisions, args.all);
    const unreviewed = decisions.filter((d) => !d.reviewed).length;
    if (!groups.length) return [`the ledger has no ${args.all ? "" : "unreviewed "}line`];
    const lines = groups.flatMap((g) => [`${g.story} (${g.epic ?? "lone"})`, ...g.decisions.flatMap((d) => decisionLines(d, hashOf).map((l) => `  ${l}`))]);
    lines.push(`${unreviewed} unreviewed line${unreviewed === 1 ? "" : "s"} of ${decisions.length}`);
    return lines;
  }
  const by = args.by ?? writerOf(env);
  const date = now().toISOString().slice(0, 10);
  const r = withReview(text, { id: args.id, verdict: args.verdict, by, date, note: args.note });
  if (typeof r === "string") throw new Error(r);
  const writes = [{ path: AGENT_DECISIONS_LEDGER, text: r.text }];
  if (args.verdict === "revert") {
    const source = readEpicFile(root, FOLLOW_UPS_EPIC).standing?.source;
    if (source === undefined) throw new Error(`epic \`${FOLLOW_UPS_EPIC}\` is not a READY standing epic with a **Source:** line, so the follow-up has no file to go in`);
    writes.push({ path: source, text: withFollowUp(readFileSync(join(root, source), "utf8"), revertFollowUp(r.decision, date, hashOf)) });
  }
  const c = commitFiles(git, mainCheckout(root), { writes, message: `${r.decision.story}: review ${args.id}, ${args.verdict} (${by})` });
  if (!c.ok) throw new Error(`the commit failed, so nothing is written: ${c.reason}`);
  const lines = [`reviewed ${args.id}: ${args.verdict}, by ${by}`];
  if (args.verdict === "revert") lines.push(`  added a follow-up to ${writes[1]!.path}`);
  lines.push(`  committed ${c.commit.slice(0, 12)}`);
  return lines;
}

/**
 * Marks story `id` last, so the runner starts it only when no other story can start (`slots.md#last-stories`), or
 * takes the mark off. Refused for a done story, which no pick reads. `git` finds the store.
 */
function setLast(root: Checkout, id: string, on: boolean, by: Who, git: GitRun): string[] {
  if (!hasStory(root, id)) throw new Error(`no story \`${id}\``);
  if (storeFor(root, { git }).story(storyId(id))?.life.status === "done") throw new Error(`story \`${id}\` is done, so \`last\` no longer changes it`);
  send(root, { kind: "last-set", id, on }, by, git);
  return [on ? `story ${id} marked last: it starts only when no other story can, by ${by}` : `story ${id}'s last mark taken off, by ${by}`];
}

/**
 * Has story `id` skip its retro and optimize, or run them. Refused once its retro is in what it spent, since the choice
 * is then made. `git` finds the store.
 */
function setSkipRetro(root: Checkout, id: string, on: boolean, by: Who, git: GitRun): string[] {
  if (!hasStory(root, id)) throw new Error(`no story \`${id}\``);
  if ((stateOf(root, storyId(id), git).spent ?? []).some((e) => e.step === "retro")) throw new Error(`story \`${id}\`'s retro has run, so \`skip-retro\` no longer changes it`);
  send(root, { kind: "skip-retro-set", id, on }, by, git);
  return [`story ${id} ${on ? "skips" : "runs"} its retro and optimize, by ${by}`];
}

/** The statuses of a story whose run is under way, whose record `forget` never removes. */
const UNDER_WAY: readonly string[] = ["planned", "running", "finishing"];

/**
 * Removes story `id`'s record from the store, as `by`, when neither story folder has its file (`backlog-store.md#the-doctor`).
 * Refused (a throw) for a story with a file, one with no record, and one under way or claimed by a cloud or session build.
 */
function forgetStory(root: Checkout, id: string, by: Who, git: GitRun): string[] {
  if (!PLAN_ID.test(id)) throw new Error(`\`${id}\` is not a story id (lowercase letters, digits, \`-\` and \`_\`)`);
  for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) {
    if (existsSync(join(root, dir, `${id}.md`))) throw new Error(`story \`${id}\` has its file in ${dir}/: \`forget\` is only for a record whose file is gone`);
  }
  const record = storeFor(root, { git }).story(storyId(id));
  if (!record) throw new Error(`the store holds no record of \`${id}\``);
  const { status } = record.life;
  if (UNDER_WAY.includes(status)) throw new Error(`story \`${id}\` is ${status} in the store: settle its run first (\`npm run backlog -- doctor\`)`);
  if (record.cloud || record.sessionBuild) throw new Error(`story \`${id}\` is claimed by a ${record.cloud ? "cloud run" : "session build"}: release it first`);
  send(root, removed("story", id), by, git);
  return [`story ${id}'s ${status} record is removed from the store, by ${by}`];
}

/**
 * Clears story `id`'s stop in the store (`stops.md#stops`), as `by`: `resume <id>`, and the runner UI's **Resume** on
 * a stopped story. Refused (a throw) for a story with no file and one with no stop.
 */
export function resumeStory(root: Checkout, id: string, by: Who): string[] {
  if (!hasStory(root, id)) throw new Error(`no story \`${id}\``);
  const { stop } = stateOf(root, storyId(id));
  if (stop === undefined) throw new Error(`story \`${id}\` is not stopped`);
  send(root, { kind: "stop-cleared", id }, by);
  return [`story ${id}'s stop is cleared, by ${by} (was: ${stop.reason}); the runner takes it up at its next pick, or at its next launch`];
}

/** The commands the runner UI's **Pause**, **Cut** and **Abort** run. */
export type StopControlArgs = CutCommand | Extract<BacklogArgs, { command: "pause" }> | AbortCommand;

/**
 * `cut`, `pause` / `unpause` or `abort` on a command line already read, as `by` (the runner UI's `ui`), with the
 * backlog loaded as `runArgs` loads it: the runner UI's **Cut**, **Pause** / **Resume** and **Abort** on a slot.
 * Gives the command's lines; a refusal throws with its reason.
 */
export function stopControl(root: Checkout, args: StopControlArgs, by: Who, git: GitRun = realGit, now: () => Date = () => new Date()): string[] {
  const backlog = loadBacklog(root, now(), git);
  switch (args.command) {
    case "cut":
      return cutStory(root, backlog, args, by, git, now);
    case "pause":
      return pauseStory(root, backlog, args.id, args.on, by, args.now === true);
    case "abort":
      return abortStory(root, backlog, args, by, git, now);
    default:
      return assertNever(args, "stop control");
  }
}

/** How many events `state-log` prints; past that it prints the newest and writes them all to `STATE_LOG_FILE`. */
const STATE_LOG_LIMIT = 40;
const STATE_LOG_FILE = "backlog-state-log.txt";

/** One event as a line: its sequence number, time, writer, the story or epic, and the command with the values the subject does not already say. */
function eventLine(e: { seq: number; at: string; by: string; subject: Key; command: Command }): string {
  const { kind, subject: _subject, id: _id, ...rest } = e.command as Command & { subject?: Subject; id?: string };
  const values = Object.keys(rest).length ? ` ${JSON.stringify(rest)}` : "";
  return `${e.seq}  ${e.at}  ${e.by}  ${e.subject.kind} ${e.subject.id}  ${kind}${values}`;
}

/** The store's events, or those about `of`, oldest first and each line clipped. A long log is cut to its newest lines, with every line whole in a file under `root`'s `tmp/logs/`. */
function stateLog(root: Checkout, of: Key | null, git: GitRun): string[] {
  const lines = storeFor(root, { git }).events(of ?? undefined).map(eventLine);
  const about = of ? ` about ${of.kind} ${of.id}` : "";
  if (!lines.length) return [`no events${about}`];
  if (lines.length <= STATE_LOG_LIMIT) return lines.map(clip);
  const file = join(root, relative(REPO_ROOT, tmpPath("logs", STATE_LOG_FILE)));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${lines.join("\n")}\n`);
  return [`${lines.length} events${about}; the last ${STATE_LOG_LIMIT} follow, and all of them are in ${tmpRel("logs", STATE_LOG_FILE)}`, ...lines.slice(-STATE_LOG_LIMIT).map(clip)];
}

const PUSH_WORDS: Record<BackupOutcome["push"], string> = {
  pushed: "pushed to origin",
  "not-fast-forward": "not pushed: origin holds a snapshot this clone's is not built on",
  failed: "not pushed: the push failed",
  skipped: "not pushed",
};

/** A snapshot's git from the CLI's: the real one reads git's output untrimmed, as a blob's bytes need; a mocked one may bring its `input`. */
const snapshotGit = (git: GitRun & { input?: GitInputRun }) => ({ run: git === realGit ? gitRaw : git, input: git.input ?? gitInput });

/** Backs the store of the checkout at `root` up and says what happened; exits 1 when `origin` lacks the snapshot then. */
function backup(root: Checkout, git: GitRun): { lines: string[]; code: number } {
  const r = backupStore(root, storeFor(root, { git }), snapshotGit(git));
  const head = `snapshot ${r.snapshot}${r.commit ? ` (${r.commit.slice(0, 12)})` : ""}, ${PUSH_WORDS[r.push]}`;
  return { lines: [r.ok ? head : `backlog: ${head}`, ...(r.out ? [r.out] : [])], code: r.ok ? 0 : 1 };
}

/** Builds the clone's store from its snapshot and says what it holds; exits 1 with the reason when none was built. */
function restore(root: Checkout, git: GitRun): { lines: string[]; code: number } {
  const r = restoreStore(root, storePath(root, git), snapshotGit(git), versionFor(root));
  if (!r.ok) return { lines: [`backlog: ${r.message}`], code: 1 };
  return { lines: [`restored the store from the snapshot${r.fetched ? ", fetched from origin" : ""}: stories ${r.stories}, epics ${r.epics}, events ${r.events}`], code: 0 };
}

/** `doctor`: each mismatch the doctor finds, with its fix; exits 1 when one is a `stop`, whose lines are the errors. */
function doctorRun(root: Checkout, git: GitRun): Outcome {
  const found = doctor(root, { git });
  const stops = found.filter((l) => l.severity === "stop");
  return { lines: found.flatMap(doctorText), errors: stops.flatMap(doctorText), code: stops.length ? 1 : 0 };
}

/**
 * Stops a command whose answer every record bears on: throws the store's error, naming the record, when one does not
 * parse.
 */
function checkRecords(root: Checkout, git: GitRun): void {
  storeFor(root, { git }).all();
}

/**
 * What a command printed: every line in order, the lines among them that state its failure (each a line of `lines`,
 * in the same order), and its exit code.
 */
export type Outcome = { lines: string[]; errors: string[]; code: number };

/**
 * Changes a story's size (`resize` of backlog-resize.ts), as `--by` names or as `writerOf` says, with `--by user` and
 * `--by ui` refused in a Claude Code session as `priority` refuses them. A refusal throws its reason, having written nothing.
 */
function resizeStory(root: Checkout, args: Extract<BacklogArgs, { command: "resize" }>, env: NodeJS.ProcessEnv, git: GitRun, now: () => Date): string[] {
  if (env["CLAUDECODE"] && (args.by === "user" || args.by === "ui")) throw new Error(`\`--by ${args.by}\` is refused in a Claude Code session (\`CLAUDECODE\` is set): an agent resizes as \`agent\``);
  const by = args.by ?? writerOf(env);
  const r = resize(root, { id: args.id, size: args.size, reason: args.reason, after: args.after }, by, { git, now });
  if (!r.ok) throw new Error(r.reason);
  return [`resized story ${args.id} from ${r.from ?? "none"} to ${args.size}, by ${by}; committed ${r.commit.slice(0, 12)} on ${r.own ? `its run branch` : MAIN_BRANCH}`];
}

/**
 * Runs one command on the checkout at `root`; returns its lines, the lines among them built from an error or a
 * refusal, and its exit code. A command that does not say which of its lines are errors has them all as errors when
 * it exits nonzero, and none when it exits 0. A bad command line or story id exits 2, and so does a store that cannot
 * be opened or refuses a write. `env` says who is writing (`writerOf`), `git` runs its git, and `now` is the clock
 * the backlog's day and `decide`'s answers read.
 */
export function run(argv: string[], path: string = REPO_ROOT, env: NodeJS.ProcessEnv = process.env, git: GitRun = realGit, now: () => Date = () => new Date()): Outcome {
  let args: BacklogArgs;
  try {
    args = parseArgs(argv);
  } catch (e) { // fallback: user input that is reported: a bad command line is printed and exits 2
    const lines = [`backlog: ${(e as Error).message}`];
    return { lines, errors: lines, code: 2 };
  }
  return runArgs(args, path, env, git, now);
}

/** {@link run} on a command line already read. */
export function runArgs(args: BacklogArgs, path: string = REPO_ROOT, env: NodeJS.ProcessEnv = process.env, git: GitRun = realGit, now: () => Date = () => new Date()): Outcome {
  const r = runCommand(args, path, env, git, now);
  return { lines: r.lines, errors: r.errors ?? (r.code ? r.lines : []), code: r.code };
}

/** {@link runArgs}, with `errors` left out where every line of a nonzero exit is one. */
function runCommand(args: BacklogArgs, path: string, env: NodeJS.ProcessEnv, git: GitRun, now: () => Date): { lines: string[]; errors?: string[]; code: number } {
  let root: Checkout;
  try {
    root = checkoutAt(path);
  } catch (e) { // fallback: user input that is reported: a path outside a checkout is printed and exits 2
    return { lines: [`backlog: ${(e as Error).message}`], code: 2 };
  }
  try {
    const notice = readsOnly(args) ? openForReading(root, git) : null;
    const r = dispatch(args, root, env, git, now);
    // The notice goes to stderr, so a command's stdout (`show --json`) stays as it is.
    return notice === null ? r : { lines: [notice, ...r.lines], errors: [notice, ...(r.errors ?? (r.code ? r.lines : []))], code: r.code };
  } catch (e) { // fallback: user input that is reported: a bad story id, or a store that cannot be opened or refuses a write, is printed and exits 2
    return { lines: [`backlog: ${(e as Error).message}`], code: 2 };
  }
}

/**
 * Whether `args` is a command that never writes the store, and so may read one older than this code from an upgraded
 * copy while the runner, which alone upgrades it, has yet to reload.
 */
export function readsOnly(args: BacklogArgs): boolean {
  if (args.command === "areas") return args.set === null;
  if (args.command === "follow-ups-prune") return !args.write;
  return READING.has(args.command);
}

/** The commands that never write the store, whatever their flags. */
const READING: ReadonlySet<BacklogArgs["command"]> = new Set(["next", "ready", "show", "graph", "state-log", "doctor", "refine", "resize-candidates", "size-hint"]);

/** {@link runCommand}'s commands on the checkout at `root`, throwing where a command is refused. */
function dispatch(args: BacklogArgs, root: Checkout, env: NodeJS.ProcessEnv, git: GitRun, now: () => Date): { lines: string[]; errors?: string[]; code: number } {
  const by = writerOf(env);
  if (args.command === "migrate" && args.write) {
    const { lines, code } = migrateToStore(root, { git, env });
    return { lines, code };
  }
  if (args.command === "migrate") {
    const upgrade = upgradeDryRun(root, { git });
    if (upgrade) return upgrade;
    // The dry run reads the files itself. The store it fills is in memory, and the report is all this command shows of it.
    const { store, lines, errors, code } = migrateDryRun(root, { git });
    store.close();
    return { lines, errors, code };
  }
  // These load no backlog (`decide` and `review` read only their own files), so a backlog that does not load stops none of them.
  if (args.command === "backup") return backup(root, git);
  if (args.command === "restore") return restore(root, git);
  if (args.command === "doctor") return doctorRun(root, git);
  if (args.command === "priority") return { lines: setPriority(root, args, env, git), code: 0 };
  if (args.command === "skip-retro") return { lines: setSkipRetro(root, args.id, args.on, by, git), code: 0 };
  if (args.command === "last") return { lines: setLast(root, args.id, args.on, by, git), code: 0 };
  if (args.command === "resize") return { lines: resizeStory(root, args, env, git, now), code: 0 };
  if (args.command === "resume") return { lines: resumeStory(root, args.id, by), code: 0 };
  if (args.command === "forget") return { lines: forgetStory(root, args.id, by, git), code: 0 };
  if (args.command === "decide") return { lines: answerDecisions(root, args, env, git, now), code: 0 };
  if (args.command === "review") return { lines: reviewDecisions(root, args, env, git, now), code: 0 };
  if (args.command === "state-log") return { lines: stateLog(root, args.of, git), code: 0 };
  if (args.command === "next"|| args.command === "ready" || args.command === "show") checkRecords(root, git);
  const backlog = loadBacklog(root, now(), git);
  switch (args.command) {
    case "next":
      if (args.slots || args.count !== null) return { lines: queueLines(backlog, args), code: 0 };
      return { lines: [...nextLines(backlog, args.explain), ...urgentLines(backlog)], code: 0 };
    case "ready":
      return { lines: readyLines(backlog, args.epic), code: 0 };
    case "show":
      return { lines: args.json ? showJson(root, args.id) : showLines(backlog, args.id), code: 0 };
    case "graph":
      return { lines: graphLines(backlog, args.epic, args.mermaid), code: 0 };
    case "new":
      return { lines: newStory(root, backlog, args, by, git), code: 0 };
    case "turn-down":
      return { lines: turnDown(root, backlog, args, join(root, relative(REPO_ROOT, LEDGER_PATH)), by), code: 0 };
    case "remove":
      return { lines: removeStory(root, backlog, args, by, git), code: 0 };
    case "cut":
      return { lines: cutStory(root, backlog, args, by, git, now), code: 0 };
    case "pause":
      return { lines: pauseStory(root, backlog, args.id, args.on, by, args.now === true), code: 0 };
    case "abort":
      return { lines: abortStory(root, backlog, args, by, git, now), code: 0 };
    case "done":
      return { lines: markStoryDone(root, backlog, args, env, git), code: 0 };
    case "refill": {
      const standing = backlog.epics.get(epicFile(args.epic))?.standing;
      if (args.urgent && standing && standing.source === undefined) throw new Error(`${args.epic} has no **Source:** line, so it has no urgent items to refill`);
      const r = writeRefill(root, args.epic, { git, scope: args.urgent ? "urgent" : "full" });
      return r.ok ? { lines: [`wrote ${r.id} for ${args.epic} (no priority)`], code: 0 } : { lines: [`backlog: ${r.reason}`], code: 1 };
    }
    case "close-epic":
      return { lines: closeEpic(root, backlog, args.epic, by), code: 0 };
    case "areas":
      if (args.id === null) return { lines: doneAreasLines(root, backlog, args.disagree, git), code: 0 };
      return { lines: args.set ? setStoryAreas(backlog, args.id, args.set) : storyAreasLines(root, backlog, args.id, git), code: 0 };
    case "resize-candidates":
      return { lines: candidatesLines(backlog, args.id, args.all, storeSizeReader(root)), code: 0 };
    case "size-hint":
      return { lines: sizeHintLines(backlog, args.id, storeSizeReader(root)), code: 0 };
    case "refine":
      return { lines: refineReport(backlog, join(root, relative(REPO_ROOT, LEDGER_PATH)), git), code: 0 };
    case "follow-ups-prune":
      if (args.clusters) return { lines: followUpsClusters(root, backlog), code: 0 };
      return { lines: args.stale ? followUpsStale(root, backlog, git) : followUpsPrune(root, backlog, args.write), code: 0 };
  }
}

/** Prints each line in order: an error line on stderr, every other line on stdout. */
function main(): void {
  const line = cli.parse(process.argv.slice(2));
  let args: BacklogArgs;
  try {
    args = backlogArgs(line);
  } catch (e) {
    return cli.refuse((e as Error).message);
  }
  const { lines, errors, code } = runArgs(args, REPO_ROOT, process.env, realGit);
  let next = 0;
  for (const line of lines) {
    if (line === errors[next]) {
      console.error(line);
      next++;
    } else console.log(line);
  }
  process.exitCode = code;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
