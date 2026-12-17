// `token-report --around <time>`: what ran on the machine around one moment, such as a crash, in one time-ordered list.
// It reads every transcript of the repo's project folders (main sessions and subagents alike) for their Bash calls, the
// heavy lock's runs (`tmp/state/heavy-runs.jsonl`), each checkout's memory guard log (`tmp/logs/mem-guard.log`) and the
// runner's machine-load samples (`tmp/state/machine-load.jsonl`). A call or run that overlaps the window is listed at its
// start, so a background `npm test` started before the window, or a call the crash cut off, shows too.
import fs from "node:fs";
import path from "node:path";

import { duration } from "./machine-load-report.ts";
import { loadStatusLine, machineLoadLog, readSamples, type LoadSample } from "./machine-load.ts";
import { listTranscripts, resultText, type Transcript } from "./token-report-parse.ts";
import type { HeavyRun } from "./token-report-story.ts";

/** How long before the window a call may have started and still be listed, when it had not ended by the window's start. */
export const LOOKBACK_MS = 60 * 60_000;

/** Characters of a command a line shows. */
const COMMAND_CHARS = 100;

/** One line of the list: its time (ms since the epoch), its kind's word, and the rest of the line. */
export type AroundEvent = { at: number; kind: "bash" | "heavy" | "guard" | "load"; text: string };

/** The window: `from` and `to` in ms since the epoch, inclusive. */
export type Window = { from: number; to: number };

/** A heavy run's checkout as a line names it: `main` for the main checkout, else its folder's name. */
const checkoutName = (mainRoot: string, checkout: string): string =>
  path.resolve(checkout) === path.resolve(mainRoot) ? "main" : path.basename(checkout);

/** A command on one line, clipped to `COMMAND_CHARS`. */
const clip = (command: string): string => {
  const one = command.replace(/\s+/g, " ").trim();
  return one.length > COMMAND_CHARS ? `${one.slice(0, COMMAND_CHARS)}…` : one;
};

/** A transcript as a line names it: the session's first 8 characters, then a subagent's id prefix and description. */
export const whoOf = (t: Pick<Transcript, "session" | "sub" | "id" | "desc" | "type">): string =>
  t.sub ? `${t.session.slice(0, 8)}/${t.id.slice(0, 8)} ${(t.desc || t.type || "subagent").slice(0, 40)}` : `${t.session.slice(0, 8)} main`;

/** A Bash call of a transcript: its number (as `--show` counts tool calls), start, end when known, and how it ended. */
export type BashCall = { n: number; tool: string; at: number; end?: number; command: string; bg: boolean; task?: string; error?: boolean; result: boolean };

/**
 * The Bash calls of transcript lines `lines`, numbered as `analyse` numbers tool calls (each tool_use id once, in
 * order). A foreground call ends at its result; a background call at its task notification, and its result names
 * its task.
 */
export function bashCalls(lines: string[]): BashCall[] {
  const calls = new Map<string, BashCall>();
  let n = 0;
  for (const l of lines) {
    const o = JSON.parse(l);
    const at = o.timestamp ? Date.parse(o.timestamp) : NaN;
    if (l.includes("<task-notification>") && !Number.isNaN(at)) {
      for (const m of l.matchAll(/<tool-use-id>(\w+)<\/tool-use-id>/g)) {
        const call = calls.get(m[1]!);
        if (call?.bg && call.end === undefined) call.end = at;
      }
    }
    const content = o.message?.content;
    if (!Array.isArray(content)) continue;
    for (const c of content) {
      if (o.type === "assistant" && c.type === "tool_use") {
        // A tool_use can repeat on later lines of the same message: one call per id.
        if (calls.has(c.id)) continue;
        n++;
        if (c.name !== "Bash" || Number.isNaN(at)) {
          calls.set(c.id, { n, tool: c.id, at, command: "", bg: false, result: false });
          continue;
        }
        calls.set(c.id, { n, tool: c.id, at, command: String(c.input?.command ?? ""), bg: c.input?.run_in_background === true, result: false });
      } else if (o.type === "user" && c.type === "tool_result") {
        const call = calls.get(c.tool_use_id);
        if (!call?.command) continue;
        call.result = true;
        if (c.is_error === true) call.error = true;
        if (call.bg) call.task = o.toolUseResult?.backgroundTaskId ?? /running in background with ID: (\w+)/.exec(resultText(c))?.[1];
        else if (!Number.isNaN(at)) call.end ??= at;
      }
    }
  }
  return [...calls.values()].filter((c) => c.command);
}

/** A time as a line shows it: `HH:MM:SS` (UTC), with the month and day before it when the window spans two dates. */
const clock = (ms: number, dated: boolean): string => {
  const iso = new Date(ms).toISOString();
  return dated ? `${iso.slice(5, 10)} ${iso.slice(11, 19)}` : iso.slice(11, 19);
};

/** The Bash calls of `transcripts` that overlap the window, one event each at its start. A call copied into a fork's transcript is listed once, under the shallowest transcript. */
export function bashEvents(transcripts: Transcript[], w: Window, dated: boolean): AroundEvent[] {
  const seen = new Set<string>();
  const out: AroundEvent[] = [];
  for (const t of [...transcripts].sort((a, b) => a.depth - b.depth)) {
    for (const c of bashCalls(t.lines)) {
      if (seen.has(c.tool)) continue;
      seen.add(c.tool);
      if (c.at > w.to || c.at < w.from - LOOKBACK_MS || (c.end !== undefined && c.end < w.from)) continue;
      const ended = c.end === undefined ? undefined : `→ ${clock(c.end, dated)}${c.error ? " error" : ""}`;
      const status = c.bg ? `bg ${c.task ?? "?"} ${ended ?? "no end notice"}` : (ended ?? (c.result ? "result, no time" : "no result"));
      out.push({ at: c.at, kind: "bash", text: `${whoOf(t)} #${c.n}  ${status}  ${clip(c.command)}` });
    }
  }
  return out;
}

/** The heavy-lock runs that overlap the window: one event at its start and one at its end, each when in the window; a run spanning the whole window shows its start. */
export function heavyEvents(runs: HeavyRun[], mainRoot: string, w: Window): AroundEvent[] {
  const out: AroundEvent[] = [];
  for (const r of runs) {
    const asked = Date.parse(r.asked);
    const started = asked + r.waitedMs;
    const ended = started + r.ranMs;
    if (asked > w.to || ended < w.from) continue;
    const what = `${checkoutName(mainRoot, r.checkout)}  ${clip(r.command)}`;
    const startNote = [`slots ${r.slotsHeld}/${r.slots}`, r.waitedMs >= 1000 ? `waited ${duration(r.waitedMs)}` : "", r.availableMb === undefined ? "" : `${(r.availableMb / 1024).toFixed(1)} GB free`].filter(Boolean).join(", ");
    if (started <= w.to) out.push({ at: started, kind: "heavy", text: `started  ${what}  (${startNote})` });
    if (ended <= w.to) out.push({ at: ended, kind: "heavy", text: `ended    ${what}  exit ${r.exit} after ${duration(r.ranMs)}` });
  }
  return out;
}

/** The entries of memory guard log `text` (of checkout `name`) in the window: an entry starts at a line that starts with an ISO time; a stop report's lines follow it, and its command lines are kept. */
export function guardEvents(text: string, name: string, w: Window): AroundEvent[] {
  const out: AroundEvent[] = [];
  let entry: { at: number; lines: string[] } | null = null;
  const close = () => {
    if (!entry || entry.at < w.from || entry.at > w.to) return;
    const [first = "", ...rest] = entry.lines;
    const commands = rest.filter((l) => l.startsWith("mem-guard:   ")).map((l) => `\n      ${l.slice("mem-guard:   ".length)}`);
    out.push({ at: entry.at, kind: "guard", text: `${name}  ${first.replace(/^mem-guard: /, "")}${commands.join("")}` });
  };
  for (const line of text.split("\n")) {
    const m = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z) ?(.*)$/.exec(line);
    if (m) {
      close();
      entry = { at: Date.parse(m[1]!), lines: m[2] ? [m[2]] : [] };
    } else if (entry && line) entry.lines.push(line);
  }
  close();
  return out;
}

/** The machine-load samples in the window, each with the slots held and the checkout holding the most memory. */
export function loadEvents(samples: LoadSample[], w: Window): AroundEvent[] {
  return samples
    .filter((s) => Date.parse(s.t) >= w.from && Date.parse(s.t) <= w.to)
    .map((s) => {
      const top = Object.entries(s.checkoutKb ?? {}).sort((a, b) => b[1] - a[1])[0];
      const extra = [s.slotsHeld === null ? "" : `slots ${s.slotsHeld}`, top ? `most ${top[0]} ${(top[1] / (1024 * 1024)).toFixed(1)} GB` : ""].filter(Boolean).join(", ");
      return { at: Date.parse(s.t), kind: "load" as const, text: `${loadStatusLine(s)}${extra ? `; ${extra}` : ""}` };
    });
}

/** The list's lines: a header, then every event in time order, each `<time>  <kind>  <text>`. */
export function aroundLines(at: Date, minutes: number, events: AroundEvent[], read: { sessions: number; transcripts: number; guardLogs: number; samples: boolean }): string[] {
  const w = { from: at.getTime() - minutes * 60_000, to: at.getTime() + minutes * 60_000 };
  const dated = new Date(w.from).toISOString().slice(0, 10) !== new Date(w.to).toISOString().slice(0, 10);
  const sorted = [...events].sort((a, b) => a.at - b.at || a.kind.localeCompare(b.kind));
  return [
    `What ran around ${at.toISOString()}, ${minutes} minutes each side (times UTC)`,
    `Read ${read.sessions} sessions (${read.transcripts} transcripts), the heavy-run log, ${read.guardLogs} memory guard logs and ${read.samples ? "the machine-load samples" : "no machine-load samples"}.`,
    "A call or run listed before the window's start was still running in it. `#N` is the call's number for --show <agent|main>:N-N --session <session>; a call with no result, or a background run with no end notice, was cut off.",
    "",
    ...(sorted.length ? sorted.map((e) => `${clock(e.at, dated)}  ${e.kind.padEnd(5)}  ${e.text}`) : ["Nothing ran in the window."]),
  ];
}

/**
 * The transcripts in `dirs` that may hold a call overlapping the window: a session (with its subagents) is read only
 * when its file or one of its subagents' was written after the lookback before the window began, and it started before
 * the window ended.
 */
export function aroundTranscripts(dirs: string[], w: Window, skip: string[] = []): Transcript[] {
  const since = w.from - LOOKBACK_MS;
  const lastWrite = (dir: string, session: string): number => {
    const subDir = path.join(dir, session, "subagents");
    const subs = fs.existsSync(subDir) ? fs.readdirSync(subDir).filter((f) => f.endsWith(".jsonl")).map((f) => fs.statSync(path.join(subDir, f)).mtimeMs) : [];
    return Math.max(fs.statSync(path.join(dir, `${session}.jsonl`)).mtimeMs, ...subs);
  };
  return dirs.flatMap((dir) => {
    const sessions = fs.readdirSync(dir).filter((f) => f.endsWith(".jsonl")).map((f) => f.slice(0, -6));
    const stale = sessions.filter((s) => lastWrite(dir, s) < since);
    return listTranscripts(dir, { since: null, until: new Date(w.to + 1), skip: [...skip, ...stale] });
  });
}

/** The whole `--around` view: the transcripts of `dirs`, the heavy runs and samples of `mainRoot`, and the memory guard log of each checkout in `roots`. */
export function aroundReport(o: { at: Date; minutes: number; mainRoot: string; roots: string[]; dirs: string[]; heavyRuns: HeavyRun[]; skip?: string[] }): string[] {
  const w = { from: o.at.getTime() - o.minutes * 60_000, to: o.at.getTime() + o.minutes * 60_000 };
  const dated = new Date(w.from).toISOString().slice(0, 10) !== new Date(w.to).toISOString().slice(0, 10);
  const transcripts = aroundTranscripts(o.dirs, w, o.skip);
  const guardLogs = o.roots.map((r) => ({ name: checkoutName(o.mainRoot, r), file: path.join(r, "tmp", "logs", "mem-guard.log") })).filter((g) => fs.existsSync(g.file));
  const samplesFile = machineLoadLog(o.mainRoot);
  const events = [
    ...bashEvents(transcripts, w, dated),
    ...heavyEvents(o.heavyRuns, o.mainRoot, w),
    ...guardLogs.flatMap((g) => guardEvents(fs.readFileSync(g.file, "utf8"), g.name, w)),
    ...loadEvents(readSamples(samplesFile, new Date(w.from)), w),
  ];
  const sessions = new Set(transcripts.map((t) => t.session)).size;
  return aroundLines(o.at, o.minutes, events, { sessions, transcripts: transcripts.length, guardLogs: guardLogs.length, samples: fs.existsSync(samplesFile) });
}
