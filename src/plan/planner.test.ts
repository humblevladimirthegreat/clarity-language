/**
 * From a goal in Ageben to a plan (docs/meta/plan-planner.md#command), on the wizard's world with its pack as the store:
 * what a goal may say and be about, things that nobody sees yet or that are not made yet, and what the answer gives. The
 * search, the choice and the text have tests of their own, and src/game/planner-run.test.ts runs plans for many goals.
 */
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { before, describe, it } from "node:test";

import { readRequired } from "../fs-required.js";
import { SANDBOX } from "../game/scene.js";
import { manifest } from "../game/test-goals.js";
import { gameOf, hosted, LEAVE, ranIn } from "../game/test-planned.js";
import { readActions } from "../interpret/actions.js";
import { buildLog, type Log } from "../interpret/log.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { methodRecords } from "../knowledge/methods.js";
import { STORE_SPEAKER } from "../knowledge/pack.js";
import { readPack } from "../knowledge/read-pack.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { REPO_ROOT } from "../repo-paths.js";
import { formatPlanned, formatWhy } from "./format-planned.js";
import { methodsFor, type Methods } from "./methods.js";
import { makePlan, type Planned, type PlannerAsking } from "./planner.js";
import { truthOf, rulesOf } from "./trial-copy.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

const tables = loadDefaultTables();
const PACK = readPack("wizard", tables);
const rules = rulesOf([manifest], tables, readPack("taxonomy", tables).entries);
const methodsOf = (records: Parameters<typeof methodsFor>[0]): Methods => methodsFor(records, { tools: manifest.functions, tables });
const METHODS = methodsOf(methodRecords(readPack("methods", tables).entries, tables));

type Searched = Extract<Planned, { kind: "searched" }>;
/** A plan for a goal on a new game; `calls` has each tool that was called. */
async function made(goal: string, { policy = LEAVE, ...more }: Partial<PlannerAsking> & { policy?: readonly string[] } = {}): Promise<{ planned: Planned; calls: string[] }> {
  const calls: string[] = [];
  const planned = await makePlan({ goal, session: hosted(gameOf(), policy, calls), agent: ab("ezuyon"), functions: manifest.functions, rules, store: { log: PACK.log, application: manifest.application, closed: true }, when: { now: Date.UTC(2026, 11, 26, 17), zone: "UTC" }, ...more });
  return { planned, calls };
}
async function searched(goal: string, more: Parameters<typeof made>[1] = {}): Promise<Searched & { calls: string[] }> {
  const { planned, calls } = await made(goal, more);
  assert.ok(planned.kind === "searched", JSON.stringify(planned));
  return { ...planned, calls };
}
const linesOf = async (goal: string, more: Parameters<typeof made>[1] = {}): Promise<string[]> => formatPlanned(await searched(goal, more));

/** Alazun holds a magnifier; I am in a room; Ahelan holds a book. */
const [GIFT, AWAY, BOOK] = [ab("zalazun dumewel vohurol."), ab("zuwen al blurahal."), ab("zahelan danal vohurol.")];

describe("a plan for a goal", () => {
  it("looks up a thing that no adjective tells from another, and says so before the steps", async () => {
    // A second bell, all that Alazun holds. The plan is about that one, and nothing in its goal speaks of the first.
    const game = gameOf([...SANDBOX.things, { id: "bell2", thing: "bell", place: { heldBy: "guard" } }]);
    const planned = await makePlan({ goal: ab("zeboral gwedohurol blalazun vuzuvem vul."), session: hosted(game, LEAVE, []), agent: ab("ezuyon"), functions: manifest.functions, rules, store: { log: PACK.log, application: manifest.application, closed: true }, when: { now: 0, zone: "UTC" } });
    assert.deepEqual(planned.kind === "searched" ? formatPlanned(planned).slice(0, 4) : planned, [ab("yel zalazun dar dwel vohurol. yol dwer verewul."), "", ab("     It looks up the bell: Alazun holds which one?", "Alazun"), ab("  1  Ezuyon unmakes the bell.", "Ezuyon")]);
  });

  it("comes with its English, why each step is there, and the most calls", async () => {
    assert.deepEqual(await linesOf(GIFT), [
      ab("yol dumewel velobal. yol xan dumewel vewal balazun."),
      "",
      ab("  1  Ezuyon carries the magnifier.", "Ezuyon"),
      ab("       for step 2: Ezuyon gives the magnifier to Alazun only if Ezuyon holds the magnifier.", "Ezuyon", "Alazun"),
      ab("  2  Ezuyon gives the magnifier to Alazun.", "Ezuyon", "Alazun"),
      ab("       for the goal: Alazun holds the magnifier.", "Alazun"),
      "Order: 1, then 2.",
      "At most 2 calls.",
    ]);
  });

  it("names the tools that were looked at, with what each was for", async () => {
    assert.deepEqual(formatWhy(await searched(GIFT)), ["Looked at 2 of 21 tools, each for what it can bring about:", "  give", ab("    Alazun holds the magnifier", "Alazun"), "  carry", ab("    Ezuyon holds the magnifier", "Ezuyon")]);
    const none = await searched(ab("zalazun dahelan vohurol."));
    assert.deepEqual(formatWhy(none).slice(-2), [ab("  give: Ezuyon gives Ahelan to Alazun only if Ezuyon holds Ahelan.", "Ezuyon", "Ahelan", "Alazun"), ab("  carry: Ezuyon carries Ahelan only if Ahelan is not an animal.", "Ezuyon", "Ahelan")]);
  });

  it("has no steps where the goal holds already", async () => {
    assert.deepEqual(await linesOf(ab("zohel gowobam gul.")), ["The goal holds already, so there is nothing to do: the door is not open."]);
  });

  it("may use things that only the store knows of yet, and then works", async () => {
    const { way, calls } = await searched(BOOK);
    assert.equal(way?.plan.steps.length, 7);
    assert.deepEqual([...new Set(calls)].sort(), ["held", "where"], "only queries are called, by the leave there is");
    const engine = gameOf();
    const { end, told } = await ranIn(engine, way.plan.text, rules);
    const { goal: [wanted] } = await searched(GIFT);
    const [book, teacher] = ["book", "teacher"].map((id) => ({ type: "handle" as const, application: manifest.application, id: `wizard:${id}` }));
    assert.deepEqual([end, truthOf(await told(), wanted!.says, [teacher!, book!])], ["done", "yes"]);
  });

  it("is one of the ways that are level, and the caller may pick another", async () => {
    const { found, way } = await searched(AWAY, { way: 3 });
    assert.ok(found.kind === "plans" && way);
    assert.deepEqual([found.plans.map((p) => p.map((s) => s.tool.name).join()), way.number, way.plan.steps[1]!.step.tool.name], [["open,go", "open,walk", "open,run"], 3, "run"]);
    assert.deepEqual((await linesOf(AWAY)).slice(-4), [
      "3 ways are level, and nothing says which is best. Above is way 1; --way N gives another:",
      ab("  1  Ezuyon opens the door; Ezuyon goes to the room", "Ezuyon"),
      ab("  2  Ezuyon opens the door; Ezuyon walks to the room", "Ezuyon"),
      ab("  3  Ezuyon opens the door; Ezuyon runs to the room", "Ezuyon"),
    ]);
    assert.deepEqual((await made(AWAY, { way: 4 })).planned, { kind: "refused", why: ["there is no way 4: they are 1 to 3"] });
  });
});

describe("a plan under standing instructions", () => {
  const [TELL, GIVES] = [ab("hwuvol vezuyol balazun"), ab("zezuyon dar vewal")];
  const under = (...policy: string[]): Promise<string[]> => linesOf(GIFT, { policy: [...LEAVE, ...policy] });
  const GIFT_LINES = [ab("yol dumewel velobal. yol xan dumewel vewal balazun."), "Order: 1, then 2.", "At most 2 calls."];
  /** The answer without its steps. */
  const about = (lines: readonly string[]): string[] => lines.filter((l) => l && !/^ {2,}(\d|for )/.test(l));

  it("has the act that one asks for, before or after its step, and says which instruction it is for", async () => {
    assert.deepEqual((await under(ab(`${TELL} habam blarl ${GIVES}.`))).slice(0, 7), [
      ab("yol vezuyol balazun xam dumewel velobal. yol xan dumewel vewal balazun."),
      "",
      ab("  1  Ezuyon talks to Alazun.", "Ezuyon", "Alazun"),
      ab(`       for «${TELL} habam blarl ${GIVES}», which comes true at step 3.`, "habam blarl"),
      ab("  2  Ezuyon carries the magnifier.", "Ezuyon"),
      ab("       for step 3: Ezuyon gives the magnifier to Alazun only if Ezuyon holds the magnifier.", "Ezuyon", "Alazun"),
      ab("  3  Ezuyon gives the magnifier to Alazun.", "Ezuyon", "Alazun"),
    ]);
    const SLEEP = ab("hwuvol vezuvel thohem blarl zezuyon vezuyol balazun");
    const both = await under(ab(`${TELL} thohem blarl ${GIVES}.`), `${SLEEP}.`);
    assert.deepEqual([both[0], both.slice(-2)], [ab("yol dumewel velobal. yol xan dumewel vewal balazun. yol xan vezuyol balazun."), ["Not set off by a step that is only there for another instruction:", `  «${SLEEP}», by step 3`]]);
  });

  it("is held to what was said in the conversation as well, and to a withdrawal there", async () => {
    const LINE = ab(`${TELL} thohem blarl ${GIVES}.`);
    const after = async (policy: readonly string[], said: string): Promise<string | undefined> => {
      const session = hosted(gameOf(), [...LEAVE, ...policy], []);
      session.log = buildLog([{ speaker: ab("azozon"), at: 0, text: said }], tables);
      return (await linesOf(GIFT, { session }))[0];
    };
    assert.deepEqual([await after([], LINE), await after([LINE], ab(`huvum ${LINE}`))], [ab("yol dumewel velobal. yol xan dumewel vewal balazun. yol xan vezuyol balazun."), GIFT_LINES[0]]);
  });

  it("writes where one names what to write on, and tells of one that nothing here makes come true", async () => {
    const [WRITE, DANCE] = [ab(`hwuvol dumewel varuyol thohem blarl ${GIVES}`), ab(`${TELL} thohem blarl zezuyon vudurol`)];
    assert.deepEqual(about(await under(`${WRITE}.`, `${DANCE}.`)), [
      ab("yol dumewel velobal. yol xan dumewel vewal balazun. yol xan dumewel varuyol."),
      "Order: 1, then 2, then 3.",
      "At most 3 calls.",
      "Standing instructions that nothing here can make come true:",
      `  «${DANCE}»`,
    ]);
    // Anything will do to write on, each time that anything is done.
    assert.equal((await under(ab("hwuvol zezuyon dar varuyol thohem blarl zezuyon var.")))[0], ab("yol dumewel velobal. yol xan dumewel vewal balazun xan dumewel varuyol xam dumewel varuyol."));
  });

  it("goes for somebody far away too, without trying everything on the way", async () => {
    const [text] = await under(ab(`hwuvol vezuyol bahelan thohem blarl ${GIVES}.`));
    assert.equal(text, ab("yol dumewel velobal xan dumewel vewal balazun xam dohel vohel. yol xan vavobol oel blurahal. yol xan vezuyol bahelan."));
  });

  it("is as it would be where one was taken back, and names each that it isn't held to, with why", async () => {
    assert.deepEqual(about(await under(ab(`${TELL} thohem blarl ${GIVES}.`), ab(`huvum ${TELL} thohem blarl ${GIVES}.`))), GIFT_LINES);
    const SHE = ab(`hwuvol zahelan vezuyol balazun thohem blarl ${GIVES}`);
    assert.deepEqual(about(await under(`${SHE}.`, ab("hwuvol zezuyon varuyol thohem blarl zezuyon var."))), [
      ...GIFT_LINES,
      "Standing instructions that can't be read, so a plan may break them:",
      `  «${SHE}»: it asks somebody else for the act`,
      "The record of a run does already what these ask for:",
      ab("  «hwuvol zezuyon varuyol thohem blarl zezuyon var»"),
    ]);
  });

  it("is none where the act is banned, and the answer names the instruction and the ban", async () => {
    assert.deepEqual(about(await under(ab(`${TELL} thohem blarl ${GIVES}.`), ab("zezuyon vezuyol balazun hwuvul."))), [
      ab("No plan: every way to the goal would break a standing instruction. Alazun holds the magnifier.", "Alazun"),
      ab(`  Ezuyon gives the magnifier to Alazun. «${TELL} thohem blarl ${GIVES}» asks for an act with it, which a rule bans:`, "Ezuyon", "Alazun", "thohem blarl"),
      ab("    Ezuyon talks to Alazun. Banned by «zezuyon vezuyol balazun hwuvul.»", "Ezuyon", "Alazun", "zezuyon vezuyol balazun hwuvul"),
    ]);
  });
});

describe("a plan by a method", () => {
  it("says which steps follow it, what they are there for, the backup and the step not to take", async () => {
    const go = (verb: string): string => `z-←tag.A | v-${verb} | [toward | bl-←tag.E]`;
    const line = spellGloss(`z-tag.A | [in | bl-tag.E] | v-exist | th-CAUSE | [th-if | bl-that-clause] | [[z-←tag.A | d-tag.O | v-open | x-and-then | SCOPE[${go("go")} | x-or-else | ${go("walk")}]] | x-and-then-not | z-←tag.A | d-←tag.O | v-burn]`, tables);
    assert.ok("text" in line);
    const methods = methodsOf(readActions(`@ enter.how\n${line.text}\n= If A opens O, and then goes to E or failing that walks to E, and then does not burn O, that makes A be in E.\n`, tables));
    assert.deepEqual((await linesOf(AWAY, { methods })), [
      ab("yol dohel vohel. yol xan vavobol oel blurahal xen vowurol oel blurahal xun dohel vavulul."),
      "",
      ab("  1  Ezuyon opens the door.", "Ezuyon"),
      ab("       for step 2: If Ezuyon is in O and U is a door in both O and the room, Ezuyon goes to the room only if U is open.", "Ezuyon"),
      ab("  2  Ezuyon goes to the room.", "Ezuyon"),
      ab("       for the goal: Ezuyon is in the room.", "Ezuyon"),
      ab("  3  If that can't be done: Ezuyon walks to the room.", "Ezuyon"),
      ab("  4  Not after that: Ezuyon burns the door.", "Ezuyon"),
      "Order: 1, then (2, or else 3), then not 4.",
      ab("Steps 1 and 2 follow enter.how: If Ezuyon opens the door, and then goes to the room or failing that walks to the room, and then does not burn the door, that makes Ezuyon be in the room.", "Ezuyon"),
      "At most 4 calls.",
    ]);
  });

  it("names the methods that can't be used where there is no plan", async () => {
    const lines = [
      "Methods that can't be used:",
      ab("  get-file.how: no tool does its step 2, «zwar dwor vobohal bwer».", "zwar dwor vobohal bwer"),
      "  relay.how: somebody else does its step 2, and a plan has only what its own doer does.",
      ab("  hand-over.how: no tool does its step 3, «zwar dwor vobohal bwer».", "zwar dwor vobohal bwer"),
    ];
    const cant = ab("Ezuyon carries Ahelan only if Ahelan is not an animal.", "Ezuyon", "Ahelan");
    assert.deepEqual((await linesOf(ab("zalazun dahelan vohurol."), { methods: METHODS })).slice(3), [...lines, `  bring.how: ${cant}`, `  look-over.how: ${cant}`]);
    // Where there is a plan, they are part of why it is this one.
    const planned = await searched(GIFT, { methods: METHODS });
    assert.deepEqual([formatPlanned(planned).some((l) => lines.includes(l)), formatWhy(planned).slice(5)], [false, lines]);
  });
});

describe("a plan where something isn't known", () => {
  const { log } = PACK;
  /** The pack's facts without `out`, and what else is said, each a turn of its own. */
  const store = (more: string, out?: string): NonNullable<PlannerAsking["store"]> => {
    const own = buildLog([{ speaker: STORE_SPEAKER, at: log.entries.length, text: more }], tables, { window: 0, text: "more" });
    const entries = [...log.entries.filter((e) => e.text !== out), ...own.entries];
    assert.equal(entries.length, log.entries.length + (out === undefined ? 1 : 0));
    return { log: { ...log, entries, readings: entries.flatMap((e) => e.readings) } satisfies Log, application: manifest.application, closed: true };
  };
  const tools = (...names: string[]): PlannerAsking["functions"] => manifest.functions.filter((f) => f.query || names.includes(f.name));
  const MINE = ab("zuwen dumewel vohurol.");
  /** Alazun is said to hold the magnifier, by somebody who was told. */
  const HEARD = store(ab("zalazun dumewel vohurol thebam."));

  it("looks at what was only heard before an act rests on it, or has done so already", async () => {
    assert.deepEqual(await linesOf(MINE, { store: HEARD, policy: [], functions: tools("carry") }), [
      ab("yol dumewel velobal thohem blarl zalazun dumewel vohurol vul."),
      "",
      ab("  1  If Alazun does not hold the magnifier: Ezuyon carries the magnifier.", "Alazun", "Ezuyon"),
      ab("       for the goal: Ezuyon holds the magnifier.", "Ezuyon"),
      "At most 1 call.",
      "What isn't known:",
      ab("  whether Alazun holds the magnifier, which was only heard or worked out: it looks before each step that this decides", "Alazun"),
      "Where that leaves no way to the goal, it takes no step that rests on it, and the goal is not reached.",
    ]);
    // With leave to ask, the first copy has the answer.
    assert.equal((await linesOf(MINE, { store: HEARD, functions: tools("carry") }))[0], ab("yol dumewel velobal."));
  });

  it("keeps a standing instruction where it looks first, and counts one that only may come true as if it does", async () => {
    const TELL = ab("hwuvol vezuyol balazun thohem blarl zezuyon dar velobal");
    const looks = await linesOf(MINE, { store: HEARD, policy: [`${TELL}.`], functions: tools("carry", "tell") });
    const IF = ab("thohem blarl zalazun dumewel vohurol vul.");
    assert.deepEqual([looks[0], ...looks.slice(4, 6)], [ab(`yol dumewel velobal ${IF} yol xan vezuyol balazun ${IF}`), ab("  2  If Alazun does not hold the magnifier: Ezuyon talks to Alazun.", "Alazun", "Ezuyon"), `       for «${TELL}», which comes true at step 1.`]);
    const KNOWS = ab("hwuvol vezuyol bodozel thohem blarl zezuyon dar vewal balazun xam zalazun danal vanam");
    const maybe = await linesOf(GIFT, { store: store(ab("zalazun danal vanam thomam."), ab("zalazun danal vanam.")), policy: [...LEAVE, `${KNOWS}.`] });
    assert.deepEqual(maybe.slice(6, 8), [ab("  3  Ezuyon talks to the dog.", "Ezuyon"), `       for «${KNOWS}», which may come true at step 2: only the run can tell, so it counts as if it does.`]);
  });

  it("tries what nothing can tell, with the other way as its backup", async () => {
    assert.deepEqual(await linesOf(AWAY, { store: store(ab("zohel gowobam thomam."), ab("zohel gowobam gul.")), functions: tools("open", "go") }), [
      ab("yol vavobol oel blurahal xen { dohel vohel xan vavobol oel blurahal }."),
      "",
      ab("  1  Ezuyon goes to the room.", "Ezuyon"),
      ab("       for the goal: Ezuyon is in the room.", "Ezuyon"),
      ab("  2  If that can't be done: Ezuyon opens the door.", "Ezuyon"),
      ab("       for step 3: If Ezuyon is in O and U is a door in both O and the room, Ezuyon goes to the room only if U is open.", "Ezuyon"),
      ab("  3  And then: Ezuyon goes to the room.", "Ezuyon"),
      ab("       for the goal: Ezuyon is in the room.", "Ezuyon"),
      "Order: 1, or else (2, then 3).",
      "At most 3 calls.",
      "What isn't known:",
      "  whether the door is open, which only may be so: it tries, and does something else where that is refused",
    ]);
  });

  it("asks what only the person can say, and uses the answer", async () => {
    const asked = { store: store(ab("zalazun danal vanam thomam."), ab("zalazun danal vanam.")), functions: tools("tell") };
    assert.deepEqual(await linesOf(ab("zuwen danal vanam."), asked), [
      ab("yel zar zwel danal vanam. yol d<book> vezuyol bwer."),
      "",
      "     It asks you: which one knows the book?",
      ab("  1  Ezuyon says «book» to the one you name.", "Ezuyon"),
      ab("       for the goal: Ezuyon knows the book.", "Ezuyon"),
      "At most 1 call.",
      "What isn't known:",
      ab("  whether Alazun knows the book, which only may be so: it asks you which one it is", "Alazun"),
      "Where that leaves no way to the goal, it takes no step that rests on it, and the goal is not reached.",
    ]);
    assert.deepEqual((await made(ab("zuwen danal vanam."), { ...asked, way: 2 })).planned, { kind: "refused", why: ["there is no way 2: there is only one"] });
  });

  it("is none where nothing here finds it out, and the answer names what isn't known", async () => {
    // Nobody may ask who holds what, and there is no other way to the goal.
    const policy = LEAVE.map((line) => line.replace(ab("hwuval."), ab("hwuvul.")));
    assert.deepEqual(await linesOf(MINE, { store: HEARD, policy, functions: tools("carry") }), [
      ab("No plan: nobody can tell whether the goal can be reached. Ezuyon holds the magnifier.", "Ezuyon"),
      "It could be, if these were known to hold:",
      ab("  Ezuyon carries the magnifier only if no one holds the magnifier.", "Ezuyon"),
      "What isn't known, and nothing here finds out:",
      "  whether someone holds the magnifier",
      ab("  whether Alazun holds the magnifier, which was only heard or worked out", "Alazun"),
    ]);
  });
});

describe("no plan", () => {
  it("of any length, or of so many calls, each with the needs that stay unmet", async () => {
    assert.deepEqual(await linesOf(ab("zalazun dahelan vohurol.")), [ab("No plan of any length reaches the goal: Alazun holds Ahelan.", "Alazun", "Ahelan"), "These needs stay unmet:", ab("  Ezuyon carries Ahelan only if Ahelan is not an animal.", "Ezuyon", "Ahelan")]);
    assert.deepEqual(await linesOf(BOOK, { limit: 3 }), [
      ab("No plan of 3 calls or fewer reaches the goal: Ahelan holds the book.", "Ahelan"),
      "These needs stay unmet:",
      ab("  Ezuyon gives the book to Ahelan only if Ezuyon holds the book.", "Ezuyon", "Ahelan"),
      ab("  Ezuyon gives the book to Ahelan only if Ezuyon sees Ahelan.", "Ezuyon", "Ahelan"),
      "A longer plan may: --limit takes more calls than 3.",
    ]);
  });

  it("where a ban is in every way, which it names", async () => {
    const ban = ab("zezuyon dual vewal hwuvul.");
    assert.deepEqual(await linesOf(GIFT, { policy: [ban] }), [ab("No plan: every way to the goal takes a step that a rule bans. Alazun holds the magnifier.", "Alazun"), ab(`  Ezuyon gives the magnifier to Alazun. Banned by «${ban}»`, "Ezuyon", "Alazun")]);
  });

  it("where what a thing to be made will be like can't be told, and never *of any length*", async () => {
    // There is no clock, and a tool makes things; nothing says whether a clock can be made.
    const lines = await linesOf(ab("zuwen dolerol vohurol."));
    assert.equal(lines[0], ab("No plan: nobody can tell whether the goal can be reached. Ezuyon holds a new alarm-clock.", "Ezuyon"), lines.join("\n"));
    assert.ok(lines.includes(ab("  Ezuyon makes a new alarm-clock only if a new alarm-clock can be made.", "Ezuyon")), lines.join("\n"));
    // One more of what is there already is called what that is called.
    assert.ok(formatWhy(await searched(ab("zahelan deboral vohurol."))).includes(ab("  make: Ezuyon makes a new magnifier only if a new magnifier can be made.", "Ezuyon")));
  });

  it("for a goal that is no plain statement, or about what nothing here is known as", async () => {
    const why = async (goal: string): Promise<string> => {
      const { planned } = await made(goal);
      return planned.kind === "refused" ? planned.why.join("; ") : planned.kind;
    };
    assert.match(await why(ab("yol dumewel velobal.")), /is no plain statement/);
    assert.match(await why(`${GIFT} ${AWAY}`), /one sentence, and this is 2/);
    assert.match(await why(ab("alazun holds it", "alazun")), /is no Ageben|no reading|no plain statement/);
    assert.equal(await why(ab("zuwen dabazon vohurol.")), ab("nothing here is known as «dabazon»", "dabazon"));
  });
});

it("names no application in its code", () => {
  const dir = join(REPO_ROOT, "src", "plan");
  const files = readdirSync(dir).filter((f) => f.endsWith(".ts") && !/\.test\.ts$|^test-/.test(f));
  const naming = files.filter((f) => new RegExp(`from "\\.\\./game/|\\b(?:${manifest.application}|wizard)\\b`).test(readRequired(join(dir, f)).replace(/\/\*[^]*?\*\/|\/\/.*/g, "")));
  assert.deepEqual([files.includes("planner.ts"), naming], [true, []]);
});
