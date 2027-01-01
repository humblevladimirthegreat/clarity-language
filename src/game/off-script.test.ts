import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { buildGameData } from "./build.js";
import { createEngine, type Engine } from "./engine.js";
import { gameLexicon } from "./lexicon.js";
import { expandGloss, QUESTS } from "./quests.js";
import type { Outcome, TurnResult, World } from "./types.js";
import { entity } from "./world.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const data = buildGameData(tables);
const index = bareGlossIndex(tables);
const lex = gameLexicon(tables);
/** A line as morph gloss, or as typed after `=` (one no gloss spells, since it does not parse). */
const spell = (line: string) => (line.startsWith("=") ? line.slice(1) : glossToAgeben(expandGloss(line, lex), tables, index));
const play = async (engine: Engine, ...lines: string[]): Promise<TurnResult[]> => {
  const out: TurnResult[] = [];
  for (const line of lines) out.push(await engine.turn(spell(line)));
  return out;
};
const outcomes = (results: TurnResult[]) => results.map((r) => r.outcome);
/** What a turn showed after the player's line: who said or refused it, and its English. */
const story = (result: TurnResult) =>
  result.lines.slice(1).map((l) => (l.kind === "speech" ? `${l.speaker}: ${l.spoken.english}` : `${l.kind}: ${"english" in l ? l.english : ""}`));

const IF = "[th-if | bl-that-clause]";
const BOX_SEEN = `${IF} | z-dog | d-box | v-see`;

/** Fifteen lines off the walkthroughs for each failure, a condition and a binder among each kind the game can act on. */
const OFF_SCRIPT: Record<Exclude<Outcome, "ok">, string[]> = {
  parse: [
    "=qqq zzz.", ab("=deborar deborar deborar."), ab("=yol.yol"), ab("=zodozel"), ab("=vowurol xan."), ab("=thohem."), ab("=zodozel zodozel zodozel vowurol vowurol."),
    ab("=yol vohel xan."), ab("=yol vaxqol dubogal."), ab("=[zodozel"), ab("=welazem."), ab("=zuwen howr vayebel.", "zuwen", "vayebel"), ab("=yol vohel dubogal blarl zodozel vowurol."),
    // A condition with no *if* before it, alone and in a command (above), and a command with a binder said twice.
    ab("=blarl zodozel vowurol."), ab("=yol velobal dual dual gebogal."),
  ],
  beyond: [
    "z-speaker | d-dog | v-think", "y-command | v-think", "z-speaker | v-think", "z-speaker | v-sing", "y-command | v-sing",
    "[z-dog | z-cat | z-and] | v-sleep", "y-question | [z-dog | z-cat | z-and] | v-sleep", "z-speaker | [d-bell | d-drink | d-and] | v-carry",
    "y-command | [v-open | d-box | x-and-then | v-think]", "y-command | [v-think | x-or-else | v-sit]", "y-command | v-sing | [at | bl-←table]",
    `y-command | v-think | ${IF} | z-dog | v-sleep`, "y-command | v-think | [d-everything | g-book]",
    "z-speaker | [d-everything | g-book] | v-carry", "y-question | [z-everything | g-dog] | v-sleep",
  ],
  refused: [
    "y-command | v-pay", "y-command | v-carry | d-←table", "y-command | v-carry | d-←dog", "y-command | v-burn | d-←box", "y-command | v-carry | d-←cat",
    "z-speaker | d-←table | v-carry", "z-speaker | d-←bell | v-give | b-teach", "z-speaker | d-←box | v-eat", "z-speaker | d-←dog | v-carry",
    "z-speaker | d-door | v-eraser", "z-speaker | d-←dog | v-burn", "v-sleep",
    `y-command | v-pay | ${BOX_SEEN}`, `y-command | v-carry | d-←table | ${BOX_SEEN}`, "y-command | v-carry | [d-everything | g-table]",
  ],
};

describe("off the walkthroughs", () => {
  for (const [kind, lines] of Object.entries(OFF_SCRIPT)) {
    it(`${kind}: fifteen lines, and the world is unchanged but for its turn count`, async () => {
      assert.equal(new Set(lines).size, 15);
      const scripted = new Set(QUESTS.flatMap((q) => q.walkthroughs.flat()));
      const engine = createEngine(tables, data);
      await play(engine, "y-{guard}");
      for (const line of lines) {
        assert.ok(!scripted.has(line), line);
        const before = structuredClone(engine.world);
        const [result] = await play(engine, line);
        assert.equal(result!.outcome, kind, `${line}: ${JSON.stringify(result!.lines)}`);
        assert.deepEqual(engine.world, { ...before, turn: before.turn + 1 }, line);
      }
    });
  }

  it("time alone goes on in a turn that fails: a fire burns down the same after each kind", async () => {
    const after = async (line: string): Promise<World> => {
      const engine = createEngine(tables, data);
      await play(engine, "y-{guard}", "z-speaker | [d-wood | g-red] | v-construct", "z-speaker | d-←wood | v-burn");
      await play(engine, line);
      return engine.world;
    };
    const [parse, beyond, refused] = [await after(OFF_SCRIPT.parse[0]!), await after(OFF_SCRIPT.beyond[0]!), await after(OFF_SCRIPT.refused[0]!)];
    assert.ok(Object.values(parse.entities).some((e) => e.state.includes("ashes")));
    assert.deepEqual(beyond, parse);
    assert.deepEqual(refused, parse);
  });
});

/** A red bell and then a plain one: with the bell on the table, *the bell* is any of three. */
const BELLS = ["z-speaker | [d-bell | g-red] | v-construct", "z-speaker | d-bell | v-construct"];
const holder = (engine: Engine, id: string) => {
  const place = entity(engine.world, id).place;
  return place.rel === "held" ? place.by : undefined;
};

describe("which one?", () => {
  it("the character commanded asks, and the short reply resumes the command with the one meant", async () => {
    for (const reply of [ab("=deboral gerulol."), ab("=deborar gerulol."), ab("=gerulol.")]) {
      const engine = createEngine(tables, data);
      const results = await play(engine, ...BELLS, "y-{guard}", "y-command | v-carry | d-←bell", "=qqq zzz.", reply);
      assert.deepEqual(outcomes(results).slice(3), ["refused", "parse", "ok"], reply);
      assert.deepEqual(story(results[3]!), ["guard: Which one?"]);
      assert.deepEqual(story(results[5]!), ["guard: Sure.", ab("narration: Alazun picks up the bell.", "Alazun")], reply);
      assert.equal(holder(engine, "e1"), "guard", reply);
    }
  });

  it("the narrator asks about the player's own act, whoever is listening, and takes the same answer", async () => {
    for (const calls of [[], ["y-{guard}"]]) {
      const engine = createEngine(tables, data);
      const [asked, done] = (await play(engine, ...BELLS, ...calls, "z-speaker | d-←bell | v-carry", ab("=deboral gerulol."))).slice(-2);
      assert.deepEqual([asked!.outcome, story(asked!)], ["refused", ["refusal: Which one?"]]);
      assert.deepEqual([done!.outcome, story(done!), holder(engine, "e1")], ["ok", ["narration: You pick up the bell."], "player"]);
    }
  });

  it("a place that names several asks too, and another line drops the question", async () => {
    const engine = createEngine(tables, data);
    const chairs = ["z-speaker | [d-chair | g-red] | v-construct", "z-speaker | d-chair | v-construct"];
    const results = await play(engine, ...chairs, "y-{guard}", "y-command | v-go | [at | bl-←chair]", ab("=behoher gerulol."), "z-speaker | v-go | [at | bl-←chair]", "y-command | v-open | d-box");
    assert.deepEqual(outcomes(results).slice(3), ["refused", "ok", "refused", "ok"]);
    assert.deepEqual(engine.log.entries.flatMap((e) => (e.referents?.roles.place ? [[e.referents.roles.subject, e.referents.roles.place]] : [])), [["guard", "e1"]]);
  });
});

describe("a line in its conversation", () => {
  it("a short reply is read after the sentence before it, and a call is no such sentence", async () => {
    const results = await play(createEngine(tables, data), "y-{guard}", ab("=deboral gerulol."), "z-speaker | d-door | v-see", ab("=deboral."));
    assert.deepEqual(outcomes(results), ["ok", "parse", "ok", "ok"]);
    assert.deepEqual(story(results[3]!), ["narration: You see the bell."]);
  });

  it("the player's own claim is no evidence for a character's answer", async () => {
    const results = await play(createEngine(tables, data), "y-{guard}", ab("=zodozel vowurol."), ab("=yel zodozer vowurol."), "z-dog | v-think", "y-question | z-←dog | v-think");
    assert.deepEqual(results.slice(1).map(story), [["guard: No."], ["guard: No."], [ab("refusal: Alazun cannot say.", "Alazun")], ["guard: I can't say."]]);
  });
});
