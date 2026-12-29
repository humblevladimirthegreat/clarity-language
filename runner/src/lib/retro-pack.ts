// The retro pack (runner/docs/queues.md#the-retro-pack): a story's measurement, ledger triage and area
// verdicts in one file, which the runner's retro and `run-story --land` of a session build write for the retro.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpRel } from "./tmp-paths.ts";
import type { QueueRun } from "../run-queue.ts";
import { overTagLines, ownChanges, undeclaredAreaLines } from "./backlog-areas.ts";
import { loadBacklog } from "./backlog.ts";
import type { GitRun } from "./git-run.ts";
import { mainCheckoutRoot, memGuardLogPath } from "./heavy-lock.mjs";
import { readGuardRecords, stopLines } from "./mem-guard-log.ts";
import { LAST_HEADING } from "./retro-view-end.ts";
import { storyOf } from "./run-queue-life.ts";
import { ownCommand } from "./runner-commands.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/**
 * The retro pack's `## Areas` section: each area story `id`'s own commits on its branch in `cwd` (`main..HEAD`) changed
 * in substance that it did not declare, as the merge will note them, and each area it declared that measured minor, a
 * possible over-tag (`areaVerdicts`), so the retro can name the tags to correct; a line saying so when there is none,
 * and one saying why when the read fails.
 */
function areaPackSection(tr: QueueRun, id: string, cwd: string): string {
  let lines: string[];
  try {
    const backlog = loadBacklog(tr.deps.worktree(id), tr.deps.now());
    const story = backlog.stories.find((s) => s.id === id) ?? storyOf(tr.get(id));
    const { weights } = ownChanges(cwd, `${MAIN_BRANCH}..HEAD`, tr.deps.gitRaw);
    lines = [...undeclaredAreaLines(backlog, story, weights), ...overTagLines(backlog, story, weights)];
    if (!lines.length) lines = [`${id} declared each area it changed in substance, and each area it declared measured major`];
  } catch (e) { // fallback: a page showing a user what it lacks: the retro pack says its areas were not checked, and why
    lines = [`${id}'s areas were not checked: ${(e as Error).message}`];
  }
  return `\n## Areas\n\n${lines.map((l) => `- ${l}`).join("\n")}\n`;
}

/**
 * The retro pack's `## Memory guard` section: each stop of the memory guard, in any checkout of the clone, from `since`
 * (the story's take-up or claim, ISO) to `now` (`stopLines`), so the retro can weigh a check the guard stopped; a line
 * saying there was none, or that the run's start is not known. `git` finds the clone's main checkout: the runner's.
 */
export function guardPackSection(cwd: string, since: string | null, now: Date, git: GitRun): string {
  let lines: string[];
  if (since === null) lines = ["the run's start is not recorded, so its memory guard stops were not looked up"];
  else {
    const main = mainCheckoutRoot(cwd, git) ?? cwd;
    lines = stopLines(readGuardRecords(memGuardLogPath(cwd, process.env, git)), Date.parse(since), now.getTime(), main);
    if (!lines.length) lines = [`the memory guard stopped no job from ${since} on`];
  }
  return `\n## Memory guard\n\n${lines.map((l) => `- ${l}`).join("\n")}\n`;
}

/** The commands whose output, one after the other, makes the retro pack, the report's with the heading of its last section. */
const PACK_COMMANDS = (id: string): { command: string[]; last?: string }[] => [
  { command: ownCommand("token-report", ["--story", id, "--retro"]), last: LAST_HEADING },
  { command: ownCommand("optimization-ledger", ["--triage", id]) },
];

/**
 * The retro pack (`queues.md#the-retro-pack`): runs `token-report --story <id> --retro` and `optimization-ledger
 * --triage <id>` in the run worktree `cwd` and writes their stdout, one after the other, then the memory guard's stops
 * from `since` on (the run's take-up or a session build's claim, ISO) and the areas, to
 * `tmp/state/full-runs/<id>-retro-pack.md` there. Returns that path, relative to `cwd`, for the retro's prompt; on a
 * command that fails, logs it and returns null, and the retro measures on its own from the session list. A report that
 * lacks its last section is kept, and logged as cut short.
 */
export async function retroPack(tr: QueueRun, id: string, cwd: string, since: string | null): Promise<string | null> {
  const outputs: string[] = [];
  for (const { command: [command, ...args], last } of PACK_COMMANDS(id)) {
    const r = await tr.deps.capture(cwd, command!, args);
    if (r.code === 0) {
      outputs.push(r.stdout);
      if (last && !r.stdout.includes(`\n${last}`)) tr.deps.log(`run-queue: retro pack for ${id} is cut short: ${[command, ...args].join(" ")} printed no "${last}", its last section`);
      continue;
    }
    const why = r.stderr.split("\n").find((l) => l.trim() !== "")?.trim() ?? (r.code === null ? "it did not start" : `exit ${r.code}`);
    tr.deps.log(`run-queue: retro pack for ${id} failed (${[command, ...args].join(" ")}: ${why}); the retro measures on its own`);
    return null;
  }
  outputs.push(guardPackSection(cwd, since, tr.deps.now(), tr.deps.git), areaPackSection(tr, id, cwd));
  const rel = tmpRel("state", "full-runs", `${id}-retro-pack.md`);
  mkdirSync(dirname(join(cwd, rel)), { recursive: true });
  writeFileSync(join(cwd, rel), outputs.join(""));
  return rel;
}
