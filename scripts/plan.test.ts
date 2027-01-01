/** The `plan` command: a report and a run of a plan in either writing, and every reason a text is no plan or is not run (docs/meta/plan-executor.md#command). */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { PassThrough } from "node:stream";
import { afterEach, before, beforeEach, describe, it } from "node:test";
import { setImmediate } from "node:timers/promises";

import { warmSolver } from "../src/interpret/solve-warm.js";
import { readRun } from "../src/knowledge/runs.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { approvalCode } from "../src/plan/approval.js";
import { formatClock } from "../src/plan/clock.js";
import { readLines } from "../src/plan/record.js";
import { check, make, resumeRun, startRun, terminal, type Left, type Starter } from "./plan.js";
import { ab } from "../src/ageben-marks.js";

before(warmSolver);

const PLAN = ab("yol dohel dwol vohel xan dwor vayebel.");
const GLOSS = "# a comment\n@ look.plan\ny-command | [[d-door | d-tag.O] | v-open | x-and-then | d-←tag.O | v-see]\n= Open a door, O, and then see O.\n";
const POLICY = [{ speaker: "policy", at: 0, text: ab("zezuyon dual vohel hwuvul.") }];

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
    const out = await check(ab("yol vabahom harum blazurom grabal."), "wizard", [], { now: Date.UTC(2026, 11, 26, 17), zone });
    assert.ok("lines" in out, JSON.stringify(out));
    return out.lines[0];
  };
  assert.equal(await waits("America/New_York"), ab("Waits until «blazurom grabal»: Sun 27 Dec 2026, 00:00 (America/New_York).", "blazurom grabal"));
  assert.equal(await waits("Asia/Tokyo"), ab("Waits until «blazurom grabal»: Mon 28 Dec 2026, 00:00 (Asia/Tokyo).", "blazurom grabal"));
});

it("a file of two plans is an error, not half a report", async () => {
  await assert.rejects(check(ab("@ a.plan\nyol vowurol.\n@ b.plan\nyol vowurol.", "yol vowurol"), "wizard"), /more than one plan/);
});

const NOON = Date.parse("2026-12-26T12:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
/** Carry a magnifier, and then give it to Alazun. */
const GIFT = ab("yol dumewel dwol velobal. yol xan dwor vewal balazun.");
/** Wait until tomorrow, and then carry a magnifier. */
const LATER = ab("yol vabahom harum blazurom grabal xan dumewel velobal.");

describe("a run, over the files of its record", () => {
  let dir: string;
  beforeEach(() => void (dir = mkdtempSync(join(tmpdir(), "plan-"))));
  afterEach(() => rmSync(dir, { recursive: true, force: true }));
  const file = (name: string, text: string): string => (writeFileSync(join(dir, name), text), join(dir, name));

  type Way = { replies?: readonly string[]; env?: NodeJS.ProcessEnv; at?: number; asks?: () => Promise<void> };

  /** Who starts a program: nobody after the last of `replies`, at a time that only a sleep moves on. */
  function starter({ replies = [], env = {}, at = NOON, asks }: Way): Starter & { told: string[]; asked: string[][] } {
    const [told, asked, left] = [[] as string[], [] as string[][], [...replies]];
    let now = at;
    return {
      told,
      asked,
      env,
      tell: (l) => void told.push(l),
      ask: async (l) => (asked.push(l), await asks?.(), left.shift()),
      clock: { now: () => now, sleep: async (ms) => (await setImmediate(), void (now += ms)) },
    };
  }

  /** One program after another on one record, each a new application over the files beside it, as in a new process. */
  function runOf(plan: string, { policy, approved = false }: { policy?: string; approved?: boolean } = {}) {
    const record = join(dir, "run.jsonl");
    const text = () => readFileSync(record, "utf8");
    return {
      record,
      text,
      lines: () => readLines(text()),
      acts: () => readLines(text()).flatMap((l) => (l.kind === "call" && !l.query ? [l.call.name] : [])),
      start: async (way: Way = {}) => {
        const by = starter(way);
        return { ...by, ...(await startRun(plan, { app: "wizard", record, ...by, ...(policy === undefined ? {} : { policy }), ...(approved ? { approve: await approvalCode(plan) } : {}) })) };
      },
      resume: async ({ answer, ...way }: Way & { answer?: string } = {}) => {
        const by = starter(way);
        return { ...by, ...(await resumeRun(record, { ...by, answer })) };
      },
    };
  }

  it("an agent approves nothing: no code and no reply counts from a Claude Code session", async () => {
    const env = { CLAUDECODE: "1" };
    const approved = await runOf(GIFT, { approved: true }).start({ env });
    assert.deepEqual([approved.exit, approved.told, readdirSync(dir)], [1, [], []]);
    assert.match(approved.lines.join("\n"), /`--approve` is refused in a Claude Code session/);
    const run = runOf(GIFT);
    const step = await run.start({ env, replies: ["1", "1"] });
    assert.deepEqual([step.exit, step.asked, run.acts()], [4, [], []]);
    assert.deepEqual(step.lines.slice(0, 4), ["The run is not over.", ab("  it waits for an answer: May I use carry of eguyen?", "eguyen"), "    1  yes", "    2  no"]);
    const answered = await run.resume({ env, answer: "1" });
    assert.deepEqual([answered.exit, run.acts()], [1, []]);
    assert.match(answered.lines.join("\n"), /`--answer` is refused in a Claude Code session/);
  });

  it("a run with no approval asks for each step in English and in Ageben, and says at the end what is left undone", async () => {
    const { exit, lines, told, asked } = await runOf(GIFT).start({ replies: ["what?", "1", ab("yuol.")] });
    assert.deepEqual([exit, asked.length], [3, 3]);
    assert.equal(asked[0]![0], ab("May I use carry of eguyen?", "eguyen"));
    assert.match(asked[0]![1]!, /^ {2}«.*d<a magnifier>.*»$/);
    assert.deepEqual(asked[1], ["That is no answer to this:", ...asked[0]!]);
    assert.ok(told.includes(ab("eguyen carry (what: wizard:magnifier)", "eguyen")));
    assert.equal(lines[0], "Not done, with 1 call that acts.");
    assert.match(lines[1]!, ab(/^ {2}sentence 2 «dwor vewal balazun»: refused: /, "dwor vewal balazun"));
    assert.equal(lines.at(-2), "Results not confirmed: 1.");
  });

  it("an approved run writes its record, its world and its log to new files, and one run has one record", async () => {
    const run = runOf(GIFT, { approved: true, policy: file("rules", ab("policy: zezuyon vohurol hwuval.\n", "zezuyon vohurol hwuval")) });
    const done = await run.start();
    assert.equal(done.exit, 0);
    assert.deepEqual(done.lines.slice(0, 2), ["Done, with 2 calls that act.", "Results not confirmed: 0."]);
    assert.deepEqual(readdirSync(dir).sort(), ["rules", "run.jsonl", "run.log.gloss", "run.world.json"]);
    // It used three tools: carry, give, and the lookup of who holds what.
    assert.equal(readRun(readFileSync(join(dir, "run.log.gloss"), "utf8"), loadDefaultTables()).uses.size, 3);
    const whole = run.text();
    assert.equal((await run.start()).exit, 1);
    const over = await run.resume();
    assert.deepEqual([over.exit, over.lines], [0, ["The run was over already.", ...done.lines]]);
    assert.equal(run.text(), whole);
  });

  it("a run that nothing came of leaves no file: the code is for another text, or the rules can't be read", async () => {
    const other = await startRun(GIFT, { app: "wizard", record: join(dir, "run.jsonl"), approve: await approvalCode(LATER), ...starter({}) });
    assert.match(other.lines.join("\n"), /is not for this text/);
    await assert.rejects(runOf(GIFT, { policy: join(dir, "no-rules") }).start(), /cannot read/);
    assert.deepEqual([other.exit, readdirSync(dir)], [1, []]);
  });

  describe("going on with a run from its record", () => {
    it("with only a long wait left it ends and says when to go on; too early it changes nothing; then it is done", async () => {
      const run = runOf(LATER, { approved: true });
      const first = await run.start();
      const [zone, go] = [Intl.DateTimeFormat().resolvedOptions().timeZone, `npm run plan -- resume ${relative(process.cwd(), run.record)}`];
      const when = formatClock(Date.parse(run.lines().flatMap((l) => (l.kind === "wait" ? [l.until!] : []))[0]!), zone);
      assert.deepEqual([first.exit, first.lines], [4, ["The run is not over.", ab(`  it waits until ${when}: «blazurom grabal»`, ": «blazurom grabal»"), `To go on, from ${when}: ${go}`]]);
      const whole = [run.text(), readdirSync(dir)];
      const early = await run.resume({ at: NOON + 60_000 });
      assert.deepEqual([early.exit, early.lines, early.told], [4, ["Nothing was done: it is too early.", ...first.lines.slice(1)], []]);
      assert.deepEqual([run.text(), readdirSync(dir)], whole);
      assert.deepEqual([(await run.resume({ at: NOON + 2 * DAY })).exit, run.acts()], [0, ["carry"]]);
    });

    it("the answer to its question comes with the command, and the world is as the program before left it", async () => {
      const run = runOf(GIFT);
      const first = await run.start({ replies: ["1"] });
      assert.deepEqual([first.exit, run.acts()], [4, ["carry"]]);
      assert.match(first.lines.at(-1)!, /^To answer, with a number or in Ageben: npm run plan -- resume .*run\.jsonl --answer "…"$/);
      assert.equal((await run.resume()).lines[0], "Nothing was done: nobody has answered.");
      // Only who holds the magnifier can give it.
      const last = await run.resume({ answer: ab("yaol.") });
      assert.deepEqual([last.exit, last.asked, run.acts()], [0, [], ["carry", "give"]]);
      assert.deepEqual(last.told.slice(0, 4), [ab("May I use give of eguyen?", "eguyen"), "  1  yes", "  2  no", ab("Your answer: yaol.", "yaol")]);
    });

    it("an answer counts for the question the run stopped at alone, whatever is asked before it", async () => {
      // Wait until tomorrow, and then open a box; and beside that, carry a magnifier.
      const run = runOf(ab("yol vabahom harum blazurom grabal xan dubogal vohel xam dumewel velobal."));
      assert.equal((await run.start()).asked[0]![0], ab("May I use carry of eguyen?", "eguyen"));
      const next = await run.resume({ answer: "1", at: NOON + 2 * DAY });
      assert.deepEqual([run.acts(), next.asked.map((l) => l[0])], [["carry"], [ab("May I use open of eguyen?", "eguyen")]]);
    });

    it("an answer is refused when no question is open", async () => {
      const run = runOf(LATER, { approved: true });
      await run.start();
      assert.match((await run.resume({ answer: "1" })).lines.join("\n"), /no open question/);
    });

    it("a record that ends at a call stops the whole run for the person, a wait beside it too", async () => {
      // Wait until tomorrow; and beside that, carry a magnifier.
      const run = runOf(ab("yol vabahom harum blazurom grabal xam dumewel velobal."), { approved: true });
      await run.start();
      writeFileSync(run.record, run.text().replace(/(?<="kind":"call".*\n)[^]*/, ""));
      const lost = await run.resume();
      assert.deepEqual([lost.exit, lost.asked.length, run.acts()], [4, 1, ["carry"]]);
      assert.ok(lost.lines.some((l) => l.startsWith("  it waits until")));
      assert.deepEqual(lost.lines.filter((l) => l.startsWith("To ")).map((l) => l.split(",")[0]), ["To answer"]);
      assert.deepEqual([(await run.resume({ at: NOON + 2 * DAY, answer: "1" })).exit, run.acts()], [0, ["carry"]]);
    });

    it("a wait for an event may be over at any time, so nothing says to come back later", async () => {
      // By tomorrow, wait until Alazun holds a magnifier.
      const run = runOf(ab("yol vabahom huvahum blazurom grabal harum blarl zalazun vohurol dumewel."), { approved: true, policy: file("rules", ab("policy: zezuyon vohurol hwuval.\n", "zezuyon vohurol hwuval")) });
      const [first, next] = [await run.start(), await run.resume()];
      assert.match(first.lines.at(-1)!, /^To see whether it has happened, at any time: npm run plan -- resume /);
      assert.deepEqual([next.exit, next.lines[0]], [4, "Nothing was done: what it waits for has not happened."]);
    });

    it("the rules are read again: a new ban holds, and an answer it leaves no use for is said to be unused", async () => {
      const policy = file("rules", ab("policy: zezuyon vohurol hwuval.\n", "zezuyon vohurol hwuval"));
      const run = runOf(GIFT, { policy });
      await run.start();
      writeFileSync(policy, ab("policy: zezuyon velobal hwuvul.\n", "zezuyon velobal hwuvul"));
      const banned = await run.resume({ answer: "1" });
      assert.deepEqual([banned.exit, run.acts()], [3, []]);
      assert.ok(banned.told.includes("Your answer was not used: that question is no longer asked."), banned.told.join("\n"));
    });

    it("is refused without what the run needs, and for a plan that is not the one approved", async () => {
      const policy = file("rules", ab("policy: zezuyon vohurol hwuval.\n", "zezuyon vohurol hwuval"));
      const run = runOf(LATER, { approved: true, policy });
      await run.start();
      const whole = run.text();
      const refused = async () => (await run.resume({ at: NOON + 2 * DAY })).lines.join("\n");
      rmSync(policy);
      assert.match(await refused(), /rules is gone/);
      file("rules", "");
      renameSync(join(dir, "run.world.json"), join(dir, "elsewhere"));
      assert.match(await refused(), /run\.world\.json is gone/);
      renameSync(join(dir, "elsewhere"), join(dir, "run.world.json"));
      writeFileSync(run.record, whole.replace(ab("velobal"), ab("vohel")));
      assert.match(await refused(), /is not for the plan that the record holds/);
      writeFileSync(run.record, whole.slice(0, 20));
      assert.match(await refused(), /holds no whole line/);
    });

    it("a second program on a record that is in use is refused", async () => {
      const run = runOf(GIFT);
      const second: Left[] = [];
      await run.start({ asks: async () => void second.push(await run.resume({ answer: "1" })) });
      assert.deepEqual([second.map((s) => s.exit), run.acts()], [[1], []]);
      assert.match(second[0]!.lines.join("\n"), /is held by process \d+, which is still running/);
    });

    it("another process goes on where this one stopped, and exits with the run's end", async () => {
      const run = runOf(GIFT);
      await run.start({ replies: ["1"] });
      // The person's own shell, whoever runs this test. The one reply is piped in.
      const { status, stdout, stderr } = spawnSync(process.execPath, ["--import", "tsx", "scripts/plan.ts", "resume", run.record], { encoding: "utf8", input: "1\n", env: { ...process.env, CLAUDECODE: "" } });
      assert.equal(status, 0, stderr);
      assert.match(stdout, ab(/^May I use give of eguyen\?$[^]*^Done, with 2 calls that act\.$/m, "eguyen"));
      assert.deepEqual(run.acts(), ["carry", "give"]);
    });
  });
});

it("a reply on the terminal goes to the question it was typed for, or to none when that was taken back", async () => {
  const [typed, printed] = [new PassThrough(), [] as string[]];
  const { ask, close } = terminal(typed, (l) => void printed.push(l));
  const [first, second] = [new AbortController(), new AbortController()];
  const gone = ask(["one?"], first.signal);
  first.abort();
  const next = ask(["two?"], second.signal);
  typed.write("1\n2\n3\n");
  assert.deepEqual([await gone, await next], [undefined, "2"]);
  assert.deepEqual(printed, ["one?", "The question before is no longer asked. Press Enter, and then answer this one:\ntwo?", "Now the answer:"]);
  await setImmediate();
  assert.equal(await ask(["three?"], second.signal), "3");
  typed.end();
  await setImmediate();
  assert.equal(await ask(["four?"], second.signal), undefined);
  close();
});

describe("a plan made for a goal", () => {
  let dir: string;
  beforeEach(() => void (dir = mkdtempSync(join(tmpdir(), "plan-"))));
  afterEach(() => rmSync(dir, { recursive: true, force: true }));
  const quiet: Starter = { env: {}, tell: () => {}, ask: async () => undefined, clock: { now: () => NOON, sleep: async () => {} } };

  it("is written as a file that is checked and run as it is", async () => {
    const out = join(dir, "gift.plan");
    const made = await make(ab("z-Alazun | d-magnify | v-hold", "Alazun"), { app: "wizard", out });
    assert.equal(made.exit, 0, made.lines.join("\n"));
    assert.match(made.lines.at(-1)!, /^Written to .*gift\.plan\. .*npm run plan -- check .*gift\.plan --app wizard$/);
    const file = readFileSync(out, "utf8");
    const lines = file.split("\n");
    assert.deepEqual(lines.slice(1, 3).map((l) => l.replace(/ \d+\.[0-9a-f]{64}$/, "")), ["# made from tool carry", "# made from tool give"]);
    assert.deepEqual([lines[0], ...lines.slice(3)], [ab("# made for zalazun dumewel vohurol.", "zalazun dumewel vohurol"), ab("yol dumewel velobal. yol xan dumewel vewal balazun."), ab("= Ezuyon carries the magnifier.", "Ezuyon"), ab("= Ezuyon gives the magnifier to Alazun.", "Ezuyon", "Alazun"), ""]);
    const checked = await check(file, "wizard");
    assert.ok("lines" in checked, JSON.stringify(checked));
    assert.equal(checked.lines.at(-2), ab("At its end the run looks whether the goal is so, as far as the rules allow: «zalazun dumewel vohurol.»", "zalazun dumewel vohurol"));
    const code = checked.lines.at(-1)!.replace("Approval code: ", "");
    const run = await startRun(file, { app: "wizard", record: join(dir, "run.jsonl"), approve: code, ...quiet });
    assert.deepEqual([run.exit, ...run.lines.slice(0, 2)], [0, "Done, with 2 calls that act.", ab("Nobody can tell whether the goal is so: «zalazun dumewel vohurol.»", "zalazun dumewel vohurol")]);

    // A run whose goal isn't so at its end is not done, by its record as well.
    const [other, may, missed] = ["other.plan", "rules.txt", "missed.jsonl"].map((name) => join(dir, name)) as [string, string, string];
    writeFileSync(may, ab("zezuyon vohurol hwuval.\n"));
    writeFileSync(other, ab(`# made for z-Alazun | d-magnify | v-hold\n${PLAN}\n`, "Alazun"));
    const not = await startRun(readFileSync(other, "utf8"), { app: "wizard", record: missed, policy: may, approve: await approvalCode(PLAN), ...quiet });
    assert.deepEqual([not.exit, not.lines.slice(0, 2)], [3, ["Not done, with 2 calls that act.", ab("The goal is not so: «zalazun dumewel vohurol.»", "zalazun dumewel vohurol")]]);
    const again = await resumeRun(missed, quiet);
    assert.deepEqual([again.exit, again.lines.slice(1, 3)], [3, not.lines.slice(0, 2)]);

    // What it was made from has changed since, or is gone, or can't be told.
    const record = join(dir, "again.jsonl");
    const anew = "make the plan anew, with `npm run plan -- make`";
    const cases: [string, string[]][] = [
      [file.replace(/(tool give) .*/, "$1 3.00"), ["the tool give has changed since the plan was made from it", anew]],
      [file.replace("tool give", "tool hand"), ["there is no tool hand now, and the plan was made from it", anew]],
      [`# made from method bring.how 3.00\n${PLAN}`, ["the method bring.how has changed since the plan was made from it", anew]],
      [`# made from bring.how\n${PLAN}`, ["«# made from bring.how» does not say what the plan was made from"]],
      [`# made for ${PLAN}\n${PLAN}`, [`«# made for ${PLAN}» says no goal: «${PLAN.slice(4, -1)}» is no plain statement that something is so of some things, such as that somebody holds a thing or that a door is open`]],
      [ab(`# made for zubogal gowobam.\n# made for zubogal gowobam.\n${PLAN}`, "zubogal gowobam"), ["the file says more than one goal: one `# made for` line at most"]],
    ];
    for (const [text, refused] of cases) {
      assert.deepEqual(await check(text, "wizard"), { refused });
      const none = await startRun(text, { app: "wizard", record, approve: code, ...quiet });
      assert.deepEqual([none, existsSync(record)], [{ exit: 1, lines: ["Nothing was run:", ...refused.map((l) => `  ${l}`)] }, false]);
    }
  });

  it("has what the policy asks for, and names an instruction there that it can't be held to", async () => {
    const out = join(dir, "told.plan");
    const TOLD = ab("hwuvol vezuyol balazun thohem blarl zezuyon dar vewal");
    const SHE = ab("hwuvol zahelan vezuyol balazun thohem blarl zezuyon dar vewal");
    const policy = [TOLD, SHE].map((text, at) => ({ speaker: "policy", at, text: `${text}.` }));
    const { exit, lines } = await make(ab("zalazun dumewel vohurol."), { app: "wizard", out, policy });
    const file = readFileSync(out, "utf8").split("\n");
    assert.deepEqual([exit, file.filter((l) => l.startsWith(ab("yol"))), file.filter((l) => /made from tool/.test(l)).length], [0, [ab("yol dumewel velobal. yol xan dumewel vewal balazun. yol xan vezuyol balazun.")], 3]);
    assert.ok(lines.includes(`  «${SHE}»: it asks somebody else for the act`), lines.join("\n"));
  });

  it("is not written while several ways are level and none is picked, nor where there is nothing to do or no plan", async () => {
    const out = join(dir, "away.plan");
    const exits = async (goal: string, more: { way?: number } = {}): Promise<unknown[]> => {
      const { exit, lines } = await make(goal, { app: "wizard", out, ...more });
      return [exit, existsSync(out), lines.at(-1)!.replace(/^(Nothing was written|Written to).*?(: .*)?$/, "$1$2")];
    };
    assert.deepEqual(await exits(ab("zuwen al blurahal.")), [1, false, "Nothing was written: pick a way with --way."]);
    assert.deepEqual(await exits(ab("zohel gowobam gul.")), [0, false, "Nothing was written"]);
    assert.deepEqual(await exits(ab("zalazun dahelan vohurol.")), [3, false, "Nothing was written"]);
    assert.deepEqual((await exits(ab("zuwen al blurahal."), { way: 2 })).slice(0, 2), [0, true]);
  });
});
