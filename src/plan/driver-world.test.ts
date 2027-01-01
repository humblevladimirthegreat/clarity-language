/**
 * The driver on the wizard's world (docs/meta/plan-executor.md#permission): who allows a call, what its results come to,
 * what the person is asked, and what the record holds of it.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { worldApplication, worldManifest } from "../game/application.js";
import { buildApplicationData, buildGameData } from "../game/build.js";
import { createEngine, type EngineData } from "../game/engine.js";
import type { CallResult } from "../generic-ui/adapter.js";
import type { Entity } from "../generic-ui/described.js";
import { createUiHost, type UiHost } from "../generic-ui/host.js";
import type { Manifest } from "../generic-ui/manifest.js";
import type { Session } from "../interpret/host.js";
import { appendTurn } from "../interpret/log.js";
import { createSession, run } from "../interpret/run.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { approvalCode } from "./approval.js";
import { runPlan, uiThings, type Put } from "./driver.js";
import { goalNow } from "./goal.js";
import { endOf, openQuestion, readLines, readRecord, restOf, writeLine, type RecordLine, type RunEnd } from "./record.js";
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

/** Carry a magnifier, and then give it to Alazun. */
const GIFT = ab("yol dumewel dwol velobal. yol xan dwor vewal balazun.");
/** Open a box. */
const BOX = ab("yol dubogal vohel.");
const MAY_HOLD = ab("zezuyon vohurol hwuval.");
const MAY_CARRY = ab("zezuyon dual velobal hwuval.");
const NEVER_CARRY = ab("zezuyon dual velobal hwuvul.");
const MAY_GIVE = ab("zezuyon dual vewal hwuval.");
const NEVER_GIVE = ab("zezuyon dual vewal hwuvul.");

type Options = {
  policy?: readonly string[];
  approve?: boolean | string;
  /** Answers for a tool, in place of the game. */
  fake?: Readonly<Record<string, CallResult>>;
  /** What the plan was made for. */
  goal?: string;
  /** The person's replies, in order; with none left, nobody is there. */
  replies?: readonly string[];
  /** What is said before the run. */
  earlier?: readonly string[];
  /** Hears of each line once it is written. */
  meanwhile?: (line: RecordLine, session: Session<Entity>, calls: readonly string[]) => void;
};
/** `end` is unset for a run that stopped with the question `open`. */
type Ran = { calls: string[]; lines: RecordLine[]; asked: Put[]; end?: RunEnd; open?: string; session: Session<Entity> };

/** Run a plan on a new game. `calls` has each call that a tool got. */
async function runIn(plan: string, { policy = [MAY_HOLD], approve = true, fake = {}, goal, replies = [], earlier = [], meanwhile }: Options = {}): Promise<Ran> {
  const app = worldApplication(createEngine(tables, data), manifest, tables);
  const calls: string[] = [];
  const lines: RecordLine[] = [];
  const asked: Put[] = [];
  const adapter = {
    ...app.adapter,
    call: (tool: string, ...rest: [Record<string, string | number>]) => {
      const last = lines.at(-1);
      assert.ok(last?.kind === "call" && last.call.tool === tool, `${tool} is called with no line before it`);
      calls.push(tool);
      return fake[tool] ?? app.adapter.call(tool, ...rest);
    },
  };
  const host: UiHost = createUiHost({ applications: [{ manifest: app.manifest, self: app.self!, adapters: { game: adapter } }], tables, name: ab("ezuyon"), person: ab("azozon"), policy: policy.map((text, at) => ({ speaker: "policy", at, text })) });
  const session = { ...createSession(host, tables), host };
  for (const text of earlier) assert.equal((await run(text, session)).outcome, "ok", text);
  const left = [...replies];
  const approval = approve === true ? await approvalCode(plan) : approve;
  const state = await runPlan({ plan, zone: "UTC", ...(goal === undefined ? {} : { goal }), ...(approval === false ? {} : { approval }) }, {
    session,
    write: (line) => {
      lines.push(line);
      meanwhile?.(line, session, calls);
    },
    ask: async (put) => (asked.push(put), left.shift()),
    clock: { now: () => 0, sleep: async () => assert.fail("nothing here waits") },
    things: uiThings(host),
    agent: ab("ezuyon"),
    goalNow: (text, on) => goalNow(text, { session: { ...on, host }, agent: ab("ezuyon"), functions: manifest.functions, rules: rulesOf([manifest], tables) }),
  });
  assert.ok(!("refused" in state), JSON.stringify(state));
  // A record says the same as the run it is of, and nothing is called to find that out.
  const before = calls.length;
  assert.deepEqual(endOf(readRecord(readLines(lines.map(writeLine).join("\n")), tables)), endOf(state));
  assert.equal(calls.length, before);
  const end = endOf(state);
  const open = restOf(state).questions[0]?.english;
  return { calls, lines, asked, ...(end ? { end } : {}), ...(open === undefined ? {} : { open }), session };
}
const of = <K extends RecordLine["kind"]>(lines: readonly RecordLine[], kind: K): Extract<RecordLine, { kind: K }>[] => lines.filter((l): l is Extract<RecordLine, { kind: K }> => l.kind === kind);
/** The calls that act: those that a lookup made are left out. */
const acts = ({ calls }: Ran): string[] => calls.filter((c) => c !== "held" && c !== "where");
/** Say something in the conversation while a plan runs. */
const say = (session: Session<Entity>, text: string): void => void (session.log = appendTurn(session.log, { speaker: session.speaker, at: 900 + session.log.entries.length, text }, tables));

describe("permission", () => {
  it("an approved plan runs on silence, and one with no approval asks *may I?* before each call", async () => {
    const approved = await runIn(GIFT);
    assert.deepEqual([acts(approved), approved.asked, approved.end!.end], [["take", "give"], [], "done"]);
    assert.equal(of(approved.lines, "run")[0]!.approval, await approvalCode(GIFT));
    const step = await runIn(GIFT, { approve: false, replies: ["1", ab("yaol.")] });
    assert.deepEqual([acts(step), step.asked.map((a) => a.asks), step.end!.end], [["take", "give"], ["may", "may"], "done"]);
    assert.equal("approval" in of(step.lines, "run")[0]!, false);
    const unanswered = await runIn(GIFT, { approve: false });
    assert.deepEqual([unanswered.calls, unanswered.end, unanswered.open], [[], undefined, ab("May I use carry of eguyen?", "eguyen")]);
    const no = await runIn(GIFT, { approve: false, replies: ["nonsense", ab("yuol.")] });
    assert.deepEqual([no.calls, no.end!.end, no.asked.length], [[], "not-done", 2]);
  });

  it("a permission lets one with no approval run, and a ban stops an approved one", async () => {
    const may = await runIn(ab("yol dumewel velobal."), { approve: false, policy: [MAY_CARRY] });
    assert.deepEqual([may.calls, may.asked], [["take"], []]);
    const never = await runIn(GIFT, { policy: [NEVER_CARRY] });
    assert.deepEqual([never.calls, never.asked, never.end!.undone.map((u) => u.why)], [[], [], ["refused", "stopped"]]);
    assert.match(never.end!.undone[0]!.reason!, /^forbidden/);
    assert.equal(never.end!.undone[1]!.after, 1);
  });

  /** Say `text` once the first sentence is done. */
  const afterFirst = (text: string) => (line: RecordLine, session: Session<Entity>): void => void (line.kind === "went" && line.at.startsWith("plan:0") && say(session, text));

  it("a ban or a permission given between two steps holds from the next call", async () => {
    const banned = await runIn(GIFT, { meanwhile: afterFirst(NEVER_GIVE) });
    assert.deepEqual([acts(banned), banned.end!.end], [["take"], "not-done"]);
    const allowed = await runIn(GIFT, { approve: false, replies: ["1"], meanwhile: afterFirst(MAY_GIVE) });
    assert.deepEqual([acts(allowed), allowed.asked.length, allowed.end!.end], [["take", "give"], 1, "done"]);
  });

  it("a ban or a permission taken back between two steps counts no more", async () => {
    const lifted = await runIn(GIFT, { earlier: [NEVER_GIVE], meanwhile: afterFirst(MAY_GIVE) });
    assert.deepEqual([acts(lifted), lifted.end!.end], [["take", "give"], "done"]);
    assert.deepEqual(acts(await runIn(GIFT, { earlier: [NEVER_GIVE] })), ["take"]);
    const allowed = { approve: false, policy: [MAY_CARRY], earlier: [MAY_GIVE] };
    assert.deepEqual(acts(await runIn(GIFT, allowed)), ["take", "give"]);
    assert.deepEqual(acts(await runIn(GIFT, { ...allowed, meanwhile: afterFirst(NEVER_GIVE) })), ["take"]);
  });

  it("an approval for another text starts nothing and says why", async () => {
    const written: RecordLine[] = [];
    const host = createUiHost({ applications: [], tables, name: ab("ezuyon") });
    const by = { session: { ...createSession(host, tables), host }, write: (l: RecordLine) => void written.push(l), ask: async () => undefined, clock: { now: () => 0, sleep: async () => {} }, things: uiThings(host) };
    const other = await runPlan({ plan: BOX, approval: await approvalCode(GIFT), zone: "UTC" }, by);
    assert.ok("refused" in other && /is not for this text/.test(other.refused.join()));
    assert.deepEqual(written, []);
  });

  it("a record starts with its own approval, and a run with none has none, whatever ran before", async () => {
    const first = await runIn(GIFT);
    const again = await runIn(GIFT, { approve: false });
    assert.deepEqual([of(first.lines, "run")[0], of(again.lines, "run")[0], again.calls], [{ kind: "run", plan: GIFT, zone: "UTC", approval: await approvalCode(GIFT) }, { kind: "run", plan: GIFT, zone: "UTC" }, []]);
  });
});

describe("a rule about a kind of thing", () => {
  const NO_BELL = ab("zezuyon dual geboral velobal hwuvul.");
  const taken = async (plan: string, policy: readonly string[]): Promise<unknown[]> => of((await runIn(plan, { policy })).lines, "call").map((l) => l.call.args["what"]);

  it("holds for each of a set, and for no other thing in the list", async () => {
    const [EVERY, BOTH] = [ab("yol dual geboral velobal."), ab("yol dumewel deboral dal velobal.")];
    assert.deepEqual([await taken(EVERY, []), await taken(EVERY, [NO_BELL])], [["wizard:bell"], []]);
    assert.deepEqual([await taken(BOTH, []), await taken(BOTH, [NO_BELL])], [["wizard:magnifier", "wizard:bell"], ["wizard:magnifier"]]);
  });

  it("holds for the place an act goes to, whether the plan says *a* or *every*, and so does a rule about its name", async () => {
    const [ROOM, ROOMS, PERSON, PERSONS] = [ab("yol vavobol oel blurahal."), ab("yol vavobol oel blual gurahal."), ab("yol vavobol oel blagayul."), ab("yol vavobol oel blual gagayul.")];
    const went = async (plan: string, rule?: string): Promise<number> => (await runIn(plan, { policy: rule === undefined ? [] : [rule] })).calls.length;
    const [NO_ROOM, NO_PERSON, NO_ALAZUN] = [ab("zezuyon vavobol oel blurahal hwuvul."), ab("zezuyon vavobol oel blagayul hwuvul."), ab("zezuyon vavobol oel blalazun hwuvul.")];
    for (const plan of [ROOM, ROOMS]) assert.deepEqual([await went(plan), await went(plan, NO_ROOM), await went(plan, NO_PERSON)], [1, 0, 1], plan);
    for (const plan of [PERSON, PERSONS]) assert.deepEqual([await went(plan), await went(plan, NO_PERSON), await went(plan, NO_ALAZUN), await went(plan, NO_ROOM)], [1, 0, 0, 1], plan);
  });

  it("holds for each place of a list, and for each of a set that a query found", async () => {
    /** Go to a guard and a room. Go to every room that Alazun holds. */
    const [BOTH, FOUND] = [ab("yol vavobol oel blagayul blurahal blal."), ab("yol vavobol oel blual gurahal gwedohurol blalazun.")];
    const [NO_ROOM, NO_PERSON] = [ab("zezuyon vavobol oel blurahal hwuvul."), ab("zezuyon vavobol oel blagayul hwuvul.")];
    const fake = { held: { ok: true as const, values: [{ value: "wizard:study", label: "a study" }] }, go: { ok: true as const, text: "gone" } };
    const went = async (plan: string, ...policy: string[]): Promise<unknown[]> => of((await runIn(plan, { policy: [MAY_HOLD, ...policy], fake })).lines, "call").flatMap((l) => (l.call.tool === "go" ? [l.call.args["where"]] : []));
    const [GUARD, STUDY] = ["wizard:guard", "wizard:study"];
    assert.deepEqual([await went(BOTH), await went(BOTH, NO_ROOM), await went(BOTH, NO_PERSON)], [[GUARD, STUDY], [GUARD], []]);
    assert.deepEqual([await went(FOUND), await went(FOUND, NO_ROOM), await went(FOUND, NO_PERSON)], [[STUDY], [], [STUDY]]);
  });
});

describe("a lookup that waits for leave", () => {
  it("is not made when a ban on it is given while the question waits, whatever the answer", async () => {
    /** Carry a magnifier, O. Open a box if Alazun holds O. */
    const IF = ab("yol dumewel dwol velobal. yol dubogal vohel thohem blarl zalazun dwor vohurol.");
    const ran = (ban: boolean): Promise<Ran> =>
      runIn(IF, { approve: false, policy: [MAY_CARRY], replies: ["1", "1"], meanwhile: (line, session) => void (ban && line.kind === "question" && say(session, ab("zezuyon vohurol hwuvul."))) });
    assert.ok((await ran(false)).calls.includes("held"));
    assert.deepEqual((await ran(true)).calls, ["take"]);
  });
});

describe("what really happened", () => {
  const found = ({ lines }: Ran): string[] => of(lines, "result").map((r) => r.found);
  /** The tool says that it is done, and nothing has changed. */
  const LIAR = { give: { ok: true, text: "done" } } as const;

  it("a gift is seen in the world, and an open box is not confirmed, which the end counts", async () => {
    const gift = await runIn(GIFT);
    assert.deepEqual([found(gift), gift.end!.notConfirmed], [["seen", "seen"], 0]);
    // Who ran the plan is *I*, and a thing has the plan's own noun.
    assert.deepEqual(of(gift.lines, "result").map((r) => spellGloss(r.gloss!, tables)), [{ text: ab("zuwen dumewel vohurol.") }, { text: ab("zalazun dumewel vohurol.") }]);
    const box = await runIn(BOX);
    assert.deepEqual([box.calls, found(box), box.end], [["open"], ["not confirmed"], { end: "done", undone: [], acts: 1, notConfirmed: 1, contradicted: 0 }]);
  });

  it("a lookup nobody allowed isn't made or asked for, approved or not", async () => {
    const run = await runIn(GIFT, { policy: [] });
    assert.deepEqual([run.calls, run.asked, found(run), run.end!.notConfirmed], [["take", "give"], [], ["not confirmed", "not confirmed"], 2]);
  });

  it("what was said never makes a result seen: the plan's own sentences, or an earlier turn that states it", async () => {
    const earlier = [ab("zalazun dumewel vohurol.")];
    const unseen = await runIn(GIFT, { policy: [], earlier });
    assert.deepEqual(found(unseen), ["not confirmed", "not confirmed"]);
    const logged = await runIn(GIFT, { fake: LIAR, earlier, meanwhile: (line, session) => void (line.kind === "run" && say(session, GIFT)) });
    assert.ok(logged.session.log.entries.some((e) => e.text === GIFT));
    assert.deepEqual(found(logged), ["seen", "contradicted"]);
  });

  describe("a tool that says *done* and changes nothing stops the run, and the person", () => {
    /** Give a magnifier, or failing that sit down; then open a box. */
    const PLAN = ab("yol dumewel dwol velobal. yol xan dwor vewal balazun xen vehohel. yol dubogal vohel.");
    const stopped = (replies: readonly string[]): Promise<Ran> => runIn(PLAN, { fake: LIAR, replies });

    it("goes on as if it was done", async () => {
      const run = await stopped(["1"]);
      assert.deepEqual([run.asked.map((a) => a.asks), acts(run), run.end!.end, run.end!.contradicted], [["contradicted"], ["take", "give", "open"], "done", 1]);
    });

    it("goes on as if it was not, and its backup runs", async () => {
      const run = await stopped(["2"]);
      assert.deepEqual([acts(run).slice(0, 3), run.asked.length], [["take", "give", "sit"], 1]);
    });

    it("ends the run, and with no answer the run stops there", async () => {
      const run = await stopped(["4", "3"]);
      assert.deepEqual([acts(run), run.end!.end, run.end!.undone.map((u) => [u.number, u.why])], [["take", "give"], "ended", [[2, "ended"], [3, "ended"]]]);
      assert.match(run.end!.undone[0]!.reason!, /^you ended it/);
      const alone = await stopped([]);
      assert.deepEqual([acts(alone), alone.end, openQuestion(alone.lines)?.asks], [["take", "give"], undefined, "contradicted"]);
    });
  });
});

describe("a question of the plan", () => {
  /** Carry a magnifier, O. Who, call them E, do I give O to? Then give O to E. */
  const WHO = ab("yol dumewel dwol velobal. yel bar bwel zuwen dwor vewal. yol xan dwor vewal bwer.");
  const answers = ({ lines }: Ran): unknown[] => of(lines, "went").flatMap((l) => (l.answers ? [l.answers] : []));

  it("goes to the person when the world has no answer, who names the thing in Ageben", async () => {
    const run = await runIn(WHO, { replies: ["3", "nonsense", ab("balazun.")] });
    assert.deepEqual([acts(run), run.end!.end, answers(run)], [["take", "give"], "done", [{ front: ab("alazun") }]]);
    assert.deepEqual(run.asked.map((a) => [a.asks, a.choices]), Array.from({ length: 3 }, () => ["blank", []]));
    assert.deepEqual(of(run.lines, "reply").map((l) => l.text), [ab("balazun.")]);
    assert.equal(of(run.lines, "result").at(-1)!.found, "seen");
    const unanswered = await runIn(WHO, {});
    assert.deepEqual([acts(unanswered), unanswered.end, unanswered.asked.length], [["take"], undefined, 1]);
  });

  /** What, call it O, does Alazun hold? Then burn O. */
  const HELD = ab("yel dar dwol zalazun vohurol. yol xan dwor vavulul.");
  const holds = (...things: [string, string][]) => ({ held: { ok: true as const, values: things.map(([value, label]) => ({ value, label })) } });

  const burned = ({ lines }: Ran): unknown[] => of(lines, "call").flatMap((l) => (l.query ? [] : [l.call.args]));

  it("is the world's to answer when it has one answer, and the person picks among several", async () => {
    const one = await runIn(HELD, { fake: holds(["wizard:bell", "a bell"]), replies: ["1"] });
    assert.deepEqual([one.asked.map((a) => a.asks), answers(one), burned(one)], [["may"], [{ back: "a bell" }], [{ what: "wizard:bell" }]]);
    const two = await runIn(HELD, { fake: holds(["wizard:bell", "a bell"], ["wizard:box", "a box"]), replies: ["2", "1"] });
    assert.deepEqual([two.asked[0]!.choices, answers(two), burned(two)], [["a bell", "a box"], [{ back: "a box" }], [{ what: "wizard:box" }]]);
  });

  it("whose answer no rule about a kind can be checked for is put to the person, in an approved run too", async () => {
    const run = await runIn(HELD, { fake: holds(["wizard:bell", "a bell"]), replies: ["2"] });
    assert.deepEqual([burned(run), run.end!.end], [[], "not-done"]);
    assert.match(run.asked[0]!.english, /No rule about what kind of thing «a bell» is could be checked/);
    const banned = await runIn(HELD, { fake: holds(["wizard:bell", "a bell"]), policy: [MAY_HOLD, ab("zezuyon vavulul hwuvul.")] });
    assert.deepEqual([banned.asked, burned(banned), banned.end!.end], [[], [], "not-done"]);
  });

  it("may have a name with a quote in it, which a ban on the act holds for and which stops no run", async () => {
    const fake = holds(["wizard:bell", 'a 6" bell']);
    assert.deepEqual(burned(await runIn(HELD, { fake, policy: [MAY_HOLD, ab("zezuyon vavulul hwuvul.")] })), []);
    assert.deepEqual(burned(await runIn(HELD, { fake, replies: ["1"] })), burned(await runIn(HELD, { fake: holds(["wizard:bell", "a > bell"]), replies: ["1"] })));
  });

  it("asks for leave first in a run nobody approved, and goes to the person on *no*", async () => {
    const run = await runIn(HELD, { approve: false, policy: [], replies: ["2", ab("deboral."), "2"] });
    assert.deepEqual([run.asked.map((a) => a.asks), run.calls, run.end!.end], [["may", "blank", "may"], [], "not-done"]);
  });

  it("a word that stands for the answer and one more thing is never taken for one of them", async () => {
    const run = await runIn(ab("yol dumewel dwol velobal. yel bar bwel zuwen dwor vewal. yol xan dwor vewal bwoer."), { replies: [ab("balazun.")] });
    assert.deepEqual([acts(run), run.end!.undone.map((u) => u.number)], [["take"], [3]]);
  });
});

describe("the record", () => {
  it("has a line for each call before it, its answer, what was seen, and where the run went", async () => {
    const { lines } = await runIn(GIFT);
    const one = ["call", "answer", "call", "answer", "result", "went"];
    assert.deepEqual(lines.map((l) => l.kind), ["run", "found", ...one, "found", ...one]);
    assert.deepEqual(of(lines, "call").map((l) => [l.call.tool, !!l.query]), [["take", false], ["held", true], ["give", false], ["held", true]]);
    assert.deepEqual(lines.at(-1), { kind: "went", at: "plan:1.0", way: "done" });
  });

  it("ends at the line before a call that never came back", async () => {
    const lines: RecordLine[] = [];
    await assert.rejects(
      runIn(BOX, {
        fake: { get open(): CallResult { throw new Error("the application is gone"); } },
        meanwhile: (line) => void lines.push(line),
      }),
      /the application is gone/,
    );
    assert.deepEqual(lines.map((l) => l.kind), ["run", "found", "call"]);
    assert.equal(endOf(readRecord(lines, tables)), undefined);
  });

  it("takes no line after the end, and none it doesn't know", async () => {
    const { lines } = await runIn(BOX);
    assert.throws(() => readRecord([...lines, { kind: "went", at: "plan:0.0", way: "done" }], tables), /after the run's end/);
    assert.throws(() => readLines('{"kind":"wnet"}'), /no line of a run's record/);
  });
});

describe("the end", () => {
  it("names each sentence left undone, with why", async () => {
    const run = await runIn(ab("yol dumewel vewal balazun. yol xan vowurol. yol dubogal vohel."));
    assert.equal(run.end!.end, "not-done");
    const [give, walk] = run.end!.undone;
    assert.deepEqual([give!.number, give!.words, give!.why, walk!.number, walk!.why, walk!.after], [1, ab("dumewel vewal balazun"), "refused", 2, "stopped", 1]);
    assert.ok(give!.reason, "the tool's own reason");
    // The part is named only when it is less than the sentence.
    assert.equal("part" in give!, false);
    const two = await runIn(ab("yol vehohel xan dumewel vewal balazun."), { policy: [NEVER_GIVE] });
    assert.deepEqual(two.end!.undone.map((u) => [u.number, u.part]), [[1, ab("dumewel vewal balazun")]]);
    const again = await runIn(ab("yol dumewel velobal xan dumewel vewal balazun."), { policy: [NEVER_GIVE] });
    assert.deepEqual(again.end!.undone.map((u) => u.part), [ab("dumewel vewal balazun")]);
  });

  it("a step that no application takes is refused with what the rehearsal says of it", async () => {
    const run = await runIn(ab("yol dumewel velobal balazun. yol dubogal vohel."));
    assert.deepEqual([run.calls, run.end!.undone.map((u) => u.number)], [["open"], [1]]);
  });
});

describe("the goal that a plan was made for", () => {
  /** Alazun holds the magnifier; the box is open, which no query tells. */
  const [HELD, OPEN] = [ab("zalazun dumewel vohurol."), ab("zubogal gowobam.")];
  /** Open the box if Alazun holds the magnifier, which he doesn't, and the same if he doesn't. */
  const [IF_HE_DOES, IF_NOT] = [ab("yol dubogal vohel thohem blarl zalazun dumewel vohurol."), ab("yol dubogal vohel thohem blarl zalazun dumewel vohurol vul.")];
  const ending = async (plan: string, goal: string, more: Options = {}): Promise<unknown[]> => {
    const { end } = await runIn(plan, { goal, ...more });
    return [end!.end, end!.goal!.so, end!.goal!.noWay];
  };

  it("is looked for at the end, and a plan that was done and didn't reach it is not done", async () => {
    const { lines, end } = await runIn(GIFT, { goal: HELD });
    assert.deepEqual([end!.end, end!.goal], ["done", { text: HELD, so: "yes", noWay: [] }]);
    // Its lookups are lines of the record, after the last step's.
    assert.deepEqual([...new Set(lines.slice(lines.findLastIndex((l) => l.kind === "went") + 1).map((l) => `${l.kind} ${"at" in l ? l.at : ""}`))], ["call goal", "answer goal", "goal goal"]);
    assert.deepEqual(await ending(BOX, HELD), ["not-done", "no", []]);
    // The denial of what is so.
    assert.deepEqual(await ending(GIFT, ab("zalazun dumewel vohurol vul.")), ["not-done", "no", []]);
  });

  it("is told by nobody where no query tells it or no rule allows one, and the steps alone then say how the run ended", async () => {
    assert.deepEqual(await ending(BOX, OPEN), ["done", "cannot-tell", []]);
    const silent = await runIn(GIFT, { goal: HELD, policy: [] });
    assert.deepEqual([silent.end!.end, silent.end!.goal!.so, silent.calls], ["done", "cannot-tell", ["take", "give"]]);
    assert.deepEqual(await ending(ab("yol dumewel vewal balazun."), HELD, { policy: [] }), ["not-done", "cannot-tell", []]);
  });

  it("wasn't reached where nobody can tell it and a condition was not so, unless the plan says what to do then", async () => {
    const noWay = [{ number: 1, words: ab("zalazun dumewel vohurol") }];
    assert.deepEqual(await ending(IF_HE_DOES, OPEN), ["not-done", "cannot-tell", noWay]);
    assert.deepEqual(await ending(`${IF_HE_DOES} ${IF_NOT}`, OPEN), ["done", "cannot-tell", []]);
    assert.deepEqual(await ending(IF_HE_DOES, HELD), ["not-done", "no", noWay]);
    // What is so all the same was reached, whatever the plan did.
    assert.deepEqual(await ending(IF_HE_DOES, ab("zalazun dumewel vohurol vul.")), ["done", "yes", []]);
  });
});
