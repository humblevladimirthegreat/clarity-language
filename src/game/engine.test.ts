import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { RejectionId } from "../grammar/ids.generated.js";
import { REJECTIONS } from "../grammar/registry.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { parseWithTables } from "../parse/parse-core.js";
import { pronounRoot } from "../parse/pronoun-parts.js";
import { type WordShapeRow, withWordShapeRowsAsync } from "../forms/word-shape-rows.js";
import { buildGameData } from "./build.js";
import { createEngine, type Engine } from "./engine.js";
import { describeDrafts, greetingDrafts, listDrafts, reportDrafts, whereDrafts } from "./generate.js";
import { checkpointStops } from "./gating.js";
import { gameLexicon } from "./lexicon.js";
import { expandGloss, QUESTS } from "./quests.js";
import { SANDBOX } from "./scene.js";
import { entity, setState } from "./world.js";
import type { Line, TurnResult } from "./types.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const data = buildGameData(tables);
const index = bareGlossIndex(tables);
const lex = gameLexicon(tables);
const spell = (gloss: string) => glossToAgeben(expandGloss(gloss, lex), tables, index);
const fresh = () => createEngine(tables, data);
/** Play each line in order, awaiting each turn before the next. */
const play = async (engine: Engine, ...glosses: string[]): Promise<TurnResult[]> => {
  const out: TurnResult[] = [];
  for (const gloss of glosses) out.push(await engine.turn(spell(gloss)));
  return out;
};
const kinds = (result: TurnResult) => result.lines.map((line) => line.kind);

/** Every Ageben line the game wrote this turn. */
function written(lines: Line[]): string[] {
  return lines.flatMap((line) => {
    if (line.kind === "speech" || line.kind === "recast") return [line.spoken.ageben];
    if ((line.kind === "narration" || line.kind === "refusal") && line.spoken) return [line.spoken.ageben];
    return [];
  });
}

describe("walkthroughs", () => {
  // One test a quest, not one over all: together they pass the per-test time budget.
  for (const quest of QUESTS) {
    it(`${quest.id}: each walkthrough reaches its goal, and the first writes only Ageben that parses one way`, async () => {
      for (const [n, script] of quest.walkthroughs.entries()) {
        const engine = fresh();
        const opening = engine.opening();
        const results = await play(engine, ...script);
        for (const result of results) assert.equal(result.outcome, "ok", `${result.input}: ${JSON.stringify(result.lines)}`);
        assert.ok(quest.goal(engine.world, engine.log), `#${n + 1}`);
        assert.ok(engine.world.facts.includes(`quest:${quest.id}`), `#${n + 1}`);
        if (n > 0) continue;
        for (const ageben of written([...opening, ...results.flatMap((result) => result.lines)])) {
          // A line of the game is said into its conversation, after the turn it answers (`ParseOptions.afterSentence`).
          assert.deepEqual(parseWithTables(ageben, tables, { checkAmbiguity: true, afterSentence: true }).ambiguity, [], ageben);
        }
      }
    });
  }
});

describe("the three failures", () => {
  it("a sentence that does not parse", async () => {
    const result = await fresh().turn("qqq zzz.");
    assert.deepEqual([result.outcome, kinds(result)], ["parse", ["player", "confused"]]);
  });

  it("a turn that opens with yes or a discourse hook reads the turn before it, and with none is not read", async () => {
    // sentence-linkers.md#past-a-period: the game parses the player's line alone, and the session's log says what stands before it.
    const first = await fresh().turn(ab("yaol."));
    assert.deepEqual([first.outcome, kinds(first)], ["parse", ["player", "confused"]]);
    for (const line of [ab("yaol."), ab("al zahelan vezuvel.")]) {
      const engine = fresh();
      assert.equal((await engine.turn(ab("zahelan vezuvel."))).outcome, "ok");
      assert.equal((await engine.turn(line)).outcome, "ok", line);
    }
  });

  it("a first turn that opens with yes is refused by the session, and its card names the rule and links its section", async () => {
    const result = await fresh().turn(ab("yaol."));
    const line = result.lines.find((l) => l.kind === "confused");
    assert.ok(line?.kind === "confused", JSON.stringify(result.lines));
    const { kind, anchor } = line.card;
    assert.equal(anchor, "sentence-linkers.md#past-a-period");
    assert.equal(REJECTIONS[kind as RejectionId]?.anchor, anchor, kind);
  });

  it("a word whose shape a reservation row states names the row, and links its page", async () => {
    // A fixture row (no grammar row has a shape yet): any word with PoS `h`.
    const row: WordShapeRow = {
      id: "fixture.h",
      status: "open",
      note: "no reading yet",
      site: "hooks.md#fixture",
      wordShape: { parts: [{ name: "PoS", glyph: ["h"] }, { name: "rest", rest: true }] },
    };
    const card = async (rows: WordShapeRow[]) => {
      const line = (await withWordShapeRowsAsync(rows,() => fresh().turn(ab("zahelan howr voguvol.", "zahelan", "voguvol")))).lines.find((each) => each.kind === "confused");
      return line?.kind === "confused" ? line.card : undefined;
    };
    const hit = await card([row]);
    assert.match(hit?.message ?? "", / — reserved shape fixture\.h \(open\): no reading yet$/);
    assert.equal(hit?.anchor, "hooks.md#fixture");
    const none = await card([]);
    assert.doesNotMatch(none?.message ?? "", /reserved shape/);
    assert.equal(none?.anchor, undefined);
  });

  it("a verb with no handler is beyond the game, not wrong", async () => {
    const result = await fresh().turn(spell("z-speaker | d-dog | v-think"));
    assert.deepEqual([result.outcome, kinds(result)], ["beyond", ["player", "beyond"]]);
  });

  it("a command with no one listening is refused", async () => {
    const result = await fresh().turn(spell("y-command | v-open | d-door"));
    assert.deepEqual([result.outcome, kinds(result)], ["refused", ["player", "refusal"]]);
  });

  it("grammar the engine cannot read yet is beyond the game", async () => {
    const result = await fresh().turn(spell("[z-dog | z-cat | z-and] | v-sleep"));
    assert.equal(result.outcome, "beyond");
  });
});

describe("a thing's own state", () => {
  it("answers from the thing under /d/, and does not read a thing as the subject of its own opening (no-subject.md)", async () => {
    const engine = fresh();
    setState(engine.world, "door", "closed", false);
    setState(engine.world, "door", "open", true);
    const [, asked, wrong] = await play(engine, "y-{guard}", "y-question | v-open | d-door", "y-question | z-door | v-open");
    assert.ok(written(asked!.lines).includes(ab("yaol.")), JSON.stringify(asked!.lines));
    assert.deepEqual([wrong!.outcome, kinds(wrong!)], ["beyond", ["player", "beyond"]]);
  });
});

describe("the player", () => {
  it("is a person whatever their name: they can be paid, and not eaten", async () => {
    for (const name of [undefined, "hibiscus", "cookie"]) {
      const engine = createEngine(tables, data, name ? { playerRoot: lex.root(name) } : {});
      entity(engine.world, "money").place = { rel: "held", by: "guard" };
      const [paid, eaten] = await play(engine, "y-{guard} | y-command | v-pay | b-speaker", "y-{guard} | y-command | v-eat | d-speaker");
      assert.equal(paid!.outcome, "ok", `${name}: ${JSON.stringify(paid!.lines)}`);
      assert.deepEqual(entity(engine.world, "money").place, { rel: "held", by: engine.world.player });
      assert.equal(eaten!.outcome, "refused", `${name}: ${JSON.stringify(eaten!.lines)}`);
      assert.equal(entity(engine.world, engine.world.player).name, name ? lex.root(name) : pronounRoot("speaker"));
    }
  });
});

describe("recasts", () => {
  it("recasts a near miss to the one verb the game can do", async () => {
    const engine = fresh();
    await play(engine, "y-{guard}");
    const door = spell("y-command | v-open | d-door");
    const slip = door.replace(ab(/^yol v(\w)/, "yol"), (_, vowel: string) => ab(`yol v${vowel === "e" ? "o" : "e"}`));
    const result = await engine.turn(slip);
    const recast = result.lines.find((line) => line.kind === "recast");
    assert.ok(recast, JSON.stringify(result.lines));
    assert.equal(result.ran?.replace(/\.$/, ""), door);
    assert.ok(entity(engine.world, "door").state.includes("open"));
  });

  it("reads a typed gloss as the Ageben it glosses", async () => {
    const result = await fresh().turn("z-speaker d-door v-see");
    assert.equal(result.outcome, "ok");
    assert.equal(result.ran?.replace(/\.$/, ""), spell("z-speaker | d-door | v-see"));
  });

  it("fixes capitals and a hyphen after the role letter", async () => {
    const see = spell("z-speaker | d-door | v-see");
    const result = await fresh().turn(see.toUpperCase().replace(/^Z/, "Z-"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
  });
});

describe("no dead ends", () => {
  it("a needed thing cannot be unmade", async () => {
    const engine = fresh();
    await play(engine, "y-{guard}", "y-command | v-open | d-door", "z-speaker | v-go | [in | bl-←room]");
    const result = await engine.turn(spell("z-speaker | d-←book | v-find"));
    assert.equal(result.outcome, "refused");
    assert.equal((await engine.turn(spell("z-speaker | d-door | v-eraser"))).outcome, "refused");
    assert.ok(!entity(engine.world, "door").state.includes("gone"));
  });

  it("a needed thing survives a fire", async () => {
    const engine = fresh();
    await play(engine, "y-{guard}", "y-question | z-←book | [at | bl-wh]", "z-speaker | d-←magnify | v-carry", "y-command | v-open | d-door", "z-speaker | v-go | [in | bl-←room]", "z-speaker | d-←book | v-find");
    assert.equal((await engine.turn(spell("z-speaker | d-←book | v-burn"))).outcome, "ok");
    await engine.turn(spell("z-speaker | v-sleep"));
    const book = entity(engine.world, "book");
    assert.ok(!book.state.includes("gone") && !book.state.includes("burning"));
  });

  it("a sleeping guard wakes when called", async () => {
    const engine = fresh();
    await play(engine, "y-{guard}", "y-command | v-sleep");
    assert.equal((await engine.turn(spell("y-question | z-←book | g-red"))).outcome, "refused");
    await play(engine, "y-{guard}");
    assert.equal((await engine.turn(spell("y-question | z-←book | g-red"))).outcome, "ok");
  });
});

describe("generator shapes", () => {
  it("each first shape spells and parses on the sandbox world", () => {
    const engine = fresh();
    const { gen, world } = engine;
    const view = { speaker: "guard", listener: world.player };
    const red = lex.root("red");
    const drafts = [
      reportDrafts(gen, world, { verb: lex.root("present"), agent: "guard", patient: "book", recipient: world.player }, view, "I give you a book."),
      listDrafts(gen, world, "guard", ["dog", "door"], lex.root("eye"), view, "I see a dog and a door."),
      describeDrafts(gen, world, "book", red, view, "A red book."),
      whereDrafts(gen, world, "book", ab("al"), "study", view, "A book in a room."),
      greetingDrafts(gen, entity(world, "guard").name!),
    ];
    for (const draft of drafts) assert.ok(gen.say(draft), draft[0]?.gloss ?? "no draft");
    for (const line of ["confused", "yes", "no", "sure", "thanks"] as const) assert.ok(gen.fixed(line), line);
  });
});

describe("an act with no typed line", () => {
  const english = (lines: Line[]): string[] => lines.map((line) => (line.kind === "speech" ? line.spoken.english : "english" in line ? line.english : line.kind));
  const inStudy = () => createEngine(tables, data, { scene: { ...SANDBOX, start: "study" } });

  it("is a turn like a typed one: it is logged, time passes, and a later line knows of it", async () => {
    const engine = inStudy();
    assert.deepEqual(english(engine.act({ verb: lex.root("fire"), patient: "wood" }).lines), ["You set fire to some wood."]);
    assert.deepEqual([engine.log.entries.length, engine.log.entries[0]!.referents?.roles.object], [1, "wood"]);
    assert.deepEqual(english(engine.act({ verb: lex.root("chair") }).lines), ["You sit down.", "The wood burns to ashes."]);
    const [, asked] = await play(engine, "y-{hibiscus}", "y-question | z-speaker | d-wood | v-burn");
    assert.deepEqual(english(asked!.lines).slice(1), ["Yes."]);
  });

  it("a word said to someone asks where the thing is: they say so if they know, and otherwise only that they can't", () => {
    const engine = fresh();
    const say = (recipient: string, sense: string) => {
      const { outcome, lines } = engine.act({ verb: lex.root("speech"), recipient, topic: lex.root(sense) });
      return [outcome, ...english(lines)];
    };
    // The seedling is in the next room and there is no cat at all: the guard knows of neither, and says the same.
    for (const sense of ["seedling", "cat"]) assert.deepEqual(say("guard", sense), ["refused", ab("Alazun cannot say.", "Alazun")]);
    assert.deepEqual(say("dog", "book"), ["refused", "A dog cannot answer."]);
    assert.ok(!engine.known().some((e) => e.id === "book"));
    assert.deepEqual(say("guard", "book"), ["ok", ab("You talk to Alazun.", "Alazun"), "A book is in a room."]);
    assert.ok(engine.known().some((e) => e.id === "book"));
    assert.deepEqual(engine.world.entities["book"]!.state, ["hidden"]);
  });

  it("reaches only what is here, whatever the player was told of", () => {
    const engine = fresh();
    entity(engine.world, engine.world.player).knows = ["book"];
    assert.ok(engine.known().some((e) => e.id === "book"));
    const { outcome, lines } = engine.act({ verb: lex.root("luggage"), patient: "book" });
    assert.deepEqual([outcome, english(lines), entity(engine.world, "book").place], ["refused", ["You do not see a book here."], { rel: "room", room: "study" }]);
  });
});

describe("gating", () => {
  it("narration stays English until its grammar is reached", () => {
    const first = checkpointStops(data.gate)[0]!;
    const engine = createEngine(tables, data, { progress: { position: first.position } });
    const narration = engine.opening().filter((line) => line.kind === "narration");
    assert.ok(narration.length > 0);
    for (const line of narration) assert.ok(line.kind === "narration" && line.gate && !line.gate.ok, JSON.stringify(line));
  });

  it("everything is open in the sandbox", () => {
    const narration = fresh().opening().filter((line) => line.kind === "narration");
    for (const line of narration) assert.ok(line.kind === "narration" && line.gate?.ok);
  });
});
