/**
 * The runner UI page's live readouts on a slot's card, with no DOM (runner/docs/runner-ui.md#the-runner-ui):
 * from `/api/status`'s `live` entry for the slot's story, the rows `now` (its owner's open call, what it works on and
 * for how long, or between calls the last one and how it ended, its subagent's after `subagent`, or a lock wait in its
 * place), `step` (its owner's last line of text and its age), `last check`, `quiet` (only once it has gone quiet),
 * `context`, `memory`, `lock waits` and `lock held` (the phase's so far, each only when there are any). `cards.ts`
 * draws them.
 */
import type { SlotLiveView } from "../lib/runner-api.ts";
import type { CardRow } from "./card-row.ts";
import { elapsed } from "./times.ts";

type Wait = SlotLiveView["waits"][number];
type Activity = NonNullable<SlotLiveView["activity"]>;
type Last = Activity["last"];

/** `5.6 GB` from kB. */
function gb(kb: number): string {
  return `${(kb / (1024 * 1024)).toFixed(1)} GB`;
}

/** `142k` from tokens. */
function k(tokens: number): string {
  return `${Math.round(tokens / 1000)}k`;
}

/** `4m 10s`-free short duration from ms, as `elapsed` writes one: `<1m`, `12m`, `1h 05m`. */
function span(ms: number, now: Date): string {
  return elapsed(new Date(now.getTime() - ms).toISOString(), now) ?? "<1m";
}

/** A lock wait's title: what it waits behind, each holder's project, checkout, command and time held, or the merge lock's holder pid. */
export function waitTitle(wait: Wait, now: Date): string {
  if (wait.holders.length === 0) return `${wait.lock}: no holder seen`;
  const held = wait.holders.map((h) =>
    h.checkout === null ? `pid ${h.pid}` : `${h.project === null ? "" : `${h.project}: `}${h.checkout} (${h.command ?? "?"})${h.since ? `, held ${elapsed(h.since, now) ?? "?"}` : ""}`,
  );
  return `${wait.checkout ? `${wait.checkout} ` : ""}waits behind ${held.join("; ")}`;
}

/** The age of `since` at `now` for the `now` and `step` rows: seconds under a minute (`40s`), then as `elapsed`; empty with no time. */
function age(since: string | null, now: Date): string {
  if (since === null || Number.isNaN(Date.parse(since))) return "";
  const ms = now.getTime() - Date.parse(since);
  return ms < 60_000 ? `${Math.max(0, Math.floor(ms / 1000))}s` : (elapsed(since, now) ?? "");
}

/** `<word> <age>` with `: <label>` after the word when there is one. */
function withAge(head: string, label: string | null, mark: string, since: string | null, now: Date): string {
  return [`${head}${label ? `: ${label}` : ""}`, mark, age(since, now)].filter(Boolean).join(" ");
}

/** A call's line: an open call as `tests: shape tests of C1 40s`; with none open (`thinking`), the last closed call as `after tests: shape tests of C1 ✓ 12s`, else `thinking 3s`. */
function callText(call: { word: string; since: string | null; label: string | null }, last: Last, now: Date): string {
  if (call.word !== "thinking" || !last) return withAge(call.word, call.label, "", call.since, now);
  return withAge(`after ${last.word}`, last.label, last.passed === null ? "" : last.passed ? "✓" : "✗", last.at, now);
}

/** The `now` row: the first lock wait in place of the activity, else the owner's call (`callText`), a subagent's after `subagent (<type>):`; `—` with no transcript. */
export function nowRow(live: SlotLiveView, now: Date): CardRow {
  const wait = live.waits[0];
  if (wait) {
    const more = live.waits.length > 1 ? ` (+${live.waits.length - 1} more)` : "";
    return ["now", { text: `waiting for the ${wait.lock} ${elapsed(wait.since, now) ?? "?"}${more}`, tone: "warn", title: live.waits.map((w) => waitTitle(w, now)).join("\n") }];
  }
  const a = live.activity;
  if (!a) return ["now", { text: "—", tone: "muted", title: "no transcript found for its session" }];
  const text = a.sub ? `subagent (${a.sub.type}): ${callText(a.sub, a.sub.last, now)}` : callText(a, a.last, now);
  return ["now", { text, ...(a.title ? { title: a.title } : {}) }];
}

/** The `step` row: the owner's last text block on one line (`…` when it has more) and its age, the whole text as its title; `—` muted with none yet. */
export function stepRow(live: SlotLiveView, now: Date): CardRow {
  const step = live.step;
  if (!step) return ["step", { text: "—", tone: "muted", title: "no text from the owner yet" }];
  const lines = step.text.split("\n");
  const first = `${lines[0]!.trim()}${lines.length > 1 ? " …" : ""}`;
  return ["step", { text: [first, age(step.at, now)].filter(Boolean).join(" "), title: step.text }];
}

/** The `last check` row: `scoped verify passed 4m ago`, red when it failed, muted `ended` when its output does not say, a subagent's marked with its type; `none yet` muted. */
export function lastCheckRow(live: SlotLiveView, now: Date): CardRow {
  const c = live.lastCheck;
  if (!c) return ["last check", { text: "none yet", tone: "muted" }];
  const verdict = c.passed === null ? "ended" : c.passed ? "passed" : "failed";
  const text = `${c.word} ${verdict} ${elapsed(c.at, now) ?? "?"} ago${c.agent ? ` (${c.agent})` : ""}`;
  const tone = c.passed === null ? { tone: "muted" as const } : c.passed ? {} : { tone: "bad" as const };
  const title = c.passed === null ? `ended ${c.at}; its output names no pass or fail line` : `ended ${c.at}`;
  return ["last check", { text, ...tone, title }];
}

/** The slot's live rows (see the header), none with no readouts. */
export function liveRows(live: SlotLiveView | undefined, now: Date): CardRow[] {
  if (!live) return [];
  const rows: CardRow[] = [nowRow(live, now), stepRow(live, now), lastCheckRow(live, now)];
  if (live.quietSince) {
    const open = live.activity ? (live.activity.sub ? `subagent (${live.activity.sub.type}): ${live.activity.sub.word}` : live.activity.word) : "none";
    rows.push(["quiet", { text: `quiet for ${elapsed(live.quietSince, now) ?? "?"}`, tone: "warn", title: `no transcript written since ${live.quietSince}; still open: ${open}` }]);
  }
  const c = live.context;
  rows.push(["context", c ? { text: `${k(c.tokens)} / ${k(c.limit)}`, ...(c.warned ? { tone: "warn" as const, title: "the context hook has warned the owner" } : {}) } : { text: "—", tone: "muted" }]);
  const m = live.memory;
  const memoryTitle = (mem: NonNullable<typeof m>): string =>
    `${mem.parts.map((p) => `${p.checkout} ${gb(p.kb)}`).join(", ") || "no process running"}; sampled ${mem.at}, up to 30 seconds old. ` +
    "Under the session transport the owner's own process counts toward main; only the commands it runs count here.";
  rows.push(["memory", m ? { text: gb(m.kb), title: memoryTitle(m) } : { text: "—", tone: "muted", title: "no load sample in the last two minutes" }]);
  const w = live.phaseWaits;
  if (w) {
    const parts = [...(w.heavyMs ? [`heavy lock ${span(w.heavyMs, now)}`] : []), ...(w.testMs ? [`test slot ${span(w.testMs, now)}`] : [])];
    if (parts.length) rows.push(["lock waits", { text: parts.join(", "), title: "this phase's waits so far, from the heavy-run log" }]);
    if (w.heldMs || w.sharedMs) {
      const title = `this phase's time holding the heavy lock so far, over the runs that ended, from the heavy-run log: exclusive ${span(w.heldMs, now)} (builds, full test runs, installs), shared ${span(w.sharedMs, now)} (scoped checks; side by side ones each count)`;
      rows.push(["lock held", { text: span(w.heldMs + w.sharedMs, now), title }]);
    }
  }
  return rows;
}
