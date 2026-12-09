/**
 * `npm run backlog -- <command>`: the product backlog from the command line (`docs/meta/procedures/backlog.md#commands-and-checks`).
 * `--help` or `-h` prints this comment.
 *
 *   next                  the story to run next
 *     --explain           logs each item passed over and why
 *     --count N           the next N in the order the runner takes them, each counted as merged before the next
 *     --slots             what each runner slot holds or would start now (`scripts/lib/backlog-queue.ts`)
 *     --parallel N        with `--slots` only: N slots (1 to 5) in place of the settings file's `parallel` (default 1)
 *   ready                 the ready stories
 *     --epic E            only those of epic E
 *   show <id>             one story: its fields, its blocks, what it unblocks, its execution state
 *   graph                 the top level as a tree
 *     --epic E            only epic E
 *     --mermaid           its `after` links as a Mermaid block instead
 *   new <id>              writes a story file, status `todo`
 *     --epic E            the ready epic it is a part of; with none, a lone story
 *     --priority N        its priority; default none, so it waits until it gets one
 *     --after A,B         the stories it waits on
 *     --part TEXT         its body; default empty
 *     --kind K            a standing epic's story field: a row of the epic's `## Kinds`
 *     --audit auto|review a standing epic's story field: its audit label; `auto` needs a kind whose tier is `auto`
 *     --opportunity KEY   a standing epic's story field: the optimization ledger opportunity it fixes
 *     --reload            sets `reload`: the runner reloads after it merges
 *     --cloud             sets `cloud`: it is safe to run in the cloud
 *     --global            sets `global`: it runs only with parallel 1, alone
 *     --skip-retro        sets `skipRetro`: it skips its retro and optimize
 *   turn-down <id> "<reason>"
 *                         deletes a standing epic's story that has not started, adds the reason to its epic's
 *                         `## Turned down`, and sets its opportunity to `dismissed` (`backlog.md#turning-down`)
 *     --reverted          for a done `auto` story whose merge was reverted: keeps the file, adds the line, and sets its
 *                         kind's tier to `review`
 *   refill <epic>         writes a standing epic's refill story, a lone story with no priority, and commits it alone
 *                         (`scripts/lib/backlog-refill.ts`, `standing-epics.md#refill`)
 *   close-epic <name>     closes a finished epic: moves its Decided by agent entries to the audit log
 *                         (`docs/backlog/agent-decisions.md`) and deletes its file (`backlog.md#finished-epics`)
 *   refine                the refinement report (`scripts/lib/backlog-refine.ts`)
 *   follow-ups-prune      the items of the `follow-ups.md` epic's **Source:** file that a story already quotes, each
 *                         with its story (`backlog.md#follow-ups`)
 *     --write             removes them
 *   migrate               a dry run of the backlog's move into a store: the records each story and epic would get,
 *                         as counts, and each value that could not be carried over; exits 1 when there is one. It
 *                         takes no flag, writes no database and changes no file (`scripts/lib/backlog-migrate.ts`)
 *
 * Output is a short summary on stdout; a bad command line or story id exits 2. The library is `scripts/lib/backlog.ts`;
 * this file only parses flags and prints.
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.ts";
import {
  type Backlog,
  closeFinishedEpic,
  explainNext,
  finishedEpic,
  loadBacklog,
  next,
  readiness,
  readStoryState,
  STORY_AUDITS,
  type Story,
  type StoryAudit,
  storyFront,
  unblocks,
  writeStory,
} from "./lib/backlog.ts";
import { migrateDryRun } from "./lib/backlog-migrate.ts";
import { fillSlots, isRefillPick, queueAhead, type QueuePick, type SlotPick, type UnderWay, underWayNow } from "./lib/backlog-queue.ts";
import { writeRefill } from "./lib/backlog-refill.ts";
import { refineReport } from "./lib/backlog-refine.ts";
import { epicKinds, type Kind, pruneQuotedItems, REFILL_KIND } from "./lib/backlog-standing.ts";
import { EPICS_READY_DIR, epicFile, storyFile, storyStateFile } from "./lib/plan-paths.ts";
import { LEDGER_PATH, setOpportunityStatus } from "./optimization-ledger.ts";
import { PLAN_ID } from "./lib/run-queue-state.ts";
import { isParallel, parallelRefusal, parallelWord, readSettings, settingsPath, standingOf, type Parallel } from "./lib/run-queue-settings.ts";
import { isRunning, readLock } from "./lib/runner-lock.ts";
import { cloudHeldBy, cloudRecords, inCloud } from "./lib/run-story-record.ts";

export const USAGE = `Usage: npm run backlog -- next [--explain] [--count N] [--slots] [--parallel N]
       npm run backlog -- ready [--epic E]
       npm run backlog -- show <id>
       npm run backlog -- graph [--epic E] [--mermaid]
       npm run backlog -- new <id> [--epic E] [--priority N] [--after A,B] [--part TEXT] [--kind K] [--audit auto|review] [--opportunity KEY] [--reload] [--cloud] [--global] [--skip-retro]
       npm run backlog -- turn-down <id> "<reason>" [--reverted]
       npm run backlog -- refill <epic>
       npm run backlog -- close-epic <name>
       npm run backlog -- refine
       npm run backlog -- follow-ups-prune [--write]
       npm run backlog -- migrate`;

export type BacklogArgs =
  | { command: "next"; explain: boolean; count: number | null; slots: boolean; parallel: Parallel | null }
  | { command: "ready"; epic: string | null }
  | { command: "show"; id: string }
  | { command: "graph"; epic: string | null; mermaid: boolean }
  | {
      command: "new";
      id: string;
      epic: string | null;
      priority: number | null;
      after: string[];
      part: string;
      kind: string | null;
      audit: StoryAudit | null;
      opportunity: string | null;
      reload: boolean;
      cloud: boolean;
      global: boolean;
      skipRetro: boolean;
    }
  | { command: "turn-down"; id: string; reason: string; reverted: boolean }
  | { command: "refill"; epic: string }
  | { command: "close-epic"; epic: string }
  | { command: "refine" }
  | { command: "follow-ups-prune"; write: boolean }
  | { command: "migrate" };

const md = (name: string): string => (name.endsWith(".md") ? name : `${name}.md`);

/** The standing epic of small fixes, whose **Source:** file `follow-ups-prune` prunes. */
const FOLLOW_UPS_EPIC = "follow-ups.md";

/** Parses the command line; throws an Error whose message names the problem. */
export function parseArgs(argv: string[]): BacklogArgs {
  const [command, ...rest] = argv;
  const positional: string[] = [];
  const flags = new Map<string, string | true>();
  const valued = new Set(["--epic", "--priority", "--after", "--part", "--kind", "--audit", "--opportunity", "--count", "--parallel"]);
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i]!;
    if (!arg.startsWith("--")) positional.push(arg);
    else if (valued.has(arg)) {
      const value = rest[++i];
      if (value === undefined) throw new Error(`\`${arg}\` needs a value`);
      flags.set(arg, value);
    } else flags.set(arg, true);
  }
  const allow = (...names: string[]): void => {
    for (const name of flags.keys()) if (!names.includes(name)) throw new Error(`\`${command}\` takes no \`${name}\``);
  };
  const positionals = (n: number): void => {
    if (positional.length !== n) throw new Error(n ? `\`${command}\` takes one story id` : `\`${command}\` takes no argument \`${positional[0]}\``);
  };
  const epic = (): string | null => {
    const value = flags.get("--epic");
    return typeof value === "string" ? md(value) : null;
  };
  switch (command) {
    case "next": {
      allow("--explain", "--count", "--slots", "--parallel");
      positionals(0);
      const c = flags.get("--count");
      const count = typeof c === "string" ? Number(c) : null;
      if (count !== null && !(Number.isInteger(count) && count > 0)) throw new Error(`\`--count\` must be a whole number above 0, not \`${String(c)}\``);
      const n = flags.get("--parallel");
      const parallel = typeof n === "string" ? parallelWord(n) : null;
      if (parallel !== null && !isParallel(parallel)) throw new Error(parallelRefusal(parallel));
      if (n !== undefined && !flags.has("--slots")) throw new Error("`--parallel` goes with `--slots`");
      return { command, explain: flags.has("--explain"), count, slots: flags.has("--slots"), parallel };
    }
    case "ready":
      allow("--epic");
      positionals(0);
      return { command, epic: epic() };
    case "show":
      allow();
      positionals(1);
      return { command, id: positional[0]! };
    case "graph":
      allow("--epic", "--mermaid");
      positionals(0);
      return { command, epic: epic(), mermaid: flags.has("--mermaid") };
    case "new": {
      allow("--epic", "--priority", "--after", "--part", "--kind", "--audit", "--opportunity", "--reload", "--cloud", "--global", "--skip-retro");
      positionals(1);
      const p = flags.get("--priority");
      const priority = typeof p === "string" ? Number(p) : null;
      if (priority !== null && (!p || !Number.isFinite(priority))) throw new Error(`\`--priority\` must be a number, not \`${String(p)}\``);
      const after = flags.get("--after");
      const part = flags.get("--part");
      const kind = flags.get("--kind");
      const audit = flags.get("--audit");
      if (typeof audit === "string" && !STORY_AUDITS.includes(audit as StoryAudit)) throw new Error(`\`--audit\` must be one of ${STORY_AUDITS.join(", ")}, not \`${audit}\``);
      const opportunity = flags.get("--opportunity");
      return {
        command,
        id: positional[0]!,
        epic: epic(),
        priority,
        after: typeof after === "string" ? after.split(",").map((s) => s.trim()).filter(Boolean) : [],
        part: typeof part === "string" ? part : "",
        kind: typeof kind === "string" && kind.trim() ? kind.trim() : null,
        audit: typeof audit === "string" ? (audit as StoryAudit) : null,
        opportunity: typeof opportunity === "string" ? opportunity : null,
        reload: flags.has("--reload"),
        cloud: flags.has("--cloud"),
        global: flags.has("--global"),
        skipRetro: flags.has("--skip-retro"),
      };
    }
    case "turn-down":
      allow("--reverted");
      if (positional.length !== 2 || !positional[1]!.trim()) throw new Error('`turn-down` takes a story id and a reason: turn-down <id> "<reason>"');
      return { command, id: positional[0]!, reason: positional[1]!.trim(), reverted: flags.has("--reverted") };
    case "refill":
      allow();
      if (positional.length !== 1) throw new Error("`refill` takes one epic name: refill <epic>");
      return { command, epic: md(positional[0]!) };
    case "close-epic":
      allow();
      if (positional.length !== 1) throw new Error('`close-epic` takes one epic name: close-epic <name>');
      return { command, epic: md(positional[0]!) };
    case "refine":
      allow();
      positionals(0);
      return { command };
    case "follow-ups-prune":
      allow("--write");
      positionals(0);
      return { command, write: flags.has("--write") };
    case "migrate":
      allow();
      positionals(0);
      return { command };
    default:
      throw new Error(command ? `no command \`${command}\`` : "no command");
  }
}

const p = (n: number | null): string => (n === null ? "no priority" : `p${n}`);

/** The story's epic as the output names it: its file name, or `lone`. */
const where = (s: Story): string => (s.epic === null ? "lone" : md(s.epic));

function nextLines(backlog: Backlog, explain: boolean): string[] {
  const result = next(backlog, { exclude: inCloud(backlog.root) });
  const open = backlog.stories.some((s) => s.status !== "done");
  const none = !open;
  // With nothing open, `--explain` still lists the epics with no priority, standing ones included.
  if (explain) return explainNext(result).split("\n").map((l, i) => (i === 0 && none && l === "no story is ready" ? "no story is open" : l));
  if (none) return ["no story is open"];
  if (!result.story) return ["no story is ready (`next --explain` says why)"];
  return [`${result.story.id} (${where(result.story)}, ${p(result.story.priority)})`];
}

/** The `next` view of a story the queue takes, as `nextLines` prints it. */
function pickText(pick: QueuePick): string {
  return `${pick.story.id} (${where(pick.story)}, ${p(pick.story.priority)})`;
}

/** A pick's `next --explain` walk, indented under its line. */
const explainLines = (pick: SlotPick): string[] => ("result" in pick && pick.result ? explainNext(pick.result).split("\n").map((l) => `    ${l}`) : []);

/**
 * The stories under way at `root`, as the runner counts them (`underWayNow`): the running runner's lock first, then
 * each story it would carry on, the held ones that wait off a slot, and the ones in the cloud.
 */
function underWayAt(backlog: Backlog): UnderWay {
  const lock = isRunning(backlog.root).running ? (readLock(backlog.root)?.stories ?? []) : [];
  const cloud = new Set(cloudRecords(backlog.root).map((r) => r.id));
  return underWayNow(backlog, lock, (s) => readStoryState(backlog.root, s.id), cloud);
}

/**
 * `next --count` and `next --slots`: with `--slots`, the runner's slots (`parallel` from the flag, else the settings
 * file) and what each holds or would start; then, with `--count N`, the next N stories after those (after the stories
 * under way when there is no `--slots`), each counted as merged before the next.
 */
function queueLines(backlog: Backlog, args: { explain: boolean; count: number | null; slots: boolean; parallel: Parallel | null }): string[] {
  const out: string[] = [];
  const now = underWayAt(backlog);
  // A held story that waits for another to merge takes no slot; it still counts as under way.
  const waiting = new Map(now.waiting.map((w) => [w.story.id, w.by]));
  const heldOff = now.waiting.map((w) => w.story);
  const under = [...now.inSlot, ...heldOff];
  let taken = under;
  if (args.slots) {
    let parallel: number = args.parallel ?? 1;
    let source = "--parallel";
    if (args.parallel === null) {
      const settings = readSettings(settingsPath(backlog.root));
      if (settings === null) source = "default, no settings file";
      else if (typeof settings === "string") source = `default; the settings file does not parse: ${settings}`;
      else {
        parallel = standingOf(settings).parallel;
        source = settings.parallel === null ? "default" : "settings file";
      }
    }
    out.push(`parallel ${parallel} (${source})`);
    const slots = fillSlots(backlog, parallel, now.inSlot, heldOff, inCloud(backlog.root), { stories: now.cloud, heldBy: cloudHeldBy(backlog.root) });
    slots.forEach((slot, i) => {
      const what = slot.kind === "none" ? `free: ${slot.reason}` : slot.kind === "under-way" ? `${pickText(slot)} under way` : `${pickText(slot)} next`;
      out.push(`slot ${i + 1}: ${what}`);
      if (args.explain) out.push(...explainLines(slot));
    });
    for (const story of heldOff) out.push(`off slot: ${pickText({ kind: "under-way", story })} held for ${waiting.get(story.id)}`);
    taken = [...slots.flatMap((s) => (s.kind === "under-way" || s.kind === "story" ? [s.story] : [])), ...heldOff];
    if (slots.some(isRefillPick)) return out;
  } else for (const story of under) out.push(`under way: ${pickText({ kind: "under-way", story })}${waiting.has(story.id) ? `, held off a slot for ${waiting.get(story.id)}` : ""}`);
  if (args.count === null) return out;
  const ahead = queueAhead(backlog, args.count, taken, inCloud(backlog.root));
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
  out.push(r.ready ? "  ready" : `  blocked  ${r.blocks.join("; ")}`);
  const unblocked = unblocks(backlog, s.id);
  if (unblocked.length) out.push(`  unblocks ${unblocked.join(", ")}`);
  let state;
  try {
    state = readStoryState(backlog.root, s.id);
  } catch (e) {
    out.push(`  state    does not parse (${(e as Error).message})`);
  }
  if (state?.phase) out.push(`  phase    ${state.phase}${state.rest ? " (rest)" : ""}${state.phases ? ` of ${state.phases.join(", ")}` : ""}`);
  if (state?.costs?.length) out.push(`  spent    ${new Set(state.costs.map((c) => c.phase)).size} phases`);
  if (state?.stop) out.push(`  ${state.stop.parked ? "parked " : "stopped"}  ${state.stop.reason} (${state.stop.at})`);
  return out;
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
    if (!items.has(key)) items.set(key, { name, priority: backlog.epics.get(name)?.priority ?? null, stories: [], lone: false });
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
    const info = backlog.epics.get(item.name);
    const folder = info?.folder ? `${info.folder}/` : "no epic folder";
    out.push(`epic ${item.name} (${p(item.priority)}, ${folder})`);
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
  const shown = new Set(items.flatMap((i) => i.stories.map((s) => s.id)));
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

function newStory(root: string, backlog: Backlog, args: Extract<BacklogArgs, { command: "new" }>): string[] {
  if (!PLAN_ID.test(args.id)) throw new Error(`\`${args.id}\` is not a story id (lowercase letters, digits, \`-\` and \`_\`)`);
  const file = storyFile(root, args.id);
  if (existsSync(file) || backlog.stories.some((s) => s.id.toLowerCase() === args.id.toLowerCase())) throw new Error(`story \`${args.id}\` exists`);
  if (args.epic !== null) {
    const found = epicFile(root, args.epic);
    if (!found) throw new Error(`no epic \`${args.epic}\` in an epic folder`);
    if (relative(root, found).replace(/\\/g, "/") !== `${EPICS_READY_DIR}/${args.epic}`) throw new Error(`epic \`${args.epic}\` is not ready: a story is a part of a ready epic`);
    checkKind(args, epicKinds(readFileSync(found, "utf8")));
  }
  const known = new Set([...backlog.stories.map((s) => s.id), ...backlog.unparsed]);
  const missing = args.after.filter((id) => !known.has(id));
  if (missing.length) throw new Error(`\`--after\` names no story: ${missing.join(", ")}`);
  const front = { status: "todo", epic: args.epic, priority: args.priority, after: args.after, related: [], size: null, defer_until: null };
  const extra = { ...(args.kind ? { kind: args.kind } : {}), ...(args.audit ? { audit: args.audit } : {}), ...(args.opportunity ? { opportunity: args.opportunity } : {}),
    ...(args.reload ? { reload: true } : {}),
    ...(args.cloud ? { cloud: true } : {}),
    ...(args.global ? { global: true } : {}),
    ...(args.skipRetro ? { skipRetro: true } : {}),
  };
  const story: Story = { ...storyFront({ ...front, ...extra }), id: args.id, body: args.part };
  writeStory(root, story);
  const out = [`wrote ${relative(root, file).replace(/\\/g, "/")} (${args.epic ?? "lone"}, ${p(args.priority)})`];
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
 * Turns down refill story `s`: deletes it and its state file when it is todo and its state has no `takenUp`, and writes no
 * `## Turned down` line, since a refill is only the epic asking for more stories. Refuses one that has started, and one named
 * in another story's `after`.
 */
function turnDownRefill(root: string, backlog: Backlog, s: Story): string[] {
  if (s.status !== "todo" || readStoryState(root, s.id).takenUp !== undefined) throw new Error(`refill ${s.id} has started`);
  const blocked = backlog.stories.filter((x) => x.after.includes(s.id)).map((x) => x.id);
  if (blocked.length) throw new Error(`story \`${s.id}\` is named in \`after\` by ${blocked.join(", ")}`);
  rmSync(storyFile(root, s.id));
  rmSync(storyStateFile(root, s.id), { force: true });
  return [`deleted refill ${s.id}`];
}

/**
 * Turns story `id` down (`backlog.md#turning-down`): deletes a story that has not started, adds its line to its
 * epic's `## Turned down`, and sets its ledger opportunity, if it names one, to `dismissed`. With `reverted`, for a done
 * `auto` story whose merge the user reverted, keeps the story file and sets its kind's tier to `review` in `## Kinds`.
 * A refill story takes `turnDownRefill`. Checks everything before it writes; `ledger` is the ledger page.
 */
function turnDown(root: string, backlog: Backlog, args: Extract<BacklogArgs, { command: "turn-down" }>, ledger: string): string[] {
  const s = backlog.stories.find((x) => x.id === args.id);
  if (!s) throw new Error(backlog.unparsed.includes(args.id) ? `story \`${args.id}\` does not parse` : `no story \`${args.id}\``);
  if (s.kind === REFILL_KIND) return turnDownRefill(root, backlog, s);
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
  const file = epicFile(root, epic);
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
    rmSync(storyFile(root, s.id));
    rmSync(storyStateFile(root, s.id), { force: true });
    out.push(`deleted ${relative(root, storyFile(root, s.id)).replace(/\\/g, "/")}`);
  }
  if (s.opportunity) out.push(`set opportunity ${s.opportunity} to dismissed`);
  return out;
}

/** Closes finished epic `epic` (`closeFinishedEpic`, `backlog.md#finished-epics`); refuses one that is not finished. */
function closeEpic(root: string, backlog: Backlog, epic: string): string[] {
  if (epicFile(root, epic) === null) throw new Error(`no epic \`${epic}\` in an epic folder`);
  if (!finishedEpic(backlog, epic)) throw new Error(`epic \`${epic}\` is not finished: it is not in \`${EPICS_READY_DIR}/\`, is standing, has no story, or has a story not done`);
  const { files, moved } = closeFinishedEpic(root, epic, backlog.today);
  return [moved ? `moved ${epic}'s Decided by agent entries to ${files[0]}` : `${epic} held no Decided by agent entries`, `deleted ${files.at(-1)}`];
}

/** The `follow-ups.md` epic's **Source:** items a story already quotes, one line each, and their count; `write` removes them. */
function followUpsPrune(root: string, backlog: Backlog, write: boolean): string[] {
  const epic = backlog.epics.get(FOLLOW_UPS_EPIC);
  if (!epic?.standing) return [`no standing epic \`${FOLLOW_UPS_EPIC}\` in \`${EPICS_READY_DIR}/\``];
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

/** The `--help` text: this file's header comment. */
const HELP = readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]!.replace(/^\/\*\*\n|^ \* ?/gm, "").trimEnd();

/** Runs one command on the checkout at `root`; returns its lines and exit code. A bad command line or story id exits 2. */
export function run(argv: string[], root = REPO_ROOT): { lines: string[]; code: number } {
  if (argv.includes("--help") || argv.includes("-h")) return { lines: [HELP], code: 0 };
  let args: BacklogArgs;
  try {
    args = parseArgs(argv);
  } catch (e) {
    return { lines: [`backlog: ${(e as Error).message}`, USAGE], code: 2 };
  }
  const backlog = loadBacklog(root);
  try {
    switch (args.command) {
      case "next":
        if (args.slots || args.count !== null) return { lines: queueLines(backlog, args), code: 0 };
        return { lines: nextLines(backlog, args.explain), code: 0 };
      case "ready":
        return { lines: readyLines(backlog, args.epic), code: 0 };
      case "show":
        return { lines: showLines(backlog, args.id), code: 0 };
      case "graph":
        return { lines: graphLines(backlog, args.epic, args.mermaid), code: 0 };
      case "new":
        return { lines: newStory(root, backlog, args), code: 0 };
      case "turn-down":
        return { lines: turnDown(root, backlog, args, join(root, relative(REPO_ROOT, LEDGER_PATH))), code: 0 };
      case "refill": {
        const r = writeRefill(root, args.epic);
        return r.ok ? { lines: [`wrote ${r.id} for ${args.epic} (no priority)`], code: 0 } : { lines: [`backlog: ${r.reason}`], code: 1 };
      }
      case "close-epic":
        return { lines: closeEpic(root, backlog, args.epic), code: 0 };
      case "refine":
        return { lines: refineReport(backlog), code: 0 };
      case "follow-ups-prune":
        return { lines: followUpsPrune(root, backlog, args.write), code: 0 };
      case "migrate": {
        // The store the dry run fills is in memory, and the report is all this command shows of it.
        const { store, lines, code } = migrateDryRun(root);
        store.close();
        return { lines, code };
      }
    }
  } catch (e) {
    return { lines: [`backlog: ${(e as Error).message}`], code: 2 };
  }
}

function main(): void {
  const { lines, code } = run(process.argv.slice(2));
  const write = code ? console.error : console.log;
  for (const line of lines) write(line);
  process.exitCode = code;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
