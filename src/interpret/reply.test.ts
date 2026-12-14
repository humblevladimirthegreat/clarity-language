import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import {
  cascadeStopReply,
  checkLine,
  clashReply,
  closed,
  fillAnswerReply,
  fillFragmentDrafts,
  firingCapDraft,
  giveUpReply,
  listGroup,
  spell,
  standingLoopDraft,
  stepRefusedDraft,
  whatIsItLikeDraft,
} from "./reply.js";
import { emptyLog, readQuestion } from "./log.js";

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);
const ageben = (gloss: string) => closed(glossToAgeben(gloss, tables, index));

/** Tables whose lexicon throws a `TypeError`: a bug, not a parse rejection. */
const broken = (tables: ClassifyTables): ClassifyTables =>
  new Proxy(tables, {
    get(target, prop, receiver) {
      if (prop === "published") throw new TypeError("broken tables");
      return Reflect.get(target, prop, receiver);
    },
  });

describe("checkLine", () => {
  it("passes a line that reads as one tree, with its constructions", () => {
    const check = checkLine(ageben("z-speaker | d-door | v-see"), tables);
    assert.ok(check.ok);
    assert.ok(Array.isArray(check.result.constructions));
  });

  it("says why a line does not parse", () => {
    const check = checkLine("qqq zzz.", tables);
    assert.equal(check.ok, false);
    assert.match(check.ok ? "" : check.why, /does not parse/);
  });

  it("throws on a failure that is not a parse rejection", () => {
    assert.throws(() => checkLine("zahelan dazozon vayebel.", broken(tables)), /broken tables/);
  });
});

describe("spell", () => {
  it("gives nothing for a gloss no form spells", () => {
    assert.equal(spell({ gloss: "z-dog | v-not-a-real-sense", english: "" }, tables), undefined);
  });

  it("throws on a failure that is not a gloss the forms cannot spell", () => {
    assert.throws(() => spell({ gloss: "y-command | d-[red | dog] | v-construct", english: "" }, tables), /unbalanced bracket/);
  });
});

describe("shared shapes", () => {
  it("the solver's replies name readings by id and carry no line", () => {
    const clash = clashReply(["t:0.0", "t:2.0"]);
    assert.equal(clash.english, "These cannot all hold: t:0.0, t:2.0.");
    assert.deepEqual(clash.because, ["t:0.0", "t:2.0"]);
    assert.equal(clash.ageben, undefined);
    assert.equal(giveUpReply(["t:0.0"]).english, "Giving up t:0.0 resolves every clash.");
    assert.equal(giveUpReply([]).shape, "giveUp");
  });

  it("a list is one leaf alone, else an and-list in the first leaf's role", () => {
    assert.equal(listGroup(["d-dog"]), "d-dog");
    assert.equal(listGroup(["d-dog", "d-door"]), "[d-dog | d-door | d-and]");
    assert.equal(fillFragmentDrafts([{ leaf: "z-dog", english: "a dog" }, { leaf: "z-cat", english: "a cat" }])[0]?.gloss, "[z-dog | z-cat | z-and]");
  });

  it("a fill answer: one role blank or a predicate blank a fragment, a tuple or a why clause no line", () => {
    const f = (at: string[], term: string[]) => ({ at, term, because: [] });
    const two = fillAnswerReply({ verdict: "filled", fillers: [f(["z"], ["zazozon"]), f(["z"], ["zalazun"])] }, tables);
    assert.equal(two?.shape, "fillFragment");
    assert.ok(two?.ageben);
    assert.equal(fillAnswerReply({ verdict: "filled", fillers: [f(["predicate.0"], ["gogozel"])] }, tables)?.shape, "fillFragment");
    assert.equal(fillAnswerReply({ verdict: "filled", fillers: [f(["z", "d"], ["zazozon", "dodozel"])] }, tables), undefined);
    assert.equal(fillAnswerReply({ verdict: "filled", fillers: [f(["bl"], ["zalazun vezuvel"])] }, tables), undefined);
    assert.equal(fillAnswerReply({ verdict: "yes", fillers: [] }, tables)?.shape, "yes");
    assert.equal(fillAnswerReply({ verdict: "nobody", fillers: [] }, tables), undefined);
  });

  it("which one? asks what the noun is like, the noun as subject, and spells", () => {
    const draft = whatIsItLikeDraft({ leaf: "d-←dog", english: "dog" });
    assert.equal(draft.gloss, "y-question | g-wh | z-←dog");
    assert.equal(draft.english, "Which dog?");
    assert.ok(spell(draft, tables), draft.gloss);
    assert.ok(spell(listDraft(), tables));
  });

  it("a refused step names its verb and its referred roles, and spells (bounded-evaluator: step results)", () => {
    const [step] = readQuestion(emptyLog(), ageben("y-command | b-Azozon | v-pay"), tables);
    const draft = stepRefusedDraft(step!, ["b"], tables)!;
    assert.match(draft.gloss, /\| \[v-pay \| v-not\] \| b-/);
    assert.equal(draft.english, "I didn't pay Azozon.");
    assert.ok(spell(draft, tables), draft.gloss);
    const [open] = readQuestion(emptyLog(), ageben("y-command | d-box | v-open"), tables);
    const refused = stepRefusedDraft(open!, ["d"], tables)!;
    assert.equal(refused.english, "I didn't open the box.");
    assert.ok(spell(refused, tables), refused.gloss);
  });

  it("a cascade's two stops spell, and name the orders by key (bounded-evaluator: standing orders, cascades)", () => {
    for (const draft of [standingLoopDraft(tables), firingCapDraft(tables)]) assert.ok(spell(draft, tables), draft.gloss);
    assert.deepEqual([standingLoopDraft(tables).english, firingCapDraft(tables).english], ["I stop the loop.", "I stop at the limit."]);
    const loop = cascadeStopReply("standingLoop", ["user@0#0", "user@1#0"], tables);
    assert.deepEqual([loop.shape, loop.because], ["standingLoop", ["user@0#0", "user@1#0"]]);
    assert.ok(loop.ageben);
    const cap = cascadeStopReply("firingCap", [], tables);
    assert.deepEqual([cap.shape, Boolean(cap.ageben)], ["firingCap", true]);
  });
});

function listDraft() {
  return { gloss: `z-speaker | ${listGroup(["d-dog", "d-door"])} | v-see`, english: "I see a dog and a door." };
}
