/**
 * The runner's command-line arguments: `parseArgs`, its `QueueArgs`, and the log stamp. `scripts/run-queue.ts`
 * reads them at its entry point.
 */
import { STOP_WHENS, type Parallel, type StopWhen, isParallel, isStopWhen, parallelRefusal, parallelWord, parseAgentSetting } from "./run-queue-settings.ts";
import { validCeiling } from "./run-queue-state.ts";
import { USAGE } from "./runner-lock.ts";
import { nextTimeOfDay } from "./runner-stops.ts";

/** The log stamp lives with the settings, whose `limitsLine` shows a `stopAt` with it; importers keep this path. */
export { logStamp } from "./run-queue-settings.ts";

export type QueueArgs = {
  mode: "run" | "stop" | "reload" | "status";
  resume: boolean;
  ceiling?: number;
  stories?: number;
  skipRetro?: boolean;
  phasePrice?: number;
  parallel?: Parallel;
  planner?: { model: string; effort: string };
  checker?: { model: string; effort: string };
  /** `--fable-override` (true) or `--no-fable-override` (false), the later one winning; absent keeps the file's. */
  fableOverride?: boolean;
  when?: StopWhen;
  /** `--stop after-story <id>`: the story to stop after. */
  stopAfter?: string;
  /** `--stop-at HH:MM`: the local time of day to start no new story from, as typed. */
  stopAt?: string;
};

/** Whether the command line asks for the help (`--help` or `-h` anywhere), which comes before any other check. */
export function wantsHelp(argv: string[]): boolean {
  return argv.includes("--help") || argv.includes("-h");
}

/**
 * The help a script prints for `--help`: its header comment's first block that starts with `// Run:` (or `// Usage:`),
 * up to the next `//` line with nothing after it, with the comment marks taken off. One copy: the header is the help.
 */
export function headerHelp(source: string): string {
  const lines = source.split("\n");
  const start = lines.findIndex((l) => /^\/\/ (Run|Usage):/.test(l));
  if (start < 0) throw new Error("no `// Run:` or `// Usage:` line in the header");
  const end = lines.findIndex((l, i) => i > start && (l.trim() === "//" || !l.startsWith("//")));
  return lines.slice(start, end < 0 ? undefined : end).map((l) => l.replace(/^\/\/ ?/, "")).join("\n") + "\n";
}

/** Parses the command line; throws an Error whose message names the problem and the usage. */
export function parseArgs(argv: string[]): QueueArgs {
  const out: QueueArgs = { mode: "run", resume: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--resume") out.resume = true;
    else if (arg === "--skip-retro") out.skipRetro = true;
    else if (arg === "--fable-override") out.fableOverride = true;
    else if (arg === "--no-fable-override") out.fableOverride = false;
    else if (arg === "--stop") {
      out.mode = "stop";
      const word = argv[i + 1];
      if (word !== undefined && isStopWhen(word)) {
        out.when = argv[++i] as StopWhen;
        const id = argv[i + 1];
        if (out.when === "after-story" && id !== undefined && !id.startsWith("--")) out.stopAfter = argv[++i]!;
      } else if (word !== undefined && !word.startsWith("--")) throw new Error(`--stop takes ${STOP_WHENS.join(", ")}, not ${word}\n${USAGE}`);
    }
    else if (arg === "--stop-at") {
      const word = argv[++i];
      if (word === undefined || nextTimeOfDay(word, new Date()) === null) throw new Error(`--stop-at takes HH:MM, not ${word ?? "nothing"}\n${USAGE}`);
      out.stopAt = word;
    }
    else if (arg === "--status") out.mode = "status";
    else if (arg === "--reload") out.mode = "reload";
    else if (arg === "--ceiling") {
      const n = Number(argv[++i]);
      if (!validCeiling(n)) throw new Error(`--ceiling needs a percentage of the 7-day window, above 0 and at most 100\n${USAGE}`);
      out.ceiling = n;
    } else if (arg === "--stories") {
      const n = Number(argv[++i]);
      if (!Number.isInteger(n) || n < 1) throw new Error(`--stories needs a whole number of stories, at least 1\n${USAGE}`);
      out.stories = n;
    } else if (arg === "--phase-price") {
      const n = Number(argv[++i]);
      if (!(Number.isFinite(n) && n > 0)) throw new Error(`--phase-price needs a positive number of 7-day window points\n${USAGE}`);
      out.phasePrice = n;
    } else if (arg === "--parallel") {
      const value = parallelWord(argv[++i]);
      if (!isParallel(value)) throw new Error(`${parallelRefusal(value)}\n${USAGE}`);
      out.parallel = value;
    } else if (arg === "--planner" || arg === "--checker") {
      const setting = parseAgentSetting(argv[++i] ?? "");
      if (!setting) throw new Error(`${arg} needs MODEL/EFFORT, such as opus/high\n${USAGE}`);
      out[arg === "--planner" ? "planner" : "checker"] = setting;
    } else if (arg.startsWith("--")) throw new Error(`unknown option ${arg}\n${USAGE}`);
    else throw new Error(`the runner takes no queue name (there is one queue, the product backlog): ${arg}\n${USAGE}`);
  }
  return out;
}
