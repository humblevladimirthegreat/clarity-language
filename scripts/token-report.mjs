#!/usr/bin/env node
// Token spend report for this project's Claude Code transcripts (main sessions and their
// subagents/), so a change to agent rules can be checked against earlier numbers. Its views and what
// narrows them are in its help; the sections every view shares are below.
//
// The Recurring shapes section counts, over every subagent in the window, the scratch scripts written or run
// and the greps repeated in 3 or more of them (in a narrowed view only the shapes the selected transcripts used).
// In a session or story view, a Shared reads section follows the Subagents table: each file a subagent read that
// its session already had, read by the owner before the Agent call that started the subagent or by an
// earlier-started subagent of the session, with who read it first, the subagents that read it again, their
// calls, result tokens and carry (weighted), the 20 with the most carry and a total (the retro pack prints it
// after File closure). An owner's read after a subagent is not counted: an owner checks what a leaf did.
// In a session or story view, a Cluster growth section follows Shared reads (the retro pack prints it too), so
// CLUSTER_FACTOR (scripts/lib/cluster-size.ts) is set from runs: for each main session (in a story view, each
// phase owner session), one line per cluster span (story, phase, clusters, read, growth, ratio, calls), then
// each session's start and end, then the mean ratio over the spans beside CLUSTER_FACTOR; or "no cluster
// commits". A span runs from the call after the previous span through the cluster's last commit (the
// commit whose message names it, as "<id> C2: …"); a commit naming two clusters ends one span for both. The
// session's start runs through its last git commit or cluster outline call before its first edit. Read
// is the cluster outline tokens of each repo file the span read or edited, once, at the cluster's commit
// (the lines a Read with an offset or limit took); growth is the owner's context at the span's last call
// less that before its first; a subagent's calls are not the owner's context (scripts/lib/token-report-clusters.ts).
// In a session or story view, the Hook fires section comes later: from tmp/state/hook-fires.jsonl (one line
// per hook deny or nudge; HOOK_FIRE_LOG names another file), the lines of the selected sessions, counted
// per hook and kind, then the 20 agents with the most fires, each with its hook counts. It is left out
// when the file is missing or no line matches.
// The Flags section lists each waste candidate of the selected transcripts with its transcript, tool
// call numbers and the weighted tokens (cost plus carry) of its costly call, named by one word:
//   rerun          a verify, npm test, build, engine-diff or round-trip command run again with no Edit,
//                  Write or editing Bash between, saying whether the run before failed or passed
//   heavy-in-unit  a full npm run verify (not a scoped one), a bare npm test or an npm run build
//                  in a worker's transcript
//     big-read       a Read or a cat whose result is over 20k tokens
//     saved-output   a Read with no offset or limit of a file a result named after "Output too large …
//                    saved to"
//     timeout        a Bash result saying the command timed out (or timeout's exit code 124)
//     continuation   an Agent launch whose description or prompt names a continuation
//     edit-fail      an Edit, MultiEdit, Write or NotebookEdit the tool refused, with its reason (unread,
//                    stale, no-match, not-unique, no-change, bad-input, denied, other) and file
//     chain          3 or more turns in a row that each issued only exploration calls with results under 2k
//                    tokens, none using an earlier turn's result (a file name or a 4+ letter word of its
//                    input that no earlier input or user text held, or a line near a line number it
//                    showed); one turn of parallel calls or one script would have done. A command rerun
//                    with only its pipe changed joins either way; a user's message ends the run. Its
//                    weighted tokens are the turns after the first, and it names each turn's first call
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
// Since 2026-12-10 a Bash call is exploration when every part of it reads and it writes no file (a leading
// `( cd …`, `VAR=…`, `timeout` or `git -C` no longer hides a lookup, and the repo's query tools count), where
// before only its first word was tested: about twice as many Bash calls read as exploration as under the
// baseline's rule, so its exploration shares are low next to a report run now.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { git as realGit, gitInput as realGitInput, gitRaw as realGitRaw } from "./lib/git-run.ts";
import { agentType, analyse, hookFiresIn, hookKeys, lastTimestamp, listTranscripts } from "./lib/token-report-parse.ts";
import { sharedReadLines } from "./lib/token-report-closure.ts";
import { cacheGapLines, callLines, carryLines, flagLines, gapLines, hookLines, largestLines, shapeLines, showLines, skillLines, spendLines, subagentLines, sum, totalCost } from "./lib/token-report-sections.ts";
import { CliRefusal, defineCli } from "../src/define-cli.mjs";
import { tmpPath } from "../src/tmp-paths.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
/** A date the window reads: any text `new Date` reads, such as 2026-12-01; empty for no bound. */
const isDate = (value) => value === "" || !Number.isNaN(new Date(value).getTime());
/** The header's note of the API calls no cost counts (no usage, or renamed token fields): `, 3 unpriced`; "" when none. */
const unpricedNote = (n) => (n ? `, ${n} unpriced` : "");
/** A `--show` value: `<agent id prefix | main[:<session id prefix>]>:<from>-<to>`, its parts, or null. */
const showParts = (value) => {
  const m = /^([^:]+)(?::([^:]+))?:(\d+)-(\d+)$/.exec(value);
  return !m || (m[2] !== undefined && m[1] !== "main") ? null : { who: m[1], session: m[2], from: Number(m[3]), to: Number(m[4]) };
};

export const cli = defineCli({
  summary:
    "Token spend report for this project's Claude Code transcripts (main sessions and their subagents), so a\n" +
    "change to agent rules can be checked against earlier numbers: spend by component, carry, the largest\n" +
    "calls, waste flags, subagents, recurring shapes, skills and cache gaps. By default it reads the last 7 days\n" +
    "of this checkout's transcript folder. Costs are weighted by relative price: input 1×, cache write 2× (1 h)\n" +
    "or 1.25× (5 min), cache read 0.1×, output 5×.",
  flags: {
    since: {
      type: "string",
      value: "DATE",
      help: "only transcripts whose first timestamp is on or after DATE (default: 7 days ago; with --agent,\n--session, --show or --story: every date)",
      check: (value) => isDate(value) || "a date such as 2026-12-01",
    },
    until: {
      type: "string",
      value: "DATE",
      help: "only transcripts whose first timestamp is before DATE (default: now)",
      check: (value) => isDate(value) || "a date such as 2026-12-01",
    },
    skip: { type: "string", value: "SESSION", help: "leave out a session (for example the one running the report)" },
    dir: {
      type: "string",
      value: "PATH",
      path: true,
      help: "transcript folder (default ~/.claude/projects/<slug of this repo's path>)",
    },
    agent: {
      type: "string",
      value: "ID_OR_TEXT",
      help:
        "only the subagent transcripts whose id starts with it, whose description holds it (case-insensitive;\n" +
        "the Subagents table lists each description), or whose agent type is it, with the subagents they\n" +
        "started; the table nests those under their parent with a subtotal, so a phase owner's line plus its\n" +
        "leaves and specialists is that phase's cost. An older agent type reads as its new name (AGENT_RENAMES),\n" +
        "so `--agent worker` takes in the proposal-worker runs too.\n" +
        "`--agent main` (any case): only the main transcripts (no subagent), so --calls ranks a session's own\n" +
        "calls and numbers them as --show main:<from>-<to> does",
    },
    session: {
      type: "string",
      value: "IDS",
      help:
        "only those sessions (a comma-separated list of id prefixes, such as a full run's phase sessions from\n" +
        "tmp/state/full-runs.jsonl, or titles: an entry that starts no transcript's name is the newest session\n" +
        "whose title holds it, case aside, its id printed on stderr) and their subagents; with --agent, their\n" +
        "matching subagents, or with --agent main their main transcripts only. Without --dir it searches every\n" +
        "folder of this repo under ~/.claude/projects (the main checkout's, and each run or unit worktree's), and\n" +
        'it prints "warning: no transcript for session <id>" on stderr for an id it finds nowhere. After the\n' +
        "header it prints Dollars and commits: per session (its subagents included, whatever --agent narrows)\n" +
        "its dollars, the cost_usd its run lines recorded, else each API call priced at its model's rates, and\n" +
        "the commits it and its subagents landed on main, each with its lines changed",
    },
    calls: {
      type: "boolean",
      help:
        "one line per tool call of the selected transcripts: number, kind, result tokens, context at that call,\n" +
        "cost, carry cost (weighted, and its share of that transcript), label. Cost is the weighted cost of the\n" +
        'API call that issued the tool call; when one API call issues several, the first row shows it and the\n' +
        'others show ". Over 200 rows, it prints each transcript\'s 10 costliest rows and saves the full listing\n' +
        "to tmp/logs/token-report-calls.txt, naming the file",
    },
    top: {
      type: "string",
      value: "N",
      help:
        "with --calls: per transcript, only the N rows with the largest cost plus carry, in call order, and a\n" +
        "line saying how many were left out; with --meta-reads: the rows per agent type (default 10)",
      check: (value) => (Number.isInteger(Number(value)) && Number(value) >= 1) || "a whole number of rows, such as 15",
    },
    gaps: {
      type: "string",
      value: "MINUTES",
      help:
        "every gap between consecutive API calls of the selected transcripts longer than MINUTES (such as 2 or\n" +
        "0.5): its length, when it began, the tool call before and after it, and the background Bash runs and\n" +
        "Agent calls still running in it. With --story, then each stretch that long in which none of the run's\n" +
        "sessions ran (a hold, the queue, a relaunch), with the sessions before and after it",
      check: (value) => (Number.isFinite(Number(value)) && Number(value) >= 0) || "a number of minutes, such as 2",
    },
    show: {
      type: "string",
      value: "SECTION",
      help:
        "only this section, AGENT:FROM-TO or main[:SESSION]:FROM-TO: tool calls FROM to TO of one transcript\n" +
        "(AGENT a subagent id prefix, or main for the session --session gives), each with its number, cost, the\n" +
        "assistant text before it and its tool input (each trimmed to about 300 characters), and its result's size;\n" +
        "never the result's body. With --story, which has several sessions, main:<session id prefix>:FROM-TO names\n" +
        "one of them",
      check: (value) => showParts(value) !== null || "<agent id prefix | main[:<session id prefix>]>:<from>-<to>, such as a1b2c3:12-18",
    },
    story: {
      type: "string",
      value: "ID",
      help:
        "one story's run, in place of --dir and --session: the sessions its record (or its state file) names\n" +
        "and every session of its lines in the main checkout's tmp/state/full-runs.jsonl, each found in\n" +
        "whichever folder of this repo under ~/.claude/projects holds it (TOKEN_REPORT_PROJECTS names another\n" +
        "projects folder), with their subagents, of any date. Run it from any checkout of the repo. --agent,\n" +
        "--calls, --top and --show narrow it. After its header the report gains Steps (each step's sessions:\n" +
        "dollars, weighted tokens, minutes, exit, model, subagents by type, the step's share of the usage\n" +
        "window) and Phases (minutes, critical path, minutes waiting on the heavy-build lock)",
    },
    retro: {
      type: "boolean",
      help:
        "with --story only: the compact view the retro reads, of the whole story (it ignores --agent, --calls,\n" +
        "--gaps and --show), each capped section keeping its costliest rows: Steps; Phases; Machine stops, when a load sample is late; gaps over 2 minutes;\n" +
        "the 5 costliest transcripts with their 10 costliest calls; Flags; Recurring shapes; Hook fires;\n" +
        "Procedure misses (each meta page section read after its brief left it out); File closure (each read\n" +
        "by a later phase of a file an earlier handoff closed); Shared reads and Cluster growth; each phase\n" +
        "report's Outcome and Inefficient line; and, in an epic, its done stories that skipped their retro.\n" +
        "It aims at 15-25k tokens",
    },
    around: {
      type: "string",
      value: "TIME",
      help:
        "only this view: what ran on the machine around TIME (an ISO time such as 2026-12-13T12:44:55Z; one with\n" +
        "no zone is local), such as a crash, as one time-ordered list: every Bash call of every transcript in\n" +
        "this repo's folders under ~/.claude/projects (main sessions and subagents) that overlaps the window,\n" +
        "with its call number, background task id and when it ended, or that it never did; the heavy lock's runs\n" +
        "(tmp/state/heavy-runs.jsonl), the memory guard's stops and job ends (tmp/state/mem-guard.jsonl), and the\n" +
        "runner's machine-load samples (tmp/state/machine-load.jsonl). Only --minutes, --dir and --skip combine\n" +
        "with it",
      check: (value) => (value !== "" && isDate(value)) || "a time such as 2026-12-13T12:44:55Z",
    },
    minutes: {
      type: "string",
      value: "N",
      help: "with --around: the minutes each side of TIME (default 10)",
      check: (value) => (Number.isFinite(Number(value)) && Number(value) > 0) || "a number of minutes, such as 5",
    },
    "meta-reads": {
      type: "boolean",
      help:
        "only this view (not with --retro, --show or --calls): the meta pages (docs/meta/, .claude/agents/,\n" +
        "AGENTS.md) each agent type read, and what they cost it: per type the share of its weighted cost that\n" +
        "went to meta reads, and its largest pages, each with its calls, result tokens, carry cost and how it\n" +
        "was read (whole, as a range, as sections or as an outline). A main session's type is its role in the\n" +
        "run lines, else session. Without --dir, --session or --story it reads every folder of this repo under\n" +
        "~/.claude/projects, leaving unread each session whose file was last written before --since; there,\n" +
        "--agent needs --since",
    },
  },
  exits: {
    0: ["the report printed", "no transcript matched, and a line says so"],
    1: [
      "--show found no such transcript or calls",
      "the story or the checkout could not be read (not in a git checkout, no such story)",
    ],
    2: [
      "a bad argument (one line on stderr says which)",
      "--retro without --story; --story with --dir or --session; --meta-reads with --retro, --show or --calls",
      "--meta-reads --agent reading every folder with no --since; --show main:… with no --session or --story",
      "--around with a flag other than --minutes, --dir and --skip; --minutes without --around",
    ],
  },
});

/** A refused command line that the spec alone cannot see: its message goes to stderr, and the report exits 2. */
class Refusal extends Error {}
/** The helper ending the run in-process (help printed): the report resolves to its code. */
class Ended extends Error {
  constructor(code) {
    super(`exit ${code}`);
    this.code = code;
  }
}

/** The report's options from the spec's reading of the command line; throws a `Refusal` for flags that do not combine. */
function options(flags) {
  const day = (d) => d.toISOString().slice(0, 10);
  const explicitSince = flags.since !== undefined;
  const explicitDir = flags.dir !== undefined;
  const opts = {
    since: flags.since ?? day(new Date(Date.now() - 7 * 86400e3)),
    until: flags.until ?? "9999",
    skip: flags.skip,
    agent: flags.agent,
    session: flags.session,
    calls: flags.calls,
    top: flags.top === undefined ? undefined : Number(flags.top),
    show: flags.show,
    gaps: flags.gaps === undefined ? undefined : Number(flags.gaps),
    story: flags.story,
    retro: flags.retro,
    metaReads: flags["meta-reads"],
    around: flags.around,
    minutes: flags.minutes === undefined ? 10 : Number(flags.minutes),
    dir: flags.dir ?? path.join(os.homedir(), ".claude", "projects", root.replace(/[^A-Za-z0-9]/g, "-")),
    explicitDir,
  };
  if (flags.minutes !== undefined && !opts.around) throw new Refusal("--minutes needs --around <time>");
  if (opts.around) {
    const others = ["since", "until", "agent", "session", "calls", "top", "gaps", "show", "story", "retro", "meta-reads"].filter((f) => flags[f] !== undefined && flags[f] !== false);
    if (others.length) throw new Refusal(`--around prints only its own view: give it without ${others.map((f) => `--${f}`).join(", ")}`);
  }
  if (opts.retro && !opts.story) throw new Refusal("--retro needs --story <id>");
  if (opts.story && (explicitDir || opts.session)) {
    throw new Refusal("--story finds its own transcripts: give it without --dir and --session");
  }
  if (opts.metaReads && (opts.retro || opts.show || opts.calls)) {
    throw new Refusal("--meta-reads prints only its own view: give it without --retro, --show and --calls");
  }
  // With no folder or session, --meta-reads reads every folder of the repo, and --agent with no --since every date.
  if (opts.metaReads && opts.agent && !explicitSince && !explicitDir && !opts.session) {
    throw new Refusal("--meta-reads --agent reads every folder of the repo: give it --since");
  }
  if ((opts.agent || opts.session || opts.show || opts.story) && !explicitSince) opts.since = "";
  if (opts.show !== undefined) {
    opts.show = showParts(opts.show);
    if (opts.show.who === "main" && !opts.session && !opts.story) {
      throw new Refusal("--show main:… needs --session <id> or --story <id>");
    }
  }
  return opts;
}

/**
 * The report for command line `argv`, written through `io` (default: this process's working directory, environment,
 * stdout and stderr, and the real git: `git` without the newline that ends its stdout, `gitRaw` whole, `gitInput` with stdin); resolves to the exit
 * code. Tests call it in the process instead of spawning the script, with a mocked git.
 */
export async function tokenReport(argv, io = {}) {
  const { cwd = process.cwd(), env = process.env, out = (line) => console.log(line), err = (line) => console.error(line), git = realGit, gitRaw = realGitRaw, gitInput = realGitInput } = io;
  const projects = env.TOKEN_REPORT_PROJECTS;
  let opts;
  try {
    const exit = (code) => {
      throw new Ended(code);
    };
    const { flags } = cli.read(argv, { cwd, env, out: (text) => out(text.trimEnd()), err: (text) => err(text.trimEnd()), exit });
    opts = options(flags);
  } catch (e) {
    if (e instanceof Ended) return e.code;
    if (!(e instanceof Refusal) && !(e instanceof CliRefusal)) throw e;
    err(`token-report: ${e.message} (see --help)`);
    return 2;
  }

  const { checkoutRoot, hookFireLogs, mainCheckoutRoot, phaseLines, readHeavyRuns, readParentWaits, readSharedRuns, repoProjectDirs, resolveStory, sessionGapLines, sessionRoles, stepLines, storyAnalyses, storyReadings, windowTranscripts, worktreeRoots } = await import("./lib/token-report-story.ts");

  // ---------- report ----------

  // --around prints only its own view, from every folder of the repo (or the one --dir names) and the main checkout's logs.
  if (opts.around) {
    const { aroundReport } = await import("./lib/token-report-around.ts");
    const mainRoot = mainCheckoutRoot(cwd, git);
    const dirs = opts.explicitDir ? [opts.dir] : repoProjectDirs(mainRoot, projects);
    for (const line of aroundReport({ at: new Date(opts.around), minutes: opts.minutes, mainRoot, dirs, heavyRuns: readHeavyRuns(mainRoot), skip: opts.skip === undefined ? [] : [opts.skip] })) out(line);
    return 0;
  }

  // --session without --dir reads every folder of the repo (the main checkout's, and each run or unit worktree's, where
  // a phase owner's transcript lies); otherwise, or when none is found, the one folder --dir names.
  function sessionDirs() {
    if (!opts.session || opts.explicitDir) return [opts.dir];
    const dirs = repoProjectDirs(mainCheckoutRoot(cwd, git), projects);
    return dirs.length ? dirs : [opts.dir];
  }

  // A --session entry that starts no transcript's name names a title: it becomes the id of the newest session with that
  // title. An entry neither finds stays as given, and the "no transcript" error names it.
  if (opts.session) {
    const { sessionByTitle } = await import("./lib/token-report-session-cost.ts");
    opts.session = opts.session
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean)
      .map((e) => {
        const hit = sessionByTitle(sessionDirs(), e);
        if (hit) err(`session "${e}": ${hit.session} (${hit.title})`);
        return hit ? hit.session : e;
      })
      .join(",");
  }

  // --story reads its run from the main checkout of the checkout it is run in (and, in a run worktree, that worktree's own
  // records and phase reports, which the fold has not yet carried to main), and its transcripts from every folder of the repo.
  let mainRoot, checkout, run, inWindow, sessionTranscripts;
  let readDirs = [opts.dir];
  try {
    if (opts.story) {
      mainRoot = mainCheckoutRoot(cwd, git);
      checkout = checkoutRoot(cwd, git);
      run = resolveStory(mainRoot, opts.story, projects, checkout);
      inWindow = storyAnalyses(run).filter((x) => x.n > 0);
    } else {
      const window = { since: opts.since ? new Date(opts.since) : null, until: opts.until === "9999" ? null : new Date(opts.until), skip: opts.skip === undefined ? [] : [opts.skip] };
      // --meta-reads names its pages against the main checkout, and with no folder, session or story given it reads
      // every folder of the repo.
      if (opts.metaReads) mainRoot = mainCheckoutRoot(cwd, git);
      const everyFolder = opts.metaReads && !opts.explicitDir && !opts.session;
      const repoDirs = everyFolder ? repoProjectDirs(mainRoot, projects) : [];
      readDirs = repoDirs.length ? repoDirs : sessionDirs();
      // With --session, skip every other session's file before reading it: the repo's folders hold gigabytes of transcripts.
      const prefixes = opts.session ? opts.session.split(",").map((s) => s.trim()).filter(Boolean) : [];
      const others = (dir) => (prefixes.length && fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".jsonl") && !prefixes.some((p) => f.startsWith(p))).map((f) => f.slice(0, -6)) : []);
      const listed = everyFolder ? windowTranscripts(mainRoot, window, projects) : readDirs.flatMap((dir) => listTranscripts(dir, { ...window, skip: [...window.skip, ...others(dir)] }));
      if (opts.session) {
        const unfound = prefixes.filter((p) => !listed.some((x) => x.session.startsWith(p)));
        if (unfound.length) throw new Error(unfound.map((p) => `no transcript for session ${p}`).join("\n"));
        sessionTranscripts = listed.filter((x) => prefixes.some((p) => x.session.startsWith(p)));
      }
      inWindow = listed.map(analyse).filter((x) => x.n > 0);
    }
  } catch (e) {
    // A plain Error names bad input (no transcripts, an unknown story, a bad line): its message, exit 1. A TypeError
    // or any other class is a bug, and propagates with its stack.
    if (!(e instanceof Error) || e.constructor !== Error) throw e;
    err(e.message);
    return 1;
  }
  // A story's hook fires are the main checkout's log, then the run worktree's it is run in (the fold carries that one to
  // main only at the merge); HOOK_FIRE_LOG names one log in their place.
  const hookFireLogList = env.HOOK_FIRE_LOG ? [env.HOOK_FIRE_LOG] : mainRoot ? hookFireLogs(mainRoot, checkout) : [tmpPath("state", "hook-fires.jsonl")];
  // --agent main picks the main transcripts, and no subagent.
  const mainOnly = opts.agent?.toLowerCase() === "main";
  const selected = (x) => {
    if (opts.session && !opts.session.split(",").some((p) => p && x.session.startsWith(p.trim()))) return false;
    if (!opts.agent) return !x.sub || !!opts.session;
    if (mainOnly) return !x.sub;
    const want = opts.agent.toLowerCase();
    return x.sub && (x.id.startsWith(opts.agent) || x.desc.toLowerCase().includes(want) || x.type === agentType(want));
  };
  // A selected subagent brings the subagents it started (a phase owner's leaves).
  const withDescendants = (picked) => {
    const ids = new Set(picked.filter((x) => x.sub).map((x) => x.id));
    for (let grew = true; grew; ) {
      grew = false;
      for (const x of inWindow) if (x.sub && x.parent && ids.has(x.parent) && !ids.has(x.id)) ids.add(x.id), (grew = true);
    }
    return inWindow.filter((x) => picked.includes(x) || (x.sub && ids.has(x.id)));
  };
  // --session alone keeps the session and its subagents; --agent keeps only subagents, --agent main only mains.
  // --retro reports the whole story.
  const all = (opts.agent || opts.session) && !opts.retro ? withDescendants(inWindow.filter(selected)) : inWindow;
  const total = totalCost(all);
  const print = (lines) => {
    for (const line of lines) out(line);
  };
  if (!total) {
    if (opts.story) {
      out(`No transcript of story ${opts.story} matches${opts.agent ? ` --agent ${opts.agent}` : ""}.`);
      if (run.missing.length) out(`No transcript: ${run.missing.join(", ")}`);
    } else {
      // Every folder of the repo is too many paths for one line: name their count and the repo.
      const where = readDirs.length > 1 ? `${readDirs.length} project folders of ${mainRoot ?? root}` : readDirs.join(", ");
      out(opts.agent || opts.session ? `No transcript in ${where} matches${opts.session ? ` --session ${opts.session}` : ""}${opts.agent ? ` --agent ${opts.agent}` : ""}.` : `No API calls in ${where} between ${opts.since} and ${opts.until}.`);
    }
    return 0;
  }

  // --show prints only its own section; main:<session>: picks one session's main transcript.
  if (opts.show && !opts.retro) {
    const from = opts.show.session ? all.filter((x) => x.sub || x.session.startsWith(opts.show.session)) : all;
    const { lines, found } = showLines(from, opts.show);
    print(lines);
    return found ? 0 : 1;
  }

  const mains = all.filter((x) => !x.sub);
  const subs = all.filter((x) => x.sub);
  const storySessions = run ? hookKeys(run) : [];

  out(
    opts.story
      ? `Token report for story ${opts.story}${run.epic ? ` (epic ${run.epic})` : ""}${opts.retro ? ", retro view" : ""}${opts.agent && !opts.retro ? `, agent ${opts.agent}` : ""}`
      : `Token report ${opts.since || "the start"} → ${opts.until === "9999" ? "now" : opts.until}${opts.session ? `, session ${opts.session}` : ""}${opts.agent ? `, agent ${opts.agent}` : ""}`,
  );
  out(
    `${mains.length} sessions, ${subs.length} subagents, ${sum(all, (x) => x.n).toLocaleString("en")} API calls, ${(total / 1e6).toFixed(1)}M weighted tokens${unpricedNote(sum(all, (x) => x.unpriced))}`,
  );

  // --session: each session's dollars and the commits it landed on main. Loaded here, not at the top: no other view needs it.
  if (sessionTranscripts?.length) {
    const { allRunLines, mainCommits, sessionCostLines, sessionCosts } = await import("./lib/token-report-session-cost.ts");
    const checkout = mainCheckoutRoot(cwd, git);
    const since = new Date(sessionTranscripts.map((t) => t.start).sort()[0]);
    // A commit authored after the sessions' last line is none of theirs; a minute over covers git's whole seconds.
    const last = sessionTranscripts.map((t) => lastTimestamp(t.lines)).sort().at(-1);
    const commits = mainCommits(checkout, since, { until: last ? new Date(Date.parse(last) + 60_000) : null, run: gitRaw, runInput: gitInput });
    print(sessionCostLines(sessionCosts(sessionTranscripts, allRunLines(checkout), commits ?? []), commits === null));
  }

  // --meta-reads prints only its own view. A subagent's type is its agent type; a main session's is its role in the
  // story's run, else in the main checkout's run lines, else `session`: a session no run line names is one a user ran.
  if (opts.metaReads) {
    const roles = sessionRoles(mainRoot, worktreeRoots(mainRoot, git));
    const storyRole = (id) => run?.sessions.find((s) => s.id === id)?.role;
    const typeOf = (x) => (x.sub ? x.type || "unknown" : (storyRole(x.session) ?? roles.get(x.session) ?? "session"));
    // Loaded here, not at the top: no other view needs it. It resolves a `procedure` call's page with
    // scripts/procedure.ts.
    const { metaReadLines } = await import("./lib/token-report-meta-reads.ts");
    print(metaReadLines(all, { typeOf, mainRoot, top: opts.top }));
    return 0;
  }

  if (opts.retro) {
    // Loaded here, not at the top: no other view needs it.
    const { retroLines, skippedStories } = await import("./lib/token-report-retro.ts");
    const { machineLoadLog, readSamples } = await import("./lib/machine-load.ts");
    print(
      retroLines({
        run,
        analyses: inWindow,
        readings: storyReadings(mainRoot),
        heavyRuns: readHeavyRuns(mainRoot),
        parentWaits: readParentWaits(mainRoot),
        sharedRuns: readSharedRuns(mainRoot),
        samples: readSamples(machineLoadLog(mainRoot)),
        fires: hookFiresIn(hookFireLogList, storySessions),
        skipped: skippedStories(mainRoot, run),
        root,
        mainRoot,
        git: gitRaw,
      }),
    );
    return 0;
  }

  if (opts.story) {
    print(["", ...stepLines(run, inWindow, storyReadings(mainRoot)), "", ...phaseLines(run, inWindow, readHeavyRuns(mainRoot), readParentWaits(mainRoot), readSharedRuns(mainRoot))]);
  }
  print(spendLines(all));
  print(carryLines(all));
  print(largestLines(all));
  print(flagLines(all));
  print(subagentLines(all, { mainOnly }));
  if (opts.session || opts.story) {
    const checkout = mainRoot ?? mainCheckoutRoot(cwd, git);
    print(sharedReadLines(all, checkout));
    // Loaded here, not at the top: no other view needs it.
    const { clusterGrowthLines, gitTextAt, sessionGrowthSessions, storyGrowthSessions } = await import("./lib/token-report-clusters.ts");
    const growth = opts.story ? storyGrowthSessions(run, all) : sessionGrowthSessions(all);
    print(clusterGrowthLines(growth, gitTextAt(checkout, growth, gitRaw), checkout));
  }
  print(shapeLines(inWindow, all, { narrowed: !!(opts.agent || opts.session) }));
  if (opts.session) {
    print(hookLines(hookFiresIn(hookFireLogList, opts.session.split(",").map((p) => p.trim()).filter(Boolean)), inWindow));
  } else if (opts.story) {
    print(hookLines(hookFiresIn(hookFireLogList, storySessions), inWindow));
  }
  print(skillLines(all));
  if (opts.calls) print(callLines(all, { top: opts.top, root }));
  print(cacheGapLines(all));
  if (opts.gaps !== undefined) print([...gapLines(all, opts.gaps), ...(opts.story ? sessionGapLines(run, inWindow, opts.gaps) : [])]);
  return 0;
}

// Run as a script. A story's run is read from the backlog store, and plain node cannot load the store's modules (their
// imports name `.js` files that are `.ts` on disk). So tsx's loader is registered first, after the imports above that
// node loads itself, and the report imports each later module through it: the script runs the same under `node` and
// under `tsx`, and every module is loaded once, so the views share one store. A test runs under tsx already.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  cli.parse(process.argv.slice(2));
  const { register } = await import("tsx/esm/api");
  register();
  process.exit(await tokenReport(process.argv.slice(2)));
}
