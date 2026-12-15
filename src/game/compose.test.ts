import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { buildGameData } from "./build.js";
import { speakFixed, type Ctx } from "./context.js";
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

  it("says *Sure.* once for a three-step sequence", async () => {
    const engine = await called();
    const result = await engine.turn(spell("y-command | [v-open | d-box | x-and-then | v-sit | x-and-then | v-sleep]"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    assert.equal(said(result).filter((line) => line === "Sure.").length, 1, JSON.stringify(said(result)));
  });

  it("says *Sure.* once for each actor in a turn", () => {
    const ctx = { gen: { fixed: () => ({ english: "Sure.", constructions: [], roots: [], mentions: [] }) }, gateData: data.gate, progress: { position: Infinity }, lines: [], saidSure: new Set() } as unknown as Ctx;
    assert.equal(speakFixed(ctx, "guard", "sure"), true);
    assert.equal(speakFixed(ctx, "guard", "sure"), false);
    assert.equal(speakFixed(ctx, "teacher", "sure"), true);
    assert.equal(speakFixed(ctx, "teacher", "sure"), false);
    assert.deepEqual(ctx.lines.map((line) => (line.kind === "speech" ? line.speaker : "")), ["guard", "teacher"]);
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
    // No condition failed: the command ran over nothing.
    assert.ok(!narrated(result).some((line) => /the condition does not hold/.test(line)), JSON.stringify(narrated(result)));
  });

  it("runs *go to every book* once per book, each as the place", async () => {
    const engine = await called();
    const books = booksInHall(engine);
    const result = await engine.turn(spell("y-command | v-go | [at | [bl-everything | g-book]]"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    const landmarks = engine.world.events.filter((e) => e.agent === "guard" && e.place).map((e) => e.place!.landmark);
    assert.deepEqual(landmarks, books);
    assert.equal(narrated(result).filter((line) => /goes to the book/.test(line)).length, 3);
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
    const result = await engine.turn(spell("y-command | [v-carry | d-book | x-and-then | v-give | d-←book | b-speaker]"));
    assert.equal(result.outcome, "ok", JSON.stringify(result.lines));
    const given = books.filter((id) => heldBy(engine, id) === engine.world.player);
    assert.equal(given.length, 1, JSON.stringify(result.lines));
    assert.ok(books.every((id) => heldBy(engine, id) !== "guard"));
  });
});

/** Play each line in turn on one engine, and give the last turn's result. */
async function play(engine: Engine, ...lines: string[]): Promise<TurnResult> {
  let result: TurnResult | undefined;
  for (const line of lines) {
    result = await engine.turn(line);
    assert.equal(result.outcome, "ok", `${line}: ${JSON.stringify(result.lines)}`);
  }
  return result!;
}

const firing = /keeps the standing order/;

describe("standing orders", () => {
  it("takes an order with *hual* and runs nothing then", async () => {
    const engine = await called();
    // *Always sit if you open the box*: given, nothing runs.
    const result = await play(engine, "yol vehohel hual thohem blarl zagayul dubogal vohel.");
    assert.ok(narrated(result).some((line) => /takes it as a standing order/.test(line)), JSON.stringify(result.lines));
    assert.ok(!narrated(result).some((line) => /the condition does not hold/.test(line)));
    assert.ok(!guard(engine).includes("sitting"));
  });

  it("fires on a later turn when the world changes, after the turn's own lines", async () => {
    const engine = await called();
    const result = await play(engine, "yol vehohel hual thohem blarl zagayul dubogal vohel.", "yol vohel dubogal.");
    assert.ok(box(engine).includes("open"));
    assert.ok(guard(engine).includes("sitting"));
    const lines = narrated(result);
    const opened = lines.findIndex((line) => /opens the box/.test(line));
    const fired = lines.findIndex((line) => firing.test(line));
    const sat = lines.findIndex((line) => /sits down/.test(line));
    assert.ok(opened >= 0 && opened < fired && fired < sat, JSON.stringify(lines));
  });

  it("does not fire once withdrawn by the prohibition", async () => {
    const engine = await called();
    const result = await play(engine, "yol vehohel hual.", "yul vehohel.", "yol vohel dubogal.");
    assert.ok(box(engine).includes("open"));
    assert.ok(!guard(engine).includes("sitting"));
    assert.ok(!narrated(result).some((line) => firing.test(line)), JSON.stringify(result.lines));
  });

  it("does not fire once said again under *no longer*", async () => {
    const engine = await called();
    const withdrawn = await play(engine, "yol vehohel hual.", "yol huvum vehohel.");
    assert.ok(narrated(withdrawn).some((line) => /drops the standing order/.test(line)), JSON.stringify(withdrawn.lines));
    const result = await play(engine, "yol vohel dubogal.");
    assert.ok(!guard(engine).includes("sitting"));
    assert.ok(!narrated(result).some((line) => firing.test(line)), JSON.stringify(result.lines));
  });

  it("shows a refused firing step's refusal and reply, and the turn stays ok", async () => {
    const engine = await called();
    // *Always open the box*: it opens after the first sitting, and is refused after the second.
    const result = await play(engine, "yol vohel dubogal hual.", "yol vehohel.", "yol vehohel.");
    const fired = result.lines.findIndex((line) => line.kind === "narration" && firing.test(line.english));
    assert.ok(fired >= 0, JSON.stringify(result.lines));
    const after = result.lines.slice(fired);
    assert.ok(after.some((line) => line.kind === "refusal"), JSON.stringify(after));
    assert.ok(said({ ...result, lines: after }).some((line) => /^I didn't open/.test(line)), JSON.stringify(after));
  });
});
