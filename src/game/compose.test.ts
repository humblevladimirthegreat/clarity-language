import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/index.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { buildGameData } from "./build.js";
import { createEngine, type Engine } from "./engine.js";
import { gameLexicon } from "./lexicon.js";
import { expandGloss } from "./quests.js";
import { entity } from "./world.js";
import type { Line, TurnResult } from "./types.js";

const tables = loadDefaultTables();
const data = buildGameData(tables);
const index = bareGlossIndex(tables);
const lex = gameLexicon(tables);
const spell = (gloss: string) => glossToAgeben(expandGloss(gloss, lex), tables, index);

/** A sandbox with the guard called, so the off-script command has someone to do it. */
async function called(): Promise<Engine> {
  const engine = createEngine(tables, data);
  assert.equal((await engine.turn(spell("y-{guard}"))).outcome, "ok");
  return engine;
}

const said = (result: TurnResult): string[] => result.lines.flatMap((line: Line) => (line.kind === "speech" && line.speaker === "guard" ? [line.spoken.english] : []));
const narrated = (result: TurnResult): string[] => result.lines.flatMap((line: Line) => (line.kind === "narration" ? [line.english] : []));
const box = (engine: Engine) => entity(engine.world, "box").state;
const guard = (engine: Engine) => entity(engine.world, "guard").state;

describe("a command under a condition", () => {
  it("runs when the condition holds", async () => {
    const engine = await called();
    const result = await engine.turn(spell("y-command | v-open | d-box | [th-if | bl-that-clause] | z-dog | d-box | v-see"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    assert.ok(box(engine).includes("open"));
    assert.ok(narrated(result).some((line) => /opens the box/.test(line)));
  });

  it("does nothing, and says so, when the condition does not hold", async () => {
    const engine = await called();
    const result = await engine.turn(spell("y-command | v-open | d-box | [th-if | bl-that-clause] | z-dog | v-sleep"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    assert.ok(box(engine).includes("closed"));
    assert.ok(narrated(result).some((line) => /does nothing: the condition does not hold/.test(line)));
  });

  it("answers *I can't say* when the world cannot tell", async () => {
    const engine = await called();
    // There is no cat in the scene: whether it sleeps is not known.
    const result = await engine.turn(spell("y-command | v-open | d-box | [th-if | bl-that-clause] | z-cat | v-sleep"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    assert.ok(box(engine).includes("closed"));
    assert.deepEqual(said(result), ["I can't say."]);
  });
});

describe("clause joins", () => {
  it("runs a three-step xan sequence in order", async () => {
    const engine = await called();
    const result = await engine.turn(spell("y-command | [v-open | d-box | x-and-then | v-sit | x-and-then | v-sleep]"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    assert.ok(box(engine).includes("open"));
    assert.ok(guard(engine).includes("asleep"));
    const steps = narrated(result).filter((line) => /opens the box|sits down|falls asleep/.test(line));
    assert.equal(steps.length, 3);
    assert.match(steps[0]!, /opens the box/);
    assert.match(steps[2]!, /falls asleep/);
  });

  it("stops at a refused middle step, and the first step stays done", async () => {
    const engine = await called();
    // Pay with no one to pay is refused.
    const result = await engine.turn(spell("y-command | [v-sit | x-and-then | v-pay | x-and-then | v-sleep]"));
    assert.equal(result.outcome, "refused", JSON.stringify(result.lines));
    assert.ok(guard(engine).includes("sitting"));
    assert.ok(!guard(engine).includes("asleep"));
    assert.ok(result.lines.some((line) => line.kind === "refusal"));
    assert.ok(said(result).includes("I didn't pay."));
  });

  it("runs a xen backup after a refusal", async () => {
    const engine = await called();
    const result = await engine.turn(spell("y-command | [v-pay | x-or-else | v-sit]"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    assert.ok(guard(engine).includes("sitting"));
    assert.ok(said(result).includes("I didn't pay."));
    assert.ok(narrated(result).some((line) => /sits down/.test(line)));
  });
});

/** Three books loose in the hall, where the guard is: the scene's red one and two plain ones (the scene has only one). */
function booksInHall(engine: Engine): string[] {
  const book = entity(engine.world, "book");
  book.place = { rel: "room", room: "hall" };
  book.state = [];
  for (const id of ["book-2", "book-3"]) engine.world.entities[id] = { ...book, id, props: [], state: [], place: { rel: "room", room: "hall" } };
  return ["book", "book-2", "book-3"];
}

const heldBy = (engine: Engine, id: string): string | undefined => {
  const place = entity(engine.world, id).place;
  return place.rel === "held" ? place.by : undefined;
};

describe("every and pointing back", () => {
  it("runs *carry every book* once per book in reach", async () => {
    const engine = await called();
    const books = booksInHall(engine);
    const result = await engine.turn(spell("y-command | v-carry | [d-everything | g-book]"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    for (const id of books) assert.equal(heldBy(engine, id), "guard", id);
    assert.equal(narrated(result).filter((line) => /picks up the book/.test(line)).length, 3);
  });

  it("does nothing for *every book* when there is none in reach", async () => {
    const engine = await called();
    // The scene's one book is hidden in the study.
    const result = await engine.turn(spell("y-command | v-carry | [d-everything | g-book]"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    assert.equal(heldBy(engine, "book"), undefined);
  });

  it("leaves out the leftover of *every book but the red book*", async () => {
    const engine = await called();
    booksInHall(engine);
    const result = await engine.turn(spell("y-command | v-carry | [[d-←book | g-red] | d-everything-but | g-book]"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    assert.equal(heldBy(engine, "book"), undefined);
    assert.equal(heldBy(engine, "book-2"), "guard");
    assert.equal(heldBy(engine, "book-3"), "guard");
  });

  it("points back by resume: *carry a book, then give the book to me* gives the book carried", async () => {
    const engine = await called();
    const books = booksInHall(engine);
    // With three books in the hall, *the book* alone would ask which one: the resume takes the one just carried.
    const result = await engine.turn(spell("y-command | [v-carry | d-book | x-and-then | v-present | d-←book | b-speaker]"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    const given = books.filter((id) => heldBy(engine, id) === engine.world.player);
    assert.equal(given.length, 1, JSON.stringify(result.lines));
    assert.ok(books.every((id) => heldBy(engine, id) !== "guard"));
  });
});
