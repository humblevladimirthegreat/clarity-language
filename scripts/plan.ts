#!/usr/bin/env node
/** The `plan` command: what a plan would do, before anything runs (docs/meta/plan-executor.md#command). */
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname } from "node:path";

import { turnsOf } from "../src/agent/permissions/cli.js";
import { defineCli } from "../src/define-cli.mjs";
import { readRequired } from "../src/fs-required.js";
import { worldApplication, worldManifest } from "../src/game/application.js";
import { buildApplicationData, buildGameData } from "../src/game/build.js";
import { createEngine } from "../src/game/engine.js";
import { createUiHost, type Application } from "../src/generic-ui/host.js";
import type { Turn } from "../src/interpret/log.js";
import { createSession } from "../src/interpret/run.js";
import type { ClassifyTables } from "../src/parse/classify.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { approvalCode } from "../src/plan/approval.js";
import { formatRehearsal } from "../src/plan/format-rehearsal.js";
import { planText, readPlanText } from "../src/plan/read-gloss.js";
import { refusalText } from "../src/plan/read-plan.js";
import { rehearse } from "../src/plan/rehearse.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { clip } from "./lib/build-output.js";

/** A rehearsal longer than this many lines goes to a log file. */
const LONG_LINES = 80;

/** The applications a plan can be checked on, each made anew. */
const APPS: Readonly<Record<string, (tables: ClassifyTables) => Application>> = {
  wizard: (tables) => worldApplication(createEngine(tables, buildGameData(tables)), worldManifest(buildApplicationData(), tables), tables),
};

/** The host's name word, which a policy's rules name, and the person's. */
const HOST = "ezuyon";
const PERSON = "azozon";

const cli = defineCli({
  summary: "Plans in Ageben (docs/meta/plan-executor.md): what one would do, before anything runs.",
  commands: {
    check: {
      summary: `Prints what a plan would do and does none of it (docs/meta/plan-executor.md#rehearsal): each step's call, whether it
is allowed, and whether its result can be checked; then the waits, the questions, the most calls, and the code to
approve this exact text by. Past ${LONG_LINES} lines the steps go to tmp/logs/plan-check-last.txt.`,
      flags: {
        app: { type: "string", value: "APP", choices: Object.keys(APPS), help: "the application the plan is for" },
        policy: { type: "string", value: "FILE", path: true, help: `the rules in force, one turn per line; the agent they name is ${HOST}` },
      },
      args: [{ name: "file", path: true, help: "the plan, in Ageben or morph gloss; `#`, `=` and `@` lines are skipped" }],
      exits: { 0: "printed", 1: "the text is no plan (each reason printed)" },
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

/** The rehearsal of a plan file's text as lines, or in `refused` why it is no plan. */
export async function check(file: string, app: string, policy: readonly Turn[] = []): Promise<{ lines: string[] } | { refused: string[] }> {
  const tables = loadDefaultTables();
  const plan = planText(planOf(file), tables);
  if ("why" in plan) return { refused: [plan.why] };
  const read = readPlanText(plan.text, tables);
  if ("why" in read) return { refused: [read.why] };
  if ("refusals" in read) return { refused: read.refusals.map(refusalText) };
  const host = createUiHost({ applications: [APPS[app]!(tables)], tables, name: HOST, person: PERSON, policy });
  const rehearsal = await rehearse(read.sentences, { ...createSession(host, tables), host });
  return { lines: [...formatRehearsal(rehearsal), `Approval code: ${await approvalCode(plan.text)}`] };
}

async function main(argv: string[]): Promise<void> {
  const parsed = cli.parse(argv);
  const { app, policy } = parsed.flags;
  if (!app) cli.refuse("check takes --app");
  const out = await check(readRequired(parsed.args.file), app!, policy === undefined ? [] : turnsOf(readRequired(policy)));
  if ("refused" in out) {
    console.error(["This is no plan:", ...out.refused.map((l) => `  ${l}`)].join("\n"));
    process.exitCode = 1;
    return;
  }
  const { lines } = out;
  if (lines.length <= LONG_LINES) return console.log(lines.map(clip).join("\n"));
  const path = tmpPath("logs", "plan-check-last.txt");
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${lines.join("\n")}\n`);
  console.log([...lines.slice(-4).map(clip), `${lines.length} lines in all, in ${tmpRel("logs", "plan-check-last.txt")}`].join("\n"));
}

if (basename(process.argv[1] ?? "") === "plan.ts") await main(process.argv.slice(2));
