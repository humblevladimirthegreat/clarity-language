#!/usr/bin/env node
/** The `plan` command: a plan for a goal (docs/meta/plan-planner.md#command), what a plan would do, before anything runs, and a run of it (docs/meta/plan-executor.md#command). */
import { existsSync, mkdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, relative, resolve } from "node:path";
import { createInterface } from "node:readline";
import type { Readable } from "node:stream";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath } from "node:url";

import { turnsOf } from "../src/agent/permissions/cli.js";
import { defineCli } from "../src/define-cli.mjs";
import { readRequired } from "../src/fs-required.js";
import { worldApplication, worldManifest } from "../src/game/application.js";
import { buildApplicationData, buildGameData } from "../src/game/build.js";
import { createEngine, type EngineData } from "../src/game/engine.js";
import { keptWorld, readKeptWorld } from "../src/game/kept-world.js";
import { connectFilesystem, filesystemManifest, filesystemPolicy, type FilesystemAdapter } from "../src/generic-ui/filesystem.js";
import { createUiHost, type Application, type UiHost } from "../src/generic-ui/host.js";
import type { Entity } from "../src/generic-ui/described.js";
import type { Manifest } from "../src/generic-ui/manifest.js";
import { MCP } from "../src/generic-ui/mcp.js";
import type { Session } from "../src/interpret/host.js";
import type { Turn } from "../src/interpret/log.js";
import { spell } from "../src/interpret/reply.js";
import { createSession } from "../src/interpret/run.js";
import { methodRecords } from "../src/knowledge/methods.js";
import { readHashes, readPack } from "../src/knowledge/read-pack.js";
import type { ClassifyTables } from "../src/parse/classify.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { approvalCode } from "../src/plan/approval.js";
import { drive, runPlan, uiThings, type Clock, type RunBy } from "../src/plan/driver.js";
import { askedLine, formatPlanned, formatWhy, stepLine } from "../src/plan/format-planned.js";
import { formatRehearsal } from "../src/plan/format-rehearsal.js";
import { formatAnswer, formatEnd, formatPut, formatRest, formatRunLine } from "../src/plan/format-run.js";
import { goalNow, goalOf } from "../src/plan/goal.js";
import { changedSince, madeForLine, madeFrom, madeFromLines, readMadeFor, readMadeFrom } from "../src/plan/made-from.js";
import { methodsFor } from "../src/plan/methods.js";
import { makePlan } from "../src/plan/planner.js";
import { planText, readPlanText } from "../src/plan/read-gloss.js";
import { refusalText, type PlanSentence } from "../src/plan/read-plan.js";
import { endOf, readRecord, restOf, startOf, wordsAt, type LineOf, type RecordLine, type RunState, type StartLine } from "../src/plan/record.js";
import { rehearse } from "../src/plan/rehearse.js";
import { runLog } from "../src/plan/run-log.js";
import { MOST_CALLS } from "../src/plan/search.js";
import { rulesOf, type Rules } from "../src/plan/trial-copy.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { clip } from "./lib/clip.js";
import { casesOf, runCases, type Tried } from "./lib/plan-cases.js";
import { newRecord, openRecord, RecordRefused, writeWhole, type RecordFile } from "./lib/plan-record-file.js";

/** A rehearsal longer than this many lines goes to a log file, and a run shows no more of what it does. */
const LONG_LINES = 80;

/** The file beside a record that keeps what an application holds: its text, unset before the run has begun, and what writes a new one. */
type Kept = { text?: string; write: (text: string) => void };

/** The host's name word, which a policy's rules name, and the person's. */
const HOST = "ezuyon";
const PERSON = "azozon";

/** An application at work: the rules that always hold for it, before the person's own, and what ends it. */
type Opened = { application: Application; policy?: readonly Turn[]; close?: () => Promise<void> };

/**
 * An application that a plan can be for. `open` makes it anew, over `folder` when it `takesFolder`, by `server` when one is at work on it. One that `keeps` what
 * it holds in a file beside the record goes on from `kept`, what an earlier program of the run left. `pack`: the pack of
 * the store that says all there is about its things at the start, which a plan can be made from.
 */
type App = { takesFolder?: true; keeps?: true; pack?: string; manifest: (tables: ClassifyTables) => Manifest; open: (tables: ClassifyTables, on: { folder?: string; server?: FilesystemAdapter; kept?: Kept }) => Promise<Opened> };

/** What every game of the wizard's world shares: its data and its manifest, built once in a process. */
let wizard: { data: EngineData; manifest: Manifest } | undefined;
const wizardOf = (tables: ClassifyTables): { data: EngineData; manifest: Manifest } => (wizard ??= { data: buildGameData(tables), manifest: worldManifest(buildApplicationData(), tables) });

/** The file server's manifest, read once in a process. */
let files: Manifest | undefined;
const filesOf = (tables: ClassifyTables): Manifest => (files ??= filesystemManifest(tables));

const APPS: Readonly<Record<string, App>> = {
  wizard: {
    keeps: true,
    pack: "wizard",
    manifest: (tables) => wizardOf(tables).manifest,
    open: async (tables, { kept }) => {
      const { data, manifest } = wizardOf(tables);
      const engine = createEngine(tables, data);
      const application = worldApplication(engine, manifest, tables);
      if (!kept) return { application };
      if (kept.text === undefined) kept.write(JSON.stringify({ acts: [], world: engine.world }));
      return { application: keptWorld(application, engine, (now) => kept.write(JSON.stringify(now)), kept.text === undefined ? undefined : readKeptWorld(kept.text)) };
    },
  },
  files: {
    takesFolder: true,
    manifest: filesOf,
    open: async (tables, { folder, server: shared }) => {
      const server = shared ?? (await connectFilesystem([folder!]));
      return { application: { manifest: filesOf(tables), adapters: { [MCP]: server } }, policy: filesystemPolicy(HOST, tables), ...(shared ? {} : { close: () => server.close() }) };
    },
  },
};

/** A file server already at work on the folder, for a caller of several commands: each uses it and leaves it open. With none, a command starts its own and ends it. */
type Shared = { server?: FilesystemAdapter };

/** What a plan is run on: the application, the folder of one that takes a folder, and the file of the rules in force. A run's first line keeps it. */
type Setup = { app: string; folder?: string; policy?: string };

/** Why the folder does not suit the application, if it doesn't. */
function folderRefused({ app, folder }: Setup): string[] {
  if (!APPS[app]!.takesFolder) return folder === undefined ? [] : [`--folder is not for --app ${app}`];
  if (folder === undefined) return [`--app ${app} takes --folder, the folder that the plan is about`];
  return statSync(folder, { throwIfNoEntry: false })?.isDirectory() ? [] : [`${shown(folder)} is no folder`];
}

const APP = { type: "string", value: "APP", choices: Object.keys(APPS), help: "the application the plan is for" } as const;
const FOLDER = { type: "string", value: "DIR", path: true, help: "for --app files: the one folder it may read; a path in the plan may be relative to it" } as const;
const POLICY = { type: "string", value: "FILE", path: true, help: `the rules in force, one turn per line; the agent they name is ${HOST}` } as const;
const RUN_EXITS = { 0: "the plan is done", 3: "the plan is not done, or the run was ended early", 4: "the run is not over: it waits for a time, an event or a reply" } as const;
const FILE = { name: "file", path: true, help: "the plan, in Ageben or morph gloss; `#`, `=` and `@` lines are skipped" } as const;

const POSITIVE = (value: string): true | string => /^[1-9]\d*$/.test(value) || "a whole number from 1";

const cli = defineCli({
  summary: "Plans in Ageben (docs/meta/plan-executor.md): one made for a goal, what one would do, before anything runs, and a run of it.",
  commands: {
    make: {
      summary: `Works out a plan that reaches a goal (docs/meta/plan-planner.md#command), and prints it with its English, why each step
is there, and the most calls. It runs nothing and approves nothing. When no plan reaches the goal, it says what stands in the way.`,
      flags: {
        app: APP,
        folder: FOLDER,
        policy: POLICY,
        limit: { type: "string", value: "N", check: POSITIVE, help: `the most calls that the plan may take (default: ${MOST_CALLS})` },
        way: { type: "string", value: "N", check: POSITIVE, help: "of several ways that are level, the one to give, by its number in the list" },
        why: { type: "boolean", help: "also name the tools that were looked at, what each was for, and the methods that can't be used" },
        out: { type: "string", value: "FILE", path: true, help: "write the plan to this file, for `check` and `run`, with its goal and each tool and method it was made from; where several ways are level it takes --way" },
        cases: { type: "string", value: "FILE", path: true, help: "in place of the goal: try each line of FILE, `GOAL :: RULE :: RULE`, in a program of its own, a few at once, and print its time, its states and its answer (exit 1: a case was refused or failed; 3: one was cut); its rules come after those of --policy" },
        seconds: { type: "string", value: "N", check: POSITIVE, help: "with --cases: cut a case after so many seconds, its program's start (some 6 s) included (default: 30)" },
      },
      args: [{ name: "goal", optional: true, help: "one plain statement that is to be so, in Ageben or morph gloss" }],
      exits: { 0: "a plan, or the goal holds already", 1: "the goal is refused, or nothing was written to FILE (the reason printed)", 3: "no plan" },
    },
    check: {
      summary: `Prints what a plan would do and does none of it (docs/meta/plan-executor.md#rehearsal): each step's call, whether it
is allowed, and whether its result can be checked; then the waits, the questions, the most calls, and the code to
approve this exact text by. Past ${LONG_LINES} lines the steps go to tmp/logs/plan-check-last.txt.`,
      flags: { app: APP, folder: FOLDER, policy: POLICY },
      args: [FILE],
      exits: { 0: "printed", 1: "the text is no plan, a tool or a method it was made from has changed since, or the folder is refused (each reason printed)" },
    },
    run: {
      summary: `Runs a plan from start to end (docs/meta/plan-executor.md#driver), and says what is left undone and which results
nobody could confirm. Approved, its steps run unless a rule forbids one; with no approval, it asks before each call that no
rule allows. It asks on the terminal, one line to a reply. With only questions that nobody answers and waits of more than a
minute left, it stops, and says when and how to go on. In a Claude Code session it takes no approval and no reply. Every line
goes to the record before the next thing happens.`,
      flags: {
        app: APP,
        folder: FOLDER,
        policy: POLICY,
        approve: { type: "string", value: "CODE", help: "the code `check` prints for this exact text; it counts for this run alone" },
        record: { type: "string", value: "FILE", path: true, help: "where to write the record, a new file; the application's state and the run's log in Ageben go beside it (default: a new file in tmp/state/plan-runs/)" },
      },
      args: [FILE],
      exits: { ...RUN_EXITS, 1: "nothing was run: the text is no plan, a tool or a method it was made from has changed since, or the folder, the approval or the record is refused (each reason printed)" },
    },
    resume: {
      summary: `Goes on with a run from its record (docs/meta/plan-executor.md#stops), whether it stopped to wait or its program
died. The approval, the application, its folder, the file of rules and the time zone are the record's; the rules are read again.
When nothing can be done yet, it says so and changes nothing.`,
      flags: {
        app: { ...APP, help: "the application of the run, if you want to be sure: another than the record's is refused" },
        folder: { ...FOLDER, help: "the folder of the run, if you want to be sure: another than the record's is refused" },
        answer: { type: "string", value: "TEXT", help: "the person's reply to the question the run stopped at: the number of a choice, or Ageben" },
      },
      args: [{ name: "record", path: true, help: "the run's record, which no other program is using" }],
      exits: { ...RUN_EXITS, 1: "nothing was done: the record can't be gone on with, or the answer is refused (the reason printed)" },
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

/** `goal`: what the plan was made for, in Ageben, when its file says so. */
type PlanText = { text: string; sentences: readonly PlanSentence[]; goal?: string };

/** The goal of a plan's file, or why what it says there is none. */
function goalIn(file: string, tables: ClassifyTables): { goal?: string } | { refused: string[] } {
  const [goal, ...more] = readMadeFor(file);
  if (goal === undefined) return {};
  if (more.length) return { refused: ["the file says more than one goal: one `# made for` line at most"] };
  const none = (why: string): { refused: string[] } => ({ refused: [`«${madeForLine(goal)}» says no goal: ${why}`] });
  const said = planText(goal, tables);
  if ("why" in said) return none(said.why);
  const read = goalOf(said.text, tables);
  return "why" in read ? none(read.why) : { goal: said.text };
}

/** The plan of a file's text and its goal, or in `refused` why it is none. */
function readFile(file: string, tables: ClassifyTables): PlanText | { refused: string[] } {
  const plan = planText(planOf(file), tables);
  if ("why" in plan) return { refused: [plan.why] };
  const read = readPlanText(plan.text, tables);
  if ("why" in read) return { refused: [read.why] };
  if ("refusals" in read) return { refused: read.refusals.map(refusalText) };
  const goal = goalIn(file, tables);
  return "refused" in goal ? goal : { text: plan.text, sentences: read.sentences, ...goal };
}

/** Why a plan's file can't be used for what it was made from: each tool and method of it that has changed since. A plan written by hand names none. */
async function outOfDate(file: string, app: string, tables: ClassifyTables): Promise<string[]> {
  const { of, unread } = readMadeFrom(file);
  if (unread.length) return unread.map((line) => `«${line}» does not say what the plan was made from`);
  if (!of.length) return [];
  const changed = await changedSince(of, { tools: APPS[app]!.manifest(tables).functions, methods: methodsIn(tables), stored: readHashes(), tables });
  return changed.length ? [...changed, "make the plan anew, with `npm run plan -- make`"] : [];
}

/** The stored methods, read once in a process. */
let methods: ReturnType<typeof methodRecords> | undefined;
const methodsIn = (tables: ClassifyTables): ReturnType<typeof methodRecords> => (methods ??= methodRecords(readPack("methods", tables).entries, tables));

/** What each application's descriptions and the taxonomy say holds of its things, worked out once in a process. */
const ruled = new Map<Manifest, Rules>();
function rulesIn(manifest: Manifest, tables: ClassifyTables): Rules {
  const rules = ruled.get(manifest) ?? rulesOf([manifest], tables, readPack("taxonomy", tables).entries);
  ruled.set(manifest, rules);
  return rules;
}

/** Builds what every command on an application shares in a process, for a test file's setup (docs/meta/testing.md#test-hooks). */
export function warmPlans(app: string): void {
  const tables = loadDefaultTables();
  rulesIn(APPS[app]!.manifest(tables), tables);
  methodsIn(tables);
}

function sessionOn({ application, policy: own = [] }: Opened, tables: ClassifyTables, policy: readonly Turn[]): Session<Entity> & { host: UiHost } {
  const host = createUiHost({ applications: [application], tables, name: HOST, person: PERSON, policy: [...own, ...policy] });
  return { ...createSession(host, tables), host };
}

/** The person's time zone, by this machine's setting. */
const here = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** The rehearsal of a plan file's text as lines, or in `refused` why it is no plan. Its waits are counted from `now`, in the time zone `zone`. */
export async function check(file: string, app: string, policy: readonly Turn[] = [], { now = Date.now(), zone = here(), folder, server }: Shared & { now?: number; zone?: string; folder?: string } = {}): Promise<{ lines: string[] } | { refused: string[] }> {
  const tables = loadDefaultTables();
  const plan = readFile(file, tables);
  if ("refused" in plan) return plan;
  const on = { app, ...(folder === undefined ? {} : { folder }) };
  const refused = [...folderRefused(on), ...(await outOfDate(file, app, tables))];
  if (refused.length) return { refused };
  const opened = await APPS[app]!.open(tables, { ...on, ...(server && { server }) });
  try {
    const rehearsal = await rehearse(plan.sentences, sessionOn(opened, tables, policy), { now, zone });
    const goal = plan.goal === undefined ? [] : [`At its end the run looks whether the goal is so, as far as the rules allow: «${plan.goal}»`];
    return { lines: [...formatRehearsal(rehearsal), ...goal, `Approval code: ${await approvalCode(plan.text)}`] };
  } finally {
    await opened.close?.();
  }
}

/** A plan for a goal, as lines. With `out` it is written there too, where one way is best or `way` picks one. `tell` gets what the search took. */
export async function make(goal: string, { app, folder, policy = [], limit, way, why = false, out, now = Date.now(), zone = here(), tell, server }: Shared & { app: string; folder?: string; policy?: readonly Turn[]; limit?: number; way?: number; why?: boolean; out?: string; now?: number; zone?: string; tell?: ((tried: Tried) => void) | undefined }): Promise<Left> {
  const tables = loadDefaultTables();
  const said = planText(goal, tables);
  if ("why" in said) return refusal(NO_PLAN, [said.why]);
  const on = { app, ...(folder === undefined ? {} : { folder }) };
  const refused = folderRefused(on);
  if (refused.length) return refusal(NO_PLAN, refused);
  const { pack, manifest: manifestOf, open } = APPS[app]!;
  const manifest = manifestOf(tables);
  const told = pack === undefined ? undefined : readPack(pack, tables);
  const opened = await open(tables, { ...on, ...(server && { server }) });
  try {
    const began = performance.now();
    const planned = await makePlan({
      goal: said.text,
      session: sessionOn(opened, tables, policy),
      agent: HOST,
      functions: manifest.functions,
      rules: rulesIn(manifest, tables),
      methods: methodsFor(methodsIn(tables), { tools: manifest.functions, tables }),
      ...(told ? { store: { log: told.log, application: manifest.application, closed: told.declaration.closed } } : {}),
      ...(limit === undefined ? {} : { limit }),
      ...(way === undefined ? {} : { way }),
      when: { now, zone },
    });
    if (planned.kind === "refused") return refusal(NO_PLAN, planned.why);
    const { found, way: given } = planned;
    tell?.({ states: found.states, seconds: (performance.now() - began) / 1000 });
    const lines = [...formatPlanned(planned), ...(why ? ["", ...formatWhy(planned)] : [])];
    const holds = found.kind === "plans" && !found.plans[0]!.length;
    if (!given) return { exit: holds ? 0 : 3, lines: [...lines, ...(out === undefined ? [] : [`Nothing was written to ${shown(out)}.`])] };
    if (out === undefined) return { exit: 0, lines };
    if (found.kind === "plans" && found.plans.length > 1 && way === undefined) return { exit: 1, lines: [...lines, `Nothing was written to ${shown(out)}: pick a way with --way.`] };
    const from = madeFromLines(await madeFrom(given.plan, tables));
    writeWhole(out, `${madeForLine(said.text)}\n${from.map((l) => `${l}\n`).join("")}${given.plan.text}\n${given.plan.asked ? `= ${askedLine(given.plan.asked, planned.telling)}\n` : ""}${given.plan.steps.map((one) => `= ${stepLine(one, planned.telling)}\n`).join("")}`);
    return { exit: 0, lines: [...lines, `Written to ${shown(out)}. What it would do, and the code to approve it by: npm run plan -- check ${shellWord(shown(out))} --app ${app}${folder === undefined ? "" : ` --folder ${shellWord(folder)}`}`] };
  } finally {
    await opened.close?.();
  }
}

/** Who starts a program of a run, and how it reaches them. */
export type Starter = {
  /** Puts a question's lines to the person and gives their reply; undefined when nobody is there. `gone`: it is no longer asked. */
  ask: (lines: string[], gone: AbortSignal) => Promise<string | undefined>;
  /** Gets each line that the person reads while the run goes on. */
  tell: (text: string) => void;
  env: NodeJS.ProcessEnv;
  clock?: Clock;
};

/** How a program left a run: its exit code and its last lines. */
export type Left = { exit: 0 | 1 | 3 | 4; lines: string[] };

const CLOCK: Clock = {
  now: Date.now,
  sleep: (ms, gone) => setTimeout(ms, undefined, { signal: gone }).catch((error: unknown) => { if (!gone.aborted) throw error; }),
};

const shown = (path: string): string => relative(process.cwd(), path);
const NO_PLAN = "No plan was made:";
const NOT_RUN = "Nothing was run:";
const NOT_DONE = "Nothing was done:";
const refusal = (head: string, refused: readonly string[]): Left => ({ exit: 1, lines: [head, ...refused.map((l) => `  ${l}`)] });
const inSession = ({ env }: Starter): boolean => !!env["CLAUDECODE"];
const refusedInSession = (flag: string, why: string): string => `\`${flag}\` is refused in a Claude Code session (\`CLAUDECODE\` is set): ${why}`;

/** The files beside a record: the application's state, and the run's log in Ageben. */
function besideOf(record: string): { kept: string; log: string } {
  const name = resolve(record).replace(/\.jsonl$/, "");
  return { kept: `${name}.world.json`, log: `${name}.log.gloss` };
}

const shellWord = (path: string): string => (/^[\w./-]+$/.test(path) ? path : `'${path.replace(/'/g, "'\\''")}'`);

/** The command that goes on with a run, for a shell. */
const resumeCommand = (record: string): string => `npm run plan -- resume ${shellWord(shown(record))}`;

/** Hold a record while `work` is done. One that can't be had is a refusal. */
async function holding(open: () => RecordFile, head: string, work: (held: RecordFile) => Promise<Left>): Promise<Left> {
  let held: RecordFile;
  try {
    held = open();
  } catch (error) {
    // fallback: a record that is not there, or that another program holds, is the person's to settle, and the refusal says so
    if (error instanceof RecordRefused) return refusal(head, [error.message]);
    throw error;
  }
  try {
    return await work(held);
  } finally {
    held.close();
  }
}

/** The setup of a record that this command began; none when another did, for an application that it doesn't know. */
function setupOf({ setup = {} }: StartLine): Setup | undefined {
  const { app, folder, policy } = setup;
  return app !== undefined && Object.hasOwn(APPS, app) ? { app, ...(folder === undefined ? {} : { folder }), ...(policy === undefined ? {} : { policy }) } : undefined;
}

/** One program of a run: the record it holds, where the run stood at the start, and `go`, which goes on with it from there. */
type Program = {
  held: RecordFile;
  record: string;
  begun: RunState;
  setup: Setup;
  server?: FilesystemAdapter | undefined;
  /** The application's state as the program before left it. */
  kept?: string;
  /** The question that an answer was given to beforehand. */
  answered?: LineOf<"question"> | undefined;
  go: (by: RunBy<Entity>) => Promise<RunState | { refused: string[] }>;
};

/** Let a program do what it can of its run, and say how it leaves it. */
async function programOf(program: Program, starter: Starter, tables: ClassifyTables): Promise<Left> {
  const { record, setup: { app, folder }, server, kept } = program;
  const opened = await APPS[app]!.open(tables, { ...(folder === undefined ? {} : { folder }), ...(server && { server }), kept: { ...(kept === undefined ? {} : { text: kept }), write: (text) => writeWhole(besideOf(record).kept, text) } });
  try {
    return await goOn(program, opened, starter, tables);
  } finally {
    await opened.close?.();
  }
}

async function goOn({ held, record, begun, setup, answered, go }: Program, opened: Opened, starter: Starter, tables: ClassifyTables): Promise<Left> {
  const { ask, tell, clock = CLOCK } = starter;
  const session = sessionOn(opened, tables, setup.policy === undefined ? [] : turnsOf(readRequired(setup.policy)));
  const lines: RecordLine[] = [];
  /** The question whose answer the run has yet to read. */
  let unread = answered;
  let state: RunState | { refused: string[] };
  try {
    state = await go({
      session,
      write: (line) => {
        held.write(line);
        lines.push(line);
        if (line.kind === "run") tell(`Record: ${shown(record)}`);
        else if (line.at === unread?.at && (line.kind === "question" || line.kind === "reply" || line.kind === "went")) {
          if (line.kind !== "reply") tell("Your answer was not used: that question is no longer asked.");
          unread = undefined;
        }
        formatRunLine(line, (at) => wordsAt(begun, at), begun.start.zone).forEach(tell);
      },
      ask: async (put, again, gone) => {
        if (again) unread = undefined;
        if (!inSession(starter)) return ask(formatPut(put, put.gloss === undefined ? undefined : spell({ gloss: put.gloss, english: put.english }, tables), again), gone);
        tell("Nobody is asked: in a Claude Code session, no reply is a person's.");
        return undefined;
      },
      clock,
      things: uiThings(session.host),
      agent: HOST,
      goalNow: (goal, on) => goalNow(goal, { session: { ...on, host: session.host }, agent: HOST, functions: opened.application.manifest.functions, rules: rulesIn(opened.application.manifest, tables) }),
    });
  } catch (error) {
    const last = lines.at(-1);
    if (!last) throw error;
    const where = last.kind === "call" && !last.query ? ` in ${last.call.application} ${last.call.name}, which may still have happened` : "";
    throw new Error(`The run broke off${where}. To go on with it: ${resumeCommand(record)}`, { cause: error });
  }
  if ("refused" in state) return refusal(NOT_RUN, state.refused);
  if (endOf(state)) return ending(state, [...held.lines, ...lines], besideOf(record).log, opened.application.manifest, tables);
  const rest = formatRest(state, resumeCommand(record), !lines.length);
  return { exit: 4, lines: [...rest.is.map(clip), ...rest.next] };
}

/** How a run that is over ended, with its log written. */
async function ending(state: RunState, lines: readonly RecordLine[], log: string, manifest: Manifest, tables: ClassifyTables): Promise<Left> {
  const end = endOf(state)!;
  writeWhole(log, await runLog(lines, [manifest], tables));
  return { exit: end.end === "done" ? 0 : 3, lines: [...formatEnd(end).map(clip), `Log in Ageben: ${shown(log)}`] };
}

/** Run a plan file's text on a new record, to its end or until it can only wait. `policy` is the path of the file of rules. */
export async function startRun(file: string, { app, folder, policy, approve, record, server, ...starter }: Starter & Setup & Shared & { approve?: string | undefined; record: string }): Promise<Left> {
  if (inSession(starter) && approve !== undefined) return refusal(NOT_RUN, [refusedInSession("--approve", "an agent can't approve a plan. With no approval, it runs each call that a rule allows")]);
  const tables = loadDefaultTables();
  const plan = readFile(file, tables);
  if ("refused" in plan) return refusal(NOT_RUN, plan.refused);
  const setup: Setup = { app, ...(folder === undefined ? {} : { folder: resolve(folder) }), ...(policy === undefined ? {} : { policy: resolve(policy) }) };
  const unfit = [...folderRefused(setup), ...(await outOfDate(file, app, tables))];
  if (unfit.length) return refusal(NOT_RUN, unfit);
  return holding(() => newRecord(record), NOT_RUN, async (held) => {
    const beside = besideOf(record);
    const taken = Object.values(beside).filter((path) => existsSync(path));
    if (taken.length) return refusal(NOT_RUN, taken.map((path) => `${shown(path)} is there already, and a record is for one run`));
    const begun = startOf({ kind: "run", plan: plan.text, ...(plan.goal === undefined ? {} : { goal: plan.goal }), zone: here(), setup, ...(approve === undefined ? {} : { approval: approve }) }, tables);
    try {
      return await programOf({ held, record, begun, setup, server, go: (by) => runPlan(begun.start, by) }, starter, tables);
    } finally {
      // Nothing was run, so nothing is left to go on with.
      if (!existsSync(record)) rmSync(beside.kept, { force: true });
    }
  });
}

/** Go on with the run of a record. `answer` is the person's reply to the question it stopped at; `app` and `folder`, when given, must be the record's. */
export async function resumeRun(record: string, { answer, app, folder, server, ...starter }: Starter & Shared & { answer?: string | undefined; app?: string | undefined; folder?: string | undefined }): Promise<Left> {
  if (inSession(starter) && answer !== undefined) return refusal(NOT_DONE, [refusedInSession("--answer", "no reply there is a person's")]);
  return holding(() => openRecord(record), NOT_DONE, async (held) => {
    // The files beside a record that a link leads to are beside the record itself.
    const path = realpathSync(record);
    if (!held.lines.length) return refusal(NOT_DONE, [`${shown(path)} holds no whole line: its program died before the run began. Run the plan anew, on another record`]);
    const tables = loadDefaultTables();
    const state = readRecord(held.lines, tables);
    const setup = setupOf(state.start);
    if (!setup) return refusal(NOT_DONE, [`${shown(path)} says no application that this command knows`]);
    const other = [
      ...(app !== undefined && app !== setup.app ? [`the run is for --app ${setup.app}, not ${app}`] : []),
      ...(folder !== undefined && resolve(folder) !== setup.folder ? [`the run is ${setup.folder === undefined ? "on no folder" : `on the folder ${shown(setup.folder)}`}, not ${shown(folder)}`] : []),
    ];
    if (other.length) return refusal(NOT_DONE, other);
    const beside = besideOf(path);
    const { keeps, manifest } = APPS[setup.app]!;
    if (endOf(state)) {
      const { exit, lines } = await ending(state, held.lines, beside.log, manifest(tables), tables);
      return { exit, lines: ["The run was over already.", ...lines] };
    }
    const { plan, approval } = state.start;
    const [question] = restOf(state).questions;
    const needed = [...(keeps ? [beside.kept] : []), ...(setup.folder === undefined ? [] : [setup.folder]), ...(setup.policy === undefined ? [] : [setup.policy])];
    const refused = [
      ...(answer !== undefined && !question ? ["the run has no open question, so there is nothing to answer"] : []),
      ...(approval !== undefined && approval !== (await approvalCode(plan)) ? [`the code ${approval} is not for the plan that the record holds`] : []),
      ...needed.filter((file) => !existsSync(file)).map((file) => `${shown(file)} is gone, and the run needs it`),
    ];
    if (refused.length) return refusal(NOT_DONE, refused);
    if (question && answer !== undefined) formatAnswer(question, answer).forEach(starter.tell);
    return programOf({ held, record: path, begun: state, setup, server, ...(keeps ? { kept: readRequired(beside.kept) } : {}), answered: answer === undefined ? undefined : question, go: (by) => drive(state, by, answer) }, starter, tables);
  });
}

/**
 * Asks on a terminal, one line to a reply. When a question is taken back, the person may be typing the answer to it, so
 * the next line is dropped: a number means something else to the next question. `close` lets the program end.
 */
export function terminal(from: Readable, print: (text: string) => void): Pick<Starter, "ask"> & { close: () => void } {
  const input = createInterface({ input: from });
  /** Replies that came before their question, as when they are piped in. */
  const early: string[] = [];
  let over = false;
  let reply: ((text?: string) => void) | undefined;
  let takenBack = false;
  input.on("line", (text) => {
    if (takenBack) print("Now the answer:");
    else if (reply) reply(text);
    else early.push(text);
    takenBack = false;
  });
  input.on("close", () => {
    over = true;
    reply?.();
  });
  return {
    ask: (lines, gone) => {
      print([...(takenBack ? ["The question before is no longer asked. Press Enter, and then answer this one:"] : []), ...lines].join("\n"));
      if (early.length || over) return Promise.resolve(early.shift());
      return new Promise((done) => {
        const mine = (text?: string): void => {
          reply = undefined;
          done(text);
        };
        reply = mine;
        gone.addEventListener("abort", () => {
          if (reply !== mine) return;
          mine();
          takenBack = true;
        }, { once: true });
      });
    },
    close: () => input.close(),
  };
}

/** Let a program of a run go on by `work`, with the person at this terminal. */
async function atTerminal(work: (starter: Starter) => Promise<Left>): Promise<void> {
  const { ask, close } = terminal(process.stdin, (text) => console.log(text));
  let left = LONG_LINES;
  const tell = (text: string): void => {
    if (left > 0) console.log(clip(text));
    else if (left === 0) console.log("More happens than is shown here; the record has all of it.");
    left--;
  };
  try {
    leave(await work({ ask, tell, env: process.env }));
  } finally {
    close();
  }
}

function leave({ exit, lines }: Left): void {
  (exit === 1 ? console.error : console.log)(lines.join("\n"));
  process.exitCode = exit;
}

/** Try each case of a file by a `make` of its own, with `flags`; the rules in the file `policy` hold for every one. */
async function makeCases(file: string, seconds: number, policy: string | undefined, flags: readonly string[]): Promise<void> {
  const dir = tmpPath("scratch", "plan-cases", String(process.pid));
  mkdirSync(dir, { recursive: true });
  process.exitCode = await runCases(casesOf(readRequired(file)), seconds, ([goal, ...rules], at) => {
    const inForce = resolve(dir, `${at + 1}.txt`);
    writeFileSync(inForce, [...(policy === undefined ? [] : [readRequired(policy)]), ...rules, ""].join("\n"));
    return ["--import", "tsx", fileURLToPath(import.meta.url), "make", goal!, "--policy", inForce, ...flags];
  }, (text) => console.log(text));
}

async function main(argv: string[]): Promise<void> {
  const parsed = cli.parse(argv);
  if (parsed.command === "resume") return atTerminal((starter) => resumeRun(parsed.args.record, { ...starter, ...parsed.flags }));
  const { app, policy } = parsed.flags;
  if (!app) cli.refuse(`${parsed.command} takes --app`);
  if (parsed.command === "make") {
    const { folder, limit, way, why, out, cases, seconds } = parsed.flags;
    const { goal } = parsed.args;
    if ((goal === undefined) === (cases === undefined)) cli.refuse("make takes a goal or --cases, one of them");
    if (cases === undefined ? seconds !== undefined : (out ?? way) !== undefined) cli.refuse("--seconds goes with --cases, and --out and --way with a goal");
    if (cases !== undefined) return makeCases(cases, Number(seconds ?? 30), policy, ["--app", app!, ...(folder === undefined ? [] : ["--folder", folder]), ...(limit === undefined ? [] : ["--limit", limit]), ...(why ? ["--why"] : [])]);
    return leave(await make(goal!, { tell: process.send?.bind(process),  app: app!, ...(folder === undefined ? {} : { folder }), ...(policy === undefined ? {} : { policy: turnsOf(readRequired(policy)) }), ...(limit === undefined ? {} : { limit: Number(limit) }), ...(way === undefined ? {} : { way: Number(way) }), why: !!why, ...(out === undefined ? {} : { out }) }));
  }
  const { folder } = parsed.flags;
  const file = readRequired(parsed.args.file);
  if (parsed.command === "run") {
    const { approve, record = tmpPath("state", "plan-runs", `${new Date().toISOString().replace(/[:.]/g, "-")}.jsonl`) } = parsed.flags;
    return atTerminal((starter) => startRun(file, { ...starter, app: app!, ...(folder === undefined ? {} : { folder }), ...(policy === undefined ? {} : { policy }), approve, record }));
  }
  const out = await check(file, app!, policy === undefined ? [] : turnsOf(readRequired(policy)), folder === undefined ? {} : { folder });
  if ("refused" in out) return leave(refusal("Nothing can be checked:", out.refused));
  const { lines } = out;
  if (lines.length <= LONG_LINES) return console.log(lines.map(clip).join("\n"));
  const path = tmpPath("logs", "plan-check-last.txt");
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${lines.join("\n")}\n`);
  console.log([...lines.slice(-4).map(clip), `${lines.length} lines in all, in ${tmpRel("logs", "plan-check-last.txt")}`].join("\n"));
}

if (basename(process.argv[1] ?? "") === "plan.ts") await main(process.argv.slice(2));
