/** The `plan` command: a report and a run of a plan in either writing, and every reason a text is no plan or is not run (docs/meta/plan-executor.md#command). */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it } from "node:test";

import { readRun } from "../src/knowledge/runs.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { approvalCode } from "../src/plan/approval.js";
import { formatEnd } from "../src/plan/format-run.js";
import { endOf, readLines, readRecord, type RecordLine } from "../src/plan/record.js";
import { check, runFile, type RunOptions } from "./plan.js";

const PLAN = "yol dohel dwol vohel xan dwor vayebel.";
const GLOSS = "# a comment\n@ look.plan\ny-command | [[d-door | d-tag.O] | v-open | x-and-then | d-←tag.O | v-see]\n= Open a door, O, and then see O.\n";
const POLICY = [{ speaker: "policy", at: 0, text: "zezuyon dual vohel hwuvul." }];

it("a plan in Ageben and in morph gloss gets one report, which ends with the code; the policy counts", async () => {
  const [ageben, gloss] = [await check(PLAN, "wizard"), await check(GLOSS, "wizard")];
  assert.ok("lines" in ageben, JSON.stringify(ageben));
  assert.deepEqual(gloss, ageben);
  assert.match(ageben.lines.at(-1)!, /^Approval code: [0-9a-f]{16}$/);
  const banned = await check(PLAN, "wizard", POLICY);
  assert.ok("lines" in banned && banned.lines.some((l) => l.includes(`banned by «${POLICY[0]!.text}»`)));
  assert.equal(banned.lines.at(-1), ageben.lines.at(-1));
});

it("a wait's clock time is counted from the moment of the check, in the person's time zone", async () => {
  const waits = async (zone: string) => {
    const out = await check("yol vabahom harum blazurom grabal.", "wizard", [], { now: Date.UTC(2026, 11, 26, 17), zone });
    assert.ok("lines" in out, JSON.stringify(out));
    return out.lines[0];
  };
  assert.equal(await waits("America/New_York"), "Waits until «blazurom grabal»: Sun 27 Dec 2026, 00:00 (America/New_York).");
  assert.equal(await waits("Asia/Tokyo"), "Waits until «blazurom grabal»: Mon 28 Dec 2026, 00:00 (Asia/Tokyo).");
});

it("a text that is no plan prints every refusal and exits with an error", () => {
  const dir = mkdtempSync(join(tmpdir(), "plan-"));
  try {
    const file = join(dir, "bad.ab");
    writeFileSync(file, "zazozon vowurol. yul dohel vohel. yol vowurol.\n");
    const { status, stderr, stdout } = spawnSync("npx", ["--no-install", "tsx", "scripts/plan.ts", "check", file, "--app", "wizard"], { encoding: "utf8" });
    assert.deepEqual([status, stdout], [1, ""]);
    assert.match(stderr, /sentence 1: it states something[^]*sentence 2: a \*don't\* is no step/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

it("a file of two plans is an error, not half a report", async () => {
  await assert.rejects(check("@ a.plan\nyol vowurol.\n@ b.plan\nyol vowurol.", "wizard"), /more than one plan/);
});

/** Carry a magnifier, and then give it to Alazun. */
const GIFT = "yol dumewel dwol velobal. yol xan dwor vewal balazun.";

/** Run a plan in this process: the record's lines, what the person read, and what they were asked. */
async function runIn(text: string, { replies = [], env = {}, ...options }: Partial<Pick<RunOptions, "approve" | "policy" | "env">> & { replies?: string[] }) {
  const lines: RecordLine[] = [];
  const told: string[] = [];
  const asked: string[][] = [];
  const left = [...replies];
  const out = await runFile(text, { app: "wizard", env, ...options, write: (l) => void lines.push(l), tell: (l) => void told.push(l), ask: async (l) => (asked.push(l), left.shift()) });
  return { out, lines, told, asked };
}

it("an agent approves nothing: no code and no reply counts from a Claude Code session", async () => {
  const env = { CLAUDECODE: "1" };
  const approved = await runIn(GIFT, { env, approve: await approvalCode(GIFT) });
  assert.ok("refused" in approved.out && /`--approve` is refused in a Claude Code session/.test(approved.out.refused.join()));
  assert.deepEqual([approved.lines, approved.told], [[], []]);
  const step = await runIn(GIFT, { env, replies: ["1", "1"] });
  assert.ok("rest" in step.out);
  assert.deepEqual(step.out.rest, ["The run is not over.", "  it waits for an answer: May I use carry of eguyen?"]);
  assert.deepEqual([step.asked, step.lines.filter((l) => l.kind === "call" || l.kind === "reply")], [[], []]);
});

it("a run with no approval asks for each step in English and in Ageben, and says at the end what is left undone", async () => {
  const { out, told, asked } = await runIn(GIFT, { replies: ["what?", "1", "yuol."] });
  assert.ok("end" in out);
  assert.equal(asked.length, 3);
  assert.equal(asked[0]![0], "May I use carry of eguyen?");
  assert.match(asked[0]![1]!, /^ {2}«.*d<a magnifier>.*»$/);
  assert.deepEqual(asked[1], ["That is no answer to this:", ...asked[0]!]);
  assert.ok(told.includes("eguyen carry (what: wizard:magnifier)"));
  const end = formatEnd(out.end);
  assert.equal(end[0], "Not done, with 1 call that acts.");
  assert.match(end[1]!, /^ {2}sentence 2 «dwor vewal balazun»: refused: /);
  assert.equal(end.at(-1), "Results not confirmed: 1.");
});

it("an approved run writes its record and its log to new files, and ends with 0 only when the plan is done", async () => {
  const dir = mkdtempSync(join(tmpdir(), "plan-"));
  const file = (name: string, text: string): string => (writeFileSync(join(dir, name), text), join(dir, name));
  // The person's own shell, whoever runs this test.
  const plan = (...args: string[]) => spawnSync("npx", ["--no-install", "tsx", "scripts/plan.ts", "run", ...args, "--app", "wizard"], { encoding: "utf8", input: "", env: { ...process.env, CLAUDECODE: "" } });
  try {
    const args = [file("gift.ab", GIFT), "--approve", await approvalCode(GIFT), "--policy", file("rules", "policy: zezuyon vohurol hwuval.\n"), "--record", join(dir, "gift.jsonl")];
    const { status, stdout, stderr } = plan(...args);
    assert.equal(status, 0, stderr);
    assert.match(stdout, /^Done, with 2 calls that act\.\nResults not confirmed: 0\.$/m);
    assert.deepEqual(readdirSync(dir).sort(), ["gift.ab", "gift.jsonl", "gift.log.gloss", "rules"]);
    const tables = loadDefaultTables();
    const lines = readLines(readFileSync(join(dir, "gift.jsonl"), "utf8"));
    assert.equal(endOf(readRecord(lines, tables))!.end, "done");
    // It used three tools: carry, give, and the lookup of who holds what.
    assert.equal(readRun(readFileSync(join(dir, "gift.log.gloss"), "utf8"), tables).uses.size, 3);
    // A record is for one run: the same file is refused, and stays as it was.
    const again = plan(...args);
    assert.deepEqual([again.status, again.stdout], [2, ""]);
    assert.equal(readLines(readFileSync(join(dir, "gift.jsonl"), "utf8")).length, lines.length);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
