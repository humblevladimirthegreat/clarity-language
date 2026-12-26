#!/usr/bin/env node
/** The `plan` command: what a plan would do, before anything runs, and a run of it (docs/meta/plan-executor.md#command). */
import { existsSync, fsyncSync, mkdirSync, openSync, writeFileSync } from "node:fs";
import { basename, dirname, relative } from "node:path";
import { createInterface } from "node:readline";
import { setTimeout } from "node:timers/promises";

import { turnsOf } from "../src/agent/permissions/cli.js";
import { defineCli } from "../src/define-cli.mjs";
import { readRequired } from "../src/fs-required.js";
import { worldApplication, worldManifest } from "../src/game/application.js";
import { buildApplicationData, buildGameData } from "../src/game/build.js";
import { createEngine } from "../src/game/engine.js";
import { createUiHost, type Application, type UiHost } from "../src/generic-ui/host.js";
import type { Entity } from "../src/generic-ui/described.js";
import type { Session } from "../src/interpret/host.js";
import type { Turn } from "../src/interpret/log.js";
import { spell } from "../src/interpret/reply.js";
import { createSession } from "../src/interpret/run.js";
import type { ClassifyTables } from "../src/parse/classify.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { approvalCode } from "../src/plan/approval.js";
import { runPlan, uiThings } from "../src/plan/driver.js";
import { formatRehearsal } from "../src/plan/format-rehearsal.js";
import { formatEnd, formatPut, formatRest, formatRunLine } from "../src/plan/format-run.js";
import { planText, readPlanText } from "../src/plan/read-gloss.js";
import { refusalText, type PlanSentence } from "../src/plan/read-plan.js";
import { endOf, startOf, wordsAt, writeLine, type RecordLine, type RunEnd } from "../src/plan/record.js";
import { rehearse } from "../src/plan/rehearse.js";
import { runLog } from "../src/plan/run-log.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { clip } from "./lib/build-output.js";

/** A rehearsal longer than this many lines goes to a log file, and a run shows no more of what it does. */
const LONG_LINES = 80;

/** The applications a plan can be for, each made anew. */
const APPS: Readonly<Record<string, (tables: ClassifyTables) => Application>> = {
  wizard: (tables) => worldApplication(createEngine(tables, buildGameData(tables)), worldManifest(buildApplicationData(), tables), tables),
};

/** The host's name word, which a policy's rules name, and the person's. */
const HOST = "ezuyon";
const PERSON = "azozon";

const APP = { type: "string", value: "APP", choices: Object.keys(APPS), help: "the application the plan is for" } as const;
const POLICY = { type: "string", value: "FILE", path: true, help: `the rules in force, one turn per line; the agent they name is ${HOST}` } as const;
const FILE = { name: "file", path: true, help: "the plan, in Ageben or morph gloss; `#`, `=` and `@` lines are skipped" } as const;

const cli = defineCli({
  summary: "Plans in Ageben (docs/meta/plan-executor.md): what one would do, before anything runs, and a run of it.",
  commands: {
    check: {
      summary: `Prints what a plan would do and does none of it (docs/meta/plan-executor.md#rehearsal): each step's call, whether it
is allowed, and whether its result can be checked; then the waits, the questions, the most calls, and the code to
approve this exact text by. Past ${LONG_LINES} lines the steps go to tmp/logs/plan-check-last.txt.`,
      flags: { app: APP, policy: POLICY },
      args: [FILE],
      exits: { 0: "printed", 1: "the text is no plan (each reason printed)" },
    },
    run: {
      summary: `Runs a plan from start to end (docs/meta/plan-executor.md#driver), and says what is left undone and which results
nobody could confirm. Approved, its steps run unless a rule forbids one; with no approval, it asks before each call that no
rule allows. It asks on the terminal, one line to a reply; with no reply, and with only waits of more than a minute left, it stops and says what it waits for. In a Claude Code session it
takes no approval and no reply. Every line goes to the record before the next thing happens.`,
      flags: {
        app: APP,
        policy: POLICY,
        approve: { type: "string", value: "CODE", help: "the code `check` prints for this exact text; it counts for this run alone" },
        record: { type: "string", value: "FILE", path: true, help: "where to write the record, a new file; the run's log in Ageben goes beside it (default: a new file in tmp/state/plan-runs/)" },
      },
      args: [FILE],
      exits: { 0: "the plan is done", 1: "nothing was run: the text is no plan, or the approval is refused (each reason printed)", 3: "the plan is not done, or the run was ended early", 4: "the run is not over: it waits for a time or a reply" },
    },
  },
});

/** The plan's own lines of a file: a fixture's label, comments and English left out. */
function planOf(file: string): string {
  const lines = file.split("\n").map((l) => l.trim());
  if (lines.filter((l) => l.startsWith("@")).length > 1) throw new Error("the file holds more than one plan: one `@` line at most");
  const text = lines.filter((l) => l && !/^[#=@]/.test(l)).join(" ");
  if (!text) throw new Error("the file holds no plan");
  return text;
}

type PlanText = { text: string; sentences: readonly PlanSentence[] };

/** The plan of a file's text, or in `refused` why it is none. */
function readFile(file: string, tables: ClassifyTables): PlanText | { refused: string[] } {
  const plan = planText(planOf(file), tables);
  if ("why" in plan) return { refused: [plan.why] };
  const read = readPlanText(plan.text, tables);
  if ("why" in read) return { refused: [read.why] };
  if ("refusals" in read) return { refused: read.refusals.map(refusalText) };
  return { text: plan.text, sentences: read.sentences };
}

function sessionOn(application: Application, tables: ClassifyTables, policy: readonly Turn[]): Session<Entity> & { host: UiHost } {
  const host = createUiHost({ applications: [application], tables, name: HOST, person: PERSON, policy });
  return { ...createSession(host, tables), host };
}

/** The rehearsal of a plan file's text as lines, or in `refused` why it is no plan. Its waits are counted from `now`, in the time zone `zone`. */
export async function check(file: string, app: string, policy: readonly Turn[] = [], { now = Date.now(), zone = Intl.DateTimeFormat().resolvedOptions().timeZone }: { now?: number; zone?: string } = {}): Promise<{ lines: string[] } | { refused: string[] }> {
  const tables = loadDefaultTables();
  const plan = readFile(file, tables);
  if ("refused" in plan) return plan;
  const rehearsal = await rehearse(plan.sentences, sessionOn(APPS[app]!(tables), tables, policy), { now, zone });
  return { lines: [...formatRehearsal(rehearsal), `Approval code: ${await approvalCode(plan.text)}`] };
}

export type RunOptions = {
  app: string;
  policy?: readonly Turn[];
  approve?: string | undefined;
  /** Puts a question's lines to the person and gives their reply; undefined when nobody is there. */
  ask: (lines: string[]) => Promise<string | undefined>;
  /** Gets each line of the record, before what it announces happens. */
  write: (line: RecordLine) => void;
  /** Gets each line that the person reads while the run goes on. */
  tell: (text: string) => void;
  env: NodeJS.ProcessEnv;
};

/** Run a plan file's text to its end, with its log in Ageben, or until it can only wait, `rest` saying for what; or in `refused` why nothing was run. */
export async function runFile(file: string, { app, policy = [], approve, ask, write, tell, env }: RunOptions): Promise<{ end: RunEnd; log: string } | { rest: string[] } | { refused: string[] }> {
  const byAgent = !!env["CLAUDECODE"];
  if (byAgent && approve !== undefined) return { refused: ["`--approve` is refused in a Claude Code session (`CLAUDECODE` is set): an agent can't approve a plan. With no approval, it runs each call that a rule allows"] };
  const tables = loadDefaultTables();
  const plan = readFile(file, tables);
  if ("refused" in plan) return plan;
  const application = APPS[app]!(tables);
  const { timeZone: zone } = Intl.DateTimeFormat().resolvedOptions();
  const start = startOf({ kind: "run", plan: plan.text, zone }, tables);
  const session = sessionOn(application, tables, policy);
  const lines: RecordLine[] = [];
  const state = await runPlan({ plan: plan.text, zone, ...(approve === undefined ? {} : { approval: approve }) }, {
    session,
    write: (line) => {
      write(line);
      lines.push(line);
      formatRunLine(line, (at) => wordsAt(start, at), zone).forEach(tell);
    },
    ask: async (put, again) => {
      if (!byAgent) return ask(formatPut(put, put.gloss === undefined ? undefined : spell({ gloss: put.gloss, english: put.english }, tables), again));
      tell("Nobody is asked: in a Claude Code session, no reply is a person's.");
      return undefined;
    },
    clock: { now: Date.now, sleep: (ms, gone) => setTimeout(ms, undefined, { signal: gone }).catch((error: unknown) => { if (!gone.aborted) throw error; }) },
    things: uiThings(session.host),
    agent: HOST,
  });
  if ("refused" in state) return state;
  const end = endOf(state);
  if (!end) return { rest: formatRest(state, zone) };
  return { end, log: await runLog(lines, [application.manifest], tables) };
}

/** A new record file at `path`, made with its first line. Each line is on the disk before the call returns. */
function recordAt(path: string): (line: RecordLine) => void {
  let fd: number | undefined;
  return (line) => {
    if (fd === undefined) {
      mkdirSync(dirname(path), { recursive: true });
      fd = openSync(path, "wx");
    }
    writeFileSync(fd, `${writeLine(line)}\n`);
    fsyncSync(fd);
  };
}

/** Asks on the terminal. `close` lets the program end. */
function terminal(): Pick<RunOptions, "ask"> & { close: () => void } {
  const input = createInterface({ input: process.stdin });
  const replies = input[Symbol.asyncIterator]();
  return {
    ask: async (lines) => {
      console.log(lines.join("\n"));
      const reply = await replies.next();
      return reply.done ? undefined : reply.value;
    },
    close: () => input.close(),
  };
}

async function runCommand(file: string, options: Pick<RunOptions, "app" | "policy" | "approve">, record: string | undefined): Promise<void> {
  const path = record ?? tmpPath("state", "plan-runs", `${new Date().toISOString().replace(/[:.]/g, "-")}.jsonl`);
  const logPath = `${path.replace(/\.jsonl$/, "")}.log.gloss`;
  for (const taken of [path, logPath]) if (existsSync(taken)) cli.refuse(`${relative(process.cwd(), taken)} is there already, and a record is for one run`);
  const write = recordAt(path);
  const { ask, close } = terminal();
  let last: RecordLine | undefined;
  let left = LONG_LINES;
  try {
    const out = await runFile(readRequired(file), {
      ...options,
      env: process.env,
      ask,
      write: (line) => {
        write(line);
        last = line;
      },
      tell: (text) => {
        if (left > 0) console.log(clip(text));
        else if (left === 0) console.log("More happens than is shown here; the record has all of it.");
        left--;
      },
    });
    if ("refused" in out) return refusedWith("Nothing was run:", out.refused);
    if ("rest" in out) {
      console.log([...out.rest.map(clip), `Record: ${relative(process.cwd(), path)}`].join("\n"));
      process.exitCode = 4;
      return;
    }
    writeFileSync(logPath, out.log, { flag: "wx" });
    console.log([...formatEnd(out.end).map(clip), `Record: ${relative(process.cwd(), path)}`, `Log in Ageben: ${relative(process.cwd(), logPath)}`].join("\n"));
    if (out.end.end !== "done") process.exitCode = 3;
  } catch (error) {
    if (last?.kind === "call") console.error(`The run broke off in ${last.call.application} ${last.call.name}, which may still have happened. Record: ${relative(process.cwd(), path)}`);
    throw error;
  } finally {
    close();
  }
}

function refusedWith(head: string, refused: readonly string[]): void {
  console.error([head, ...refused.map((l) => `  ${l}`)].join("\n"));
  process.exitCode = 1;
}

async function main(argv: string[]): Promise<void> {
  const parsed = cli.parse(argv);
  const { app, policy: rules } = parsed.flags;
  if (!app) cli.refuse(`${parsed.command} takes --app`);
  const policy = rules === undefined ? [] : turnsOf(readRequired(rules));
  if (parsed.command === "run") return runCommand(parsed.args.file, { app: app!, policy, approve: parsed.flags.approve }, parsed.flags.record);
  const out = await check(readRequired(parsed.args.file), app!, policy);
  if ("refused" in out) return refusedWith("This is no plan:", out.refused);
  const { lines } = out;
  if (lines.length <= LONG_LINES) return console.log(lines.map(clip).join("\n"));
  const path = tmpPath("logs", "plan-check-last.txt");
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${lines.join("\n")}\n`);
  console.log([...lines.slice(-4).map(clip), `${lines.length} lines in all, in ${tmpRel("logs", "plan-check-last.txt")}`].join("\n"));
}

if (basename(process.argv[1] ?? "") === "plan.ts") await main(process.argv.slice(2));
