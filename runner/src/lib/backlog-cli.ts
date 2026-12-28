/**
 * The `backlog` command line (`runner/src/backlog.ts`): its spec, `--help` and the parse into `BacklogArgs`.
 */
import { CliRefusal, defineCli } from "./define-cli.mjs";
import type { Parsed } from "./define-cli.mjs";
import { STORY_AUDITS, type StoryAudit } from "./backlog.ts";
import type { Command } from "./backlog-commands.ts";
import type { DecideAnswer } from "./backlog-decide.ts";
import type { DecisionVerdict } from "./agent-decisions.ts";
import { type Who, WHOS } from "./backlog-record.ts";
import { priorityProblem } from "./backlog-schemas.ts";
import type { Subject as StoreSubject } from "./backlog-store-for.ts";
import { AGENT_DECISIONS_LEDGER, DONE_STORIES_DIR, epicFile, IDEAS_DIR, storyId } from "./plan-paths.ts";
import { type Area, AREAS, isArea } from "./story-areas.ts";
import { MODEL_CHOICES } from "./agent-words.ts";
import { EFFORTS, type Effort, OWNER_MODEL } from "./run-queue-state.ts";
import { isModelWord, isParallel, parallelWord, type Parallel } from "./run-queue-settings.ts";
import { md } from "./backlog-views.ts";
import { CUT_RESTS, type CutRest } from "./story-cut.ts";
import type { AbortThen } from "./story-abort.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/** A story or an epic, as a command names it. */
export type Subject = Extract<Command, { kind: "removed" }>["subject"];
/** A subject as the store keys it: what a command line names, parsed. */
export type Key = StoreSubject;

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
  | { command: "cut"; id: string; reason: string | null; rest: CutRest; clear: boolean; now: boolean }
  | { command: "pause"; id: string; on: boolean; now?: boolean }
  | { command: "abort"; id: string; reason: string; then: AbortThen; force: boolean; retro: boolean }
  | { command: "done"; id: string; reason: string; by: Who | null }
  | { command: "refill"; epic: string; urgent: boolean }
  | { command: "close-epic"; epic: string }
  | { command: "refine" }
  | { command: "follow-ups-prune"; write: boolean; stale: boolean; clusters: boolean }
  | { command: "migrate"; write: boolean }
  | { command: "priority"; subject: Subject; value: number | null; by: Who | null }
  | { command: "skip-retro"; id: string; on: boolean }
  | { command: "last"; id: string; on: boolean }
  | { command: "resize"; id: string; size: number; reason: string; after: string | null; by: Who | null }
  | { command: "resize-candidates"; id: string; all: boolean }
  | { command: "size-hint"; id: string }
  | { command: "resume"; id: string }
  | { command: "forget"; id: string }
  | { command: "decide"; target: string; n: number | "all"; answer: DecideAnswer; by: Who | null }
  | { command: "review"; id: string | null; all: boolean; verdict: DecisionVerdict | null; note: string | null; by: Who | null }
  | { command: "state-log"; of: Key | null }
  | { command: "backup" }
  | { command: "restore" }
  | { command: "doctor" };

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
        slots: { type: "boolean", help: "what each runner slot holds or would start now (`runner/src/lib/backlog-queue.ts`)" },
        parallel: {
          type: "string",
          value: "N",
          check: (text) => isParallel(parallelWord(text)) || "a whole number 0 to 5",
          help: "with --slots only: N slots (0 to 5) in place of the runner's `parallel` setting (default 1)",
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
        epic: {
          type: "string",
          value: "E",
          help: "the epic it is a part of, READY or REFINING (its file name; `.md` may be left off); with none, a lone story.\n" +
            "A REFINING epic's story is written but not ready until the epic is READY",
        },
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
          check: (text) => isModelWord(text) || `a MODEL, one of ${MODEL_CHOICES.join(", ")}: one word with no \`/\``,
          help: "sets `model`, the model every phase owner of the story runs on, over `modelOverrides`\n" +
            `(\`backlog.md#frontmatter-fields\`): one of ${MODEL_CHOICES.join(", ")}; default none, ${OWNER_MODEL} through \`modelOverrides\``,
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
        cloud: { type: "boolean", help: "sets `cloud` true: it is safe to run in the cloud (`backlog.md#frontmatter-fields`); this or --no-cloud is required" },
        "no-cloud": { type: "boolean", help: "sets `cloud` false: it is not safe to run in the cloud; this or --cloud is required" },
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
            "(`.runner/project.json`); needed unless its epic has an **Areas:** line",
        },
        "skip-retro": { type: "boolean", help: "it skips its retro and optimize, set in the store as `skip-retro on` sets it" },
      },
      exits: {
        0: "the story written",
        2: [
          "a bad argument",
          "not a story id, or the story exists",
          "no such epic, one with no **Status:** keyword, or a kind or `--audit auto` its `## Kinds` does not allow",
          "no --effort",
          "neither --cloud nor --no-cloud, or both",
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
        "owns (`runner/src/lib/backlog-areas.ts`, `backlog.md#areas`).",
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
          "a story that has started (`abort --turn-down` takes one), a lone story, or one another story names in `after`",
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
          "a story that has started (`abort --remove` takes one), or one another story names in `after`",
          "--merged-into naming no story, or the story itself",
          "a refused commit",
          STORE_REFUSED,
        ],
      },
    },
    cut: {
      summary:
        "Cuts a story under way (`stops.md#cutting-a-story`): its next phase runs as its final one, whose owner lands\n" +
        "the branch at a landable cut and moves the rest into a new story, as at the phase cap (`final-phase.md#cap-cut`).\n" +
        "Writes a mark the runner reads before each phase; a phase under way runs on to its end first, unless --now.",
      args: [
        { name: "id", help: "the story's id" },
        { name: "reason", optional: true, check: (text) => text.trim() !== "" || "a reason that is not empty", help: "why, for the owner's prompt and the log; not with --clear" },
      ],
      flags: {
        rest: { type: "string", value: "WHAT", choices: CUT_RESTS, default: "story", help: "what takes the work the cut leaves: `story`, a new story split from it" },
        clear: { type: "boolean", help: "take the story's cut off, so it runs on" },
        now: {
          type: "boolean",
          help:
            "end the phase under way at once, throwing away uncommitted work in the run worktree, and land the branch\n" +
            "at the handoff's **Landable cut:** with no owner session; needs a live runner holding the story",
        },
      },
      exits: {
        0: "the story cut, or its cut taken off",
        2: [
          "a bad argument, a reason missing, or one given with --clear, or --now with --clear",
          "no such story, one in the cloud or claimed by a session build (the line says what to do), or one with no cut to clear",
          "a story that has not started, is merging, or is done",
          "--now for a story no live runner holds, or whose handoff on `run/<id>` names no landable cluster",
        ],
      },
    },
    pause: {
      summary:
        "Pauses a story under way (`stops.md#cutting-a-story`): the runner holds it at its next step boundary, with no\n" +
        "stop recorded and its slot freed, and does not take it up until `unpause`. Set in the store.",
      args: [{ name: "id", help: "the story's id" }],
      flags: {
        now: {
          type: "boolean",
          help:
            "end the step under way at once, keeping its work, its leaves' worktrees included: a phase goes on as its rest\n" +
            "once the pause is off, and a gate or an end step runs again from its start; a take-up, a rebase, the run merger\n" +
            "and the merge run on to their end first. Raises a plain pause to one with --now",
        },
      },
      exits: {
        0: "the pause recorded",
        2: ["a bad argument", "no such story, one paused already, or one in the cloud or claimed by a session build (the line says what to do)", "a story that has not started, is merging (with --now, once its end steps reach the merge), or is done", STORE_REFUSED],
      },
    },
    unpause: {
      summary: "Takes a story's pause off, so the runner takes it up again at its next pick. Set in the store.",
      args: [{ name: "id", help: "the story's id" }],
      exits: { 0: "the pause taken off", 2: ["a bad argument", "no such story, or one not paused", STORE_REFUSED] },
    },
    abort: {
      summary:
        "Aborts a story under way, landing nothing (`stops.md#cutting-a-story`).\n" +
        "Tags its branch's tip `aborted/<id>/<date>`, then removes its run worktree (uncommitted work thrown away), its\n" +
        "branch, its handoff and its run state, and leaves the story todo with its priority, or as a flag says. A story\n" +
        "a live runner holds, or an abort with --retro, is recorded for the runner, which ends a phase under way at once.",
      args: [
        { name: "id", help: "the story's id" },
        { name: "reason", check: (text) => text.trim() !== "" || "a reason that is not empty", help: "why, for the log and the commits" },
      ],
      flags: {
        requeue: { type: "boolean", help: "leave the story todo with its priority (the default)" },
        remove: { type: "boolean", help: "then remove the story, as `remove` does" },
        "turn-down": { type: "boolean", help: "then turn the story down, as `turn-down` does" },
        "to-idea": { type: "boolean", help: `then cut the story back to an idea in \`${IDEAS_DIR}/\` (\`ideas.md#dropping-and-cutting-back\`)` },
        force: { type: "boolean", help: "abort a story another story names in `after`" },
        retro: { type: "boolean", help: "have the runner run the story's retro first, so what it spent can be looked at" },
      },
      exits: {
        0: "the story aborted, or its abort recorded for the runner",
        2: [
          "a bad argument, or two of --requeue, --remove, --turn-down and --to-idea",
          "no such story, or one in the cloud or claimed by a session build (the line says what to do)",
          `a story that has not started or is done, one merging in the live runner, or one whose branch \`${MAIN_BRANCH}\` holds`,
          "a story another story names in `after`, without --force",
          "an outcome that would be refused: --turn-down of a lone story, --to-idea with its idea file there already",
          "a refused git step or commit, which the line names with what is done already",
          STORE_REFUSED,
        ],
      },
    },
    done: {
      summary:
        "Marks a story built outside the runner done.\n" +
        "See `backlog.md#marking-a-story-done`. It moves its file to\n" +
        `\`${DONE_STORIES_DIR}/\`, deletes its handoff and run state, and sets its ledger opportunity, if any, to \`done\`,\n` +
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
        "The refill story is a lone story with no priority (`runner/src/lib/backlog-refill.ts`, `standing-epics.md#refill`).\n" +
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
        "Deletes its file and its record (`refinement.md#finished-epics`).",
      args: [{ name: "name", help: "the epic's file name; `.md` may be left off" }],
      exits: { 0: "the epic closed", 2: ["a bad argument", "no such epic, or one not finished", STORE_REFUSED] },
    },
    refine: {
      summary: "The refinement report (`runner/src/lib/backlog-refine.ts`).",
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
        clusters: {
          type: "boolean",
          help:
            "instead lists the clusters, writing nothing: each hand-written source file under src/ or scripts/ that 3 or\n" +
            "more items name in backticks (a :line cut off), counting the items under ## Items and those the stories\n" +
            "not done quote, an item both hold once; with the names in backticks the cluster's items share, and each\n" +
            "item (backlog.md#follow-ups-refill)",
        },
      },
      exits: { 0: "the items listed, or removed", 2: ["a bad argument", "--write with --stale or --clusters, or both of those", STORE_REFUSED] },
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
            `makes the clone's store from the files, cuts the moved values from them in one commit on \`${MAIN_BRANCH}\`, and undoes\n` +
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
        "See `backlog.md#who-sets-a-priority`. Only the user sets an epic's: the store refuses it from any writer but\n" +
        "`user` and `ui`, so from every Claude Code session. With no terminal, the user sends `authorize backlog priority\n" +
        "<epic file> <n|none>` as a message of its own.\n" +
        `A story whose file \`${MAIN_BRANCH}\` does not have yet, set from the run branch \`run/<parent>\` that wrote it, has it staged\n` +
        "on `<parent>`'s record until `<parent>` is done.",
      args: [
        { name: "subject", help: "a story's id, or an epic's file name (ending `.md`)" },
        { name: "value", check: (text) => text === "none" || priorityText(text), help: "the priority, a number such as 2 or 1.5, or `none` to take it away" },
      ],
      flags: { by: BY },
      exits: {
        0: "the priority set",
        2: ["a bad argument", "--by user or --by ui in a Claude Code session", "an epic's priority from a writer but `user` and `ui`", "not a story id, or no such story or epic", STORE_REFUSED],
      },
    },
    resize: {
      summary:
        `Changes a story's \`size\` and records the change in the store: the one way once its file is on \`${MAIN_BRANCH}\`.\n` +
        `See \`backlog.md#frontmatter-fields\`. It changes the \`size\` line alone and commits the file alone on \`${MAIN_BRANCH}\`; for\n` +
        "the story whose run worktree it runs in, on the run branch, recording the phase (phase 1's is the map forecast).",
      args: [
        { name: "id", help: "the story's id" },
        { name: "size", check: wholeAbove0, help: "the new size, in phases" },
      ],
      flags: {
        reason: { type: "string", value: "TEXT", help: "why, recorded with the change (required)" },
        after: { type: "string", value: "STORY", help: "the finished story whose run the change follows, recorded with its size and phases" },
        by: BY,
      },
      exits: {
        0: "the size changed and recorded",
        2: [
          "a bad argument, or no --reason",
          "--by user or --by ui in a Claude Code session",
          `no such story, or one done, under way (but from its own run), whose file ${MAIN_BRANCH} lacks, or of that size already`,
          "the commit failed",
          STORE_REFUSED,
        ],
      },
    },
    "resize-candidates": {
      summary:
        "Whether a story ran far from its size, and the open stories to resize after it, with the ratio's sizes.\n" +
        "See `planning.md#phases`. It writes nothing.",
      args: [{ name: "id", help: "the finished story's id" }],
      flags: { all: { type: "boolean", help: "also every other open story not under way, with its epic and part line" } },
      exits: { 0: "the verdict printed", 2: ["a bad argument", "no such story", STORE_REFUSED] },
    },
    "size-hint": {
      summary:
        "The done stories like a story, for sizing it: those of its epic, and those with its areas and effort, each with\n" +
        "its first estimate, its map forecast and the phases it ran. See `planning.md#phases`. It writes nothing.",
      args: [{ name: "id", help: "the story's id" }],
      exits: { 0: "the hint printed", 2: ["a bad argument", "no such story", STORE_REFUSED] },
    },
    "skip-retro": {
      summary: "Has a story skip its retro and optimize (`on`) or run them (`off`), set in the store.",
      args: [
        { name: "id", help: "the story's id" },
        { name: "state", choices: ["on", "off"], help: "`on` or `off`" },
      ],
      exits: { 0: "the setting recorded", 2: ["a bad argument", "no such story, or its retro has run", STORE_REFUSED] },
    },
    last: {
      summary:
        "Marks a story last (`on`), so the runner starts it only when no other story can start, even one sharing areas\n" +
        "with the stories under way; `off` takes the mark off. Set in the store. See `slots.md#last-stories`.",
      args: [
        { name: "id", help: "the story's id" },
        { name: "state", choices: ["on", "off"], help: "`on` or `off`" },
      ],
      exits: { 0: "the mark recorded", 2: ["a bad argument", "no such story, or it is done", STORE_REFUSED] },
    },
    resume: {
      summary:
        "Clears a stopped story's stop in the store once you have settled it.\n" +
        "A running runner takes the story up at its next pick, a stopped one at its next launch, with no `--resume`\n" +
        "(`stops.md#stops`).",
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
        `and commits that file alone on \`${MAIN_BRANCH}\`. For a park it then records the answer in the store, and the last answer\n` +
        "lifts the park. With no park the decisions are the file's own Open decisions, the file is the record and the\n" +
        "store is not written, --accept-all skips a decision answered already, and an epic whose Status is REFINING turns\n" +
        "READY with the day's date in the same commit once none is left open.\n" +
        "Run again for the same decision, it adds nothing (`runner/src/lib/backlog-decide.ts`). Give <n> and <answer>,\n" +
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
        `With no id, lists the unreviewed lines of \`${AGENT_DECISIONS_LEDGER}\` by story, flagged first, then low,\n` +
        "medium and high confidence, each commit subject with the hash it has here. With an id and --ok or --revert, fills\n" +
        "that line's reviewed, verdict and note cells; --revert also adds a follow-up to undo it to the `follow-ups.md`\n" +
        `epic's **Source:** file, and runs no \`git revert\`. Commits those files alone on \`${MAIN_BRANCH}\`\n` +
        "(`refinement.md#agent-decisions`).",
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
        "mismatch with the command that settles it, and nothing on a clean backlog (`runner/src/lib/backlog-doctor.ts`).",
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
      if (f.cloud === f["no-cloud"]) refuse(`give --cloud or --no-cloud, ${f.cloud ? "not both" : "whether it is safe to run in the cloud"} (\`backlog.md#frontmatter-fields\`)`);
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
        areas: f.areas === undefined ? null : areaList(f.areas),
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
        set: line.flags.set === undefined ? null : areaList(line.flags.set).filter((a) => a !== "none"),
      };
    case "turn-down":
      return { command: "turn-down", id: line.args.id, reason: line.args.reason.trim(), reverted: line.flags.reverted };
    case "remove":
      return { command: "remove", id: line.args.id, reason: line.args.reason.trim(), mergedInto: (line.flags["merged-into"] as string | undefined) ?? null };
    case "cut": {
      const reason = line.args.reason?.trim() ?? null;
      if (line.flags.clear && reason !== null) refuse("--clear takes no reason");
      if (!line.flags.clear && reason === null) refuse("give a reason for the cut");
      if (line.flags.clear && line.flags.now) refuse("--clear and --now do not go together");
      return { command: "cut", id: line.args.id, reason, rest: line.flags.rest as CutRest, clear: line.flags.clear, now: line.flags.now };
    }
    case "pause":
      return { command: "pause", id: line.args.id, on: true, now: line.flags.now };
    case "unpause":
      return { command: "pause", id: line.args.id, on: false, now: false };
    case "abort": {
      const f = line.flags;
      const thens = (["requeue", "remove", "turn-down", "to-idea"] as const).filter((t) => f[t]);
      if (thens.length > 1) refuse(`give one of --requeue, --remove, --turn-down and --to-idea, not ${thens.map((t) => `--${t}`).join(" and ")}`);
      return { command: "abort", id: line.args.id, reason: line.args.reason.trim(), then: thens[0] ?? "requeue", force: f.force, retro: f.retro };
    }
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
      if (line.flags.write && line.flags.clusters) refuse("--clusters writes nothing: give --write or --clusters, not both");
      if (line.flags.stale && line.flags.clusters) refuse("give --stale or --clusters, not both");
      return { command: "follow-ups-prune", write: line.flags.write, stale: line.flags.stale, clusters: line.flags.clusters };
    case "migrate":
      return { command: "migrate", write: line.flags.write };
    case "priority": {
      const { subject, value } = line.args;
      return { command: "priority", subject: subjectArg(subject), value: value === "none" ? null : Number(value), by: (line.flags.by as Who | undefined) ?? null };
    }
    case "skip-retro":
      return { command: "skip-retro", id: line.args.id, on: line.args.state === "on" };
    case "last":
      return { command: "last", id: line.args.id, on: line.args.state === "on" };
    case "resize": {
      const reason = (line.flags.reason as string | undefined)?.trim() ?? "";
      if (!reason) refuse("resize needs --reason TEXT");
      return { command: "resize", id: line.args.id, size: Number(line.args.size), reason, after: (line.flags.after as string | undefined) ?? null, by: (line.flags.by as Who | undefined) ?? null };
    }
    case "resize-candidates":
      return { command: "resize-candidates", id: line.args.id, all: line.flags.all };
    case "size-hint":
      return { command: "size-hint", id: line.args.id };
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
