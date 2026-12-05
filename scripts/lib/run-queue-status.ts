// What `npm run run-queue -- --status` prints before the lock's line (docs/meta/procedures/queues.md): the product
// backlog by top-level item in priority order, each open story's status, phase, stop and blocks, a standing epic's
// refill state, the planner and trial, and the optimization ledger's open opportunities.
import { existsSync, readFileSync } from "node:fs";

import { epicPriority, firstCommit, readiness, readStoryState, type Backlog, type Story } from "./backlog.ts";
import { refillDue } from "./backlog-standing.ts";
import { epicFile, storyFile } from "./plan-paths.ts";
import { LEDGER_PATH, opportunityLines, parseLedger } from "../optimization-ledger.ts";

/** The ledger's open opportunities under an `opportunities:` line, or `opportunities: none`. */
export function opportunitySummary(ledgerFile = LEDGER_PATH): string[] {
  const lines = existsSync(ledgerFile) ? opportunityLines(parseLedger(readFileSync(ledgerFile, "utf8"))) : [];
  return lines.length ? ["opportunities:", ...lines.map((l) => `  ${l}`)] : ["opportunities: none"];
}

type Item = { kind: "epic" | "story"; name: string; priority: number | null; file: string | null; stories: Story[] };

const md = (name: string): string => (name.endsWith(".md") ? name : `${name}.md`);
const p = (n: number | null): string => (n === null ? "no priority" : `p${n}`);

/**
 * The open top-level items: epics holding an open story, standing epics, and lone stories not done, by priority, then
 * the older file, then the name; no priority last.
 */
function openItems(backlog: Backlog): Item[] {
  const items: Item[] = [];
  const epics = new Map<string, Item>();
  for (const s of backlog.stories) {
    if (s.status === "done") continue;
    if (s.epic === null) {
      items.push({ kind: "story", name: s.id, priority: s.priority, file: storyFile(backlog.root, s.id), stories: [s] });
      continue;
    }
    const name = md(s.epic);
    let item = epics.get(name);
    if (!item) {
      const priority = backlog.epics.has(name) ? backlog.epics.get(name)!.priority : epicPriority(backlog.root, name);
      item = { kind: "epic", name, priority, file: epicFile(backlog.root, name), stories: [] };
      epics.set(name, item);
      items.push(item);
    }
    item.stories.push(s);
  }
  for (const [name, info] of backlog.epics) {
    if (!info.standing || epics.has(name)) continue;
    const item: Item = { kind: "epic", name, priority: info.priority, file: epicFile(backlog.root, name), stories: [] };
    epics.set(name, item);
    items.push(item);
  }
  const ages = new Map(items.map((i) => [i, (i.file ? firstCommit(backlog.root, i.file, i.kind === "epic") : null) ?? Infinity]));
  items.sort((a, b) => (a.priority ?? Infinity) - (b.priority ?? Infinity) || ages.get(a)! - ages.get(b)! || a.name.localeCompare(b.name));
  for (const i of items) i.stories.sort((a, b) => (a.priority ?? Infinity) - (b.priority ?? Infinity) || a.id.localeCompare(b.id));
  return items;
}

/**
 * A standing epic's refill state, in the words of `next --explain`: the condition that holds its refill, or that it is
 * due; null for an epic that is not standing, has no priority, or holds a ready story.
 */
function refillState(backlog: Backlog, item: Item): string | null {
  const standing = item.kind === "epic" ? backlog.epics.get(item.name)?.standing : null;
  if (!standing || item.priority === null || item.stories.some((s) => readiness(backlog, s).ready)) return null;
  const due = refillDue(backlog, item.name, standing);
  return due.due ? `0 ready, ${due.awaiting} awaiting review, refill due` : due.reason;
}

/** One open story's line: its status, phase and any stop, then `ready` or its blocks. */
function storyLine(backlog: Backlog, story: Story): string {
  const state = readStoryState(backlog.root, story.id);
  const phase = state.phase ? ` at phase ${state.phase}${state.rest ? " (rest)" : ""}` : "";
  const stop = state.stop ? `, stopped: ${state.stop.reason}` : "";
  const r = readiness(backlog, story);
  return `  ${story.id}: ${story.status}${phase}${stop}; ${r.ready ? "ready" : `blocked ${r.blocks.join("; ")}`}`;
}

/** The trial's note on the planner line: its winner, the stories tried so far when it runs on every story, or pending. */
function trialNote(backlog: Backlog): string {
  const t = backlog.settings?.trial;
  if (!t) return "";
  if (t.status === "done") return `, trial won by ${t.winner}`;
  if (!t.every) return ", trial pending";
  const tried = backlog.stories.flatMap((s) => {
    const r = readStoryState(backlog.root, s.id).trial;
    return r ? [`${s.id}: ${r.winner}`] : [];
  });
  return `, trial on every story (${tried.join(", ") || "none yet"})`;
}

/** What `--status` prints before the lock's line: each top-level item and its open stories, the planner, and the open opportunities. */
export function statusLines(backlog: Backlog, ledgerFile = LEDGER_PATH): string[] {
  const out: string[] = [];
  const items = openItems(backlog);
  if (!items.length) out.push("no open story");
  for (const item of items) {
    const notReady = item.priority === null ? ", not ready yet" : "";
    const standing = item.kind === "epic" && backlog.epics.get(item.name)?.standing ? ", standing" : "";
    const refill = refillState(backlog, item);
    const epicHead = `epic ${item.name} (${p(item.priority)}${standing}): ${item.stories.length} open${refill ? `, ${refill}` : ""}${notReady}`;
    out.push(item.kind === "epic" ? epicHead : `story ${item.name} (${p(item.priority)})${notReady ? `:${notReady.slice(1)}` : ""}`);
    for (const s of item.stories) out.push(storyLine(backlog, s));
  }
  const planner = backlog.settings?.planner;
  out.push(planner ? `planner ${planner.model}/${planner.effort}${trialNote(backlog)}` : "planner: no queue.json");
  return [...out, ...opportunitySummary(ledgerFile)];
}
