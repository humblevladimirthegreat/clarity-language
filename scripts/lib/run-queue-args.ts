/**
 * The runner's command-line arguments: `parseArgs`, its `QueueArgs`, and the log stamp. `scripts/run-queue.ts`
 * reads them at its entry point.
 */
import { STOP_WHENS, type Parallel, type StopWhen, isParallel, isStopWhen, parallelRefusal, parallelWord, parseAgentSetting } from "./run-queue-settings.ts";
import { validCeiling } from "./run-queue-state.ts";
import { USAGE } from "./runner-lock.ts";

const STAMP_PARTS = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZoneName: "shortGeneric",
});

/** A log line's time stamp in the machine's local time zone, to the minute, with the zone's generic code: 2026-12-05 10:34 ET. */
export function logStamp(at = new Date()): string {
  const part = Object.fromEntries(STAMP_PARTS.formatToParts(at).map((p) => [p.type, p.value]));
  return `${part.year}-${part.month}-${part.day} ${part.hour}:${part.minute} ${part.timeZoneName}`;
}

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
  when?: StopWhen;
};

/** Parses the command line; throws an Error whose message names the problem and the usage. */
export function parseArgs(argv: string[]): QueueArgs {
  const out: QueueArgs = { mode: "run", resume: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--resume") out.resume = true;
    else if (arg === "--skip-retro") out.skipRetro = true;
    else if (arg === "--stop") {
      out.mode = "stop";
      const word = argv[i + 1];
      if (word !== undefined && isStopWhen(word)) out.when = argv[++i] as StopWhen;
      else if (word !== undefined && !word.startsWith("--")) throw new Error(`--stop takes ${STOP_WHENS.join(", ")}, not ${word}\n${USAGE}`);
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
