// Starts the phase owner of one phase of a story as a top-level `claude -p` process, and waits for it.
//
// The process runs `--agent phase-owner` with `--permission-mode auto`, `--strict-mcp-config`, a session id picked
// here and `--add-dir` the main checkout's tmp/worktrees/ (so a leaf's Bash view of a file in its unit worktree counts
// as a read for Edit). It runs with AGENTS.md, and its environment sets PHASE_OWNER_CONTEXT (the context hook,
// runner/src/hooks/context-threshold.mjs, acts only where it is set) and CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0, so
// `claude -p` waits for a running leaf instead of terminating after 600s. The owner writes its phase report to
// tmp/state/full-runs/<story>-phase-<N>.md, its first line `DONE`, `HANDOFF` or `PARKED`; the process runs with
// `--output-format json`: its result object goes to tmp/logs/conduct-<story>-phase-<N>.json, and its stderr and, at
// exit, its final text to tmp/logs/conduct-<story>-phase-<N>.log. When the process starts, one schema 2 line
// (runner/src/lib/full-runs-line.ts) is appended to tmp/state/full-runs.jsonl: schema, role `phase`, story, epic
// (`startFields`, runner/src/lib/run-line.ts), the story's file name under the key `proposal`, phase (as `phaseLabel`
// spells it), phase_index (the phase's number), rest, handoff_fix (on a fix of the handoff or the gate), session, start
// and head_start. At exit that line is rewritten in place with: end, exit and report (the report's path); the cost
// fields of the result (`parseResult`: cost_usd from `total_cost_usd`, the session's subagents included, turns, api_ms,
// token counts, cost per model; a launcher that died keeps the start fields only); the git line counts of what the
// session committed (head_end, files_changed, lines_added, lines_removed, lines_modified;
// runner/src/lib/git-line-stats.ts); `endFields` (wall_ms, commits, lines by kind, heavy_wait_ms, test_wait_ms,
// heavy_held_ms, shared_held_ms, peak_context, context_warned, agents with each type's peak_context); owner_model
// (`ownerModel`: the model the owner was launched on); and the report's outcome and verify (`reportFields`). One
// result line is printed at exit (`resultLine`). The owner runs at `--effort` when given, else at the story file's own
// `effort` (`launchEffort`), which the start line records as `effort`; a story with neither is refused. It runs on
// `--model` when given, else on the story file's own `model`, else on the tier `deep` through `--model-override`
// (`launchModel`), each resolved to its alias, which the line records. Before it starts the process, the launcher checks `claude --version` against MIN_CLAUDE, since
// an older Agent tool takes no `effort`.
//
// With `--transport session` (the runner's run key `transport`, driver-session.md#the-driver-session) it starts no process:
// it writes a launch request (`phaseRequest`, runner/src/lib/launch-requests.ts) into the main checkout and waits for the
// driver session to run the owner as a subagent and answer. The start line then carries `transport` `session` and
// the request id as its `session`; the driver's `done` (runner/src/launch-driver.ts) rewrites the line with the end,
// cost, line counts and agents and the agent id as its `session`, and this launcher adds the report's fields. A launch
// no driver takes ends as a dead process's does. The version check is the driver session's own claude, so it is skipped.
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import { z } from "zod";

import { CliRefusal, defineCli } from "./lib/define-cli.mjs";
import { REPO_ROOT } from "./lib/repo-paths.js";
import { lineTransport, parseRunLine, phaseLabel, readRunLines } from "./lib/full-runs-line.js";
import { lineCells } from "./lib/calculated-points.js";
import { gitHead, sessionLineStats } from "./lib/git-line-stats.js";
import { inProjectForm } from "./lib/runner-commands.ts";
import { git, type GitRun } from "./lib/git-run.js";
import { readStatus, type StatusEntry, statusEntries } from "./lib/git-status.js";
import { handoffIssues } from "./lib/handoff-check.js";
import { gateRel } from "./lib/phase-gate.js";
import { parseStoryFile } from "./lib/backlog-files.ts";
import { commandText, fillCommand } from "./lib/project-checks.ts";
import { type ProjectSettings, readProjectSettings } from "./lib/project-settings.ts";
import { IDEAS_DIR, planFile, PLANS_ACTIVE_DIR, STORIES_DIR, storyFile, storyId } from "./lib/plan-paths.js";
import { endFields, startFields } from "./lib/run-line.js";
import { contextTokens, DEFAULT_CONTEXT_THRESHOLD, isModelWord, MODEL_OVERRIDES_ENV, type ModelOverrides, modelOverridesEnv, parseModelOverride } from "./lib/run-queue-settings.js";
import { MODEL_NAMES, UNRECORDED_MODEL } from "./lib/models/names.ts";
import { resolveAlias } from "./lib/models/registry.ts";
import { storyOwnerModel } from "./lib/runner-models.js";
import { EFFORTS, reportOutcome, type SessionUsd } from "./lib/run-queue-state.js";
import { mainCheckoutRoot } from "./lib/token-report-story.js";
import { tmpPath, tmpRel } from "./lib/tmp-paths.js";
import { checkoutAt } from "./lib/checkouts.ts";
import { parseWorktrees } from "./lib/worktree-gc.ts";
import { DRIVER_EXIT, launchesDir, launchNote, requestId, requestLaunch, type LaunchRequest } from "./lib/launch-requests.ts";
import { TRANSPORTS, type Transport } from "./lib/run-queue-settings.ts";

/** The oldest `claude` whose Agent tool takes `effort` in a `-p` process (2.1.285 does not), so subagents run at the effort asked. */
export const MIN_CLAUDE = "2.1.332";

/** The environment variable the context hook reads its threshold from (`THRESHOLD_ENV` of runner/src/hooks/context-threshold.mjs). */
export const CONTEXT_ENV = "PHASE_OWNER_CONTEXT";

/** The context threshold in tokens with no `--context`: the runner's `contextThreshold` setting's default (300k tokens). */
export const DEFAULT_CONTEXT = contextTokens(DEFAULT_CONTEXT_THRESHOLD);

/** Whether `claude --version` output names a version at or above `min`; false when it names none. */
export function versionAtLeast(text: string, min: string): boolean {
  const found = /(\d+)\.(\d+)\.(\d+)/.exec(text);
  if (!found) return false;
  const have = found.slice(1).map(Number);
  const want = min.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (have[i] !== want[i]) return have[i]! > want[i]!;
  return true;
}

/**
 * The launcher's arguments; `effort` is `--effort` and `model` is `--model`, each null when it is not given (the
 * story's own then, `launchEffort` and `launchModel`). `ended` is `--ended`, present only when given; `left` is the
 * unit worktrees the story's leaves left (`leftWorktrees`) and `changed` the files of the run worktree with uncommitted
 * edits, both of which the launcher finds under `--ended`.
 */
export type ConductArgs = { name: string; phase: string; rest: boolean; ended?: boolean; left?: LeftWorktree[]; changed?: StatusEntry[]; final: boolean; cut?: string; cutRest?: CutBackRest; fixHandoff: boolean; fixGate: boolean; model: string | null; effort: string | null; context: number; modelOverrides: ModelOverrides; transport?: Transport; handoff?: boolean };

/** The arguments of a launch whose effort and model are resolved (`launchEffort`, `launchModel`). */
export type LaunchArgs = ConductArgs & { effort: string; model: string };

/** A story given by id, file name or path: its id. */
const storyName = (story: string): string => basename(story).replace(/\.md$/, "");
const TWO_FIXES = "--fix-handoff and --fix-gate are two different fixes; give one";
const CUT_ALONE = "--cut makes the phase a cut's final phase, so it goes with --final";
const REST_ALONE = "--cut-rest says where a cut's rest goes, so it goes with --cut";
const ENDED_ALONE = "--ended says the phase that ended partway goes on as its rest, so it goes with --rest";

/** Where a user's cut sends its rest besides a new story (`backlog cut --rest`): cut back to an idea, or dropped. */
export const CUT_BACK_RESTS = ["idea", "drop"] as const;
export type CutBackRest = (typeof CUT_BACK_RESTS)[number];

export const cli = defineCli({
  summary:
    "Starts the phase owner of one phase of a story as a top-level `claude -p` process, and waits for it.\n" +
    "Prints one result line at exit: `conduct: <report path> exit <code> session <uuid>`, or\n" +
    "`conduct: FAIL report missing <report path> exit <code> session <uuid>`. It exits with the process's exit code\n" +
    "(so a code not listed below is the process's own), or 1 when that is 0 and the report is missing or was not written\n" +
    "during this run.\n" +
    "The owner writes its report to tmp/state/full-runs/<story>-phase-<N>.md; the process's result object goes to\n" +
    "tmp/logs/conduct-<story>-phase-<N>.json, its stderr and final text to tmp/logs/conduct-<story>-phase-<N>.log. The\n" +
    "launcher appends the phase's line to tmp/state/full-runs.jsonl as the process starts, and at exit adds its end, exit,\n" +
    "report, cost, commits and line counts, its heavy-lock and test-slot waits (heavy_wait_ms, test_wait_ms), its time\n" +
    "holding the heavy lock, exclusive and shared (heavy_held_ms, shared_held_ms), its peak\n" +
    "context (peak_context, and each agent type's), context_warned when the context hook warned the owner, owner model\n" +
    "and the report's outcome (each field: `RunLine` in runner/src/lib/full-runs-line.ts). The owner runs at --effort when\n" +
    "given, else at the story's own `effort`, and on --model when given, else on the story's own `model`, else on the\n" +
    "tier deep moved by --model-override, each resolved to its alias; the line records both.",
  args: [
    {
      name: "story",
      check: (story) => /^[a-z0-9][a-z0-9._-]*$/i.test(storyName(story)) || "a story id",
      help: `the story's id (its file name under ${STORIES_DIR}/, with or without \`.md\`)`,
    },
    {
      name: "phase",
      check: (phase) => /^(?:[1-9]|[A-Za-z])[A-Za-z0-9.-]*$/.test(phase) || "a phase number, a positive number such as 3",
      help: `the phase's number (\`3\`); the story's handoff is ${PLANS_ACTIVE_DIR}/<story>.md`,
    },
  ],
  flags: {
    rest: {
      type: "boolean",
      help:
        "the prompt says *the rest of phase N* (the phase was started before: a failed launch, a missing report,\n" +
        "a stop, or a park the user has answered)",
    },
    ended: {
      type: "boolean",
      help:
        "with --rest, the phase ended partway with no report (its driver session lost under it): the prompt adds that\n" +
        "the run worktree is as it was left, its uncommitted edits never checked, and names each unit worktree the\n" +
        "story's leaves left, with its branch and whether it holds uncommitted changes (`conducting.md#resuming`)",
    },
    final: {
      type: "boolean",
      help:
        "the last phase the runner's `phaseCap` allows: the owner ends it with the Definition of Done holding or at a\n" +
        "landable cut (`final-phase.md#cap-cut`); it combines with --rest, --fix-handoff and --fix-gate",
    },
    cut: {
      type: "string",
      value: "REASON",
      check: (text) => text.trim() !== "" || "a reason that is not empty",
      help:
        "the user cut the story (`npm run backlog -- cut`), for REASON: with --final, the prompt has the owner land\n" +
        "the branch at a landable cut and move the rest into a new story (`final-phase.md#cap-cut`)",
    },
    "cut-rest": {
      type: "string",
      value: "REST",
      choices: CUT_BACK_RESTS,
      help:
        "with --cut, where the rest goes in place of a new story (`backlog cut --rest`): `idea` cuts it back to an\n" +
        "idea (`ideas.md#dropping-and-cutting-back`), `drop` drops it; either way the report names no split",
    },
    "fix-handoff": {
      type: "boolean",
      help:
        "the prompt asks the owner to fix the phase's handoff alone, naming the issues the handoff check\n" +
        "(runner/src/lib/handoff-check.ts) finds in it now; the runner's one fix of a failed handoff",
    },
    "fix-gate": {
      type: "boolean",
      help:
        "the prompt asks the owner to fix what the runner's gate after the handoff found (failing tests,\n" +
        "new errors of the project's check in closed files), naming the issues the runner left in\n" +
        "tmp/state/full-runs/<story>-phase-<N>-gate.txt (runner/src/lib/phase-gate.ts); the runner's one fix of a failed gate",
    },
    model: {
      type: "string",
      value: "MODEL",
      check: (word) => isModelWord(word) || `a tier or an alias of the model registry: ${MODEL_NAMES.join(", ")}`,
      help: "the owner's tier or alias, overriding the story's own `model`, run as it resolves; with neither, the tier deep, moved by --model-override",
    },
    effort: { type: "string", value: "LEVEL", choices: EFFORTS, help: "the owner's effort, overriding the story's own `effort` (the default)" },
    context: {
      type: "string",
      value: "TOKENS",
      default: String(DEFAULT_CONTEXT),
      check: (tokens) => /^[1-9]\d*$/.test(tokens) || "a whole number of tokens above 0",
      help: `the context hook's threshold in tokens, set as ${CONTEXT_ENV}`,
    },
    "model-override": {
      type: "string",
      value: "FROM=TO",
      multiple: true,
      check: (text) => {
        const pair = parseModelOverride(text);
        return typeof pair === "string" ? pair : true;
      },
      help: `run alias FROM as alias TO: the default tier's owner, and the subagents through the Agent-tool hook, which reads the map from ${MODEL_OVERRIDES_ENV}`,
    },
    transport: {
      type: "string",
      value: "KIND",
      choices: TRANSPORTS,
      default: "process",
      help:
        "`process` starts the owner as a `claude -p` process; `session` writes a launch request and waits for the\n" +
        "driver session to run it as a subagent (driver-session.md#the-driver-session), the context and model overrides\n" +
        "carried in the request instead of the environment",
    },
  },
  exits: {
    0: "the owner wrote its report during this run and the process exited 0",
    1: ["the process exited 0 but the report is missing or was not written during this run", "the process exited 1"],
    2: [
      "a bad argument (one line on stderr says which)",
      "no story file",
      "the story sets no `effort` and no --effort is given, or its front matter does not read",
      "under --ended, git could not list the unit worktrees the story's leaves left",
      `the claude on PATH is older than ${MIN_CLAUDE} or could not run`,
      "the process exited 2",
    ],
    [DRIVER_EXIT]: "under --transport session, the launch was given up on the driver session's side: none there, its heartbeat gone quiet, or the request not taken (driver-session.md#the-driver-session)",
    127: "claude could not start",
    128: "the process was ended by a signal",
  },
});

type Parsed = ReturnType<typeof cli.parse>;

/** The map the `--model-override FROM=TO` pairs make, in order, a later pair for the same FROM replacing the earlier. */
export function overridesFrom(pairs: readonly string[]): ModelOverrides {
  const map: Record<string, string> = {};
  for (const text of pairs) {
    const pair = parseModelOverride(text);
    if (typeof pair === "string") throw new CliRefusal(`--model-override: ${pair}`);
    map[pair.from] = pair.to;
  }
  return map;
}

/** The launcher's arguments from a command line `cli` read. */
function conductArgs({ args, flags }: Parsed): ConductArgs {
  return {
    name: storyName(args.story),
    phase: args.phase,
    rest: flags.rest,
    ...(flags.ended ? { ended: true } : {}),
    final: flags.final,
    ...(flags.cut === undefined ? {} : { cut: flags.cut.trim() }),
    ...(flags["cut-rest"] === undefined ? {} : { cutRest: flags["cut-rest"] as CutBackRest }),
    fixHandoff: flags["fix-handoff"],
    fixGate: flags["fix-gate"],
    model: flags.model ?? null,
    effort: flags.effort ?? null,
    context: Number(flags.context),
    modelOverrides: overridesFrom(flags["model-override"]),
    // Only a session launch carries it, so a process launch's arguments are what they were before the flag.
    ...(flags.transport === "session" ? { transport: "session" as const } : {}),
  };
}

/** Reads the launcher's arguments through `cli`; throws a `CliRefusal` naming the problem. */
export function parseArgs(argv: readonly string[]): ConductArgs {
  const parsed = cli.read(argv);
  if (parsed.flags["fix-handoff"] && parsed.flags["fix-gate"]) throw new CliRefusal(TWO_FIXES);
  if (parsed.flags.cut !== undefined && !parsed.flags.final) throw new CliRefusal(CUT_ALONE);
  if (parsed.flags["cut-rest"] !== undefined && parsed.flags.cut === undefined) throw new CliRefusal(REST_ALONE);
  if (parsed.flags.ended && !parsed.flags.rest) throw new CliRefusal(ENDED_ALONE);
  return conductArgs(parsed);
}

/**
 * Where a user's cut sends the rest, as the cut's prompt says it: into a new story as at the phase cap (the default),
 * cut back to an idea, or dropped; the last two make no new story, so the report names no split.
 */
function cutRestText(rest: CutBackRest | undefined): string {
  if (rest === "idea") return `the rest cut back to an idea in \`${IDEAS_DIR}/agent-created/\` (\`ideas.md#dropping-and-cutting-back\`) in place of a new story, so the report names no \`- Split:\`, and this story's Definition of Done trimmed to the items that hold, as at the phase cap.`;
  if (rest === "drop") return "the rest dropped, with no new story and no idea, so the report names no `- Split:`; this story's Definition of Done is trimmed to the items that hold, as at the phase cap.";
  return "the rest moving into a new story, as at the phase cap.";
}

/** A unit worktree a story's leaves left: its path, its branch, and whether it holds uncommitted changes. */
export type LeftWorktree = { path: string; branch: string; changed: boolean };

/**
 * The unit worktrees story `name`'s leaves left, as `git worktree list --porcelain` from `root` names them
 * (`parseWorktrees`): each one on a branch `unit/<name>.<unit>`, and whether `git status --porcelain` there shows
 * uncommitted changes. `run` runs git; a git that fails throws.
 */
export function leftWorktrees(root: string, name: string, run: GitRun = git): LeftWorktree[] {
  const list = run(root, "worktree", "list", "--porcelain");
  if (!list.ok) throw new Error(`git worktree list failed: ${list.out}`);
  return parseWorktrees(list.out)
    .filter((entry) => !entry.prunable && entry.branch?.startsWith(`unit/${name}.`))
    .map((entry) => {
      const status = readStatus(entry.path, run);
      if (!status.ok) throw new Error(`git status failed in ${entry.path}: ${status.out}`);
      return { path: entry.path, branch: entry.branch!, changed: status.entries.length > 0 };
    });
}

/** The most changed files a rest's prompt names one by one. */
const CHANGED_NAMED = 30;

/** One file of `git status` in a prompt: its path, and what happened to it when it is not an edit. */
function changedFile({ code, path }: StatusEntry): string {
  const what = code === "??" || code.includes("A") ? " (new)" : code.includes("D") ? " (deleted)" : "";
  return `\`${path}\`${what}`;
}

/** What a rest's prompt says of the run worktree a phase left when it was cut off: its `changed` files, which nobody has checked. */
function changedText(changed: readonly StatusEntry[]): string {
  if (!changed.length) return "the run worktree holds no uncommitted edit";
  const more = changed.length > CHANGED_NAMED ? `, and ${changed.length - CHANGED_NAMED} more (\`git status --short\`)` : "";
  return `the run worktree is as it was left, with uncommitted edits in ${changed.length} file${changed.length === 1 ? "" : "s"} that were never checked: ${changed.slice(0, CHANGED_NAMED).map(changedFile).join(", ")}${more}`;
}

/** What a rest's prompt adds under `--ended`: the phase ended partway, the files it left changed, and each unit worktree its leaves left. */
function endedText(left: readonly LeftWorktree[], changed: readonly StatusEntry[]): string {
  const kept = ` The phase ended partway, with no report: ${changedText(changed)}.`;
  const rule = "`conducting.md#resuming` has the rule.";
  if (!left.length) return `${kept} Its leaves left no unit worktree. ${rule}`;
  const each = left.map((wt) => `\`${wt.path}\` on \`${wt.branch}\`, ${wt.changed ? "uncommitted changes" : "clean"}`).join("; ");
  return `${kept} Its leaves left these unit worktrees: ${each}. Take up each as it stands, continuing or relaunching that leaf from it, and remove none; ${rule}`;
}

/** The repo-relative staging path of a phase's report. */
export function reportRel(name: string, phase: string): string {
  return tmpRel("state", "full-runs", `${name}-phase-${phase}.md`);
}

/** The repo-relative path of a story's handoff. */
export function handoffRel(name: string): string {
  return `${PLANS_ACTIVE_DIR}/${name}.md`;
}

/**
 * The prompt the phase owner starts from: its story, its handoff (phase 1, fresh, maps the story and writes it before
 * its first edit; a later phase starts from it), a rest's note, a fix's issues, the last phase's note (`--final`, for a
 * fresh phase, a rest and either fix alike), its session id, and its report's path. A rest under `--ended` adds that
 * the phase ended partway and names each file in `args.changed` and each unit worktree in `args.left`.
 * `issues` are the handoff check's issues now (with `--fix-handoff`), or the runner's gate's (with `--fix-gate`).
 * `project` is the settings of the checkout the owner works in, whose checks the prompt names.
 * `reportPath` is where the launcher looks for the report: a session launch passes its absolute path, since the driver
 * session's own checkout is not the run worktree the launcher checks.
 */
export function buildPrompt(project: Pick<ProjectSettings, "checks" | "mainBranch">, args: ConductArgs, session: string, started: Date = new Date(), issues: string[] = [], reportPath: string = reportRel(args.name, args.phase)): string {
  const story = `${STORIES_DIR}/${args.name}.md`;
  const handoff = handoffRel(args.name);
  const { quick, full } = project.checks;
  const { mainBranch: main } = project;
  const asked = (command: readonly string[]): string => `\`${commandText(fillCommand(command, { main, since: main, worktree: ".", result: tmpRel("state", "check-result.json"), files: ["FILE"] }))}\``;
  const final = args.cut
    ? ` The user cut this story (\`npm run backlog -- cut\`): ${args.cut}. This is its final phase, whatever the \`phaseCap\`: start no new cluster, and end the phase at a landable cut (the one the handoff's **Landable cut:** line names, or the end of the cluster under way when that is nearer), ${cutRestText(args.cutRest)} When the Definition of Done already holds, report \`DONE\` with no split. The cut is taught in \`final-phase.md#cap-cut\` (\`npm run -s procedure -- final-phase cap-cut --no-core\`).`
    : args.final
    ? " This is the last phase the runner's `phaseCap` allows: plan it so that it ends either with the Definition of Done holding or at a landable cut, and keep enough context for the cut. The cut is taught in `final-phase.md#cap-cut` (`npm run -s procedure -- final-phase cap-cut --no-core`)."
    : "";
  const report = `Your session id is \`${session}\`; write your report to \`${reportPath}\`, its first line \`DONE\`, \`HANDOFF\` or \`PARKED\`. You started at ${started.toISOString()}.`;
  if (args.fixHandoff) {
    const check = `npm run -s handoff-check -- ${handoff} ${story}`;
    return `You are the phase owner of phase ${args.phase} of story \`${story}\`. The phase's handoff \`${handoff}\` fails the handoff check (\`${check}\`): ${issues.length ? issues.join("; ") : "rerun the check to see why"}. Fix the handoff alone, from the phase's commits and the story, so the check passes, commit it, and report \`HANDOFF\`.${final} ${report}`;
  }
  if (args.fixGate) {
    const found = issues.length ? issues.join("; ") : `the runner left no issues in \`${gateRel(args.name, args.phase)}\`; run ${(full.gate ?? [full.command]).map(asked).join(" and ")} to see them`;
    const rerun = project.checks.rerun ? `${asked(project.checks.rerun.command)} for each failing test file and ` : "";
    return `You are the phase owner of phase ${args.phase} of story \`${story}\`. The phase handed off, and the runner's gate after it failed: ${found}. Fix these alone, from the phase's commits, the story and the handoff \`${handoff}\` (a new error of the check counts only in a file the handoff lists under *Closed files*); check with ${rerun}${asked(full.since ?? full.command)}, commit, update the handoff if the fix changed what it says, and report \`HANDOFF\`.${final} ${report}`;
  }
  const start =
    args.phase === "1" && !args.rest && !args.handoff
      ? `No handoff exists yet: map the story and write the handoff at \`${handoff}\` before your first edit, with the decisions it leaves open.`
      : `Start from the handoff at \`${handoff}\` and the commits before it.`;
  const settled = args.handoff
    ? "A decision the user settled is recorded under its **User decision** line, in the handoff's **Decisions for the user** or the story file's **Open decisions**."
    : "A decision the user settled is recorded in the story file under its **User decision** line.";
  const rest = args.rest
    ? ` This is the rest of phase ${args.phase}: it was started before, and what it committed is on the branch. ${settled}${args.ended ? endedText(args.left ?? [], args.changed ?? []) : ""}`
    : "";
  // The commands the settings name, so that an owner in any project checks its clusters with that project's own.
  const checks = quick ? ` This project checks a cluster with ${asked(quick.command)}, and the whole branch with ${asked(full.command)}.` : ` This project checks a cluster, as the whole branch, with ${asked(full.command)}.`;
  return `Carry out phase ${args.phase} of story \`${story}\` as its phase owner. ${start}${checks}${rest}${final} ${report}`;
}

/**
 * The report fields of an owner's exit line, from the report's text (null when the report is missing or was not
 * written during this run): `outcome` (`DONE` → `done`, `HANDOFF` → `handoff`, `PARKED` → `parked`; an older
 * conductor's `PARTIAL` → `partial`, `BLOCKED` → `stopped`; else `failed`) and `verify` (`pass` or `fail`, the last
 * `verify: PASS` or `verify: FAIL` on its **Checks** line, any case, or, in a project whose check prints no such line,
 * the last `PASS` or `FAIL` there; null when that line names none). Only `outcome`
 * when there is no report.
 */
export function reportFields(text: string | null): Record<string, unknown> {
  if (text === null) return { outcome: "failed" };
  const outcomes = { DONE: "done", HANDOFF: "handoff", PARKED: "parked", PARTIAL: "partial", BLOCKED: "stopped" } as const;
  const found = reportOutcome(text);
  const checks = /^.*Checks:?\**:?(.*)$/m.exec(text)?.[1] ?? "";
  const named = [...checks.matchAll(/verify:\s*(pass|fail)\b/gi)];
  const last = (named.length > 0 ? named : [...checks.matchAll(/\b(PASS|FAIL)(?:ED)?\b/g)]).at(-1)?.[1]?.toLowerCase();
  return { outcome: found ? outcomes[found] : "failed", verify: last === "pass" || last === "fail" ? last : null };
}

/**
 * The folder unit worktrees go in: the main checkout's `tmp/worktrees/` (runner/src/unit-worktree.ts). From a run
 * worktree it lies outside the session's folder, where Claude Code does not count a Bash view of a file as a read, so
 * a leaf's Edit after `sed -n` is refused as unread unless the folder is added with `--add-dir`. `run` runs the git
 * that finds the main checkout.
 */
export function unitWorktreesDir(root: string, run: GitRun = git): string {
  return join(mainCheckoutRoot(root, run), tmpRel("worktrees"));
}

/**
 * The `claude` arguments for one phase owner's process; `units` is the unit worktrees' folder (`unitWorktreesDir`),
 * added to the session's folders so its leaves' Bash views count as reads.
 */
export function claudeArgs(project: ProjectSettings, args: LaunchArgs, session: string, started: Date = new Date(), units?: string, issues: string[] = []): string[] {
  return [
    "-p",
    inProjectForm(REPO_ROOT, buildPrompt(project, args, session, started, issues)),
    "--agent",
    "phase-owner",
    "--model",
    args.model,
    "--effort",
    args.effort,
    "--permission-mode",
    "auto",
    "--strict-mcp-config",
    "--output-format",
    "json",
    "--session-id",
    session,
    ...(units ? ["--add-dir", units] : []),
  ];
}

/**
 * The launch request of a phase owner under the session transport: `buildPrompt`'s prompt after `launchNote`, its
 * session id the request id; the run worktree `cwd` and the unit worktrees' folder `units` (`--add-dir` of a `-p`
 * launch); the model and effort; the context threshold and the model overrides in place of their variables; the
 * report's path, the launch log and the line's key (the request id), and the HEAD at the launch.
 */
export function phaseRequest(project: ProjectSettings, args: LaunchArgs, o: { id: string; cwd: string; units: string; started: Date; issues: string[]; report: string; runs: string; headStart: string | null }): LaunchRequest {
  return {
    schema: 1,
    id: o.id,
    role: "phase-owner",
    agent: "phase-owner",
    story: args.name,
    phase: args.phase,
    description: `${args.name} phase ${args.phase}`,
    prompt: `${launchNote(o.cwd, o.id)}${inProjectForm(REPO_ROOT, buildPrompt(project, args, o.id, o.started, o.issues, o.report))}`,
    cwd: o.cwd,
    addDirs: [o.units],
    model: args.model,
    effort: args.effort,
    contextThreshold: args.context,
    modelOverrides: { ...args.modelOverrides },
    result: o.report,
    resume: null,
    runs: o.runs,
    line: o.id,
    headStart: o.headStart,
    start: o.started.toISOString(),
  };
}

/**
 * The phase owner's environment: this one's, with the context hook's threshold (`PHASE_OWNER_CONTEXT`, `context`
 * tokens) and no ceiling on how long `claude -p` waits for background tasks (by default it terminates after 600s,
 * killing a running leaf). AGENTS.md stays on. `overrides` is carried as `MODEL_OVERRIDES` (`modelOverridesEnv`, left
 * unset for an empty map, an inherited one dropped), which the Agent-tool hook reads to move subagent models.
 */
export function claudeEnv(env: NodeJS.ProcessEnv = process.env, overrides: ModelOverrides = {}, context = DEFAULT_CONTEXT): NodeJS.ProcessEnv {
  const { CLAUDE_CODE_DISABLE_CLAUDE_MDS: _off, [MODEL_OVERRIDES_ENV]: _inherited, ...kept } = env;
  return { ...kept, [CONTEXT_ENV]: String(context), CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: "0", ...modelOverridesEnv(overrides) };
}

/**
 * The effort the owner runs at: `given` (`--effort`) when set, else the `effort` of the story file's front matter
 * (`storyText`, story `name`'s). Null when neither names one. Throws when the front matter does not read.
 */
export function launchEffort(given: string | null, name: string, storyText: string): string | null {
  return given ?? parseStoryFile(storyId(name), storyText, false).file.effort ?? null;
}

/**
 * The alias the owner runs on, by the runner's rule (`queues.md#the-phase-owner`): `given` (`--model`) when set, else
 * the `model` of the story file's front matter (`storyText`, story `name`'s), each resolved to its alias and never
 * moved by `overrides`; with neither, the owner's tier through `overrides` (`storyOwnerModel`). Throws when the front
 * matter does not read or names no model of the registry.
 */
export function launchModel(given: string | null, overrides: ModelOverrides, name: string, storyText: string): string {
  return given ? resolveAlias(given) : storyOwnerModel(parseStoryFile(storyId(name), storyText, false).file.model, { modelOverrides: overrides });
}

/** The phase line's `owner_model` field: the alias the owner was launched on. */
export function ownerModel(args: Pick<LaunchArgs, "model">): { owner_model: string } {
  return { owner_model: args.model };
}

/** A phase's number, `phase_index` on its line: `3` for `3` (an older plan's `P3` too); absent when it names none. */
export function phaseIndex(phase: string): { phase_index?: number } {
  const n = /^\s*(?:phase\s*|p)?(\d+)\s*$/i.exec(phase);
  return n ? { phase_index: Number(n[1]) } : {};
}

/** Appends the start line of a run to the JSONL file. */
export function recordStart(file: string, entry: Record<string, unknown>): void {
  appendFileSync(file, `${JSON.stringify(entry)}\n`);
}

/** Rewrites the line of one session in place, adding the exit fields; appends the line when it is missing. */
export function recordEnd(file: string, session: string, fields: Record<string, unknown>): void {
  const lines = existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : [];
  let found = false;
  const out = lines.map((l) => {
    // A line `parseRunLine` refuses is kept as it is.
    const o = parseRunLine(l);
    if (o?.session !== session) return l;
    found = true;
    return JSON.stringify({ ...o, ...fields });
  });
  if (!found) out.push(JSON.stringify({ session, ...fields }));
  writeFileSync(file, `${out.join("\n")}\n`);
}

/** The string field `key` of one session's line in the JSONL file, or null when the line or the field is missing. */
export function sessionField(file: string, session: string, key: string): string | null {
  if (!existsSync(file)) return null;
  for (const l of readFileSync(file, "utf8").split("\n")) {
    const o = parseRunLine(l);
    if (o?.session !== session) continue;
    const value = o[key];
    return typeof value === "string" ? value : null;
  }
  return null;
}

/**
 * The `cost_usd` of each session line in the JSONL file whose `proposal` is `proposal`, by session, with the same
 * dollars by cell (its `models` under its transport, `lineCells`); a line with no cost yet (its process still running,
 * or dead before its result) is left out. Empty when the file is missing.
 */
export function sessionCosts(file: string, proposal: string): Map<string, SessionUsd> {
  const costs = new Map<string, SessionUsd>();
  for (const o of readRunLines(file)) {
    if (o.proposal !== proposal || typeof o.cost_usd !== "number") continue;
    costs.set(o.session, { usd: o.cost_usd, cells: lineCells(o.cost_usd, o.models, lineTransport(o), o.owner_model ?? UNRECORDED_MODEL) });
  }
  return costs;
}

/** The fields of `claude -p --output-format json`'s result object read here; other keys are dropped. */
const ClaudeResult = z.object({
  result: z.string().optional(),
  num_turns: z.number().optional(),
  duration_api_ms: z.number().optional(),
  total_cost_usd: z.number().optional(),
  modelUsage: z
    .record(
      z.string(),
      z.object({
        inputTokens: z.number().optional(),
        outputTokens: z.number().optional(),
        cacheReadInputTokens: z.number().optional(),
        cacheCreationInputTokens: z.number().optional(),
        costUSD: z.number().optional(),
      }),
    )
    .optional(),
});

/** Where a process's JSON result goes: beside its log, `.json` in place of `.log`. */
export function resultJsonPath(log: string): string {
  return log.replace(/\.log$/, "") + ".json";
}

const usd = (n: number) => Math.round(n * 1e6) / 1e6;

/**
 * The cost fields `recordEnd` adds from a `claude -p --output-format json` result, and its final text. A resumed session
 * reports its whole cost so far, not the resume's alone, so the fields replace the line's earlier ones. Tokens are summed
 * over `modelUsage`, which counts every model the session used, its subagents' included. Empty fields when the text holds
 * no result object (the process died before it printed one).
 */
export function parseResult(text: string): { fields: Record<string, unknown>; result: string | null } {
  const trimmed = text.trim();
  let json: z.infer<typeof ClaudeResult> | null = null;
  for (const candidate of [trimmed, trimmed.split("\n").pop() ?? ""]) {
    try {
      const parsed = ClaudeResult.safeParse(JSON.parse(candidate));
      if (parsed.success) {
        json = parsed.data;
        break;
      }
    } catch (e) {
      if (!(e instanceof SyntaxError)) throw e;
      /* try the last line, then give up */
    }
  }
  if (!json || json.total_cost_usd === undefined) return { fields: {}, result: json?.result ?? null };
  const usage = Object.entries(json.modelUsage ?? {});
  const sum = (key: "inputTokens" | "outputTokens" | "cacheReadInputTokens" | "cacheCreationInputTokens") => usage.reduce((n, [, u]) => n + (u[key] ?? 0), 0);
  const fields: Record<string, unknown> = {
    cost_usd: usd(json.total_cost_usd),
    turns: json.num_turns,
    api_ms: json.duration_api_ms,
    input_tokens: sum("inputTokens"),
    output_tokens: sum("outputTokens"),
    cache_read_tokens: sum("cacheReadInputTokens"),
    cache_write_tokens: sum("cacheCreationInputTokens"),
    models: Object.fromEntries(usage.map(([model, u]) => [model, usd(u.costUSD ?? 0)])),
  };
  return { fields, result: json.result ?? null };
}

/**
 * Reads a finished process's JSON result from `jsonFile`, appends its final text to `log` (so the log reads as the plain
 * text output did), and returns the cost fields for `recordEnd`; empty when the file is missing or holds no result.
 */
export function finishOutput(jsonFile: string, log: string): Record<string, unknown> {
  if (!existsSync(jsonFile)) return {};
  const { fields, result } = parseResult(readFileSync(jsonFile, "utf8"));
  if (result !== null) appendFileSync(log, `${result}\n`);
  return fields;
}

/** The result line printed when the process exits. */
export function resultLine(report: string, ok: boolean, exit: number, session: string): string {
  return `conduct: ${ok ? "" : "FAIL report missing "}${report} exit ${exit} session ${session}`;
}

async function main(): Promise<void> {
  const parsed = cli.parse(process.argv.slice(2));
  if (parsed.flags["fix-handoff"] && parsed.flags["fix-gate"]) cli.refuse(TWO_FIXES);
  if (parsed.flags.cut !== undefined && !parsed.flags.final) cli.refuse(CUT_ALONE);
  if (parsed.flags["cut-rest"] !== undefined && parsed.flags.cut === undefined) cli.refuse(REST_ALONE);
  if (parsed.flags.ended && !parsed.flags.rest) cli.refuse(ENDED_ALONE);
  const given = conductArgs(parsed);
  const root = checkoutAt(REPO_ROOT);
  const story = storyFile(root, given.name);
  if (!existsSync(story)) {
    console.error(`conduct: no story ${given.name}.md in ${STORIES_DIR}/`);
    process.exit(2);
  }
  let effort: string | null;
  let model: string;
  try {
    const text = readFileSync(story, "utf8");
    effort = launchEffort(given.effort, given.name, text);
    model = launchModel(given.model, given.modelOverrides, given.name, text);
  } catch (e) {
    console.error(`conduct: the front matter of ${given.name}.md does not read: ${(e as Error).message}`);
    process.exit(2);
  }
  if (effort === null) {
    console.error(`conduct: story ${given.name} sets no \`effort\`; set one of ${EFFORTS.join(", ")} in its front matter (backlog.md#frontmatter-fields), or give --effort`);
    process.exit(2);
  }
  let left: LeftWorktree[] = [];
  let changed: StatusEntry[] = [];
  if (given.ended) {
    try {
      left = leftWorktrees(REPO_ROOT, given.name);
    } catch (e) {
      console.error(`conduct: could not list the unit worktrees story ${given.name}'s leaves left: ${(e as Error).message}`);
      process.exit(2);
    }
    try {
      changed = statusEntries(REPO_ROOT, undefined, "--untracked-files=all");
    } catch (e) {
      console.error(`conduct: could not read which files phase ${given.phase} of story ${given.name} left changed: ${(e as Error).message}`);
      process.exit(2);
    }
  }
  // Whether the story's handoff is on the branch: a phase 1 with one (an earlier run's) starts from it.
  const handoff = planFile(root, given.name);
  const args: LaunchArgs = { ...given, ...(given.ended ? { left, changed } : {}), handoff: handoff !== null, effort, model };
  // A handoff fix names the handoff check's issues as they stand now; a gate fix, the ones the runner left.
  const gate = join(REPO_ROOT, gateRel(args.name, args.phase));
  const issues = args.fixHandoff
    ? handoff === null
      ? [`there is no handoff at \`${handoffRel(args.name)}\``]
      : handoffIssues(REPO_ROOT, readFileSync(handoff, "utf8"), readFileSync(story, "utf8"))
    : args.fixGate && existsSync(gate)
      ? readFileSync(gate, "utf8").split("\n").filter((l) => l.trim())
      : [];
  const inSession = args.transport === "session";
  if (!inSession) {
    const version = spawnSync("claude", ["--version"], { encoding: "utf8" });
    if (version.error || !versionAtLeast(version.stdout ?? "", MIN_CLAUDE)) {
      const have = version.error ? `could not run claude (${version.error.message})` : `claude is ${(version.stdout ?? "").trim() || "of unknown version"}`;
      console.error(`conduct: ${have}; a run needs ${MIN_CLAUDE} or later, whose Agent tool takes \`effort\`. Upgrade the claude on PATH, then launch again.`);
      process.exit(2);
    }
  }
  const session = inSession ? requestId(args.name, "phase-owner", `p${args.phase}`, randomUUID().slice(0, 8)) : randomUUID();
  const report = tmpPath("state", "full-runs", `${args.name}-phase-${args.phase}.md`);
  const log = tmpPath("logs", `conduct-${args.name}-phase-${args.phase}.log`);
  mkdirSync(dirname(report), { recursive: true });
  mkdirSync(dirname(log), { recursive: true });
  const start = new Date();
  const runs = tmpPath("state", "full-runs.jsonl");
  const headStart = gitHead(REPO_ROOT);
  // The owner runs the commands of the checkout it works in, so it is told that checkout's. An unusable file ends the
  // launch here, before its line starts.
  const project = readProjectSettings(REPO_ROOT);
  recordStart(runs, {
    ...startFields(root, args.name, "phase"),
    proposal: `${args.name}.md`,
    phase: phaseLabel(args.phase),
    ...phaseIndex(args.phase),
    rest: args.rest,
    effort: args.effort,
    ...ownerModel(args),
    ...(args.fixHandoff || args.fixGate ? { handoff_fix: true } : {}),
    session,
    start: start.toISOString(),
    head_start: headStart,
    ...(inSession ? { transport: "session" } : {}),
  });
  const units = unitWorktreesDir(REPO_ROOT);
  mkdirSync(units, { recursive: true });
  const launched = inSession
    ? await launchInSession(phaseRequest(project, args, { id: session, cwd: REPO_ROOT, units, started: start, issues, report, runs, headStart }), log)
    : await launchProcess(project, args, session, start, units, issues, log);
  const end = new Date();
  const ok = existsSync(report) && statSync(report).mtimeMs >= start.getTime();
  const reportOut = { report: reportRel(args.name, args.phase), ...reportFields(ok ? readFileSync(report, "utf8") : null) };
  if (launched.ended) {
    // The driver's `done` wrote the line's end, exit, cost, line counts and agents, and its agent id as its key.
    recordEnd(runs, launched.session, reportOut);
  } else {
    const lineStats = sessionLineStats(REPO_ROOT, headStart);
    const headEnd = typeof lineStats["head_end"] === "string" ? lineStats["head_end"] : null;
    const ends = endFields({ cwd: REPO_ROOT, session: launched.session, start, end, headStart, headEnd, mainRoot: mainCheckoutRoot(REPO_ROOT) });
    recordEnd(runs, launched.session, {
      end: end.toISOString(),
      exit: launched.exit,
      report: reportOut.report,
      ...launched.output,
      ...lineStats,
      ...ends,
      ...reportFields(ok ? readFileSync(report, "utf8") : null),
    });
  }
  console.log(resultLine(reportRel(args.name, args.phase), ok, launched.exit, launched.session));
  process.exit(ok ? launched.exit : launched.exit || 1);
}

/** How a launch ended: its exit, the line's key now, whether the driver ended the line, and a process's cost fields. */
type Launched = { exit: number; session: string; ended: boolean; output: Record<string, unknown> };

/**
 * Starts the owner as a `claude -p` process and waits for it: its stdout (the JSON result) beside `log`, its stderr and
 * final text in `log`; a signal to this launcher reaches it.
 */
async function launchProcess(project: ProjectSettings, args: LaunchArgs, session: string, start: Date, units: string, issues: string[], log: string): Promise<Launched> {
  const logFd = openSync(log, "w");
  const json = resultJsonPath(log);
  const jsonFd = openSync(json, "w");
  const child = spawn("claude", claudeArgs(project, args, session, start, units, issues), { cwd: REPO_ROOT, env: claudeEnv(process.env, args.modelOverrides, args.context), stdio: ["ignore", jsonFd, logFd] });
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => child.kill(signal));
  const exit = await new Promise<number>((resolve) => {
    child.on("error", (e) => {
      appendFileSync(log, `\nconduct: could not start claude: ${e.message}\n`);
      resolve(127);
    });
    child.on("close", (code, signal) => resolve(code ?? (signal ? 128 : 1)));
  });
  closeSync(logFd);
  closeSync(jsonFd);
  return { exit, session, ended: false, output: finishOutput(json, log) };
}

/**
 * Writes the owner's launch request into the main checkout and waits for the driver's answer (`requestLaunch`). The
 * log gets one line: the agent the driver ran, or why the launch failed, which stderr gets too. A launch the driver's
 * side gave up exits `DRIVER_EXIT`, and an agent that ended in an error 1.
 */
async function launchInSession(request: LaunchRequest, log: string): Promise<Launched> {
  const outcome = await requestLaunch(launchesDir(mainCheckoutRoot(REPO_ROOT)), request);
  if (!outcome.ok) {
    writeFileSync(log, `conduct: ${outcome.reason}\n`);
    console.error(`conduct: ${outcome.reason}`);
    return { exit: DRIVER_EXIT, session: request.id, ended: false, output: {} };
  }
  const { agent, error, driverSession } = outcome.response;
  writeFileSync(log, `conduct: launch ${request.id} ran as agent ${agent} of driver session ${driverSession ?? "(not found)"}${error ? `, ending in an error: ${error}` : ""}\n`);
  return { exit: error ? 1 : 0, session: agent, ended: true, output: {} };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
