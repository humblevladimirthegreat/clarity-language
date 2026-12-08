#!/usr/bin/env node
// Token spend report for this project's Claude Code transcripts (main sessions and their
// subagents/), so a change to agent rules can be checked against earlier numbers.
//
// Run: npm run token-report -- [--since 2026-11-04] [--until 2026-11-07] [--skip <session id>] [--dir <path>]
//   --since / --until  window on each transcript's first timestamp (default: the last 7 days)
//   --skip             leave out a session (for example the one running the report)
//   --dir              transcript folder (default ~/.claude/projects/<slug of this repo's path>)
//   --agent <id | text>  only the subagent transcripts whose id starts with it, whose description
//                      holds it (case-insensitive; the Subagents table lists each description), or whose
//                      agent type is it, with the subagents they started; the table nests those under
//                      their parent with a subtotal, so a conductor's line plus its workers is that
//                      phase's cost. An older agent type reads as its new name (AGENT_RENAMES), so
//                      `--agent worker` takes in the proposal-worker runs too
//   --agent main       only the main transcripts (no subagent), so --calls ranks a session's own calls
//                      and numbers them as --show main:<from>-<to> does (any case: Main, MAIN)
//   --session <ids>    only those sessions (a comma-separated list of id prefixes, such as a full run's
//                      phase sessions from tmp/state/full-runs.jsonl) and their subagents; with --agent,
//                      their matching subagents, or with --agent main their main transcripts only
//   --calls            one line per tool call of the selected transcripts: number, kind, result tokens,
//                      context at that call, cost, carry cost (weighted, and its share of that transcript),
//                      label. Cost is the weighted cost of the API call that issued the tool call; when one
//                      API call issues several tool calls, the first row shows it and the others show ".
//                      A cache expiry shows as one large cost (the whole context written again).
//                      When the listing would print more than 200 rows, it prints each transcript's header
//                      and its 10 costliest rows (by cost plus carry) and saves the full listing to
//                      tmp/logs/token-report-calls.txt, naming the file.
//   --top N            with --calls: per transcript, only the N rows with the largest cost plus carry,
//                      in call order, and a line saying how many rows were left out
//   --gaps <minutes>   every gap between consecutive API calls of the selected transcripts longer than
//                      that many minutes (a number, such as 2 or 0.5): its length, when it began, the
//                      tool call before and after it (number, kind, label clipped to 120 characters),
//                      and the background Bash runs and Agent calls still running in it
//   --show <t>:<from>-<to>  only this section: tool calls <from> to <to> of transcript <t> (a subagent id
//                      prefix, or main for the session given by --session), each with its number, cost,
//                      the assistant text before it and its tool input (each trimmed to about 300
//                      characters), and its result's size; never the result's body
//   --agent / --session without --since search all dates. The Recurring shapes section counts, over every
//   subagent in the window, the scratch scripts written or run and the greps repeated in 3 or more of them
//   (under --agent / --session only the shapes the selected transcripts used).
//   With --session, the Hook fires section follows it: from tmp/state/hook-fires.jsonl (one line per hook
//   deny or nudge; HOOK_FIRE_LOG names another file), the lines of the selected sessions, counted per
//   hook and kind, then the 20 agents with the most fires, each with its hook counts. It is left out
//   when the file is missing or no line matches.
//   The Flags section lists each waste candidate of the selected transcripts with its transcript, tool
//   call numbers and the weighted tokens (cost plus carry) of its costly call, named by one word:
//     rerun          a verify, npm test, build, engine-diff or round-trip command run again with no Edit,
//                    Write or editing Bash between, saying whether the run before failed or passed
//     heavy-in-unit  a full npm run verify (no --changed or --since), a bare npm test or an npm run build
//                    in a worker's transcript
//     big-read       a Read or a cat whose result is over 20k tokens
//     saved-output   a Read with no offset or limit of a file a result named after "Output too large …
//                    saved to"
//     timeout        a Bash result saying the command timed out (or timeout's exit code 124)
//     continuation   an Agent launch whose description or prompt names a continuation
//
// Costs are weighted by relative price: input 1×, cache write 2× (1 h) or 1.25× (5 min), cache
// read 0.1×, output 5×. Token sizes of carried items are estimated at 3.6 characters per token,
// the ratio the baseline below was measured with (the proposal's text says 2.5 for repo text and
// 4 for prose; at 2.5 every carry share reads about 1.4× higher). An item's carry cost is its
// tokens × (2 for the cache write + 0.1 × each later call). Shares are of the window's total.
//
// Baseline (2026-11-04 to 2026-11-06; 28 sessions, 21 subagents, 3,517 calls, ~73M weighted;
// from `agent-token-spend.md`, Problem):
//   cache reads 66% of spend; context beyond the first 80k tokens of each call 32%
//   main sessions start ~46k, peak median ~205k over a median 74 calls; subagents start ~38k
//   exploration ~15% of main-session spend, ~25% of subagent spend; results over 2k tokens
//     are ~55-59% of exploration cost; duplicate reads ~20k tokens
//   saved outputs read whole: 10 times, ~156k tokens
//   proposal reads: 1.3% (orchestrators of subagent runs), 2.7% (single-session runs), 3.0% (subagents)
//   checks: 333 runs, 91 failed (lint ageben 39, test 15, lint forward links 6, lint cheat sheets 6);
//     47 re-runs with no edit, 15 log reads, 20 source greps after a failure; ~2% of spend
//   skill listing ~19.5k characters per context, ~1.8% of spend for the synced part; 0 skills invoked
//   subagents after the 2026-11-05 proposals.md rewrite: median peak ~64k, median cost ~137k
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { agentType, analyse, hookFires, listTranscripts } from "./lib/token-report-parse.ts";
import { cacheGapLines, callLines, carryLines, flagLines, gapLines, hookLines, largestLines, shapeLines, showLines, skillLines, spendLines, subagentLines, sum, totalCost } from "./lib/token-report-sections.ts";
import { tmpPath } from "../src/tmp-paths.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function parseArgs(argv) {
  const day = (d) => d.toISOString().slice(0, 10);
  const opts = {
    since: day(new Date(Date.now() - 7 * 86400e3)),
    until: "9999",
    skip: undefined,
    agent: undefined,
    session: undefined,
    calls: false,
    top: undefined,
    show: undefined,
    gaps: undefined,
    dir: path.join(os.homedir(), ".claude", "projects", root.replace(/[^A-Za-z0-9]/g, "-")),
  };
  let explicitSince = false;
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === "--calls") {
      opts.calls = true;
      continue;
    }
    const key = { "--since": "since", "--until": "until", "--skip": "skip", "--dir": "dir", "--agent": "agent", "--session": "session", "--top": "top", "--show": "show", "--gaps": "gaps" }[flag];
    if (!key || argv[i + 1] === undefined) {
      console.error(`Unknown or incomplete argument: ${flag}\nUsage: npm run token-report -- [--since DATE] [--until DATE] [--skip SESSION] [--dir PATH] [--agent ID_OR_TEXT|main] [--session ID[,ID…]] [--calls [--top N]] [--gaps MINUTES] [--show AGENT|main:FROM-TO]`);
      process.exit(2);
    }
    opts[key] = argv[++i];
    if (key === "since") explicitSince = true;
  }
  if ((opts.agent || opts.session || opts.show) && !explicitSince) opts.since = "";
  if (opts.top !== undefined) {
    opts.top = Number(opts.top);
    if (!Number.isInteger(opts.top) || opts.top < 1) {
      console.error("--top takes a whole number of rows, such as --top 15");
      process.exit(2);
    }
  }
  if (opts.gaps !== undefined) {
    opts.gaps = Number(opts.gaps);
    if (!Number.isFinite(opts.gaps) || opts.gaps < 0) {
      console.error("--gaps takes a number of minutes, such as --gaps 2");
      process.exit(2);
    }
  }
  if (opts.show !== undefined) {
    const m = /^([^:]+):(\d+)-(\d+)$/.exec(opts.show);
    if (!m) {
      console.error("--show takes <agent id prefix | main>:<from>-<to>, such as --show a1b2c3:12-18");
      process.exit(2);
    }
    if (m[1] === "main" && !opts.session) {
      console.error("--show main:… needs --session <id>");
      process.exit(2);
    }
    opts.show = { who: m[1], from: Number(m[2]), to: Number(m[3]) };
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));

// ---------- report ----------

let listed;
try {
  listed = listTranscripts(opts.dir, { since: opts.since ? new Date(opts.since) : null, until: opts.until === "9999" ? null : new Date(opts.until), skip: opts.skip === undefined ? [] : [opts.skip] });
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
const inWindow = listed.map(analyse).filter((x) => x.n > 0);
// --agent main picks the main transcripts, and no subagent.
const mainOnly = opts.agent?.toLowerCase() === "main";
const selected = (x) => {
  if (opts.session && !opts.session.split(",").some((p) => p && x.session.startsWith(p.trim()))) return false;
  if (!opts.agent) return !x.sub || !!opts.session;
  if (mainOnly) return !x.sub;
  const want = opts.agent.toLowerCase();
  return x.sub && (x.id.startsWith(opts.agent) || x.desc.toLowerCase().includes(want) || x.type === agentType(want));
};
// A selected subagent brings the subagents it started (a conductor's workers).
const withDescendants = (picked) => {
  const ids = new Set(picked.filter((x) => x.sub).map((x) => x.id));
  for (let grew = true; grew; ) {
    grew = false;
    for (const x of inWindow) if (x.sub && x.parent && ids.has(x.parent) && !ids.has(x.id)) ids.add(x.id), (grew = true);
  }
  return inWindow.filter((x) => picked.includes(x) || (x.sub && ids.has(x.id)));
};
// --session alone keeps the session and its subagents; --agent keeps only subagents, --agent main only mains.
const all = opts.agent || opts.session ? withDescendants(inWindow.filter(selected)) : inWindow;
const total = totalCost(all);
if (!total) {
  console.log(opts.agent || opts.session ? `No transcript in ${opts.dir} matches${opts.session ? ` --session ${opts.session}` : ""}${opts.agent ? ` --agent ${opts.agent}` : ""}.` : `No API calls in ${opts.dir} between ${opts.since} and ${opts.until}.`);
  process.exit(0);
}
const print = (lines) => {
  for (const line of lines) console.log(line);
};

// --show prints only its own section.
if (opts.show) {
  const { lines, found } = showLines(all, opts.show);
  print(lines);
  process.exit(found ? 0 : 1);
}

const mains = all.filter((x) => !x.sub);
const subs = all.filter((x) => x.sub);

console.log(`Token report ${opts.since || "the start"} → ${opts.until === "9999" ? "now" : opts.until}${opts.session ? `, session ${opts.session}` : ""}${opts.agent ? `, agent ${opts.agent}` : ""}`);
console.log(
  `${mains.length} sessions, ${subs.length} subagents, ${sum(all, (x) => x.n).toLocaleString("en")} API calls, ${(total / 1e6).toFixed(1)}M weighted tokens`,
);

print(spendLines(all));
print(carryLines(all));
print(largestLines(all));
print(flagLines(all));
print(subagentLines(all, { mainOnly }));
print(shapeLines(inWindow, all, { narrowed: !!(opts.agent || opts.session) }));
if (opts.session) {
  print(hookLines(hookFires(process.env.HOOK_FIRE_LOG || tmpPath("state", "hook-fires.jsonl"), opts.session.split(",").map((p) => p.trim()).filter(Boolean)), inWindow));
}
print(skillLines(all));
if (opts.calls) print(callLines(all, { top: opts.top, root }));
print(cacheGapLines(all));
if (opts.gaps !== undefined) print(gapLines(all, opts.gaps));
