/**
 * The product backlog from the command line (`docs/meta/procedures/backlog.md#commands-and-checks`): the next
 * story, the ready ones, a story and its record, the epic tree, new stories and their priorities, parks and stops,
 * marking a story done or turned down, the review of agent decisions, the store's log, backup, restore and doctor. The library is
 * `scripts/lib/backlog.ts`; this file reads the command line and prints.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { CliRefusal, defineCli, type Parsed } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.ts";
import { tmpPath, tmpRel } from "../src/tmp-paths.ts";
import {
  type Backlog,
  closeFinishedEpic,
  explainNext,
  finishedEpic,
  loadBacklog,
  readiness,
  STORY_AUDITS,
  type Story,
  type StoryAudit,
  unblocks,
} from "./lib/backlog.ts";
import { CLOUD_OWNED, type Command, SESSION_OWNED } from "./lib/backlog-commands.ts";
import { loadFiles, readEpicFile, type StoryFile, writeStoryFile } from "./lib/backlog-files.ts";
import { epicStatus } from "./lib/epic-status.ts";
import { migrateDryRun } from "./lib/backlog-migrate.ts";
import { upgradeDryRun } from "./lib/backlog-store-upgrade-dry-run.ts";
import { allUnderWay, fillSlots, forceNextWaits, forecast, isRefillPick, type NextCase, type PickContext, pickSettings, queueAhead, type QueuePick, type Skipped, type SlotPick, type UnderWay, underWayOf, whenEachEnds } from "./lib/backlog-queue.ts";
import { type DecideAnswer, decide } from "./lib/backlog-decide.ts";
import { type AgentDecision, decisionLines, type DecisionVerdict, parseDecisions, reviewGroups, revertFollowUp, withFollowUp, withReview } from "./lib/agent-decisions.ts";
import { writeRefill } from "./lib/backlog-refill.ts";
import { type Who, WHOS } from "./lib/backlog-record.ts";
import { refineReport } from "./lib/backlog-refine.ts";
import { type Park, priorityProblem } from "./lib/backlog-schemas.ts";
import { epicKinds, type Kind, openRefill, pruneQuotedItems, REFILL_KIND, staleItems, urgentSummary, urgentWords } from "./lib/backlog-standing.ts";
import { type BackupOutcome, backupStore, restoreStore, storePath } from "./lib/backlog-store-backup.ts";
import type { Subject as StoreSubject } from "./lib/backlog-store-for.ts";
import { stateOf, storeFor } from "./lib/backlog-store-for.ts";
import { clip } from "./lib/build-output.ts";
import { doctor, doctorText } from "./lib/backlog-doctor.ts";
import { type Checkout, checkoutAt, mainCheckout } from "./lib/checkouts.ts";
import { commitFiles } from "./lib/main-commit.ts";
import { AGENT_DECISIONS_LEDGER, DONE_STORIES_DIR, epicFile, findEpic, formatPhase, phaseName, PLANS_ACTIVE_DIR, RUN_STATE_DIR, runBranch, STORIES_DIR, storyFile, storyId } from "./lib/plan-paths.ts";
import { LEDGER_PATH, parseLedger, setOpportunityStatus, withOpportunityStatus } from "./optimization-ledger.ts";
import { parkOf } from "./lib/run-queue-life.ts";
import { worktreePath } from "./lib/run-queue-procs.ts";
import { git as realGit, gitInput, type GitInputRun, gitRaw, type GitRun } from "./lib/git-run.ts";
import { declaredAreas, doneAreasLines, setStoryAreas, storyAreasLines } from "./lib/backlog-areas.ts";
import { type Area, AREAS, isArea } from "./lib/story-areas.ts";
import { foldRunState } from "./fold-run-state.ts";
import { EFFORTS, type Effort, PLAN_ID } from "./lib/run-queue-state.ts";
import { isParallel, parallelWord, parseOwnerSetting, type Parallel } from "./lib/run-queue-settings.ts";
import { storedSettings } from "./lib/runner-settings-store.ts";
import { isRunning, readLock } from "./lib/runner-lock.ts";
import { inCloud } from "./lib/run-story-cloud.ts";
import { claimOf } from "./lib/run-story-claim.ts";
import { migrateToStore } from "./lib/backlog-migration-views.ts";

/** Phase `name` as a view shows it, `P2`. */
const shownPhase = (name: string): string => formatPhase(phaseName(name));

/** A story or an epic, as a command names it. */
type Subject = Extract<Command, { kind: "removed" }>["subject"];
/** A subject as the store keys it: what a command line names, parsed. */
type Key = StoreSubject;

export type BacklogArgs =
  | { command: "next"; explain: boolean; count: number | null; slots: boolean; parallel: Parallel | null }
  | { command: "ready"; epic: string | null }
  | { command: "show"; id: string; json: boolean }
  | { command: "graph"; epic: string | null; mermaid: boolean }
  | {
      command: "new";
      id: string;
      epic: string | null;
      priority: number | null;
      after: string[];
      part: string;
      effort: Effort;
      model: string | null;
      kind: string | null;
      audit: StoryAudit | null;
      opportunity: string | null;
      reload: boolean;
      cloud: boolean;
      global: boolean;
      areas: Area[] | null;
      skipRetro: boolean;
    }
  | { command: "areas"; id: string | null; disagree: boolean; set: Area[] | null }
  | { command: "turn-down"; id: string; reason: string; reverted: boolean }
  | { command: "remove"; id: string; reason: string; mergedInto: string | null }
  | { command: "done"; id: string; reason: string; by: Who | null }
  | { command: "refill"; epic: string; urgent: boolean }
  | { command: "close-epic"; epic: string }
  | { command: "refine" }
  | { command: "follow-ups-prune"; write: boolean; stale: boolean }
  | { command: "migrate"; write: boolean }
  | { command: "priority"; subject: Subject; value: number | null; by: Who | null }
  | { command: "skip-retro"; id: string; on: boolean }
  | { command: "resume"; id: string }
  | { command: "forget"; id: string }
  | { command: "decide"; target: string; n: number | "all"; answer: DecideAnswer; by: Who | null }
  | { command: "review"; id: string | null; all: boolean; verdict: DecisionVerdict | null; note: string | null; by: Who | null }
  | { command: "state-log"; of: Key | null }
  | { command: "backup" }
  | { command: "restore" }
  | { command: "doctor" };

const md =(name: string): string => (name.endsWith(".md") ? name : `${name}.md`);

/** The standing epic of small fixes, whose **Source:** file `follow-ups-prune` prunes. */
const FOLLOW_UPS_EPIC = epicFile("follow-ups.md");

/** The story or epic a command line names: an epic by its file name, which ends `.md`, and a story by its id. */
const subjectArg = (name: string): Exclude<Key, { kind: "settings" }> => (name.endsWith(".md") ? { kind: "epic", id: epicFile(name) } : { kind: "story", id: storyId(name) });
/** `state-log`'s subject: `settings` for the runner's settings, else a story or an epic as `subjectArg` reads it. */
const keyArg = (name: string): Key => (name === "settings" ? { kind: "settings", id: "runner" } : subjectArg(name));

/** A whole number above 0, as `next --count` and `decide`'s decision number take it. */
const wholeAbove0 = (text: string): true | string => {
  const n = Number(text);
  return (text.trim() !== "" && Number.isInteger(n) && n > 0) || "a whole number above 0";
};

/** A priority as `new --priority` and `priority` take it: a plain decimal number. */
const priorityText = (text: string): true | string => (text.trim() !== "" && priorityProblem(Number(text)) === null) || "a number such as 2 or 1.5";

/** A comma-separated list of areas, as `new --areas` takes it. */
const areaList = (text: string): string[] => text.split(",").map((s) => s.trim()).filter(Boolean);

/** Who writes, as `--by` takes it. */
const BY = {
  type: "string",
  value: "WHO",
  choices: WHOS,
  help:
    "who writes it; default `agent` in a Claude Code session (`CLAUDECODE` set), where `user` and `ui` are refused,\n" +
    "else `user`",
} as const;

/** The exit-2 case every command that opens the checkout shares. */
const STORE_REFUSED = "the folder is not a checkout, or its store cannot be opened or refuses the write";

/** The command line: the spec drives parsing, refusal and `--help`. */
export const cli = defineCli({
  summary:
    "The product backlog from the command line (docs/meta/procedures/backlog.md#commands-and-checks). Output is a\n" +
    "short summary on stdout, and each error line on stderr.",
  commands: {
    next: {
      summary:
        "The story the runner takes up once the stories under way finish.\n" +
        "Without --count or --slots, a last line names each standing epic with items tagged urgent and no urgent refill\n" +
        "with a priority, and the command that writes one (`standing-epics.md#refill`).",
      flags: {
        explain: { type: "boolean", help: "logs each item passed over and why" },
        count: {
          type: "string",
          value: "N",
          check: wholeAbove0,
          help: "the next N in the order the runner takes them, each counted as merged before the next",
        },
        slots: { type: "boolean", help: "what each runner slot holds or would start now (`scripts/lib/backlog-queue.ts`)" },
        parallel: {
          type: "string",
          value: "N",
          check: (text) => isParallel(parallelWord(text)) || "a whole number 1 to 5",
          help: "with --slots only: N slots (1 to 5) in place of the runner's `parallel` setting (default 1)",
        },
      },
      exits: {
        0: "the story or the list printed",
        2: ["a bad argument", "--parallel without --slots", "a story record that does not parse", STORE_REFUSED],
      },
    },
    ready: {
      summary: "The ready stories, in the order `next` would take them within each item.",
      flags: { epic: { type: "string", value: "E", help: "only those of epic E (its file name; `.md` may be left off)" } },
      exits: { 0: "the list printed", 2: ["a bad argument", "a story record that does not parse", STORE_REFUSED] },
    },
    show: {
      summary: "One story: its fields, its blocks, what it unblocks, and its record in the store.",
      args: [{ name: "id", help: "the story's id" }],
      flags: { json: { type: "boolean", help: "its file's fields, its record and its events, as one JSON object" } },
      exits: { 0: "the story printed", 2: ["a bad argument", "no such story, or its file or record does not parse", STORE_REFUSED] },
    },
    graph: {
      summary: "The top level as a tree.",
      flags: {
        epic: { type: "string", value: "E", help: "only epic E (its file name; `.md` may be left off)" },
        mermaid: { type: "boolean", help: "its `after` links as a Mermaid block instead" },
      },
      exits: { 0: "the tree printed", 2: ["a bad argument", STORE_REFUSED] },
    },
    new: {
      summary: "Writes a story file; a story is `todo` until the runner takes it.",
      args: [{ name: "id", help: "the new story's id: lowercase letters, digits, `-` and `_`" }],
      flags: {
        epic: { type: "string", value: "E", help: "the ready epic it is a part of (its file name; `.md` may be left off); with none, a lone story" },
        priority: {
          type: "string",
          value: "N",
          check: priorityText,
          help: "its priority, set in the store as `priority` sets it; default none, so it waits until it gets one",
        },
        after: { type: "string", value: "A,B", help: "the stories it waits on, comma-separated" },
        part: { type: "string", value: "TEXT", help: "its body; default empty" },
        effort: {
          type: "string",
          value: "LEVEL",
          choices: EFFORTS,
          help: "sets `effort`, the effort every phase owner of the story runs at (`planning.md#choosing-effort`); required",
        },
        model: {
          type: "string",
          value: "MODEL",
          check: (text) => parseOwnerSetting(text) !== null || "a MODEL `--owner` takes, such as opus: one word with no `/`",
          help: "sets `model`, the model every phase owner of the story runs on, over the runner's `owner` setting and\n" +
            "`fableOverride` (`backlog.md#frontmatter-fields`); default none, the `owner` setting",
        },
        kind: { type: "string", value: "K", help: "a standing epic's story field: a row of the epic's `## Kinds`" },
        audit: {
          type: "string",
          value: "auto|review",
          choices: STORY_AUDITS,
          help: "a standing epic's story field: its audit label; `auto` needs a kind whose tier is `auto`",
        },
        opportunity: { type: "string", value: "KEY", help: "a standing epic's story field: the optimization ledger opportunity it fixes" },
        reload: { type: "boolean", help: "sets `reload`: the runner reloads after it merges" },
        cloud: { type: "boolean", help: "sets `cloud`: it is safe to run in the cloud" },
        global: { type: "boolean", help: "sets `global`: it runs only with parallel 1, alone" },
        areas: {
          type: "string",
          value: "A,B",
          check: (text) => {
            const unknown = areaList(text).filter((a) => !isArea(a));
            return !unknown.length || `areas, comma-separated, of ${AREAS.join(", ")} (no area ${unknown.join(", ")})`;
          },
          help:
            "sets `areas`, the areas of the repo it changes, comma-separated, of " + AREAS.join(", ") + "\n" +
            "(`scripts/lib/story-areas.ts`); needed unless its epic has an **Areas:** line",
        },
        "skip-retro": { type: "boolean", help: "it skips its retro and optimize, set in the store as `skip-retro on` sets it" },
      },
      exits: {
        0: "the story written",
        2: [
          "a bad argument",
          "not a story id, or the story exists",
          "no such epic, one not ready, or a kind or `--audit auto` its `## Kinds` does not allow",
          "no --effort",
          "no --areas, and no **Areas:** line on its epic",
          "--after names no story",
          STORE_REFUSED,
        ],
      },
    },
    areas: {
      summary:
        "A story's declared areas against the measure of its own commits, or sets them.\n" +
        "Its declared areas, then the areas its merged commits touched (its run branch's, not merged yet), each one's\n" +
        "weight (major or minor) and reasons, the undeclared major ones, the declared minor ones, and each path no area\n" +
        "owns (`scripts/lib/backlog-areas.ts`, `backlog.md#areas`).",
      args: [{ name: "id", optional: true, help: "the story's id; give it or --done" }],
      flags: {
        done: {
          type: "boolean",
          help:
            "in place of an id: every done story's areas from its merge commit with their weights, each path no area\n" +
            "owns, and how many stories touched, and measured major in, one area, two, or three or more",
        },
        disagree: {
          type: "boolean",
          help: "with --done: in place of the story lines, the areas where the size limit and the structure or shape\ncriteria disagree",
        },
        set: {
          type: "string",
          value: "A,B",
          check: (text: string) => {
            const names = areaList(text);
            const unknown = names.filter((a) => !isArea(a) && !(a === "none" && names.length === 1));
            return (!unknown.length && names.length > 0) || `areas, comma-separated, of ${AREAS.join(", ")}, or none alone${unknown.length ? ` (no area ${unknown.join(", ")})` : ""}`;
          },
          help:
            "writes the story's own `areas` (the file's one key changed); `none` removes them, so its epic's **Areas:**\n" +
            "line applies",
        },
      },
      exits: {
        0: "the areas printed, or written",
        2: [
          "a bad argument",
          "both an id and --done, or neither",
          "--set or --disagree with the wrong one",
          "no such story",
          "--set on a done story",
          "--set none with no **Areas:** line on its epic",
          STORE_REFUSED,
        ],
      },
    },
    "turn-down": {
      summary:
        "Turns a standing epic's story down, or records a reverted one.\n" +
        "Deletes a standing epic's story that has not started, with its record, adds the reason to its epic's\n" +
        "`## Turned down`, and sets its opportunity to `dismissed` (`backlog.md#turning-down`). A refill story that has\n" +
        "not started is deleted with its record and leaves no line.",
      args: [
        { name: "id", help: "the story's id" },
        { name: "reason", check: (text) => text.trim() !== "" || "a reason that is not empty", help: "why, for its epic's `## Turned down` line" },
      ],
      flags: {
        reverted: {
          type: "boolean",
          help: "for a done `auto` story whose merge was reverted: keeps the file, adds the line, and sets its kind's tier to `review`",
        },
      },
      exits: {
        0: "the story turned down",
        2: [
          "a bad argument",
          "no such story, or one in the cloud or claimed by a session build",
          "a story that has started, a lone story, or one another story names in `after`",
          "--reverted on a story that is not a done `auto` story, or names no kind",
          STORE_REFUSED,
        ],
      },
    },
    remove: {
      summary:
        "Removes a story that has not started, with its record, and writes no `## Turned down` line.\n" +
        "For a story merged into another or dropped for a reason that does not mean \"never again\" (`backlog.md#turning-down`).\n" +
        "Deletes its file in one commit, `<id>: removed (<reason>)`, then removes its record from the store.",
      args: [
        { name: "id", help: "the story's id" },
        { name: "reason", check: (text) => text.trim() !== "" || "a reason that is not empty", help: "why, for the commit message" },
      ],
      flags: {
        "merged-into": {
          type: "string",
          value: "ID",
          help: "the story it was merged into: given the removed story's priority when it has none",
        },
      },
      exits: {
        0: "the story removed",
        2: [
          "a bad argument",
          "no such story, or one in the cloud, claimed by a session build, or held by the live runner",
          "a story that has started, or one another story names in `after`",
          "--merged-into naming no story, or the story itself",
          "a refused commit",
          STORE_REFUSED,
        ],
      },
    },
    done: {
      summary:
        "Marks a story built outside the runner done.\n" +
        "See `backlog.md#marking-a-story-done`. It moves its file to\n" +
        "`docs/backlog/done/`, deletes its handoff and run state, and sets its ledger opportunity, if any, to `done`,\n" +
        "committing those paths alone, then records it done in the store with the reason. Then it folds its run\n" +
        "worktree's run state into this checkout's and removes the worktree and `run/<id>`, never forced, so git keeps\n" +
        "either while it holds work.",
      args: [
        { name: "id", help: "the story's id" },
        { name: "reason", check: (text) => text.trim() !== "" || "a reason that is not empty", help: "why it is done, recorded in the store" },
      ],
      flags: { by: BY },
      exits: {
        0: "the story marked done",
        2: [
          "a bad argument",
          "--by user or --by ui in a Claude Code session",
          "no such story, or one done already, in the cloud, claimed by a session build, or held by a live runner",
          "the commit failed",
          STORE_REFUSED,
        ],
      },
    },
    refill: {
      summary:
        "Writes a standing epic's refill story and commits it alone.\n" +
        "The refill story is a lone story with no priority (`scripts/lib/backlog-refill.ts`, `standing-epics.md#refill`).\n" +
        "A standing epic has at most one open refill of each scope: an open full refill does not refuse an urgent one,\n" +
        "nor an open urgent refill a full one.",
      args: [{ name: "epic", help: "the standing epic's file name; `.md` may be left off" }],
      flags: {
        urgent: {
          type: "boolean",
          help: "writes `<epic>-urgent-refill-<date>` with `scope: \"urgent\"`, whose scope is only the items its **Source:** file tags `**urgent:**`",
        },
      },
      exits: {
        0: "the refill story written",
        1: "it writes none, and says why (not a standing epic, an open refill of the same scope, no follow-up items, with --urgent no urgent items, …)",
        2: ["a bad argument", "--urgent on a standing epic with no **Source:** line", STORE_REFUSED],
      },
    },
    "close-epic": {
      summary:
        "Closes a finished epic.\n" +
        "Deletes its file and its record (`backlog.md#finished-epics`).",
      args: [{ name: "name", help: "the epic's file name; `.md` may be left off" }],
      exits: { 0: "the epic closed", 2: ["a bad argument", "no such epic, or one not finished", STORE_REFUSED] },
    },
    refine: {
      summary: "The refinement report (`scripts/lib/backlog-refine.ts`).",
      exits: { 0: "the report printed", 2: ["a bad argument", STORE_REFUSED] },
    },
    "follow-ups-prune": {
      summary:
        "The follow-ups epic's items a story already quotes.\n" +
        "The items of the `follow-ups.md` epic's **Source:** file that a story already quotes, each with its story\n" +
        "(`backlog.md#follow-ups`).",
      flags: {
        write: { type: "boolean", help: "removes them" },
        stale: {
          type: "boolean",
          help:
            "instead lists the items likely stale, writing nothing: those whose repo paths are all deleted, with the\n" +
            "commit that deleted each, and repeats of an earlier item",
        },
      },
      exits: { 0: "the items listed, or removed", 2: ["a bad argument", "--write with --stale", STORE_REFUSED] },
    },
    migrate: {
      summary:
        "A dry run that writes nothing, even beside a live runner; --write does it. No store: the move from the files, as\n" +
        "counts. A store older than the code: the upgrade of a copy made with SQLite's `VACUUM INTO`, never `cp` (in WAL\n" +
        "mode `store.db` alone may lack commits): its steps' lines, the checkout steps --write runs first, counts before\n" +
        "and after, records and events rewritten, and any record that does not read. A current or newer store: one line.",
      flags: {
        write: {
          type: "boolean",
          help:
            "makes the clone's store from the files, cuts the moved values from them in one commit on `main`, and undoes\n" +
            "both when `next`, `refine` or the runner's `--status` then read differently. It refuses while a story is in\n" +
            "the cloud, a run branch is on `origin` or a runner is alive. A store of an older version it upgrades instead,\n" +
            "and files that hold nothing to move get an empty store",
        },
      },
      exits: {
        0: ["the dry run carried every value over, or every record of the upgraded copy reads", "the store is at the code's version", "--write made or upgraded the store"],
        1: ["the dry run found a value it could not carry over", "an upgrade step failed, or a record of the upgraded copy does not read", "the store is newer than the code", "--write refused or failed"],
        2: ["a bad argument", STORE_REFUSED],
      },
    },
    priority: {
      summary:
        "Sets a story's or an epic's priority in the store, or takes it away with `none`.\n" +
        "See `backlog.md#who-sets-a-priority`.\n" +
        "A story whose file `main` does not have yet, set from the run branch `run/<parent>` that wrote it, has it staged\n" +
        "on `<parent>`'s record until `<parent>` is done.",
      args: [
        { name: "subject", help: "a story's id, or an epic's file name (ending `.md`)" },
        { name: "value", check: (text) => text === "none" || priorityText(text), help: "the priority, a number such as 2 or 1.5, or `none` to take it away" },
      ],
      flags: { by: BY },
      exits: {
        0: "the priority set",
        2: ["a bad argument", "--by user or --by ui in a Claude Code session", "not a story id, or no such story or epic", STORE_REFUSED],
      },
    },
    "skip-retro": {
      summary: "Has a story skip its retro and optimize (`on`) or run them (`off`), set in the store.",
      args: [
        { name: "id", help: "the story's id" },
        { name: "state", choices: ["on", "off"], help: "`on` or `off`" },
      ],
      exits: { 0: "the setting recorded", 2: ["a bad argument", "no such story, or its retro has run", STORE_REFUSED] },
    },
    resume: {
      summary:
        "Clears a stopped story's stop in the store once you have settled it.\n" +
        "A running runner takes the story up at its next pick, a stopped one at its next launch, with no `--resume`\n" +
        "(`queues.md#stops`).",
      args: [{ name: "id", help: "the story's id" }],
      exits: { 0: "the stop cleared", 2: ["a bad argument", "no such story, or one with no stop", STORE_REFUSED] },
    },
    forget: {
      summary:
        "Removes a stray story record from the store: one whose file neither story folder has, as when a story was\n" +
        "deleted by hand or folded into another. Refused while the story is under way or a session claims it.",
      args: [{ name: "id", help: "the story's id" }],
      exits: {
        0: "the record removed",
        2: ["a bad argument", "the story has a file, the store holds no record of it, or it is under way or claimed", STORE_REFUSED],
      },
    },
    decide: {
      summary:
        "Answers a decision of a story or an epic, parked or not.\n" +
        "Writes answer <n> and a User decision line into the story file, or the epic with a clause on its Status line,\n" +
        "and commits that file alone on `main`. For a park it then records the answer in the store, and the last answer\n" +
        "lifts the park. With no park the decisions are the file's own Open decisions, the file is the record and the\n" +
        "store is not written, --accept-all skips a decision answered already, and an epic whose Status is REFINING turns\n" +
        "READY with the day's date in the same commit once none is left open.\n" +
        "Run again for the same decision, it adds nothing (`scripts/lib/backlog-decide.ts`). Give <n> and <answer>,\n" +
        "<n> and --accept, <n> and --pick <letter>, or --accept-all alone.",
      args: [
        { name: "target", help: "a story's id, or an epic's file name (ending `.md`)" },
        { name: "n", optional: true, check: wholeAbove0, help: "the decision's number" },
        { name: "answer", optional: true, check: (text) => text.trim() !== "" || "an answer that is not empty", help: "the answer" },
      ],
      flags: {
        accept: { type: "boolean", help: "in place of the answer: takes decision <n>'s recommendation (refused for one of none)" },
        pick: {
          type: "string",
          value: "LETTER",
          check: (text) => /^[a-z]$/i.test(text.trim()) || "one option letter",
          help: "in place of the answer: takes decision <n>'s option (LETTER), written as `(b) <option text>`",
        },
        "accept-all": { type: "boolean", help: "in place of <n> and the answer: takes every open decision's recommendation, in one commit" },
        by: BY,
      },
      exits: {
        0: "the answer recorded, or there was nothing to add",
        2: [
          "a bad argument",
          "two of --accept, --pick and --accept-all, or arguments that do not fit the flag",
          "--by user or --by ui in a Claude Code session",
          "no such story or epic, no such decision or option, no recommendation to accept, or no park and no Open decisions",
          "the commit failed",
          STORE_REFUSED,
        ],
      },
    },
    review: {
      summary:
        "Lists the agent decisions ledger's unreviewed lines, or reviews one.\n" +
        "With no id, lists the unreviewed lines of `docs/backlog/agent-decisions.tsv` by story, flagged first, then low,\n" +
        "medium and high confidence, each commit subject with the hash it has here. With an id and --ok or --revert, fills\n" +
        "that line's reviewed, verdict and note cells; --revert also adds a follow-up to undo it to the `follow-ups.md`\n" +
        "epic's **Source:** file, and runs no `git revert`. Commits those files alone on `main`\n" +
        "(`backlog.md#agent-decisions`).",
      args: [{ name: "id", optional: true, help: "a line's id, `<story>-<n>`, to review with --ok or --revert" }],
      flags: {
        all: { type: "boolean", help: "with no id: lists every line, reviewed ones too" },
        ok: { type: "boolean", help: "keeps the decision" },
        revert: { type: "boolean", help: "asks for the decision to be undone: adds a follow-up naming its commits" },
        note: {
          type: "string",
          value: "TEXT",
          check: (text) => (text.trim() !== "" && !/[\t\n\r]/.test(text)) || "a note that is not empty, on one line with no tab",
          help: "the reviewer's note, written in the line's note cell and the follow-up",
        },
        by: BY,
      },
      exits: {
        0: ["the lines listed, or none to list", "the review committed"],
        2: [
          "a bad argument",
          "an id with neither or both of --ok and --revert, or --ok, --revert, --note or --by with no id, or --all with one",
          "--by user or --by ui in a Claude Code session",
          "no ledger, a ledger line that does not parse, no such line, or one reviewed already",
          "no follow-ups file to add to, or the commit failed",
          "the folder is not a checkout",
        ],
      },
    },
    "state-log": {
      summary:
        "The store's events, oldest first.\n" +
        "Each with its sequence, time, who, the story or epic (or `settings runner`), and the command with its values. Past 40 events it prints\n" +
        "the last 40 and writes them all to `tmp/logs/backlog-state-log.txt`.",
      args: [{ name: "subject", optional: true, help: "a story's id, an epic's file name (ending `.md`), or `settings` for the runner's settings: only the events about it" }],
      exits: { 0: "the events printed", 2: ["a bad argument", "not a story id", STORE_REFUSED] },
    },
    backup: {
      summary: "Commits the store as a snapshot on `refs/backlog/state` and pushes it to `origin`, never forced.",
      exits: { 0: "`origin` holds the snapshot", 1: "`origin` does not hold the snapshot afterwards", 2: ["a bad argument", "no store to back up", STORE_REFUSED] },
    },
    restore: {
      summary:
        "Builds the clone's store from the snapshot; it never replaces a store.\n" +
        "The snapshot is fetched from `origin` when the clone has none.",
      exits: { 0: "the store built", 1: "it built none, and says why", 2: ["a bad argument", STORE_REFUSED] },
    },
    doctor: {
      summary:
        "Compares the store with the files and git, and prints each mismatch with its fix.\n" +
        "It compares the store with the story files, the run worktrees, their branches and plans, and git, and prints each\n" +
        "mismatch with the command that settles it, and nothing on a clean backlog (`scripts/lib/backlog-doctor.ts`).",
      exits: { 0: "no mismatch, or only `note` lines", 1: "a `stop` line: one stops the runner", 2: ["a bad argument", STORE_REFUSED] },
    },
  },
});

/** A command line as the spec reads it. */
type Line = Parsed<typeof cli.spec>;

/**
 * The command line read through the spec as the commands take it, with the checks the spec cannot express: a
 * refusal throws a `CliRefusal`, and a story id that is no id an Error.
 */
export function backlogArgs(line: Line): BacklogArgs {
  const refuse = (message: string): never => {
    throw Object.assign(new CliRefusal(message), { command: line.command });
  };
  const epic = (value: string | undefined): string | null => (value === undefined ? null : md(value));
  switch (line.command) {
    case "next": {
      const { explain, count, slots, parallel } = line.flags;
      if (parallel !== undefined && !slots) refuse("--parallel goes with --slots");
      return { command: "next", explain, count: count === undefined ? null : Number(count), slots, parallel: parallel === undefined ? null : (parallelWord(parallel) as Parallel) };
    }
    case "ready":
      return { command: "ready", epic: epic(line.flags.epic) };
    case "show":
      return { command: "show", id: line.args.id, json: line.flags.json };
    case "graph":
      return { command: "graph", epic: epic(line.flags.epic), mermaid: line.flags.mermaid };
    case "new": {
      const f = line.flags;
      if (f.effort === undefined) refuse(`give --effort, the effort its phase owners run at: ${EFFORTS.join(", ")} (\`planning.md#choosing-effort\`)`);
      return {
        command: "new",
        id: line.args.id,
        epic: epic(f.epic),
        priority: f.priority === undefined ? null : Number(f.priority),
        after: f.after === undefined ? [] : f.after.split(",").map((s) => s.trim()).filter(Boolean),
        part: f.part ?? "",
        effort: f.effort as Effort,
        model: f.model ?? null,
        kind: f.kind?.trim() ? f.kind.trim() : null,
        audit: (f.audit as StoryAudit | undefined) ?? null,
        opportunity: f.opportunity ?? null,
        reload: f.reload,
        cloud: f.cloud,
        global: f.global,
        areas: f.areas === undefined ? null : (areaList(f.areas) as Area[]),
        skipRetro: f["skip-retro"],
      };
    }
    case "areas":
      if ((line.args.id === undefined) === !line.flags.done) refuse("give a story id or --done, one of them");
      if (line.flags.set !== undefined && line.flags.done) refuse("--set takes a story id, not --done");
      if (line.flags.disagree && !line.flags.done) refuse("--disagree goes with --done");
      return {
        command: "areas",
        id: line.flags.done ? null : line.args.id!,
        disagree: line.flags.disagree,
        set: line.flags.set === undefined ? null : (areaList(line.flags.set).filter((a) => a !== "none") as Area[]),
      };
    case "turn-down":
      return { command: "turn-down", id: line.args.id, reason: line.args.reason.trim(), reverted: line.flags.reverted };
    case "remove":
      return { command: "remove", id: line.args.id, reason: line.args.reason.trim(), mergedInto: (line.flags["merged-into"] as string | undefined) ?? null };
    case "done":
      return { command: "done", id: line.args.id, reason: line.args.reason.trim(), by: (line.flags.by as Who | undefined) ?? null };
    case "refill":
      return { command: "refill", epic: md(line.args.epic), urgent: line.flags.urgent };
    case "close-epic":
      return { command: "close-epic", epic: md(line.args.name) };
    case "refine":
    case "backup":
    case "restore":
    case "doctor":
      return { command: line.command };
    case "follow-ups-prune":
      if (line.flags.write && line.flags.stale) refuse("--stale writes nothing: give --write or --stale, not both");
      return { command: "follow-ups-prune", write: line.flags.write, stale: line.flags.stale };
    case "migrate":
      return { command: "migrate", write: line.flags.write };
    case "priority": {
      const { subject, value } = line.args;
      return { command: "priority", subject: subjectArg(subject), value: value === "none" ? null : Number(value), by: (line.flags.by as Who | undefined) ?? null };
    }
    case "skip-retro":
      return { command: "skip-retro", id: line.args.id, on: line.args.state === "on" };
    case "resume":
      return { command: "resume", id: line.args.id };
    case "forget":
      return { command: "forget", id: line.args.id };
    case "decide": {
      const { target, n, answer } = line.args;
      const all = line.flags["accept-all"];
      const accept = line.flags.accept;
      const pick = line.flags.pick as string | undefined;
      if (all && accept) refuse("--accept and --accept-all do not go together");
      if (pick !== undefined && (all || accept)) refuse(`--pick and ${all ? "--accept-all" : "--accept"} do not go together`);
      const given = accept || pick !== undefined;
      if (all ? n !== undefined : n === undefined || (given ? answer !== undefined : answer === undefined)) {
        refuse('give <n> "<answer>", <n> --accept, <n> --pick <letter>, or --accept-all alone after the story id or epic file');
      }
      return {
        command: "decide",
        target,
        n: all ? "all" : Number(n),
        answer: all || accept ? { accept: true } : pick !== undefined ? { pick: pick.trim().toLowerCase() } : { text: answer!.trim() },
        by: (line.flags.by as Who | undefined) ?? null,
      };
    }
    case "review": {
      const { all, ok, revert, note, by } = line.flags as { all: boolean; ok: boolean; revert: boolean; note?: string; by?: string };
      const id = line.args.id;
      if (id === undefined && (ok || revert || note !== undefined || by !== undefined)) refuse("--ok, --revert, --note and --by review one line: give its id");
      if (id !== undefined && all) refuse("--all lists the lines: give it without an id");
      if (id !== undefined && ok === revert) refuse("give --ok or --revert, one of them, after the line's id");
      return { command: "review", id: id ?? null, all, verdict: id === undefined ? null : ok ? "ok" : "revert", note: note?.trim() ?? null, by: (by as Who | undefined) ?? null };
    }
    case "state-log":
      return { command: "state-log", of: line.args.subject === undefined ? null : keyArg(line.args.subject) };
    default:
      return refuse(`wants a command: ${Object.keys(cli.spec.commands).join(", ")}`);
  }
}

/** Parses the command line for a caller in code: a bad one throws a `CliRefusal`, or an Error for a story id that is no id. */
export function parseArgs(argv: string[]): BacklogArgs {
  return backlogArgs(cli.read(argv));
}

const p = (n: number | null): string => (n === null ? "no priority" : `p${n}`);

/** The story's epic as the output names it: its file name, or `lone`. */
const where = (s: Story): string => (s.epic === null ? "lone" : md(s.epic));

/**
 * `next`: what the runner starts when each story in a slot ends (`whenEachEnds`), one line per case, so every line is
 * the runner's own pick (`pickStory`) for that moment: a free slot's pick first (`now:`), then `when <id> ends:` for
 * each story in a slot, with the area it falls back to and the `prioritize` line when they apply, then a line for each
 * stopped story, which holds no slot. With no story in a slot and none stopped, one bare line, the pick now. `--explain` prints each case's walk under its line, and each story it skips for an
 * `after` on a story still under way. A `forceNext` that no case takes adds a last line that says why (`forceNextLine`).
 */
export function nextLines(backlog: Backlog, explain: boolean): string[] {
  const now = underWayAt(backlog);
  const ctx = pickContext(backlog);
  const cases = whenEachEnds(backlog, now, ctx);
  const only = cases[0];
  const lines = !now.inSlot.length && !now.stopped.length && only?.kind === "now" ? bareLines(backlog, only, explain, now.all.length > 0) : cases.flatMap((c) => caseLines(c, explain));
  return [...lines, ...forceNextLine(backlog, ctx.forceNext ?? null, cases)];
}

/**
 * The lines plain `next` and `next --explain` end with, one per standing epic whose **Source:** file has items tagged
 * urgent while no urgent refill of it has a priority: the count and the oldest's age (`urgentWords`), then the command
 * that writes the urgent refill, or the open one with no priority that waits for one (`standing-epics.md#refill`). A
 * nudge only: the pick above it is the same.
 */
function urgentLines(backlog: Backlog): string[] {
  return [...backlog.epics.keys()].sort().flatMap((epic) => {
    const u = urgentSummary(backlog, epic);
    const open = openRefill(backlog, epic, "urgent");
    if (u === null || (open !== null && open.priority !== null)) return [];
    return [`${epic}: ${urgentWords(u)}; ${open ? `urgent refill ${open.id} waits for a priority` : `npm run backlog -- refill ${epic} --urgent`}`];
  });
}

/** The line `next` ends with when the runner's `forceNext` setting names a story no case takes: why it waits. */
function forceNextLine(backlog: Backlog, forceNext: string | null, cases: readonly NextCase[]): string[] {
  if (forceNext === null || cases.some((c) => c.kind !== "stopped" && c.pick.kind !== "none" && c.pick.story.id === forceNext)) return [];
  return [`force next ${forceNext} waits: ${forceNextWaits(backlog, forceNext) ?? "held beside the stories under way"}`];
}

/** A story a case skips for an `after` on a story still under way, as `next --explain` prints it. */
const skippedText = (k: Skipped): string => `skipped ${k.story.id}: after ${k.by}, still under way`;

/**
 * `next` with no story in a slot: the pick now, bare; with `--explain`, each story skipped, then the walk that chose it.
 * With none, and stories under way off the slots (`beside`: held, in the cloud or claimed), the slot checks are named.
 */
function bareLines(backlog: Backlog, only: Extract<NextCase, { kind: "now" }>, explain: boolean, beside: boolean): string[] {
  const { pick } = only;
  const open = backlog.stories.some((s) => s.status !== "done");
  const over = explain ? only.skipped.map(skippedText) : [];
  if (pick.kind === "story") {
    if (!explain) return [pickText(pick)];
    if (pick.result === null) return [...over, pickText(pick)];
    return [...over, ...explainNext(pick.result).split("\n"), ...(pick.result.why ? [pick.result.why] : [])];
  }
  const none = pick.kind === "none" ? pick.result : null;
  if (explain && !none) return [...over, "no story is ready"];
  // With nothing open, `--explain` still lists the epics with no priority, standing ones included.
  if (explain && none) return [...over, ...explainNext(none).split("\n").map((l, i) => (i === 0 && !open && l === "no story is ready" ? "no story is open" : l))];
  if (!open) return ["no story is open"];
  return [beside ? "no story passes the slot checks beside the stories under way (`next --explain` says why)" : "no story is ready (`next --explain` says why)"];
}

/**
 * One case of `next` with a story in a slot: its line, `now:` or `when <id> ends:`, then its `prioritize` line, or with
 * `--explain` each story it skips and its walk (`explainLines`), indented under it.
 */
function caseLines(c: NextCase, explain: boolean): string[] {
  if (c.kind === "stopped") return [`when ${c.ends.id} ends: none, ${c.ends.id} is stopped and ends only after \`npm run backlog -- resume ${c.ends.id}\``];
  const head = c.kind === "now" ? "now:" : `when ${c.ends.id} ends:`;
  const { pick } = c;
  const line = pick.kind === "story" ? `${head} ${pickText(pick)}${sharedText(pick)}` : pick.kind === "none" ? `${head} none, ${pick.reason}` : `${head} ${pickText(pick)}`;
  if (!explain) return [line, ...(pick.kind === "story" && pick.result?.why ? [`    ${pick.result.why}`] : [])];
  return [line, ...c.skipped.map((k) => `    ${skippedText(k)}`), ...explainLines(pick)];
}

/** The area a pick the area preference fell back to shares, as `next` and `next --slots` print it after the pick; empty for any other. */
const sharedText = (pick: SlotPick): string => (pick.kind === "story" && pick.fallback ? `, sharing area ${pick.fallback.shares.area} with ${pick.fallback.shares.with}` : "");

/** What every view of the next story reads besides the stories busy (`pickStory`): each story's record, and the runner's settings `parallel`, `prioritize` and `forceNext`. */
function pickContext(backlog: Backlog): Omit<PickContext, "busy"> {
  return { stateOf: (s) => stateOf(backlog.root, s.id), ...pickSettings(backlog.root) };
}

/** The `next` view of a story the queue takes, as `nextLines` prints it. */
function pickText(pick: QueuePick): string {
  const back = pick.kind !== "story" || pick.result !== null ? "" : pick.carried ? ", carried on" : ", taken up again: its park is lifted";
  return `${pick.story.id} (${where(pick.story)}, ${p(pick.story.priority)})${back}`;
}

/** A story's areas as `show` and `next --slots` print them (`declaredAreas`): `global` for a global story, `none` with none. */
function areasText(backlog: Backlog, s: Story): string {
  if (s.global) return "global";
  const areas = declaredAreas(backlog, s);
  return areas?.length ? areas.join(", ") : "none";
}

/** A slot's story as `next --slots` prints it: `pickText` with its areas. */
const slotText = (backlog: Backlog, pick: QueuePick): string => `${pick.story.id} (${where(pick.story)}, ${p(pick.story.priority)}, areas ${areasText(backlog, pick.story)})`;

/**
 * A pick's `next --explain` walk, indented under its line, then why `prioritize` took a story ahead of priority order, when it did. For
 * a pick the area preference fell back to, the first pass's walk, whose lines name each story it passed over for an
 * area, then the fallback's line.
 */
function explainLines(pick: SlotPick): string[] {
  if (!("result" in pick) || !pick.result) return [];
  const indent = (text: string) => text.split("\n").map((l) => `    ${l}`);
  const why = pick.result.why ? [`    ${pick.result.why}`] : [];
  if (pick.kind !== "story" || !pick.fallback) return [...indent(explainNext(pick.result)), ...why];
  const { firstPass, shares } = pick.fallback;
  return [...indent(explainNext(firstPass)), `    fallback: ${pick.story.id}, the plain pick, shares area ${shares.area} with ${shares.with} under way`, ...why];
}

/**
 * The stories under way at `root`, as the runner counts them (`underWayNow`): the running runner's lock first, then
 * each story it would carry on, the held ones that wait off a slot, the ones in the cloud, and the ones claimed by a session build;
 * `all` lists every one.
 */
function underWayAt(backlog: Backlog): UnderWay & { all: Story[] } {
  const lock = isRunning(backlog.root).running ? (readLock(backlog.root)?.stories ?? []) : [];
  const now = underWayOf(backlog, lock, (s) => stateOf(backlog.root, s.id));
  return { ...now, all: allUnderWay(now) };
}

/**
 * `next --count` and `next --slots`: with `--slots`, the runner's slots (`parallel` from the flag, else the settings
 * file) and what each holds or would start; then, with `--count N`, the next N stories after those, each counted as
 * merged before the next. With no `--slots`, the list starts from `next`'s cases (`forecast`): each free slot's pick,
 * then the pick of the case of the story in a slot it expects to end first, which a line above the list names.
 */
export function queueLines(backlog: Backlog, args: { explain: boolean; count: number | null; slots: boolean; parallel: Parallel | null }): string[] {
  const out: string[] = [];
  const now = underWayAt(backlog);
  const ctx = pickContext(backlog);
  // A held story that waits for another to merge takes no slot; it still counts as under way.
  const waiting = new Map(now.waiting.map((w) => [w.story.id, w.by]));
  const heldOff = now.waiting.map((w) => w.story);
  let taken = now.all;
  if (args.slots) {
    let parallel: number = args.parallel ?? ctx.parallel;
    let source = "--parallel";
    if (args.parallel === null) {
      const settings = storedSettings(backlog.root, { readOnly: true });
      source = settings === null ? "default, no settings in the store" : settings.parallel === null ? "default" : "settings";
    }
    out.push(`parallel ${parallel} (${source})`);
    const slots = fillSlots(backlog, { ...ctx, parallel, busy: now.inSlot });
    slots.forEach((slot, i) => {
      const what = slot.kind === "none" ? `free: ${slot.reason}` : slot.kind === "under-way" ? `${slotText(backlog, slot)} under way` : `${slotText(backlog, slot)} next${sharedText(slot)}`;
      out.push(`slot ${i + 1}: ${what}`);
      if (args.explain) out.push(...explainLines(slot));
    });
    for (const story of heldOff) out.push(`off slot: ${pickText({ kind: "under-way", story })} held for ${waiting.get(story.id)}`);
    taken = [...slots.flatMap((s) => (s.kind === "under-way" || s.kind === "story" ? [s.story] : [])), ...heldOff, ...now.cloud];
    if (slots.some(isRefillPick)) return out;
  } else for (const story of [...now.inSlot, ...now.stopped, ...heldOff]) out.push(`under way: ${pickText({ kind: "under-way", story })}${waiting.has(story.id) ? `, held off a slot for ${waiting.get(story.id)}` : ""}`);
  if (args.count === null) return out;
  let ahead: QueuePick[];
  if (args.slots) ahead = queueAhead(backlog, args.count, taken, ctx).picks;
  else {
    const { ends, picks } = forecast(backlog, now, args.count, ctx);
    if (ends) out.push(`assuming ${ends.story.id} ends first (${ends.why})${ends.pick.kind === "none" ? `, which starts nothing: ${ends.pick.reason}` : ""}; after it, every story under way counts as merged`);
    ahead = picks;
  }
  if (args.slots && ahead.length) out.push("then:");
  ahead.forEach((pick, i) => {
    out.push(`${i + 1}. ${pickText(pick)}`);
    if (args.explain) out.push(...explainLines(pick));
  });
  const last = ahead.at(-1);
  if (last && isRefillPick(last)) out.push("the list ends at the refill");
  else if (ahead.length < args.count) out.push(ahead.length ? "then no story is ready" : "no story is ready (`next --explain` says why)");
  return out;
}

/** The ready stories, in the order `next` would take them within each item. */
function readyLines(backlog: Backlog, epic: string | null): string[] {
  const ready = backlog.stories.filter((s) => (epic === null || (s.epic !== null && md(s.epic) === epic)) && readiness(backlog, s).ready);
  if (!ready.length) return [epic ? `no story of ${epic} is ready` : "no story is ready"];
  ready.sort((a, b) => where(a).localeCompare(where(b)) || (a.priority ?? Infinity) - (b.priority ?? Infinity) || a.id.localeCompare(b.id));
  return ready.map((s) => `${s.id.padEnd(32)} ${p(s.priority).padEnd(5)} ${where(s)}`.trimEnd());
}

/** Who set `priority` and when, as `show` prints it. */
const setBy = (priority: { by: string; at: string }): string => `${priority.by}, ${priority.at}`;

/** A park as `show` prints it under `label`: who raised it and when, whether it is lifted, then each decision's first line with its recommendation, confidence and answer. */
function parkLines(label: string, park: Park): string[] {
  const head = `  ${label} by ${park.by}${park.phase ? ` (${formatPhase(park.phase)})` : ""}, ${park.at}${park.lifted ? `, lifted ${park.lifted}` : ""}`;
  return [
    head,
    ...park.decisions.flatMap((d) => {
      const first = d.text.split("\n")[0]!.trim();
      const recommendation = d.recommendation === null ? "none" : `${d.recommendation}${d.confidence ? ` (${d.confidence})` : ""}`;
      const answer = d.answer ? `${d.answer.text}${d.answer.accepted ? " (accepted)" : ""}, ${d.answer.at}` : "none";
      return [clip(`    ${d.n}. ${first}`), clip(`       recommendation ${recommendation}`), clip(`       answer ${answer}`)];
    }),
  ];
}

/**
 * One story for a reader: its file's fields, what blocks it and what it unblocks, then its record in the store. A
 * record that does not parse throws the store's error.
 */
function showLines(backlog: Backlog, id: string): string[] {
  const s = backlog.stories.find((x) => x.id === id);
  if (!s) throw new Error(backlog.unparsed.includes(id) ? backlog.problems.find((m) => m.startsWith(`story \`${id}\``)) ?? `story \`${id}\` does not parse` : `no story \`${id}\``);
  const r = readiness(backlog, s);
  const out = [
    `${s.id}: ${s.status}, ${where(s)}, ${p(s.priority)}, size ${s.size ?? "none"}`,
    `  file     ${relative(backlog.root, storyFile(backlog.root, s.id)).replace(/\\/g, "/")}`,
  ];
  const part = s.body.split("\n").find((l) => l.trim());
  if (part) out.push(`  part     ${part.length > 100 ? `${part.slice(0, 99)}…` : part}`);
  if (s.after.length) out.push(`  after    ${s.after.join(", ")}`);
  if (s.related.length) out.push(`  related  ${s.related.join(", ")}`);
  if (s.supersedes?.length) out.push(`  supersedes ${s.supersedes.join(", ")}`);
  if (s.from) out.push(`  from     ${s.from}`);
  if (s.defer_until) out.push(`  deferred until ${s.defer_until}`);
  out.push(`  owner    effort ${s.effort ?? "none"}, model ${s.model ?? "none (the runner's `owner` setting)"}`);
  out.push(`  areas    ${areasText(backlog, s)}${!s.global && !s.areas && declaredAreas(backlog, s) ? ` (epic ${s.epic})` : ""}`);
  out.push(r.ready ? "  ready" : `  blocked  ${r.blocks.map((b) => b.text).join("; ")}`);
  const unblocked = unblocks(backlog, s.id);
  if (unblocked.length) out.push(`  unblocks ${unblocked.join(", ")}`);
  const store = storeFor(backlog.root);
  const epicPark = s.epic ? store.epic(epicFile(s.epic))?.park : undefined;
  const epicLines = epicPark ? parkLines(`epic ${s.epic} parked`, epicPark) : [];
  const record = store.story(s.id);
  if (!record) return [...out, "  record   none: a story with no record is todo, with no priority", ...epicLines];
  const state = stateOf(backlog.root, s.id);
  if (record.priority) out.push(`  set by   ${setBy(record.priority)}`);
  if (record.created) out.push(`  created  ${record.created}`);
  if (record.skipRetro) out.push("  retro    skipped");
  for (const [story, staged] of Object.entries(record.staged)) out.push(`  staged   ${story} ${p(staged.value)}, set by ${setBy(staged)}`);
  if (state.takenUp) out.push(`  taken up ${state.takenUp}`);
  if (state.phase) out.push(`  phase    ${shownPhase(state.phase)}${state.rest ? " (rest)" : ""}${state.phases ? ` of ${state.phases.map(shownPhase).join(", ")}` : ""}`);
  if (state.costs?.length) {
    const units = state.costs.reduce((sum, c) => sum + c.units, 0);
    const phases = new Set(state.costs.map((c) => c.phase)).size;
    out.push(`  spent    ${units} unit${units === 1 ? "" : "s"} in ${phases} phase${phases === 1 ? "" : "s"}`);
  }
  const end = record.life.status === "finishing" ? record.life.end : undefined;
  if (end) out.push(`  merge    ${end.step} begun ${end.at} (main ${end.main.slice(0, 12)}, tip ${end.tip.slice(0, 12)})`);
  if (state.held) out.push(`  held     for ${state.held.by} (${state.held.why})${state.held.paths.length ? `: ${state.held.paths.join(", ")}` : ""}`);
  if (state.stop) out.push(`  stopped  ${state.stop.reason} (${state.stop.at})`);
  const park = parkOf(record.life);
  if (park) out.push(...parkLines("parked  ", park));
  return [...out, ...epicLines];
}

/** `show --json`: story `id`'s file fields (`file`), its record (`record`, null when it has none) and its events (`events`), as one JSON object. */
function showJson(root: Checkout, id: string): string[] {
  const files = loadFiles(root, new Date());
  const file = files.stories.find((s) => s.id === id);
  if (!file) throw new Error(files.unparsed.includes(id) ? files.problems.find((m) => m.startsWith(`story \`${id}\``)) ?? `story \`${id}\` does not parse` : `no story \`${id}\``);
  const store = storeFor(root);
  return [JSON.stringify({ file, record: store.story(file.id), events: store.events({ kind: "story", id: file.id }) }, null, 2)];
}

/** The top-level items: each epic a story names, and each lone story, by priority, then name. */
function topLevel(backlog: Backlog): { name: string; priority: number | null; stories: Story[]; lone: boolean }[] {
  const items = new Map<string, { name: string; priority: number | null; stories: Story[]; lone: boolean }>();
  for (const s of backlog.stories) {
    if (s.epic === null) {
      items.set(`story:${s.id}`, { name: s.id, priority: s.priority, stories: [s], lone: true });
      continue;
    }
    const name = md(s.epic);
    const key = `epic:${name}`;
    if (!items.has(key)) items.set(key, { name, priority: backlog.epics.get(epicFile(name))?.priority ?? null, stories: [], lone: false });
    items.get(key)!.stories.push(s);
  }
  const order = (a: { priority: number | null; name: string }, b: { priority: number | null; name: string }) =>
    (a.priority ?? Infinity) - (b.priority ?? Infinity) || a.name.localeCompare(b.name);
  const list = [...items.values()].sort(order);
  for (const item of list) item.stories.sort((a, b) => order({ priority: a.priority, name: a.id }, { priority: b.priority, name: b.id }));
  return list;
}

function storyMark(backlog: Backlog, s: Story): string {
  if (s.status !== "todo") return s.status;
  return readiness(backlog, s).ready ? "ready" : "todo";
}

function graphLines(backlog: Backlog, epic: string | null, mermaid: boolean): string[] {
  let items = topLevel(backlog);
  if (epic !== null) items = items.filter((i) => !i.lone && i.name === epic);
  if (!items.length) return [epic ? `no story names ${epic}` : "the backlog has no story"];
  if (mermaid) return mermaidLines(backlog, items);
  const out: string[] = [];
  for (const item of items) {
    if (item.lone) {
      const s = item.stories[0]!;
      out.push(`story ${s.id} (${p(s.priority)}): ${storyMark(backlog, s)}${s.after.length ? `, after ${s.after.join(", ")}` : ""}`);
      continue;
    }
    const info = backlog.epics.get(epicFile(item.name));
    const state = !info?.found ? "no epic file" : (info.status ?? "no Status keyword");
    out.push(`epic ${item.name} (${p(item.priority)}, ${state})`);
    item.stories.forEach((s, i) => {
      const branch = i === item.stories.length - 1 ? "└─" : "├─";
      out.push(`  ${branch} ${s.id.padEnd(32)} ${storyMark(backlog, s).padEnd(7)} ${p(s.priority).padEnd(5)}${s.after.length ? ` after ${s.after.join(", ")}` : ""}`.trimEnd());
    });
  }
  return out;
}

/** A Mermaid flowchart: one subgraph per epic, lone stories outside, an edge from each `after` story to the story it blocks. */
function mermaidLines(backlog: Backlog, items: ReturnType<typeof topLevel>): string[] {
  const node = (id: string): string => `s_${id.replace(/[^A-Za-z0-9_]/g, "_")}`;
  const shown = new Set<string>(items.flatMap((i) => i.stories.map((s) => s.id)));
  const out = ["```mermaid", "flowchart TD"];
  const label = (s: Story) => `  ${node(s.id)}["${s.id}<br/>${storyMark(backlog, s)}"]`;
  items.forEach((item, n) => {
    if (item.lone) out.push(label(item.stories[0]!));
    else {
      out.push(`  subgraph e${n}["${item.name} (${p(item.priority)})"]`);
      for (const s of item.stories) out.push(`  ${label(s)}`);
      out.push("  end");
    }
  });
  for (const item of items)
    for (const s of item.stories)
      for (const dep of s.after) {
        if (!shown.has(dep)) {
          shown.add(dep);
          out.push(`  ${node(dep)}["${dep}"]`);
        }
        out.push(`  ${node(dep)} --> ${node(s.id)}`);
      }
  out.push("```");
  return out;
}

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

/**
 * The command that gives story `id` priority `value` (null takes it away). A story whose file `main` does not
 * have yet, set from the run branch `run/<parent>` that wrote it, gets no record of its own: the priority is staged
 * on `<parent>`'s record and becomes the story's when `<parent>` is done. Every other story's is set on its record.
 */
function storyPriority(root: Checkout, id: string, value: number | null, git: GitRun): Command {
  const set: Command = { kind: "priority-set", subject: { kind: "story", id }, value };
  const path = relative(root, storyFile(root, id)).replace(/\\/g, "/");
  if (git(root, "cat-file", "-e", `main:${path}`).ok) return set;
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
    if (epicStatus(text) !== "READY") throw new Error(`epic \`${args.epic}\` is not ready: a story is a part of a ready epic`);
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
    ...(args.cloud ? { cloud: true } : {}),
    ...(args.global ? { global: true } : {}),
    ...(args.areas?.length ? { areas: args.areas } : {}),
  };
  const file = writeStoryFile(root, story);
  const out = [`wrote ${relative(root, file).replace(/\\/g, "/")} (${args.epic ?? "lone"}, ${p(args.priority)})`];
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
function turnDownRefill(root: Checkout, backlog: Backlog, s: Story, by: Who): string[] {
  if (s.status !== "todo" || stateOf(root, s.id).takenUp !== undefined) throw new Error(`refill ${s.id} has started`);
  const blocked = backlog.stories.filter((x) => x.after.includes(s.id)).map((x) => x.id);
  if (blocked.length) throw new Error(`story \`${s.id}\` is named in \`after\` by ${blocked.join(", ")}`);
  send(root, removed("story", s.id), by);
  rmSync(storyFile(root, s.id));
  return [`deleted refill ${s.id}`];
}

/**
 * Turns story `id` down (`backlog.md#turning-down`): deletes a story that has not started, and its record, adds its
 * line to its epic's `## Turned down`, and sets its ledger opportunity, if it names one, to `dismissed`. With `reverted`, for a done
 * `auto` story whose merge the user reverted, keeps the story file and sets its kind's tier to `review` in `## Kinds`.
 * A refill story takes `turnDownRefill`. A story in the cloud or claimed by a session build is refused whichever
 * way, in the store's words, since its session owns its run. Checks everything before it writes; `ledger` is the ledger page.
 */
function turnDown(root: Checkout, backlog: Backlog, args: Extract<BacklogArgs, { command: "turn-down" }>, ledger: string, by: Who): string[] {
  const s = backlog.stories.find((x) => x.id === args.id);
  if (!s) throw new Error(backlog.unparsed.includes(args.id) ? `story \`${args.id}\` does not parse` : `no story \`${args.id}\``);
  const owned = inCloud(root, s.id) ? CLOUD_OWNED : claimOf(root, s.id) ? SESSION_OWNED : null;
  if (owned) throw new Error(`story ${s.id}: ${args.reverted && s.kind !== REFILL_KIND ? "turn-down --reverted" : "removed"} refused: ${owned}`);
  if (s.kind === REFILL_KIND) return turnDownRefill(root, backlog, s, by);
  if (args.reverted) {
    if (s.status !== "done" || s.audit !== "auto") throw new Error(`story \`${s.id}\` is ${s.status}${s.audit ? `, \`${s.audit}\`` : ""}: \`--reverted\` records a done \`auto\` story whose merge was reverted`);
    if (!s.kind) throw new Error(`story \`${s.id}\` names no kind, so \`--reverted\` has no tier to set`);
  } else {
    if (s.status !== "todo") throw new Error(`story \`${s.id}\` is ${s.status}: only a story that has not started is turned down${s.status === "done" ? " (a reverted one takes `--reverted`)" : ""}`);
    const blocked = backlog.stories.filter((x) => x.after.includes(s.id)).map((x) => x.id);
    if (blocked.length) throw new Error(`story \`${s.id}\` is named in \`after\` by ${blocked.join(", ")}`);
  }
  if (s.epic === null) throw new Error(`story \`${s.id}\` is a lone story: only a standing epic's story is turned down`);
  const epic = md(s.epic);
  const file = findEpic(root, epicFile(epic));
  if (!file) throw new Error(`no epic \`${epic}\` in an epic folder`);
  const what = `epic \`${epic}\``;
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
 */
function removeStory(root: Checkout, backlog: Backlog, args: Extract<BacklogArgs, { command: "remove" }>, by: Who, git: GitRun): string[] {
  const s = backlog.stories.find((x) => x.id === args.id);
  if (!s) throw new Error(backlog.unparsed.includes(args.id) ? `story \`${args.id}\` does not parse` : `no story \`${args.id}\``);
  if (s.status !== "todo") throw new Error(`story \`${s.id}\` is ${s.status}: only a story that has not started is removed`);
  if (inCloud(root, s.id)) throw new Error(`story ${s.id}: removed refused: ${CLOUD_OWNED}`);
  if (claimOf(root, s.id)) throw new Error(`story ${s.id}: removed refused: ${SESSION_OWNED}`);
  if (isRunning(root).running && (readLock(root)?.stories ?? []).includes(s.id)) throw new Error(`story \`${s.id}\` is under way in the live runner: stop it first`);
  const blocked = backlog.stories.filter((x) => x.after.includes(s.id)).map((x) => x.id);
  if (blocked.length) throw new Error(`story \`${s.id}\` is named in \`after\` by ${blocked.join(", ")}`);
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
  if (isRunning(root).running && (readLock(root)?.stories ?? []).includes(s.id)) throw new Error(`story \`${s.id}\` is under way in the live runner: stop it first`);
  const from = `${STORIES_DIR}/${s.id}.md`;
  const to = `${DONE_STORIES_DIR}/${s.id}.md`;
  const handoff = `${PLANS_ACTIVE_DIR}/${s.id}.md`;
  const listed = git(root, "ls-files", "--", `${RUN_STATE_DIR}/${s.id}`);
  const runState = listed.ok ? listed.out.split("\n").filter(Boolean) : [];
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

/** Closes finished epic `epic` (`closeFinishedEpic`, `backlog.md#finished-epics`), its record with its file; refuses one that is not finished. */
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

/** Whether story `id` has a file in the checkout at `root`, open or done. */
const hasStory = (root: Checkout, id: string): boolean => PLAN_ID.test(id) && existsSync(storyFile(root, id));

/**
 * Sets the priority of a story or an epic that has a file, as `--by` names or as `writerOf` says. In a Claude Code
 * session `--by user` and `--by ui` are refused, so an agent's priority is never recorded as a person's.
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
 * refused commit throws its reason, having changed nothing in the store.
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
 * Removes story `id`'s record from the store, as `by`, when neither story folder has its file (`backlog.md#the-doctor`).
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
 * Clears story `id`'s stop in the store (`queues.md#stops`), as `by`: `resume <id>`, and the runner UI's **Resume** on
 * a stopped story. Refused (a throw) for a story with no file and one with no stop.
 */
export function resumeStory(root: Checkout, id: string, by: Who): string[] {
  if (!hasStory(root, id)) throw new Error(`no story \`${id}\``);
  const { stop } = stateOf(root, storyId(id));
  if (stop === undefined) throw new Error(`story \`${id}\` is not stopped`);
  send(root, { kind: "stop-cleared", id }, by);
  return [`story ${id}'s stop is cleared, by ${by} (was: ${stop.reason}); the runner takes it up at its next pick, or at its next launch`];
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
  const r = restoreStore(root, storePath(root, git), snapshotGit(git));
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
  const by = writerOf(env);
  try {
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
      case "refine":
        return { lines: refineReport(backlog, join(root, relative(REPO_ROOT, LEDGER_PATH)), git), code: 0 };
      case "follow-ups-prune":
        return { lines: args.stale ? followUpsStale(root, backlog, git) : followUpsPrune(root, backlog, args.write), code: 0 };
    }
  } catch (e) { // fallback: user input that is reported: a bad story id, or a store that cannot be opened or refuses a write, is printed and exits 2
    return { lines: [`backlog: ${(e as Error).message}`], code: 2 };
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
