/**
 * The runner's command line: its spec (`cli`), `parseArgs` reading it into `QueueArgs`, and the log stamp.
 * `runner/src/run-queue.ts` reads them at its entry point.
 */
import { CliRefusal, type CliIo, type CliSpec, defineCli, type Parsed } from "./define-cli.mjs";
import { ALIASES, isAlias } from "./models/names.ts";
import { EPIC_FILE, isCloudCap, MAX_CLOUD_CAP, type ModelOverrideEdit, parseModelOverride, STOP_WHENS, type Parallel, type StopWhen, isParallel, isStopWhen, parallelWord, TRANSPORTS, type Transport } from "./run-queue-settings.ts";
import { validCeiling } from "./run-queue-state.ts";
import { nextTimeOfDay } from "./runner-stops.ts";

/** The log stamp lives with the settings, whose `limitsLine` shows a `stopAt` with it; importers keep this path. */
export { logStamp } from "./run-queue-settings.ts";

export type QueueArgs = {
  /**
   * `parallel`: `--parallel N --now`, a settings command that sets `parallel` and ends at once the steps it owes;
   * `cloud-cap`: `--cloud-cap N`, a settings command that sets `cloudCap`; `at-reload` and `at-reload-remove`: a
   * command at reload set or taken back.
   */
  mode: "run" | "stop" | "reload" | "status" | "focus" | "parallel" | "cloud-cap" | "at-reload" | "at-reload-remove";
  resume: boolean;
  ceiling?: number;
  stories?: number;
  skipRetro?: boolean;
  /** `--transport`: how this run's agents are launched; absent clears a stored one on a fresh start. */
  transport?: Transport;
  parallel?: Parallel;
  /**
   * `--model-override FROM=TO` (`{ from, to }`) and `--no-model-override FROM` (`{ from, to: null }`), in command-line
   * order, applied in that order over the standing key `modelOverrides`; absent keeps the file's map.
   */
  modelOverrides?: ModelOverrideEdit[];
  when?: StopWhen;
  /** `--stop after-story <id>`: the story to stop after. */
  stopAfter?: string;
  /** `--stop-at HH:MM`: the local time of day to start no new story from, as typed. */
  stopAt?: string;
  /** `--focus-epic <epic>|none`: the epic's file name, `.md` added when left off, or null for `none`. */
  focusEpic?: string | null;
  /** `--cloud-cap N`: how many stories the runner keeps in the cloud, 0 to `MAX_CLOUD_CAP`. */
  cloudCap?: number;
  /** `--at-reload COMMAND --reason WHY [--after STORY]`: the command to run at a reload. */
  atReload?: { command: string; reason: string; after: string | null };
  /** `--at-reload-remove N`: the number of the command to take back. */
  atReloadRemove?: number;
};

/** The runner's command line; `runner/src/run-queue.ts` reads it through `defineCli`, and `queueArgs` turns the reading into `QueueArgs`. */
export const QUEUE_SPEC = {
  summary:
    "Runs the stories of the product backlog one after another, unattended, one phase owner a phase\n" +
    "(docs/meta/procedures/queues.md). With no --stop, --reload or --status it runs the backlog's ready stories, the\n" +
    "one `next` names before each (runner/src/lib/backlog.ts), in the foreground: after its launch checks it starts itself\n" +
    "again as a child and copies the child's output to the terminal and to tmp/logs/queue/runner.log (appended to by\n" +
    "each launch), exiting with its code (128 plus the signal's number when a signal ended it); a child that exits for\n" +
    "a reload is started again, with no flags, on the code as it now stands. A run needs a limit, from --stories or\n" +
    "--ceiling or from the runner's settings in the backlog's store. --parallel sets the standing key of that name, and\n" +
    "--model-override and --no-model-override edit the standing key `modelOverrides`; each carries over to later launches.",
  flags: {
    resume: {
      type: "boolean",
      help:
        "clear the stop recorded on the stopped story and carry on with it, and the stop beside each park, then take\n" +
        "up each parked story whose decisions are all answered, before asking `next` again (a story parked mid-run is\n" +
        "taken up without it too, when no stop is beside its park)",
    },
    ceiling: {
      type: "string",
      value: "PERCENT",
      check: (value) => validCeiling(Number(value)) || "a percentage of the 7-day window, above 0 and at most 100",
      help:
        "the share of the 7-day window the runner may fill, for this run: no phase, a story's first included, starts\n" +
        "once the window's reading is at or past it; a phase already running finishes. The only ceiling: no tracked\n" +
        "file holds one. Default with only a stories limit: the 7-day use at launch plus 20, at most 98. `--ceiling`\n" +
        "or `--stories` replaces the file's run keys `ceiling`, `stories`, `skipRetro` and `transport` (a limit not passed\n" +
        "is unset) and keeps `stopAt` and `stopAfter`; with neither, the file's limits stand",
    },
    stories: {
      type: "string",
      value: "N",
      check: (value) => {
        const n = Number(value);
        return (Number.isInteger(n) && n >= 1) || "a whole number of stories, at least 1";
      },
      help:
        "merge at most N stories in this run, then exit 0 before taking up the next story; no stop is recorded. No cap\n" +
        "when absent (needs --ceiling). The ceiling check still stops the runner sooner when it would. The runner\n" +
        "lowers the file's `stories` by one at each merge, so it always says how many more may merge; at 0 each slot\n" +
        "ends at its next step boundary (a graceful stop)",
    },
    "skip-retro": {
      type: "boolean",
      help:
        "skip each merge's retro and optimize: sets the file's `skipRetro`, which --resume and a reload keep and a\n" +
        "launch without --resume clears unless the flag is passed again",
    },
    transport: {
      type: "string",
      value: "KIND",
      choices: TRANSPORTS,
      help:
        "how the runner starts its agents, for this run: `session` (the default) writes a launch request for each and\n" +
        "waits for a driver session (`npm run launch-driver`) to start it as a subagent; `process` runs each as a\n" +
        "`claude -p` process, with no driver session needed\n" +
        "(driver-session.md#the-driver-session). Sets the file's run key `transport`, which --resume and a\n" +
        "reload keep and a launch without --resume clears unless the flag is passed again",
    },
    "stop-at": {
      type: "string",
      value: "HH:MM",
      check: (value) => nextTimeOfDay(value, new Date()) !== null || "a local time of day, HH:MM (24-hour)",
      help:
        "set the file's `stopAt` to the next time that local time of day comes round (at most 24 hours ahead): from\n" +
        "then no new story starts, and the run exits 0 once no slot is busy",
    },
    parallel: {
      type: "string",
      value: "N",
      check: (value) => isParallel(parallelWord(value)) || "0, 1, 2, 3, 4 or 5",
      help:
        "how many stories may be under way at once, 0 to 5, 1 the default; at 0 no story starts and the runner stays up. Another starts in its own slot when `next`\n" +
        "finds one that shares no epic and no `after` path with any story under way, and no refill story runs beside\n" +
        "a story of the standing epic it refills. Each slot gets the whole leaf cap; the slots' writes in the main checkout and their merges go\n" +
        "one at a time. A stop in one slot stops the runner once the other stories' running steps finish",
    },
    now: {
      type: "boolean",
      help:
        "with --parallel N, a settings command and never a launch: set `parallel` to N whether or not the runner runs,\n" +
        "and while it runs end at once the steps of the stories the lowering owes, those whose step began latest, with\n" +
        "no pause mark: a phase owner, its fix, the gate, the retro, the applier and the auditor end within 15 seconds, a\n" +
        "take-up, a rebase, the run merger and the merge run to their end first. Each such story idles with no slot and\n" +
        "goes on, its phase as a rest and an ended step from its start, when a raise gives it one",
    },
    "model-override": {
      type: "string",
      value: "FROM=TO",
      multiple: true,
      check: (value) => {
        const pair = parseModelOverride(value);
        if (typeof pair === "string") throw new CliRefusal(`--model-override: ${pair}`);
        return true;
      },
      help:
        "set FROM to TO in the standing key `modelOverrides`, two different aliases of the model registry (never a tier):\n" +
        "each launch whose model resolves to FROM runs on TO, except a phase owner's whose story names its `model`.\n" +
        "Edits apply in command-line order with --no-model-override's",
    },
    "no-model-override": {
      type: "string",
      value: "FROM",
      multiple: true,
      check: (value) => {
        if (!isAlias(value)) throw new CliRefusal(`--no-model-override: a model override maps an alias, and ${JSON.stringify(value)} is none; the aliases are ${ALIASES.join(", ")}`);
        return true;
      },
      help: "drop FROM, an alias, from the standing key `modelOverrides`; edits apply in command-line order with --model-override's",
    },
    stop: {
      type: "boolean",
      help:
        "ask the running runner to stop, as <when> says: `now` (the default) sets the file's `stories` to 0;\n" +
        "`after-story` lowers it to the stories under way, or raises a stop now's 0 to them; `after-story <story>` writes `stopAfter` (whether or not\n" +
        "the runner runs) and leaves `stories`; `clear` sets `stories` to null and clears `stopAfter`",
    },
    reload: { type: "boolean", help: "ask the running runner to start again at its next phase or story" },
    "focus-epic": {
      type: "string",
      value: "EPIC",
      help:
        "set the standing key `focusEpic` to epic EPIC (its file name; `.md` may be left off), whether or not the runner\n" +
        "runs, or clear it with `none`: while it is set, a slot that frees takes a ready story of that epic before any other\n" +
        "new story (one at a time, or in every free slot for a parallel epic), and the runner clears it once the epic's file is gone",
    },
    "cloud-cap": {
      type: "string",
      value: "N",
      check: (value) => isCloudCap(parallelWord(value)) || `a whole number from 0 to ${MAX_CLOUD_CAP}`,
      help:
        "a settings command and never a launch: set the standing key `cloudCap` to N, 0 (the default) to\n" +
        `${MAX_CLOUD_CAP}, whether or not the runner runs. While fewer than N stories are in the cloud, the runner launches a\n` +
        "ready story marked `\"cloud\": true` there (`run-story <id> --cloud`'s launch, with the run's ceiling) before it\n" +
        "fills a local slot, and a local slot takes such a story only when no other would start. A running runner reads\n" +
        "it at its next poll; lowering it stops no session. Setting it again starts the runner's cloud launches again\n" +
        "after a missing .env key or a failed fire stopped them",
    },
    "at-reload": {
      type: "string",
      value: "COMMAND",
      help:
        "never a launch, and asks for no reload: set the shell command COMMAND (one line) to run once in the main checkout\n" +
        "as the runner ends for its next reload, once every slot has ended, for at most 30 minutes; needs --reason. Several may\n" +
        "wait, each with a number, and run in the order set; one that fails is logged and the reload goes on. A Claude Code\n" +
        "session may set one too, but for a command a hook would deny it, and its command runs as an agent's\n" +
        "(docs/meta/procedures/queues.md#commands-at-reload)",
    },
    reason: { type: "string", value: "WHY", help: "with --at-reload: why the command is to run, shown beside it in --status and the runner UI" },
    after: { type: "string", value: "STORY", help: "with --at-reload: hold the command until the first reload after story STORY has merged" },
    "at-reload-remove": {
      type: "string",
      value: "N",
      check: (value) => /^[1-9]\d*$/.test(value) || "the number of a waiting command",
      help: "never a launch: take back the waiting command N before it runs; a Claude Code session may take back only what it set itself",
    },
    status: {
      type: "boolean",
      help:
        "print, and change nothing: first the runner's line, led by `runner:`: running with its pid and start, each\n" +
        "slot's story and stage, held stories, idle stories with no slot, parked stories and epics, the stories merged\n" +
        "in this run and, with `parallel` above 1, the workers line; or `not running`. Then, each on its own line when\n" +
        "there is one: an unusable lock, the stops (`stop at`, `stop after`), `runner code changed since launch`,\n" +
        "`backlog backup: origin is N snapshots behind`, the machine load (`load at HH:MM`), the runner UI's command at\n" +
        "the next reload, each waiting command at reload with who set it and why, one line per story in the cloud, and the **Session** block: each claim's story, its sessions, when it\n" +
        "was claimed, its last activity (or `stale`), its branch's tip, and `forced` and `stop` when set. Then the\n" +
        "product backlog, each open epic or lone story by priority, an epic's head\n" +
        "with its open count, `standing`, its open and last refill, `no priority` or what holds its stories back\n" +
        "(`needs decision`, `broken ref`, `incomplete`, `waiting`, `deferred`) and any park; under it each open\n" +
        "story by its stage (under way, without its status) or its status and phase, any stop and park, then `ready`\n" +
        "or its blocks,\n" +
        "`(no retro)` and its areas; each park's decisions indented under it (`no open story` with none). Then\n" +
        "`opportunities:`, the optimization ledger's open ones; and last `settings:`, the standing settings, and\n" +
        "`limits:`, the run keys",
    },
  },
  args: [
    { name: "when", optional: true, help: `with --stop, right after it: when the stop takes effect, one of ${STOP_WHENS.join(", ")} (default now)` },
    { name: "story", optional: true, help: "with --stop after-story, right after it: the story to stop after" },
  ],
  exits: {
    0: [
      "the run ended: no story open, the stories limit reached, a graceful stop, or a stop-at or stop-after reached",
      "--status printed, --stop or --reload asked, --focus-epic set, --parallel N --now set, --cloud-cap N set, or a command at reload set or taken back",
    ],
    1: ["the runner's child could not start", "an unexpected error"],
    2: [
      "a bad argument",
      "the runner is already running",
      "the project's settings, .runner/project.json, are missing or lack one that is required; the message names it",
      "no limit: neither --stories nor --ceiling, and none in the runner's settings; or a Claude Code session's launch",
      "--stop or --reload refused: the store refused the settings command (a Claude Code session's, or no settings yet for --reload), or the story to stop after is not open",
      "--focus-epic refused: no epic file has that name, or the store refused it (a Claude Code session's)",
      "--parallel N --now refused: the store refused it (a Claude Code session's)",
      "--cloud-cap N refused: the store refused it (a Claude Code session's)",
      "--at-reload refused: a hook's reason for a Claude Code session's command, or no story --after names; or --at-reload-remove refused: no such command, or not the session's own",
      "node_modules could not be brought in step with the lock file, at the launch or at a reload",
      "the backlog's store is not ready (its doctor stops), or at another version than this code",
      "MAX_WORKERS is not a whole number of at least 1",
    ],
    3: [
      "a story stopped, or was stopped on request",
      "a story parked with the standing key `haltOnPark` on",
      "open stories, none of them ready (each is printed with why it waits)",
    ],
    130: "a second SIGINT or SIGTERM ended every running process",
  },
} as const satisfies CliSpec;

/** Every `--stop` word after the flag: the `when` and the story to stop after. */
const STOP_SHAPE = `--stop [${STOP_WHENS.map((w) => (w === "after-story" ? "after-story [<story>]" : w)).join("|")}]`;

/**
 * `QUEUE_SPEC`'s reading of `argv` as `QueueArgs`; a line the spec reads but the runner does not takes throws a
 * `CliRefusal` naming the problem. Of `--stop`, `--status`, `--reload`, `--focus-epic`, `--now` and `--cloud-cap` the
 * last one given sets the mode; `--now` takes `--parallel N`.
 */
export function queueArgs({ flags, args, given }: Parsed<typeof QUEUE_SPEC>, argv: readonly string[]): QueueArgs {
  const out: QueueArgs = { mode: "run", resume: flags.resume };
  for (const { name, value } of given) {
    if (name === "stop" || name === "status" || name === "reload") out.mode = name;
    else if (name === "focus-epic") out.mode = "focus";
    else if (name === "now") out.mode = "parallel";
    else if (name === "cloud-cap") out.mode = "cloud-cap";
    else if (name === "model-override" || name === "no-model-override") {
      const word = String(value);
      const pair = name === "model-override" ? (parseModelOverride(word) as { from: string; to: string }) : { from: word, to: null };
      (out.modelOverrides ??= []).push(pair);
    }
  }
  if (flags["skip-retro"]) out.skipRetro = true;
  if (flags.transport !== undefined) out.transport = flags.transport as Transport;
  if (flags.ceiling !== undefined) out.ceiling = Number(flags.ceiling);
  if (flags.stories !== undefined) out.stories = Number(flags.stories);
  if (flags.parallel !== undefined) out.parallel = parallelWord(flags.parallel) as Parallel;
  if (flags["stop-at"] !== undefined) out.stopAt = flags["stop-at"];
  if (flags["focus-epic"] !== undefined) out.focusEpic = focusWord(flags["focus-epic"]);
  if (flags["cloud-cap"] !== undefined) out.cloudCap = Number(flags["cloud-cap"]);
  if (out.mode === "parallel" && out.parallel === undefined) throw new CliRefusal("--now goes with --parallel N: it ends at once the steps the lowering owes");
  readAtReload(out, flags, given.map((g) => g.name));
  const words = [args.when, args.story].filter((w): w is string => w !== undefined);
  if (words.length) {
    if (!flags.stop) throw new CliRefusal(`the runner takes no queue name (there is one queue, the product backlog): ${words[0]}`);
    // The words go right after a `--stop`, as its own: `--stop after-story x`, never `x --stop after-story`.
    if (!argv.some((w, i) => w === "--stop" && words.every((word, j) => argv[i + 1 + j] === word))) throw new CliRefusal(`--stop's words come right after it: ${STOP_SHAPE}`);
    // Checked here rather than as the argument's choices, so a word with no --stop is refused as a queue name.
    if (!isStopWhen(words[0]!)) throw new CliRefusal(`<when> wants one of ${STOP_WHENS.join(", ")}, not "${words[0]}"`);
    if (args.story !== undefined && args.when !== "after-story") throw new CliRefusal(`a story to stop after goes with --stop after-story only: ${STOP_SHAPE}`);
    out.when = args.when as StopWhen;
    if (args.story !== undefined) out.stopAfter = args.story;
  }
  return out;
}

/** The flags of the commands at reload, which go with no other flag. */
const AT_RELOAD_FLAGS: readonly string[] = ["at-reload", "reason", "after"];

/** Reads the flags of a command at reload into `out`, `given` being each flag's name; refuses them beside any other flag. */
function readAtReload(out: QueueArgs, flags: { "at-reload"?: string | undefined; reason?: string | undefined; after?: string | undefined; "at-reload-remove"?: string | undefined }, given: readonly string[]): void {
  const { "at-reload": command, reason, after, "at-reload-remove": remove } = flags;
  if (remove !== undefined) {
    if (given.length > 1) throw new CliRefusal("--at-reload-remove goes with no other flag");
    out.mode = "at-reload-remove";
    out.atReloadRemove = Number(remove);
  } else if (command !== undefined) {
    if (!given.every((name) => AT_RELOAD_FLAGS.includes(name))) throw new CliRefusal("--at-reload goes with --reason and --after only");
    if (reason === undefined) throw new CliRefusal("--at-reload needs --reason: why the command is to run");
    out.mode = "at-reload";
    out.atReload = { command, reason, after: after ?? null };
  } else if (reason !== undefined || after !== undefined) throw new CliRefusal("--reason and --after go with --at-reload");
}

/** `--focus-epic`'s word as an epic's file name, `.md` added when left off, or null for `none`; any other word is refused. */
function focusWord(word: string): string | null {
  if (word === "none") return null;
  const name = word.endsWith(".md") ? word : `${word}.md`;
  if (!EPIC_FILE.test(name)) throw new CliRefusal(`--focus-epic wants an epic's file name or none, not "${word}"`);
  return name;
}

/** `argv` read through `QUEUE_SPEC` into `QueueArgs`: a bad one throws a `CliRefusal`, and `--help` prints the help and ends the process. */
export function parseArgs(argv: readonly string[], io?: CliIo): QueueArgs {
  return queueArgs(defineCli(QUEUE_SPEC).read(argv, io), argv);
}
