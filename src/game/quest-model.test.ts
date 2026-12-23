/** The quests' models, built from the verb records (wizard-game.md#quest-models), and the check that runs on them. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readActions } from "../interpret/actions.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { buildApplicationData, buildGameData } from "./build.js";
import { createEngine, type Engine } from "./engine.js";
import { gameLexicon } from "./lexicon.js";
import { buildModel, settle, type Now, type QuestModel } from "./quest-model.js";
import { expandGloss, QUESTS, type Quest } from "./quests.js";
import { checkReachability, stateKey, type Model } from "./reachability.js";
import { PLAYER, SANDBOX } from "./scene.js";
import { entity } from "./world.js";

const tables = loadDefaultTables();
const data = buildGameData(tables);
const lex = gameLexicon(tables);
const index = bareGlossIndex(tables);
const spell = (gloss: string) => glossToAgeben(expandGloss(gloss, lex), tables, index);
const { descriptions } = buildApplicationData();
const records = readActions(descriptions, tables);
/** The records with one more line in them, given as its label and morph gloss. */
const recordsWith = (label: string, gloss: string) => readActions(`${descriptions}\n@ ${label}\n${spell(gloss)}.\n`, tables);

const check = (quest: QuestModel, from = records) => checkReachability(buildModel(quest, from, lex));

/** Give the guard the book in the player's hand: no one else can take it from there. */
const giveBook = ({ critical = ["a-quest"] } = {}): QuestModel => {
  const things = SANDBOX.things.map((thing) => (thing.id === "book" ? { id: "book", thing: "book", place: { heldBy: PLAYER }, critical } : thing));
  return { start: { ...SANDBOX, things }, about: ["guard", "book"], goal: { book: "guard" } };
};

describe("quest models", () => {
  for (const quest of QUESTS) {
    it(`${quest.id}: the goal is reachable from the start and from every reachable state`, () => {
      const { goalFromStart, deadEnds } = check(quest.model);
      assert.deepEqual({ goalFromStart, deadEnds }, { goalFromStart: true, deadEnds: [] });
    });

    it(`${quest.id}: each walkthrough's steps are a path in its model`, async () => {
      const model = buildModel(quest.model, records, lex);
      for (const script of quest.walkthroughs) {
        const engine = createEngine(tables, data);
        let now = model.start;
        for (const gloss of script) {
          await engine.turn(spell(gloss));
          const next = stepTo(model, now, engine, quest);
          assert.ok(next, `no action of the model does what «${gloss}» did: ${JSON.stringify(model.facts(now))}`);
          now = next;
        }
        const facts = model.facts(now);
        for (const [key, value] of Object.entries(model.goal)) assert.equal(facts[key], value, key);
      }
    });
  }

  it("a needed thing that can be burned is a dead end with its critical tag off, and none with it on", () => {
    const burnt = check(giveBook({ critical: [] }));
    assert.ok(burnt.goalFromStart);
    assert.ok(burnt.deadEnds.length && burnt.deadEnds.every((facts) => facts["book"] === "gone"), JSON.stringify(burnt.deadEnds));
    assert.deepEqual(check(giveBook()).deadEnds, []);
  });

  it("a need added to a record makes a quest that cannot meet it unreachable", () => {
    const paid = recordsWith("give.needs-money", "z-tag.A | d-tag.O | v-give | b-tag.E | [th-only-if | bl-that-clause] | z-←tag.A | d-money | v-hold");
    const quest = giveBook();
    assert.ok(check(quest).goalFromStart);
    assert.equal(check(quest, paid).goalFromStart, false);
    // The player has the money, so a quest that is about it too can meet the need.
    assert.ok(check({ ...quest, about: [...quest.about, "money"] }, paid).goalFromStart);
  });

  it("throws on a fact no one can set, and on a description it cannot read", () => {
    assert.throws(() => buildModel({ ...giveBook(), goal: { bell: "guard" } }, records, lex), /bell is no fact/);
    assert.throws(() => buildModel({ ...giveBook(), own: [{ name: "burn it", pre: {}, post: { book: "gone" } }] }, records, lex), /which is the world's to say/);
    assert.throws(() => buildModel(giveBook(), recordsWith("give.wants", "z-tag.A | v-sleep"), lex), /the description of give has gaps/);
  });
});

/** The state one or two actions on (a line may call someone and command them) that is how the engine's world now is. */
function stepTo(model: Model<Now>, from: Now, engine: Engine, quest: Quest): Now | undefined {
  const world = structuredClone(engine.world);
  // What the player was told is in the game's log.
  entity(world, world.player).knows = Object.keys(world.entities).filter((id) => id !== world.player && engine.placeOf(id) !== undefined);
  settle(world);
  // A fact of the quest's own is what its goal reads from the log.
  const want = stateKey(model.facts({ world, own: quest.model.own && quest.goal(engine.world, engine.log) ? model.goal : {} }));
  const isThere = (now: Now) => stateKey(model.facts(now)) === want;
  const after = (now: Now) => model.actions.flatMap((action) => action.next(now) ?? []);
  const once = after(from);
  return once.find(isThere) ?? once.flatMap(after).find(isThere);
}
