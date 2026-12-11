#!/usr/bin/env node
// Token spend report for this project's Claude Code transcripts (main sessions and their
// subagents/), so a change to agent rules can be checked against earlier numbers.
//
// Run: npm run token-report -- [--since 2026-11-04] [--until 2026-11-07] [--skip <session id>] [--dir <path>]
//      npm run token-report -- --story <id> [--retro]
//      npm run token-report -- --meta-reads [--since 2026-11-04] [--top N]
//      npm run token-report -- --help (or -h)   print this header and exit 0
//   --since / --until  window on each transcript's first timestamp (default: the last 7 days)
//   --skip             leave out a session (for example the one running the report)
//   --dir              transcript folder (default ~/.claude/projects/<slug of this repo's path>)
//   --agent <id | text>  only the subagent transcripts whose id starts with it, whose description
//                      holds it (case-insensitive; the Subagents table lists each description), or whose
//                      agent type is it, with the subagents they started; the table nests those under
//                      their parent with a subtotal, so a phase owner's line plus its leaves and specialists is
//                      that phase's cost. An older agent type reads as its new name (AGENT_RENAMES), so
//                      `--agent worker` takes in the proposal-worker runs too
//   --agent main       only the main transcripts (no subagent), so --calls ranks a session's own calls
//                      and numbers them as --show main:<from>-<to> does (any case: Main, MAIN)
//   --session <ids>    only those sessions (a comma-separated list of id prefixes, such as a full run's
//                      phase sessions from tmp/state/full-runs.jsonl, or titles: an entry that starts no
//                      transcript's name is the newest session whose title holds it, case aside, its id printed
//                      on stderr) and their subagents; with --agent,
//                      their matching subagents, or with --agent main their main transcripts only. Without
//                      --dir it searches every folder of this repo under ~/.claude/projects (the main
//                      checkout's, and each run or unit worktree's, where a phase owner's transcript lies), and
//                      it prints "warning: no transcript for session <id>" on stderr for an id it finds nowhere.
//                      After the header it prints Dollars and commits: per session (its subagents included,
//                      whatever --agent narrows) its dollars, the cost_usd its run lines recorded, else each API
//                      call priced at its model's rates (INPUT_USD_PER_TOKEN; cache reads and 1 h and 5 min cache
//                      writes at their own rates), and the commits it and its subagents landed on main (author
//                      date inside a git commit call, subject named in its command), each with its lines changed
//                      (scripts/lib/token-report-session-cost.ts)
//   --calls            one line per tool call of the selected transcripts: number, kind, result tokens,
//                      context at that call, cost, carry cost (weighted, and its share of that transcript),
//                      label. Cost is the weighted cost of the API call that issued the tool call; when one
//                      API call issues several tool calls, the first row shows it and the others show ".
//                      A cache expiry shows as one large cost (the whole context written again).
//                      When the listing would print more than 200 rows, it prints each transcript's header
//                      and its 10 costliest rows (by cost plus carry) and saves the full listing to
//                      tmp/logs/token-report-calls.txt, naming the file.
//   --top N            with --calls: per transcript, only the N rows with the largest cost plus carry,
//                      in call order, and a line saying how many rows were left out; with --meta-reads:
//                      the rows per agent type
//   --gaps <minutes>   every gap between consecutive API calls of the selected transcripts longer than
//                      that many minutes (a number, such as 2 or 0.5): its length, when it began, the
//                      tool call before and after it (number, kind, label clipped to 120 characters),
//                      and the background Bash runs and Agent calls still running in it. With --story,
//                      then each stretch that long in which none of the run's sessions ran (a hold, the
//                      queue, a relaunch: in no transcript), with the sessions before and after it
//   --show <t>:<from>-<to>  only this section: tool calls <from> to <to> of transcript <t> (a subagent id
//                      prefix, or main for the session given by --session), each with its number, cost,
//                      the assistant text before it and its tool input (each trimmed to about 300
//                      characters), and its result's size; never the result's body. With --story, which
//                      has several sessions, main:<session id prefix>:<from>-<to> names one of them
//   --story <id>       one story's run, in place of --dir and --session: the sessions its record,
//                      or the state file of a story that still has one, names and every session of its lines in the main
//                      checkout's tmp/state/full-runs.jsonl (and docs/plans/run-state/<id>/full-runs.jsonl),
//                      each found in whichever folder of this repo under ~/.claude/projects holds it (the
//                      main checkout's, and any run or unit worktree's; TOKEN_REPORT_PROJECTS names another
//                      projects folder), with their subagents, of any date. Run it from any checkout of the
//                      repo. --agent, --calls, --top and --show narrow it as they narrow a folder. The
//                      report gains, after its header:
//                        Steps   each step of the state's spent and each session in it: dollars (beside the
//                                cost_usd full-runs.jsonl recorded), weighted tokens, minutes, exit, model,
//                                tag, and under a phase owner its subagents by type with their dollars, and
//                                the step's share of the usage window
//                                where tmp/state/rate-limits.jsonl brackets it; then the sessions whose
//                                transcript was found nowhere
//                        Phases  each phase's minutes, its critical path (the phase owner's own minutes plus
//                                its slowest subagent's) and its minutes waiting on the heavy-build lock
//                                (tmp/state/heavy-runs.jsonl)
//                      and the Hook fires section over its sessions, from the main checkout's log
//   --retro            with --story only: the compact view the retro reads, of the whole story (it ignores
//                      --agent, --calls, --gaps and --show), each capped section keeping its costliest rows
//                      and ending "… N more left out": Steps; Phases; gaps over 2 minutes (the 30 longest),
//                      then those between the run's sessions;
//                      the 5 costliest transcripts, each with its 10 costliest calls in --calls row format;
//                      Flags (the 40 costliest); Recurring shapes (15); Hook fires (20 hook and kind rows);
//                      Procedure misses (the 20 largest): each section of a meta page that a transcript pulled
//                      by id (npm run procedure -- PAGE#ID) or read from the page's file (a Read, sed -n or
//                      cat) after its brief or a procedure call for tasks left it out, with the transcript,
//                      the call's number, the page and id, the section's size, how it was read and what left
//                      it out, or one line saying there is none;
//                      File closure: each read (a Read, sed -n, cat, head or tail) by a later phase of a
//                      file an earlier phase's handoff listed as closed, with its phase, calls and result
//                      tokens (scripts/lib/token-report-closure.ts); Shared reads and Cluster growth (below);
//                      each phase report's Outcome and Inefficient line; and, for a story in an epic, the
//                      epic's done stories that skipped their retro since its last recorded one, each with
//                      its dollars, minutes, phases and Flags count. It aims at 15-25k tokens
//   --meta-reads       only this view (not with --retro, --show or --calls): the meta pages each agent type
//                      read, and what they cost it. A meta page is a file under docs/meta/ or .claude/agents/,
//                      or AGENTS.md. A read is one of three kinds: a Read of the whole page, a Read of a range
//                      of it (an offset or a limit), or a Bash call that prints it; a Bash call's result tokens
//                      are split among the pages it prints. Per agent type it prints the share of the type's
//                      weighted cost that went to meta reads (their carry cost over the type's weighted cost)
//                      and the type's largest pages, each with its calls, its result tokens, its carry cost
//                      and how it was read: whole, as a range, as sections (an `npm run procedure` call with
//                      tasks or ids, counted for each page it names) or as an outline (`npm run outline`, or
//                      `npm run procedure -- PAGE`, which prints the page's task table); a `procedure` call
//                      with --edits or --runs names no page and is not counted. --top N sets the rows per
//                      type (default 10). A subagent's type is its agent type, or unknown when its transcript names none. A
//                      main session's type is its role in the main checkout's tmp/state/full-runs.jsonl (a
//                      phase line reads as phase-owner; with --story, its role in the story's run), or session
//                      when no run line names it: a session a user ran. Without --dir, --session or --story
//                      it reads every folder of this repo under ~/.claude/projects (the main checkout's, and
//                      each run or unit worktree's; TOKEN_REPORT_PROJECTS names another projects folder),
//                      leaving unread each session whose file was last written before --since. --agent and
//                      --session narrow it as they narrow any other view; reading every folder, --agent
//                      needs --since
//   --agent / --session / --story without --since search all dates. The Recurring shapes section counts,
//   over every subagent in the window, the scratch scripts written or run and the greps repeated in 3 or
//   more of them (under --agent / --session only the shapes the selected transcripts used).
//   With --session or --story, a Shared reads section follows the Subagents table: each file a subagent read that
//   its session already had, read by the owner before the Agent call that started the subagent or by an
//   earlier-started subagent of the session, with who read it first, the subagents that read it again, their
//   calls, result tokens and carry (weighted), the 20 with the most carry and a total (the retro pack prints it
//   after File closure). An owner's read after a subagent is not counted: an owner checks what a leaf did.
//   With --session or --story, a Cluster growth section follows Shared reads (the retro pack prints it too), so
//   CLUSTER_FACTOR (scripts/lib/cluster-size.ts) is set from runs: for each main session (with --story, each
//   phase owner session), one line per cluster span (story, phase, clusters, read, growth, ratio, calls), then
//   each session's start and end, then the mean ratio over the spans beside CLUSTER_FACTOR; or "no cluster
//   commits". A span runs from the call after the previous span through the cluster's last commit (the
//   commit whose message names it, as "<id> C2: …"); a commit naming two clusters ends one span for both. The
//   session's start runs through its last git commit or outline --cluster call before its first edit. Read
//   is the outline --cluster tokens of each repo file the span read or edited, once, at the cluster's commit
//   (the lines a Read with an offset or limit took); growth is the owner's context at the span's last call
//   less that before its first; a subagent's calls are not the owner's context (scripts/lib/token-report-clusters.ts).
//   With --session or --story, the Hook fires section comes later: from tmp/state/hook-fires.jsonl (one line
//   per hook deny or nudge; HOOK_FIRE_LOG names another file), the lines of the selected sessions, counted
//   per hook and kind, then the 20 agents with the most fires, each with its hook counts. It is left out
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

import { agentType, analyse, hookFires, lastTimestamp, listTranscripts } from "./lib/token-report-parse.ts";
import { sharedReadLines } from "./lib/token-report-closure.ts";
import { cacheGapLines, callLines, carryLines, flagLines, gapLines, hookLines, largestLines, shapeLines, showLines, skillLines, spendLines, subagentLines, sum, totalCost } from "./lib/token-report-sections.ts";
import { tmpPath } from "../src/tmp-paths.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const USAGE =
  "Usage: npm run token-report -- [--since DATE] [--until DATE] [--skip SESSION] [--dir PATH | --session ID[,ID…] | --story ID [--retro]] [--agent ID_OR_TEXT|main] [--calls [--top N]] [--gaps MINUTES] [--show AGENT|main[:SESSION]:FROM-TO] [--meta-reads [--top N]]";

/** A refused command line: its message goes to stderr, and the report exits 2. */
class Refusal extends Error {}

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
    story: undefined,
    retro: false,
    metaReads: false,
    dir: path.join(os.homedir(), ".claude", "projects", root.replace(/[^A-Za-z0-9]/g, "-")),
  };
  let explicitSince = false;
  let explicitDir = false;
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === "--calls" || flag === "--retro" || flag === "--meta-reads") {
      opts[{ "--meta-reads": "metaReads" }[flag] ?? flag.slice(2)] = true;
      continue;
    }
    const key = { "--since": "since", "--until": "until", "--skip": "skip", "--dir": "dir", "--agent": "agent", "--session": "session", "--top": "top", "--show": "show", "--gaps": "gaps", "--story": "story" }[flag];
    if (!key || argv[i + 1] === undefined) {
      throw new Refusal(`Unknown or incomplete argument: ${flag}\n${USAGE}`);
    }
    opts[key] = argv[++i];
    if (key === "since") explicitSince = true;
    if (key === "dir") explicitDir = true;
  }
  if (opts.retro && !opts.story) {
    throw new Refusal(`--retro needs --story <id>\n${USAGE}`);
  }
  if (opts.story && (explicitDir || opts.session)) {
    throw new Refusal("--story finds its own transcripts: give it without --dir and --session");
  }
  if (opts.metaReads && (opts.retro || opts.show || opts.calls)) {
    throw new Refusal("--meta-reads prints only its own view: give it without --retro, --show and --calls");
  }
  for (const key of ["since", "until"]) {
    if (opts[key] && !(key === "until" && opts[key] === "9999") && Number.isNaN(new Date(opts[key]).getTime())) {
      throw new Refusal(`--${key} takes a date such as 2026-12-01, not "${opts[key]}"`);
    }
  }
  // With no folder or session, --meta-reads reads every folder of the repo, and --agent with no --since every date.
  if (opts.metaReads && opts.agent && !explicitSince && !explicitDir && !opts.session) {
    throw new Refusal("--meta-reads --agent reads every folder of the repo: give it --since");
  }
  opts.explicitDir = explicitDir;
  if ((opts.agent || opts.session || opts.show || opts.story) && !explicitSince) opts.since = "";
  if (opts.top !== undefined) {
    opts.top = Number(opts.top);
    if (!Number.isInteger(opts.top) || opts.top < 1) {
      throw new Refusal("--top takes a whole number of rows, such as --top 15");
    }
  }
  if (opts.gaps !== undefined) {
    opts.gaps = Number(opts.gaps);
    if (!Number.isFinite(opts.gaps) || opts.gaps < 0) {
      throw new Refusal("--gaps takes a number of minutes, such as --gaps 2");
    }
  }
  if (opts.show !== undefined) {
    const m = /^([^:]+)(?::([^:]+))?:(\d+)-(\d+)$/.exec(opts.show);
    if (!m || (m[2] !== undefined && m[1] !== "main")) {
      throw new Refusal("--show takes <agent id prefix | main[:<session id prefix>]>:<from>-<to>, such as --show a1b2c3:12-18");
    }
    if (m[1] === "main" && !opts.session && !opts.story) {
      throw new Refusal("--show main:… needs --session <id> or --story <id>");
    }
    opts.show = { who: m[1], session: m[2], from: Number(m[3]), to: Number(m[4]) };
  }
  return opts;
}


/**
 * The report for command line `argv`, written through `io` (default: this process's working directory, environment,
 * stdout and stderr); resolves to the exit code. Tests call it in the process instead of spawning the script.
 */
export async function tokenReport(argv, io = {}) {
  const { cwd = process.cwd(), env = process.env, out = (line) => console.log(line), err = (line) => console.error(line) } = io;
  const projects = env.TOKEN_REPORT_PROJECTS;
  if (argv.includes("--help") || argv.includes("-h")) {
    const lines = fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1);
    out(lines.slice(0, lines.findIndex((line) => !line.startsWith("//"))).map((line) => line.replace(/^\/\/ ?/, "")).join("\n"));
    return 0;
  }
  let opts;
    try {
      opts = parseArgs(argv);
    } catch (e) {
      if (!(e instanceof Refusal)) throw e;
      err(e.message);
      return 2;
    }

  const { checkoutRoot, mainCheckoutRoot, phaseLines, readHeavyRuns, repoProjectDirs, resolveStory, sessionGapLines, sessionRoles, stepLines, storyAnalyses, storyReadings, windowTranscripts } = await import("./lib/token-report-story.ts");

  // ---------- report ----------

  // --session without --dir reads every folder of the repo (the main checkout's, and each run or unit worktree's, where
  // a phase owner's transcript lies); otherwise, or when none is found, the one folder --dir names.
  function sessionDirs() {
    if (!opts.session || opts.explicitDir) return [opts.dir];
    let dirs = [];
    try {
      dirs = repoProjectDirs(mainCheckoutRoot(cwd), projects);
    } catch {
      /* not in a git checkout */
    }
    return dirs.length ? dirs : [opts.dir];
  }

  // A --session entry that starts no transcript's name names a title: it becomes the id of the newest session with that
  // title. An entry neither finds stays as given, and the "no transcript" warning names it.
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
  let mainRoot, run, inWindow, sessionTranscripts;
  let readDirs = [opts.dir];
  try {
    if (opts.story) {
      mainRoot = mainCheckoutRoot(cwd);
      run = resolveStory(mainRoot, opts.story, projects, checkoutRoot(cwd));
      inWindow = storyAnalyses(run).filter((x) => x.n > 0);
    } else {
      const window = { since: opts.since ? new Date(opts.since) : null, until: opts.until === "9999" ? null : new Date(opts.until), skip: opts.skip === undefined ? [] : [opts.skip] };
      // --meta-reads names its pages against the main checkout, and with no folder, session or story given it reads
      // every folder of the repo.
      if (opts.metaReads) mainRoot = mainCheckoutRoot(cwd);
      const everyFolder = opts.metaReads && !opts.explicitDir && !opts.session;
      const repoDirs = everyFolder ? repoProjectDirs(mainRoot, projects) : [];
      readDirs = repoDirs.length ? repoDirs : sessionDirs();
      // With --session, skip every other session's file before reading it: the repo's folders hold gigabytes of transcripts.
      const prefixes = opts.session ? opts.session.split(",").map((s) => s.trim()).filter(Boolean) : [];
      const others = (dir) => (prefixes.length && fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".jsonl") && !prefixes.some((p) => f.startsWith(p))).map((f) => f.slice(0, -6)) : []);
      const listed = everyFolder ? windowTranscripts(mainRoot, window, projects) : readDirs.flatMap((dir) => listTranscripts(dir, { ...window, skip: [...window.skip, ...others(dir)] }));
      if (opts.session) {
        for (const p of prefixes) {
          if (!listed.some((x) => x.session.startsWith(p))) err(`warning: no transcript for session ${p}`);
        }
        sessionTranscripts = listed.filter((x) => prefixes.some((p) => x.session.startsWith(p)));
      }
      inWindow = listed.map(analyse).filter((x) => x.n > 0);
    }
  } catch (e) {
    err(e.message);
    return 1;
  }
  // A story's hook fires are the main checkout's log.
  const hookFireLog = env.HOOK_FIRE_LOG || (mainRoot ? path.join(mainRoot, "tmp", "state", "hook-fires.jsonl") : tmpPath("state", "hook-fires.jsonl"));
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
  const storySessions = run ? run.sessions.map((s) => s.id) : [];

  out(
    opts.story
      ? `Token report for story ${opts.story}${run.epic ? ` (epic ${run.epic})` : ""}${opts.retro ? ", retro view" : ""}${opts.agent && !opts.retro ? `, agent ${opts.agent}` : ""}`
      : `Token report ${opts.since || "the start"} → ${opts.until === "9999" ? "now" : opts.until}${opts.session ? `, session ${opts.session}` : ""}${opts.agent ? `, agent ${opts.agent}` : ""}`,
  );
  out(
    `${mains.length} sessions, ${subs.length} subagents, ${sum(all, (x) => x.n).toLocaleString("en")} API calls, ${(total / 1e6).toFixed(1)}M weighted tokens`,
  );

  // --session: each session's dollars and the commits it landed on main. Loaded here, not at the top: no other view needs it.
  if (sessionTranscripts?.length) {
    const { allRunLines, mainCommits, sessionCostLines, sessionCosts } = await import("./lib/token-report-session-cost.ts");
    const checkout = mainCheckoutRoot(cwd);
    const since = new Date(sessionTranscripts.map((t) => t.start).sort()[0]);
    // A commit authored after the sessions' last line is none of theirs; a minute over covers git's whole seconds.
    const last = sessionTranscripts.map((t) => lastTimestamp(t.lines)).sort().at(-1);
    const commits = mainCommits(checkout, since, { until: last ? new Date(Date.parse(last) + 60_000) : null });
    print(sessionCostLines(sessionCosts(sessionTranscripts, allRunLines(checkout), commits ?? []), commits === null));
  }

  // --meta-reads prints only its own view. A subagent's type is its agent type; a main session's is its role in the
  // story's run, else in the main checkout's run lines, else `session`: a session no run line names is one a user ran.
  if (opts.metaReads) {
    const roles = sessionRoles(mainRoot);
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
    print(
      retroLines({
        run,
        analyses: inWindow,
        readings: storyReadings(mainRoot),
        heavyRuns: readHeavyRuns(mainRoot),
        fires: hookFires(hookFireLog, storySessions),
        skipped: skippedStories(mainRoot, run),
        root,
        mainRoot,
      }),
    );
    return 0;
  }

  if (opts.story) {
    print(["", ...stepLines(run, inWindow, storyReadings(mainRoot)), "", ...phaseLines(run, inWindow, readHeavyRuns(mainRoot))]);
  }
  print(spendLines(all));
  print(carryLines(all));
  print(largestLines(all));
  print(flagLines(all));
  print(subagentLines(all, { mainOnly }));
  if (opts.session || opts.story) {
    const checkout = mainRoot ?? mainCheckoutRoot(cwd);
    print(sharedReadLines(all, checkout));
    // Loaded here, not at the top: no other view needs it.
    const { clusterGrowthLines, gitTextAt, sessionGrowthSessions, storyGrowthSessions } = await import("./lib/token-report-clusters.ts");
    const growth = opts.story ? storyGrowthSessions(run, all) : sessionGrowthSessions(all);
    print(clusterGrowthLines(growth, gitTextAt(checkout, growth), checkout));
  }
  print(shapeLines(inWindow, all, { narrowed: !!(opts.agent || opts.session) }));
  if (opts.session) {
    print(hookLines(hookFires(hookFireLog, opts.session.split(",").map((p) => p.trim()).filter(Boolean)), inWindow));
  } else if (opts.story) {
    print(hookLines(hookFires(hookFireLog, storySessions), inWindow));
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
  const { register } = await import("tsx/esm/api");
  register();
  process.exit(await tokenReport(process.argv.slice(2)));
}
