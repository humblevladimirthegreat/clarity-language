/**
 * A run that waits, asks, loses a call or dies, on the wizard's world (docs/meta/plan-executor.md#driver). A later program
 * is a new host and a new conversation over the same world, with nothing of the run but its lines.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { worldApplication, worldManifest, type WorldApplication } from "../game/application.js";
import { buildApplicationData, buildGameData } from "../game/build.js";
import { createEngine, type EngineData } from "../game/engine.js";
import type { Args, CallResult } from "../generic-ui/adapter.js";
import type { Entity } from "../generic-ui/described.js";
import { createUiHost, type UiHost } from "../generic-ui/host.js";
import type { Manifest } from "../generic-ui/manifest.js";
import type { Session } from "../interpret/host.js";
import { createSession } from "../interpret/run.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { approvalCode } from "./approval.js";
import { drive, MINUTE_MS, runPlan, uiThings } from "./driver.js";
import { goalNow } from "./goal.js";
import { endOf, readLines, readRecord, restOf, writeLine, type RecordLine } from "./record.js";
import { rulesOf } from "./trial-copy.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
let data: EngineData;
let manifest: Manifest;
before(warmSolver);
before(() => {
  data = buildGameData(tables);
  manifest = worldManifest(buildApplicationData(), tables);
});

const START = Date.parse("2026-12-26T12:00:00Z");
/** Carry a magnifier, and then give it to Alazun. */
const GIFT = ab("yol dumewel dwol velobal. yol xan dwor vewal balazun.");
/** Carry a magnifier. Give it to Alazun, or failing that sit. */
const BACKUP = ab("yol dumewel dwol velobal. yol xan dwor vewal balazun xen vehohel.");
const MAY_HOLD = ab("zezuyon vohurol hwuval.");
const MAY_OPEN = ab("zezuyon dual vohel hwuval.");
const LOST: CallResult = { ok: false, reason: "no answer in 30 seconds; it may still have happened", lost: true };

type Tool = (args: Args, real: () => CallResult | Promise<CallResult>) => CallResult | Promise<CallResult>;
type Options = { approve?: boolean; policy?: readonly string[]; fake?: Readonly<Record<string, Tool>>; replies?: readonly string[]; repeat?: boolean; at?: number; answeredAt?: number; dieAfter?: number };

/** One program after another over one world: the first starts the plan, and each later one goes on from the lines. */
function world(plan: string, goal?: string) {
  const app: WorldApplication = worldApplication(createEngine(tables, data), manifest, tables);
  const calls: string[] = [];
  const lines: RecordLine[] = [];
  async function program({ approve = true, policy = [MAY_HOLD], fake = {}, replies = [], repeat = false, at = START, answeredAt, dieAfter = Infinity }: Options = {}) {
    let now = at;
    const polls: number[] = [];
    const asked: string[] = [];
    const left = [...replies];
    const late: (() => void)[] = [];
    const adapter = {
      ...app.adapter,
      call: (tool: string, args: Args, ...rest: []) => {
        calls.push(tool);
        if (tool === "held") polls.push((now - at) / MINUTE_MS);
        const real = () => app.adapter.call(tool, args, ...rest);
        return fake[tool] ? fake[tool](args, real) : real();
      },
    };
    const made: UiHost = createUiHost({ applications: [{ manifest: app.manifest, self: app.self!, adapters: { game: adapter } }], tables, name: ab("ezuyon"), person: ab("azozon"), policy: policy.map((text, i) => ({ speaker: "policy", at: i, text })) });
    const host: UiHost = repeat ? { ...made, mayRepeat: () => true } : made;
    const by = {
      session: { ...createSession(host, tables), host },
      write: (line: RecordLine) => {
        if (lines.length >= dieAfter) throw new Error("killed");
        lines.push(line);
      },
      ask: async (put: { asks: string }) => {
        asked.push(put.asks);
        if (answeredAt !== undefined) await new Promise<void>((done) => late.push(done));
        return left.shift();
      },
      clock: {
        now: () => now,
        sleep: async (ms: number) => {
          now += ms;
          if (answeredAt !== undefined && now >= answeredAt) late.splice(0).forEach((done) => done());
          await new Promise((done) => setImmediate(done));
        },
      },
      things: uiThings(host),
      agent: ab("ezuyon"),
      goalNow: (text: string, on: Session<Entity>) => goalNow(text, { session: { ...on, host }, agent: ab("ezuyon"), functions: manifest.functions, rules: rulesOf([manifest], tables) }),
    };
    const state = lines.length ? await drive(readRecord(readLines(lines.map(writeLine).join("\n")), tables), by) : await runPlan({ plan, zone: "UTC", ...(goal === undefined ? {} : { goal }), ...(approve ? { approval: await approvalCode(plan) } : {}) }, by);
    assert.ok(!("refused" in state), JSON.stringify(state));
    return { asked, polls, end: endOf(state)?.end, goal: endOf(state)?.goal?.so, why: endOf(state)?.undone.map((u) => u.why), rest: restOf(state) };
  }
  return { program, lines, calls, acts: () => calls.filter((c) => c !== "held" && c !== "where") };
}

describe("a program that dies", () => {
  for (const [name, options] of [["approved", {}], ["with no approval", { approve: false, replies: ["1", "1"] }]] as [string, Options][])
    it(`${name}: a new one goes on after any line, with the same calls and the same end`, async () => {
      const whole = world(GIFT);
      assert.equal((await whole.program(options)).end, "done");
      for (let k = 1; k < whole.lines.length; k++) {
        const w = world(GIFT);
        await assert.rejects(w.program({ ...options, dieAfter: k }), /killed/);
        const answered = w.lines.filter((l) => l.kind === "reply").length;
        const last = w.lines.at(-1)!;
        const next = await w.program({ replies: [...(last.kind === "call" && !last.query ? ["1"] : []), ...(options.replies ?? []).slice(answered)] });
        if (last.kind === "call" && !last.query) assert.equal(next.asked[0], "lost", `after ${k} lines`);
        // A lookup whose answer was cut off is not made again, and its result is then not confirmed.
        assert.deepEqual([w.acts(), next.end], [whole.acts(), "done"], `after ${k} lines: ${JSON.stringify(last)}`);
      }
    });

  it("in its look for the goal: a new one goes on with it, and calls no query again", async () => {
    const HELD = ab("zalazun dumewel vohurol.");
    const whole = world(GIFT, HELD);
    assert.deepEqual(await whole.program().then(({ end, goal }) => [end, goal]), ["done", "yes"]);
    const plan = whole.lines.findLastIndex((l) => l.kind === "went") + 1;
    assert.ok(whole.lines.length > plan + 1, "the goal takes a query");
    for (let k = plan; k < whole.lines.length; k++) {
      const w = world(GIFT, HELD);
      await assert.rejects(w.program({ dieAfter: k }), /killed/);
      const { end, goal, asked } = await w.program();
      const cut = whole.lines[k - 1]!.kind === "call";
      // Nobody knows what a call that was cut off said, so it may be the one that told the goal.
      assert.deepEqual([end, asked, w.calls], ["done", [], whole.calls], `after ${k} lines`);
      assert.ok(goal === "yes" || (cut && goal === "cannot-tell"), `after ${k} lines: ${goal}`);
    }
  });
});

describe("a call with no answer", () => {
  /** The act happens, and its answer is lost. */
  const cutOff: Tool = async (_, real) => (await real(), LOST);
  const never: Tool = () => LOST;
  const crash: Tool = () => assert.fail("the application died");

  it("stops the run and starts no backup, for a timeout and for a record that ends at the call", async () => {
    const timeout = world(BACKUP);
    const stopped = await timeout.program({ fake: { give: never } });
    assert.deepEqual([timeout.acts(), stopped.end, stopped.rest.questions.map((q) => q.asks)], [["take", "give"], undefined, ["lost"]]);
    const died = world(BACKUP);
    await assert.rejects(died.program({ fake: { give: crash } }), /the application died/);
    assert.equal(died.lines.at(-1)!.kind, "call");
    const later = await died.program();
    assert.deepEqual([died.acts(), later.end, later.asked], [["take", "give"], undefined, ["lost"]]);
  });

  it("the person says that it happened: the run goes on, and its result is looked up", async () => {
    const w = world(BACKUP);
    await w.program({ fake: { give: cutOff } });
    assert.equal((await w.program({ replies: ["1"] })).end, "done");
    assert.deepEqual([w.acts(), w.lines.findLast((l) => l.kind === "result")?.found], [["take", "give"], "seen"]);
  });

  it("the person says that it didn't: it is made again", async () => {
    const w = world(BACKUP);
    const run = await w.program({ fake: { give: never } });
    assert.deepEqual(run.asked, ["lost"]);
    assert.equal((await w.program({ replies: ["2"] })).end, "done");
    assert.deepEqual(w.acts(), ["take", "give", "give"]);
  });

  it("the person ends the run", async () => {
    const w = world(BACKUP);
    const run = await w.program({ fake: { give: never }, replies: ["it happened", "3"] });
    assert.deepEqual([w.acts(), run.asked, run.end, run.why], [["take", "give"], ["lost", "lost"], "ended", ["ended"]]);
  });

  it("one that may be repeated is made once more, and then stops the run", async () => {
    const twice = world(BACKUP);
    const stopped = await twice.program({ repeat: true, fake: { give: never } });
    assert.deepEqual([twice.acts(), stopped.asked, stopped.end], [["take", "give", "give"], ["lost"], undefined]);
    const once = world(BACKUP);
    let tries = 0;
    const done = await once.program({ repeat: true, fake: { give: (_, real) => (tries++ ? real() : LOST) } });
    assert.deepEqual([once.acts(), done.asked, done.end], [["take", "give", "give"], [], "done"]);
  });

  it("a condition whose lookup has none stops the run, and the person has it made again or ends the run", async () => {
    // Open a box if Alazun holds a magnifier.
    const PLAN = ab("yol dubogal vohel thohem blarl zalazun vohurol dumewel.");
    const again = world(PLAN);
    const stopped = await again.program({ fake: { held: never } });
    assert.deepEqual([stopped.asked, stopped.rest.questions[0]?.choices, stopped.end], [["lost"], ["make it again", "end the run"], undefined]);
    assert.deepEqual([(await again.program({ replies: ["1"] })).end, again.calls], ["done", ["held", "held"]]);
    const ended = world(PLAN);
    assert.equal((await ended.program({ fake: { held: never }, replies: ["2"] })).end, "ended");
  });

  it("a lookup of a result leaves it not confirmed, and the run goes on", async () => {
    const w = world(GIFT);
    assert.equal((await w.program({ fake: { held: never } })).end, "done");
    assert.deepEqual([...new Set(w.lines.flatMap((l) => (l.kind === "result" ? [l.found] : [])))], ["not confirmed"]);
  });
});

/** By tomorrow, wait until Alazun holds a magnifier. */
const EVENT = ab("yol vabahom huvahum blazurom grabal harum blarl zalazun vohurol dumewel.");

describe("a step beside one that waits", () => {
  it("a time holds up only its own step", async () => {
    const w = world(ab("yol vabahom harum blazurom grabal xam dumewel velobal."));
    const run = await w.program();
    assert.deepEqual([w.acts(), run.end, run.rest.waits.map((r) => new Date(r.ends).toISOString())], [["take"], undefined, ["2026-12-27T00:00:00.000Z"]]);
    const count = w.lines.length;
    assert.deepEqual([(await w.program({ at: START + 1000 })).end, w.lines.length], [undefined, count]);
    assert.equal((await w.program({ at: START + 13 * 60 * MINUTE_MS })).end, "done");
  });

  it("a question holds up only its own step", async () => {
    const w = world(ab("yol dumewel velobal xam dubogal vohel."));
    const run = await w.program({ approve: false, policy: [MAY_OPEN] });
    assert.deepEqual([w.acts(), run.asked, run.end], [["open"], ["may"], undefined]);
    assert.deepEqual([(await w.program({ policy: [MAY_OPEN], replies: [ab("yaol.")] })).end, w.acts()], ["done", ["open", "take"]]);
  });
});

describe("a wait for an event", () => {
  it("is asked about at the start and at each resume, and ends when it has happened", async () => {
    const w = world(EVENT);
    const first = await w.program();
    const count = w.lines.length;
    const again = await w.program({ at: START + 5 * MINUTE_MS });
    assert.deepEqual([first.polls, again.polls, again.end, w.lines.length], [[0], [0], undefined, count]);
    const holds: Tool = async () => ({ ok: true, values: [{ value: "wizard:magnifier" }] });
    assert.equal((await w.program({ at: START + 6 * MINUTE_MS, fake: { held: holds } })).end, "done");
  });

  it("is asked about each minute while a question beside it keeps the program there", async () => {
    const w = world(ab("yol dumewel velobal xam vabahom huvahum blazurom grabal harum blarl zalazun vohurol dumewel."));
    const run = await w.program({ approve: false, answeredAt: START + 2.5 * MINUTE_MS, replies: ["1"] });
    assert.deepEqual([run.asked, run.polls.slice(0, 3), w.acts(), run.end], [["may"], [0, 1, 2], ["take"], undefined]);
  });

  it("fails at its deadline", async () => {
    const w = world(ab(`${EVENT} yol dumewel velobal.`));
    const run = await w.program({ at: Date.parse("2026-12-26T23:57:30Z") });
    assert.deepEqual([run.polls, run.end], [[0], undefined]);
    const end = await w.program({ at: Date.parse("2026-12-26T23:59:30Z") });
    assert.deepEqual([w.lines.find((l) => l.kind === "went")?.way, w.acts(), end.end, end.why], ["by", ["take"], "not-done", ["deadline"]]);
  });
});

it("a program stays for a wait of a minute or less", async () => {
  const w = world(ab("yol vabahom harum blumurom grabal xan dumewel velobal."));
  assert.deepEqual([(await w.program()).end, w.acts()], ["done", ["take"]]);
});
