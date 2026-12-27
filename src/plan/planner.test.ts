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
import { manifest } from "../game/test-goals.js";
import { gameOf, hosted, LEAVE, ranIn } from "../game/test-planned.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { readPack } from "../knowledge/read-pack.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { REPO_ROOT } from "../repo-paths.js";
import { formatPlanned, formatWhy } from "./format-planned.js";
import { makePlan, type Planned, type PlannerAsking } from "./planner.js";
import { truthOf, rulesOf } from "./trial-copy.js";

before(warmSolver);

const tables = loadDefaultTables();
const PACK = readPack("wizard", tables);
const rules = rulesOf([manifest], tables, readPack("taxonomy", tables).entries);

type Searched = Extract<Planned, { kind: "searched" }>;
/** A plan for a goal on a new game; `calls` has each tool that was called. */
async function made(goal: string, { policy = LEAVE, ...more }: Partial<PlannerAsking> & { policy?: readonly string[] } = {}): Promise<{ planned: Planned; calls: string[] }> {
  const calls: string[] = [];
  const planned = await makePlan({ goal, session: hosted(gameOf(), policy, calls), agent: "ezuyon", functions: manifest.functions, rules, store: { log: PACK.log, application: manifest.application, closed: true }, when: { now: Date.UTC(2026, 11, 26, 17), zone: "UTC" }, ...more });
  return { planned, calls };
}
async function searched(goal: string, more: Parameters<typeof made>[1] = {}): Promise<Searched & { calls: string[] }> {
  const { planned, calls } = await made(goal, more);
  assert.ok(planned.kind === "searched", JSON.stringify(planned));
  return { ...planned, calls };
}
const linesOf = async (goal: string, more: Parameters<typeof made>[1] = {}): Promise<string[]> => formatPlanned(await searched(goal, more));

/** Alazun holds a magnifier; I am in a room; Ahelan holds a book. */
const [GIFT, AWAY, BOOK] = ["zalazun dumewel vohurol.", "zuwen al blurahal.", "zahelan danal vohurol."];

describe("a plan for a goal", () => {
  it("comes with its English, why each step is there, and the most calls", async () => {
    assert.deepEqual(await linesOf(GIFT), [
      "yol dumewel velobal. yol xan dumewel vewal balazun.",
      "",
      "  1  Ezuyon carries the magnifier.",
      "       for step 2: Ezuyon gives the magnifier to Alazun only if Ezuyon holds the magnifier.",
      "  2  Ezuyon gives the magnifier to Alazun.",
      "       for the goal: Alazun holds the magnifier.",
      "Order: 1, then 2.",
      "At most 2 calls.",
    ]);
  });

  it("names the tools that were looked at, with what each was for", async () => {
    assert.deepEqual(formatWhy(await searched(GIFT)), ["Looked at 2 of 21 tools, each for what it can bring about:", "  give", "    Alazun holds the magnifier", "  carry", "    Ezuyon holds the magnifier"]);
    const none = await searched("zalazun dahelan vohurol.");
    assert.deepEqual(formatWhy(none).slice(-2), ["  give: Ezuyon gives Ahelan to Alazun only if Ezuyon holds Ahelan.", "  carry: Ezuyon carries Ahelan only if Ahelan is not an animal."]);
  });

  it("has no steps where the goal holds already", async () => {
    assert.deepEqual(await linesOf("zohel gowobam gul."), ["The goal holds already, so there is nothing to do: the door is not open."]);
  });

  it("may use things that only the store knows of yet, and then works", async () => {
    const { way, calls } = await searched(BOOK);
    assert.equal(way?.plan.steps.length, 7);
    assert.deepEqual([...new Set(calls)].sort(), ["held", "where"], "only queries are called, by the leave there is");
    const engine = gameOf();
    const { end, told } = await ranIn(engine, way.plan.text, rules);
    const { goal: [wanted] } = await searched(GIFT);
    const [book, teacher] = ["book", "teacher"].map((id) => ({ type: "handle" as const, application: manifest.application, id: `wizard:${id}` }));
    assert.deepEqual([end, truthOf(told, wanted!.says, [teacher!, book!])], ["done", "yes"]);
  });

  it("is one of the ways that are level, and the caller may pick another", async () => {
    const { found, way } = await searched(AWAY, { way: 3 });
    assert.ok(found.kind === "plans" && way);
    assert.deepEqual([found.plans.map((p) => p.map((s) => s.tool.name).join()), way.number, way.plan.steps[1]!.step.tool.name], [["open,go", "open,walk", "open,run"], 3, "run"]);
    assert.deepEqual((await linesOf(AWAY)).slice(-4), [
      "3 ways are level, and nothing says which is best. Above is way 1; --way N gives another:",
      "  1  Ezuyon opens the door; Ezuyon goes to the room",
      "  2  Ezuyon opens the door; Ezuyon walks to the room",
      "  3  Ezuyon opens the door; Ezuyon runs to the room",
    ]);
    assert.deepEqual((await made(AWAY, { way: 4 })).planned, { kind: "refused", why: ["there is no way 4: they are 1 to 3"] });
  });
});

describe("no plan", () => {
  it("of any length, or of so many calls, each with the needs that stay unmet", async () => {
    assert.deepEqual(await linesOf("zalazun dahelan vohurol."), ["No plan of any length reaches the goal: Alazun holds Ahelan.", "These needs stay unmet:", "  Ezuyon carries Ahelan only if Ahelan is not an animal."]);
    assert.deepEqual(await linesOf(BOOK, { limit: 3 }), [
      "No plan of 3 calls or fewer reaches the goal: Ahelan holds the book.",
      "These needs stay unmet:",
      "  Ezuyon gives the book to Ahelan only if Ezuyon holds the book.",
      "  Ezuyon gives the book to Ahelan only if Ezuyon sees Ahelan.",
      "A longer plan may: --limit takes more calls than 3.",
    ]);
  });

  it("where a ban is in every way, which it names", async () => {
    const ban = "zezuyon dual vewal hwuvul.";
    assert.deepEqual(await linesOf(GIFT, { policy: [ban] }), ["No plan: every way to the goal takes a step that a rule bans. Alazun holds the magnifier.", `  Ezuyon gives the magnifier to Alazun. Banned by «${ban}»`]);
  });

  it("where what a thing to be made will be like can't be told, and never *of any length*", async () => {
    // There is no clock, and a tool makes things; nothing says whether a clock can be made.
    const lines = await linesOf("zuwen dolerol vohurol.");
    assert.equal(lines[0], "No plan: nobody can tell whether the goal can be reached. Ezuyon holds a new alarm-clock.", lines.join("\n"));
    assert.ok(lines.includes("  Ezuyon makes a new alarm-clock only if a new alarm-clock can be made."), lines.join("\n"));
    // One more of what is there already is called what that is called.
    assert.ok(formatWhy(await searched("zahelan deboral vohurol.")).includes("  make: Ezuyon makes a new magnifier only if a new magnifier can be made."));
  });

  it("for a goal that is no plain statement, or about what nothing here is known as", async () => {
    const why = async (goal: string): Promise<string> => {
      const { planned } = await made(goal);
      return planned.kind === "refused" ? planned.why.join("; ") : planned.kind;
    };
    assert.match(await why("yol dumewel velobal."), /is no plain statement/);
    assert.match(await why(`${GIFT} ${AWAY}`), /one sentence, and this is 2/);
    assert.match(await why("alazun holds it"), /is no Ageben|no reading|no plain statement/);
    assert.equal(await why("zuwen dabazon vohurol."), "nothing here is known as «dabazon»");
  });
});

it("names no application in its code", () => {
  const dir = join(REPO_ROOT, "src", "plan");
  const files = readdirSync(dir).filter((f) => f.endsWith(".ts") && !/\.test\.ts$|^test-/.test(f));
  const naming = files.filter((f) => new RegExp(`from "\\.\\./game/|\\b(?:${manifest.application}|wizard)\\b`).test(readRequired(join(dir, f)).replace(/\/\*[^]*?\*\/|\/\/.*/g, "")));
  assert.deepEqual([files.includes("planner.ts"), naming], [true, []]);
});
