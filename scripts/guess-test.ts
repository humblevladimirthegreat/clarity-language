#!/usr/bin/env tsx
/**
 * The guess test (docs/meta/procedures/fresh-reader.md): readers who were never told what a form means say what they
 * take it to mean in a sentence, others say the word for a gap, and a second model compares the readings with the
 * meaning. Calls a paid model, so it costs money: it runs on request only, refuses under `verify`, and inside a run
 * needs a story that the user authorized. Output goes to `tmp/state/guess-test/` (gitignored; paid results, never
 * cleaned).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { BANDS, type Band } from "../src/lint/learning-order.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { morphGlossWords } from "../src/parse/morph-gloss.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath } from "../src/tmp-paths.js";
import { callTokens, estimateCallUsd, guardSpend, logCall, OverCapError, replyCost, spentLine, type PlannedCall } from "./lib/design-search/spending.js";
import type { Caller, CallRecord } from "./lib/fresh-reader.js";
import { git } from "./lib/git-run.js";
import { contextOf, holdsForm, planCalls, plannedCall, staleMarks, type ReaderCall } from "./lib/guess-test/ask.js";
import { AUDIT_ITEMS, elsewhereOf, formRuns, itemId, readItems, type GuessItem } from "./lib/guess-test/items.js";
import { JUDGE_ROUNDS, planJudging, plannedJudging, type JudgeCall } from "./lib/guess-test/judge.js";
import { paidRefusal } from "./lib/guess-test/paid.js";
import { formResults, reportLines, resultJson } from "./lib/guess-test/report.js";
import { askJudge, askReaders, AT_ONCE, expectedJudging, isRecorded, MOST_AT_ONCE, nearOnce, recordedAsk, scoreAll, type Ask } from "./lib/guess-test/run.js";
import { pickItems, SET_NAMES, type Fits, type SetName } from "./lib/guess-test/sets.js";
import { siteTaughtItems, taughtLines, unmetParts } from "./lib/guess-test/taught.js";
import { costKnown, modelCaller, ModelIdUnsetError, UnknownModelError, type ModelCaller } from "./lib/models/registry.js";

const STEP = "guess-test";

const cli = defineCli({
  summary:
    "The guess test: for each form, readers who know only the summaries a learner has read by then say what it means in\n" +
    "a sentence, others give the word for a gap, and a second model judges the readings against the meaning, each in\n" +
    `${JUDGE_ROUNDS} calls whose majority counts. Calls a paid model, so it costs money: prints the estimate first, refuses under\n` +
    "`npm run verify`, and inside a run needs --story.\n" +
    "Writes tmp/state/guess-test/: replies.jsonl (replies by model, prompt and reader, reused by a rerun) and the\n" +
    "report. Procedure: docs/meta/procedures/fresh-reader.md.",
  flags: {
    set: { type: "string", value: "SET", choices: [...SET_NAMES], help: "the audit's shortlist with as many taught forms made of parts already shown, its strong or possible ideas, or every taught form" },
    band: { type: "string", value: "BAND", choices: [...BANDS], help: "only the taught forms of this band" },
    form: { type: "string", gathers: true, value: "WORD", help: "only these forms, from the set or, without --set, from all the items" },
    items: { type: "string", path: true, value: "FILE", help: `the proposed forms (default ${AUDIT_ITEMS})` },
    readers: { type: "string", value: "N", default: "3", check: (v: string) => /^[1-9]\d*$/.test(v) || "a whole number from 1", help: "readers of each form in each direction" },
    model: { type: "string", value: "M", default: "standard", help: "the readers' model: a tier or an alias (npm run models)" },
    judge: { type: "string", value: "M", default: "deep", help: "the judge's model, of a higher tier than the readers'" },
    "at-once": { type: "string", value: "N", default: String(AT_ONCE), check: (v: string) => (/^[1-9]\d*$/.test(v) && Number(v) <= MOST_AT_ONCE) || `a whole number from 1 to ${MOST_AT_ONCE}`, help: `calls that run at once, ${MOST_AT_ONCE} at most; the number paid for stays the same` },
    "dry-run": { type: "boolean", help: "print each prompt, its summaries by their length, and the estimate; write the whole prompts to prompts.md; make no call" },
    "over-cap": { type: "boolean", help: "run although the estimate is over the cap; a phase owner passes it only when its story's line covers it" },
    story: { type: "string", value: "ID", help: "inside a run: the story whose **Paid runs:** line on main authorizes the set" },
    out: { type: "string", path: true, value: "FILE", help: "the report (default tmp/state/guess-test/SET.md)" },
    json: { type: "string", path: true, value: "FILE", help: "also write each form's result here as JSON, numbered as the report's headings then are" },
    fresh: { type: "boolean", help: "ignore recorded replies and call again" },
  },
  exits: { 0: "the report written, or the dry run printed", 1: "a call failed, and a rerun carries on from the recorded replies; or an item's `taughtElsewhere` mark no longer fits its section, and no call was made", 2: "a bad flag, or a run it refuses", 3: "the estimate is over the cap" },
});

const { flags } = cli.parse(process.argv.slice(2));
const set = flags.set as SetName | undefined;
const why = paidRefusal({ env: process.env, dryRun: flags["dry-run"], set, otherItems: flags.items !== undefined, overCap: flags["over-cap"], story: flags.story, root: REPO_ROOT, git });
if (why) cli.refuse(why);
const forms: string[] = flags.form ?? [];
if (set === undefined && flags.band === undefined && forms.length === 0) cli.refuse("wants --set, --band or --form");

const OUT = tmpPath("state", STEP);
const EMPTY = join(OUT, "empty");
mkdirSync(EMPTY, { recursive: true });

/** The model behind a flag; one whose cost would be unknown is refused, since the spending guard could not count it. */
function callerOf(flag: "model" | "judge"): ModelCaller {
  let caller: ModelCaller;
  try {
    caller = modelCaller(flags[flag], { cwd: EMPTY });
  } catch (error) {
    if (error instanceof UnknownModelError || error instanceof ModelIdUnsetError) cli.refuse(`--${flag}: ${error.message}`);
    throw error;
  }
  if (!costKnown(caller.model)) cli.refuse(`--${flag} ${flags[flag]}: ${caller.model.id} has no price and its provider reports no cost, so the spending guard cannot count it`);
  return caller;
}
const reader = callerOf("model");
const judge = callerOf("judge");
if (reader.model.id === judge.model.id) cli.refuse(`--judge: the readers' model, ${reader.model.id}, can't judge its own readings`);

const tables = loadDefaultTables();
const glossOf = (sentence: string, form: string): string => {
  const [run] = formRuns(sentence, form);
  if (!run) throw new Error(`\`${form}\` stands nowhere in \`${sentence}\``);
  const before = sentence.slice(0, run.start).split(/\s+/).filter(Boolean).length;
  return morphGlossWords(sentence, tables).slice(before, before + form.split(" ").length).map((w) => w.gloss).join(" ");
};
const taught = siteTaughtItems(glossOf);
const fits: Fits = { askable: (i) => !holdsForm(contextOf(i), i.form), fair: (i) => unmetParts(i.form, contextOf(i)).length === 0 };
let items: GuessItem[];
try {
  items = pickItems({ set, band: flags.band as Band | undefined, forms }, taught.items, readItems(flags.items ?? join(REPO_ROOT, AUDIT_ITEMS)), fits);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
const stale = staleMarks(items);
if (stale.length) {
  console.error(`${stale.join("\n")}\nmark each with the section that teaches its word now, or take its mark off`);
  process.exit(1);
}
const plan = planCalls(items, { readers: Number(flags.readers), tables });
const barLines = set === "shortlist" ? [`the bar: taught forms made only of parts their summaries show, ${taught.items.filter((i) => fits.askable(i) && fits.fair(i)).length} of the ${taught.items.filter(fits.askable).length} that can be asked`] : [];
for (const line of [...taughtLines(taught), ...barLines]) console.log(line);
for (const item of plan.withheld) console.log(`not asked: ${itemId(item)}: the summaries hold \`${item.form}\``);
for (const item of plan.asked) if (elsewhereOf(item) !== undefined) console.log(`asked, taught elsewhere: ${itemId(item)}: \`${item.form}\` in ${elsewhereOf(item)}`);
if (plan.calls.length === 0) {
  console.log("no form is left to ask about");
  process.exit(0);
}

const REPLIES = join(OUT, "replies.jsonl");
const near = nearOnce(tables);
const recorded = { reader: isRecorded(REPLIES, reader.model.id), judge: isRecorded(REPLIES, judge.model.id) };
const toCall = flags.fresh ? plan.calls : plan.calls.filter((c) => !recorded.reader(c, c.reader));
const calls: CallRecord[] = [];
let spent = 0;

/** A model's calls, each logged and its cost counted, a reply that turns out malformed included. */
function askOf(caller: ModelCaller, planned: (prompt: string) => PlannedCall): Ask {
  const call: Caller = async (system, prompt, schema) => {
    const reply = await caller.complete({ system, prompt, schema });
    spent += replyCost(STEP, reply);
    const { promptChars, output } = planned(prompt);
    logCall(STEP, callTokens(promptChars, output), reply, 1);
    return reply;
  };
  return recordedAsk({ call, model: caller.model.id, file: REPLIES, calls, fresh: flags.fresh });
}
const plannedOf = <T extends { prompt: string }>(list: readonly T[], of: (t: T) => PlannedCall) => {
  const byPrompt = new Map(list.map((c) => [c.prompt, c]));
  return (prompt: string): PlannedCall => of(byPrompt.get(prompt)!);
};
const askReader = askOf(reader, plannedOf<ReaderCall>(plan.calls, plannedCall));

// With every reading recorded the judge's calls are known; until then they are estimated from what readers would say.
const known = toCall.length === 0 ? planJudging(await askReaders(plan.calls, askReader), near).filter((c) => !recorded.judge(c, c.reader)) : undefined;
const judging = known ?? expectedJudging(plan.calls, near);
const estimate = estimateCallUsd(reader.model.id, toCall.map(plannedCall)) + estimateCallUsd(judge.model.id, judging.map(plannedJudging));

if (flags["dry-run"]) {
  const whole = [
    ...[...new Map(plan.calls.map((c) => [c.prompt, c])).values()].map((c) => ({ who: plan.calls.filter((o) => o.prompt === c.prompt).map((o) => o.reader).join(", "), ...c })),
    ...judging.map((c) => ({ who: c.reader, ...c })),
  ];
  for (const c of whole) {
    const task = c.prompt.lastIndexOf("\n## Task\n");
    console.log(`===== ${c.who}\n${c.system}\n\n${task < 0 ? c.prompt : `[the summaries: ${task} characters]\n${c.prompt.slice(task)}`}\n`);
  }
  const file = join(OUT, "prompts.md");
  writeFileSync(file, whole.map((c) => `===== ${c.who}\n${c.system}\n\n${c.prompt}\n`).join("\n"));
  console.log(`the whole prompts: ${file}`);
}
console.log(`${STEP}: ${plan.asked.length} forms (${plan.withheld.length} not asked), ${plan.calls.length} reader calls to ${reader.model.id} (${plan.calls.length - toCall.length} recorded), ${judging.length} judge calls to ${judge.model.id}`);
try {
  guardSpend(STEP, estimate, flags["over-cap"]);
} catch (error) {
  if (!(error instanceof OverCapError)) throw error;
  if (!flags["dry-run"]) {
    console.error(error.message);
    process.exit(3);
  }
  console.log(`${STEP}: a run needs --over-cap`);
}
if (flags["dry-run"]) {
  // A pipe takes the prompts in parts, and an exit before it has them all would cut off the estimate.
  await new Promise<void>((done) => process.stdout.write("", () => done()));
  process.exit(0);
}

try {
  const atOnce = Number(flags["at-once"]);
  const answers = await askReaders(plan.calls, askReader, atOnce);
  const judgeCalls: JudgeCall[] = planJudging(answers, near);
  const judged = await askJudge(judgeCalls, askOf(judge, plannedOf(judgeCalls, plannedJudging)), atOnce);
  const out = flags.out ?? join(OUT, `${set ?? "forms"}.md`);
  const notes = [
    `Readers: ${reader.model.id}, ${flags.readers} each way. Judge: ${judge.model.id}, ${JUDGE_ROUNDS} rounds.`,
    `${spentLine(STEP, estimate, spent)}.`,
    ...taughtLines(taught).slice(0, 1),
    ...barLines,
  ];
  const results = formResults(judged, scoreAll(answers, tables));
  writeFileSync(out, reportLines({ title: `Guess test: ${set ?? "forms"}`, judged, results, withheld: plan.withheld, notes, numbered: flags.json !== undefined }).join("\n"));
  console.log(`report: ${out}`);
  if (flags.json !== undefined) {
    writeFileSync(flags.json, `${JSON.stringify(results.map((r, i) => resultJson(r, i + 1)), null, 2)}\n`);
    console.log(`results: ${flags.json}`);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  console.error("a rerun of the same command carries on from the recorded replies");
  process.exitCode = 1;
} finally {
  console.log(spentLine(STEP, estimate, spent));
}
