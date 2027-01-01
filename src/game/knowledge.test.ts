import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ROLE } from "../grammar/jobs.generated.js";
import { membersOf } from "../grammar/sets.generated.js";
import { readAlone } from "../interpret/log.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { buildGameData } from "./build.js";
import { newCtx } from "./context.js";
import { createEngine, type Engine } from "./engine.js";
import { WINDOW } from "./host.js";
import { gameLexicon } from "./lexicon.js";
import { NARRATOR } from "./memory.js";
import { expandGloss } from "./quests.js";
import type { TurnResult } from "./types.js";
import { HANDLERS, type Doing } from "./verbs.js";
import { entity } from "./world.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const data = buildGameData(tables);
const index = bareGlossIndex(tables);
const lex = gameLexicon(tables);
const spell = (line: string) => (line.startsWith("=") ? line.slice(1) : glossToAgeben(expandGloss(line, lex), tables, index));
const play = async (engine: Engine, ...lines: string[]): Promise<TurnResult[]> => {
  const out: TurnResult[] = [];
  for (const line of lines) out.push(await engine.turn(spell(line)));
  return out;
};
/** What a turn showed after the player's line: who said or refused it, and its English. */
const story = (result: TurnResult) =>
  result.lines.slice(1).map((l) => (l.kind === "speech" ? `${l.speaker}: ${l.spoken.english}` : `${l.kind}: ${"english" in l ? l.english : ""}`));
const last = (results: TurnResult[]) => story(results.at(-1)!);
/** The log's events: who did what to what, and who saw it. */
const events = (engine: Engine) =>
  engine.log.entries.filter((e) => e.speaker === NARRATOR).map((e) => ({ ...e.referents!.roles, saw: e.witnesses!.map((w) => w.party).sort() }));

const EAT = ["z-speaker | d-box | v-open", "y-{guard}", "y-command | d-cookie | v-eat"];
const INTO_STUDY = ["y-command | v-open | d-door", "z-speaker | v-go | [in | bl-←room]", "y-{hibiscus}"];

describe("events in the log", () => {
  it("each event is a turn whose text is its report line, with who saw it and what its words stand for", async () => {
    const engine = createEngine(tables, data);
    const results = await play(engine, ...EAT, "y-command | v-open | d-door");
    const shown = results.flatMap((r) => r.lines).flatMap((l) => (l.kind === "narration" && l.spoken ? [l.spoken.ageben] : []));
    const logged = engine.log.entries.filter((e) => e.speaker === NARRATOR);
    assert.ok(logged.every((e) => shown.includes(e.text) && e.readings.length === 1));
    assert.deepEqual(engine.log.rejected, []);
    // The door is in the study's sight too, but the teacher does not see who opens it.
    const saw = ["guard", "player"];
    assert.deepEqual(events(engine), [
      { [ROLE.subject]: "player", [ROLE.object]: "box", saw },
      { [ROLE.subject]: "guard", [ROLE.object]: "cookie", saw },
      { [ROLE.subject]: "guard", [ROLE.object]: "door", saw },
    ]);
  });

  it("a move is seen from the room left and the room entered, and not by someone asleep", async () => {
    const engine = createEngine(tables, data);
    await play(engine, "y-{guard}", "y-command | v-open | d-door", "z-speaker | v-go | [in | bl-←room]");
    assert.deepEqual(events(engine).at(-2), { [ROLE.subject]: "player", place: "study", saw: ["guard", "player", "teacher"] });
    const asleep = createEngine(tables, data);
    await play(asleep, "y-{guard}", "y-command | v-sleep", "z-speaker | d-bell | v-carry");
    assert.deepEqual(events(asleep).map((e) => e.saw), [["guard", "player"], ["player"]]);
  });

  it("every handler's event has a line the log takes, and so has an act at every place the player may name", () => {
    const engine = createEngine(tables, data);
    /** What each verb is done to where it needs a thing of its own; else the bell. */
    const THINGS: Record<string, string> = { door: "box", silverware: "cookie", drink: "drink", pour: "drink", fire: "wood", magnify: "magnifier", money: "money" };
    const TO = ["present", "money", "speech"];
    // `construct` reads what to make from its line, so it is played as one, below.
    const senses = Object.keys(HANDLERS).filter((sense) => sense !== "construct");
    const acts: [string, string?][] = [...senses.map((sense): [string] => [sense]), ...membersOf("parser.HOOK_EXTRA_NOUN").map((hook): [string, string] => ["write", hook])];
    for (const [sense, hook] of acts) {
      const world = structuredClone(engine.world);
      const thing = THINGS[sense] ?? "bell";
      if (TO.includes(sense)) entity(world, thing).place = { rel: "held", by: "player" };
      const ctx = newCtx({ world, lex, gen: engine.gen, gateData: data.gate, progress: engine.progress, tables, logged: () => engine.log });
      const doing: Doing = {
        ctx,
        actor: "player",
        verb: lex.root(sense),
        ...(HANDLERS[sense]!.needsPatient ? { patient: thing } : {}),
        ...(TO.includes(sense) ? { recipient: "guard" } : {}),
        ...(hook ? { place: { hook, landmark: "table" } } : {}),
      };
      assert.equal(HANDLERS[sense]!.run(doing), "ok", `${sense} ${hook ?? ""}: ${JSON.stringify(ctx.lines)}`);
      const told = [...ctx.told.values()].filter((t) => t.speaker === NARRATOR);
      assert.ok(told.length && told.every((turn) => readAlone({ ...turn, at: 0, readings: [] }, tables)), `${sense} ${hook ?? ""}: ${JSON.stringify(told)}`);
    }
  });

  it("a thing made is an event too, of the thing itself", async () => {
    const engine = createEngine(tables, data);
    await play(engine, "z-speaker | d-bell | v-construct", "z-speaker | [d-bell | g-red] | v-construct");
    assert.deepEqual(events(engine).map((e) => e[ROLE.object]), ["e1", "e2"]);
  });
});

describe("what a character knows", () => {
  it("one who saw an act answers about it, and one who was not there can't say", async () => {
    const lines = ["z-speaker | d-box | v-open", "z-speaker | d-cookie | v-eat", "y-{guard}"];
    const asked = "y-question | z-speaker | d-←cookie | v-eat";
    const engine = createEngine(tables, data);
    assert.deepEqual(last(await play(engine, ...lines, asked)), ["guard: Yes."]);
    assert.deepEqual(last(await play(engine, ...INTO_STUDY, asked)), ["teacher: I can't say."]);
  });

  it("a *no* comes only from someone who saw all the doer did", async () => {
    const engine = createEngine(tables, data);
    const asked = "y-question | z-speaker | d-bell | v-eat";
    assert.deepEqual(last(await play(engine, "y-{guard}", "z-speaker | d-bell | v-carry", asked)), ["guard: No."]);
    assert.deepEqual(last(await play(engine, "y-command | v-sleep", "z-speaker | v-sit", "y-{guard}", asked)), ["guard: I can't say."]);
  });

  it("how a thing is, what can be done to it and what is not so are answered from the world as it stands", async () => {
    const engine = createEngine(tables, data);
    await play(engine, "y-{guard}", "z-speaker | d-bell | v-carry", "z-speaker | v-write | d-table");
    const answers: Record<string, string> = {
      "y-question | z-door | g-openness": "No.",
      "y-question | d-door | v-open-able": "Yes.",
      "y-question | d-table | v-open-able": "No.",
      "y-question | z-dog | g-animal": "Yes.",
      "y-question | z-door | g-big": "Yes.",
      "y-question | z-speaker | d-←bell | v-hold": "Yes.",
      "y-question | z-dog | d-←bell | [v-hold | v-not]": "Yes.",
      "y-question | z-dog | v-exist": "Yes.",
      "y-question | z-speaker | h-already | d-←table | v-write": "Yes.",
      "y-question | z-door | g-importance": "I can't say.",
    };
    const said: Record<string, string> = {};
    for (const question of Object.keys(answers)) said[question] = last(await play(engine, question)).join().replace("guard: ", "");
    assert.deepEqual(said, answers);
  });

  it("a past act is answered on every role it names, and when the thing is gone", async () => {
    const answers: Record<string, string[]> = {
      "y-question | z-{guard} | d-←cookie | v-eat": ["guard: Yes."],
      "y-question | z-speaker | d-←cookie | v-eat": ["guard: No."],
      "y-question | z-{guard} | d-←bell | v-eat": ["guard: No."],
      "y-question | z-wh | d-←bell | v-eat": ["guard: I can't say."],
      "y-question | z-speaker | d-box | v-open": ["guard: Yes."],
      "y-question | z-{guard} | d-box | v-open": ["guard: No."],
    };
    for (const [asked, said] of Object.entries(answers)) assert.deepEqual(last(await play(createEngine(tables, data), ...EAT, asked)), said, asked);
    /** The answer as a whole clause, the last line shown. */
    const fills: Record<string, string> = {
      "y-question | z-wh | d-←cookie | v-eat": "z-speaker | d-←cookie | v-eat",
      "y-question | z-{guard} | d-wh | v-eat": "z-{guard} | d-←cookie | v-eat",
      "y-question | z-wh | d-←box | v-open": "z-listener | d-←box | v-open",
      "y-question | z-{guard} | d-←bell | v-give | b-wh": "z-{guard} | d-←bell | v-give | b-listener",
      "y-question | z-wh | d-←magnify | v-carry": "z-listener | d-←magnify | v-carry",
    };
    const gave = ["z-speaker | d-←bell | v-carry", "z-speaker | d-←bell | v-give | b-{guard}", "y-command | d-←bell | v-give | b-speaker", "z-speaker | d-←magnify | v-carry"];
    for (const [asked, said] of Object.entries(fills)) {
      const line = (await play(createEngine(tables, data), ...EAT, ...gave, asked)).at(-1)!.lines.at(-1)!;
      assert.equal(line.kind === "speech" ? line.spoken.ageben : line.kind, `${spell(said)}.`, asked);
    }
  });

  it("*find* needs a place someone told the actor, and the player's own word is no such telling", async () => {
    const setup = ["y-{guard}", "z-speaker | d-←magnify | v-carry", "y-command | v-open | d-door"];
    const find = ["z-speaker | v-go | [in | bl-←room]", "z-speaker | d-←book | v-find"];
    for (const [told, outcome] of [["y-question | z-←book | [at | bl-wh]", "ok"], ["z-←book | [in | bl-room]", "refused"]] as const) {
      const engine = createEngine(tables, data);
      assert.equal((await play(engine, ...setup, told, ...find)).at(-1)!.outcome, outcome, told);
    }
  });
});

describe("reset", () => {
  it("starts a new conversation: nothing said or done before it is known", async () => {
    const engine = createEngine(tables, data);
    engine.opening();
    const opened = engine.log.entries.map((e) => e.text);
    await play(engine, ...EAT);
    engine.reset();
    assert.deepEqual(engine.log.entries.map((e) => e.text), opened);
    assert.deepEqual(last(await play(engine, "y-{guard}", "y-question | z-{guard} | d-←cookie | v-eat")), ["guard: No."]);
  });
});

describe("a session longer than the log's window", () => {
  it("a character still knows what they saw and were told before it, and a quest still completes", async () => {
    const engine = createEngine(tables, data);
    engine.opening();
    await play(engine, "z-speaker | d-box | v-open", "z-speaker | d-cookie | v-eat", "y-{guard}", "y-question | z-←book | [at | bl-wh]", "z-speaker | d-←magnify | v-carry");
    const before = engine.log.entries.length;
    // Each line answered with *yes* or *no* leaves turns the window cannot start on.
    for (let i = 0; i < WINDOW / 4; i++) await play(engine, "y-question | z-speaker | v-sit", ab("=yel dugeder."), "z-speaker | d-←dog | v-see");
    assert.ok(engine.log.entries.length - before > WINDOW + 2);
    assert.ok(engine.log.entries.slice(0, before).every((e) => e.readings.length === 0), "all of them have left the window");
    assert.deepEqual(last(await play(engine, "y-question | z-speaker | d-←cookie | v-eat")), ["guard: Yes."]);
    assert.deepEqual(last(await play(engine, "y-question | z-speaker | d-←bell | v-eat")), ["guard: No."]);
    // The guard said where the book is before the window: *find* still finds it.
    const deliver = [...INTO_STUDY, "z-speaker | d-←book | v-find", "z-speaker | d-←book | v-carry", "z-speaker | d-←book | v-give | b-{hibiscus}"];
    for (const result of await play(engine, ...deliver)) assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    assert.ok(engine.world.facts.includes("quest:deliver-book"));
    assert.deepEqual(last(await play(engine, "y-question | z-speaker | d-←cookie | v-eat")), ["teacher: I can't say."]);
    assert.deepEqual(engine.log.rejected, []);
  });
});

describe("the ask-color goal", () => {
  const goal = async (...lines: string[]) => {
    const engine = createEngine(tables, data);
    await play(engine, "y-{guard}", ...lines);
    return engine.world.facts.includes("quest:ask-color");
  };
  it("is met by hearing the answer, not by the player saying it", async () => {
    assert.equal(await goal("z-←book | g-red"), false);
    assert.equal(await goal("y-question | z-←book | [at | bl-wh]"), false);
    assert.equal(await goal("y-question | z-←book | g-red"), true);
  });
});
