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
import { ab } from "../ageben-marks.js";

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

/** What a turn showed after the player's line: speech as `speaker: English`, a refusal as `refused: English`. */
function story(result: TurnResult): string[] {
  return result.lines.flatMap((line: Line) => {
    if (line.kind === "player") return [];
    if (line.kind === "speech") return [`${line.speaker}: ${line.spoken.english}`];
    if (line.kind === "narration") return [line.english];
    if (line.kind === "refusal") return [`refused: ${line.english}`];
    return [line.kind];
  });
}
const states = (engine: Engine) => ({ box: entity(engine.world, "box").state, guard: entity(engine.world, "guard").state });
/** A turn's outcome and story, with the box's and the guard's state after it. */
const after = (engine: Engine, result: TurnResult) => ({ outcome: result.outcome, story: story(result), ...states(engine) });
const sure = "guard: Sure.";
const opens = [ab("Alazun opens the box.", "Alazun"), "A cookie is in the box."];
const refusedPay = "refused: Pay whom? Name who gets the money with a plain extra noun after the verb.";

describe("a command under a condition", () => {
  it("runs when the condition holds", async () => {
    const engine = await called();
    const result = await engine.turn(spell("y-command | v-open | d-box | [th-if | bl-that-clause] | z-dog | d-box | v-see"));
    assert.deepEqual(after(engine, result), { outcome: "ok", story: [sure, ...opens], box: ["open"], guard: [] });
  });

  it("does nothing, and says so, when the condition does not hold", async () => {
    const engine = await called();
    const result = await engine.turn(spell("y-command | v-open | d-box | [th-if | bl-that-clause] | z-dog | v-sleep"));
    assert.deepEqual(after(engine, result), { outcome: "ok", story: [ab("Alazun does nothing: the condition does not hold.", "Alazun")], box: ["closed"], guard: [] });
  });

  it("answers *I can't say* when the world cannot tell", async () => {
    const engine = await called();
    // There is no cat in the scene: whether it sleeps is not known.
    const result = await engine.turn(spell("y-command | v-open | d-box | [th-if | bl-that-clause] | z-cat | v-sleep"));
    assert.deepEqual(after(engine, result), { outcome: "ok", story: ["guard: I can't say."], box: ["closed"], guard: [] });
  });
});

describe("clause joins", () => {
  it(ab("runs a three-step xan sequence in order, with one *Sure.*", "xan"), async () => {
    const engine = await called();
    const result = await engine.turn(spell("y-command | [v-open | d-box | x-and-then | v-sit | x-and-then | v-sleep]"));
    assert.deepEqual(after(engine, result), {
      outcome: "ok",
      story: [sure, ...opens, ab("Alazun sits down.", "Alazun"), ab("Alazun falls asleep.", "Alazun")],
      box: ["open"],
      guard: ["asleep"],
    });
  });

  it("gives a call before the join to every step: the call is the sentence's, as its act word is", async () => {
    const engine = createEngine(tables, data);
    const result = await engine.turn(spell("y-{guard} | y-command | [v-open | d-box | x-and-then | v-sit]"));
    assert.deepEqual(after(engine, result), { outcome: "ok", story: [sure, ...opens, ab("Alazun sits down.", "Alazun")], box: ["open"], guard: ["sitting"] });
  });

  it("says *Sure.* once for each actor in a turn", () => {
    const ctx = { gen: { fixed: () => ({ english: "Sure.", constructions: [], roots: [], mentions: [] }) }, gateData: data.gate, progress: { position: Infinity }, lines: [], saidSure: new Set() } as unknown as Ctx;
    assert.deepEqual(
      [speakFixed(ctx, "guard", "sure"), speakFixed(ctx, "guard", "sure"), speakFixed(ctx, "teacher", "sure"), speakFixed(ctx, "teacher", "sure")],
      [true, false, true, false],
    );
    assert.deepEqual(ctx.lines.map((line) => (line.kind === "speech" ? line.speaker : "")), ["guard", "teacher"]);
  });

  it("stops at a refused middle step, and the first step stays done", async () => {
    const engine = await called();
    // Pay with no one to pay is refused.
    const result = await engine.turn(spell("y-command | [v-sit | x-and-then | v-pay | x-and-then | v-sleep]"));
    assert.deepEqual(after(engine, result), {
      outcome: "refused",
      story: [sure, ab("Alazun sits down.", "Alazun"), refusedPay, "guard: I didn't pay."],
      box: ["closed"],
      guard: ["sitting"],
    });
  });

  it(ab("runs a xen backup after a refusal", "xen"), async () => {
    const engine = await called();
    const result = await engine.turn(spell("y-command | [v-pay | x-or-else | v-sit]"));
    assert.deepEqual(after(engine, result), {
      outcome: "ok",
      story: [sure, refusedPay, ab("Alazun sits down.", "Alazun"), "guard: I didn't pay."],
      box: ["closed"],
      guard: ["sitting"],
    });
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
  const picksUp = ab("Alazun picks up the book.", "Alazun");

  it("runs *carry every book* once per book in reach", async () => {
    const engine = await called();
    const books = booksInHall(engine);
    const result = await engine.turn(spell("y-command | v-carry | [d-everything | g-book]"));
    assert.deepEqual(
      { outcome: result.outcome, story: story(result), held: books.map((id) => heldBy(engine, id)) },
      { outcome: "ok", story: [sure, picksUp, picksUp, picksUp], held: ["guard", "guard", "guard"] },
    );
  });

  it("does nothing for *every book* when there is none in reach", async () => {
    const engine = await called();
    // The scene's one book is hidden in the study. No condition failed: the command ran over nothing.
    const result = await engine.turn(spell("y-command | v-carry | [d-everything | g-book]"));
    assert.deepEqual({ outcome: result.outcome, story: story(result), held: heldBy(engine, "book") }, { outcome: "ok", story: [], held: undefined });
  });

  it("runs *go to every book* once per book, each as the place", async () => {
    const engine = await called();
    const books = booksInHall(engine);
    const result = await engine.turn(spell("y-command | v-go | [at | [bl-everything | g-book]]"));
    const goes = ab("Alazun goes to the book.", "Alazun");
    const landmarks = engine.log.entries.flatMap((e) => (e.referents?.roles.subject === "guard" && e.referents.roles.place) || []);
    assert.deepEqual({ outcome: result.outcome, story: story(result), landmarks }, { outcome: "ok", story: [sure, goes, goes, goes], landmarks: books });
  });

  it("leaves out the leftover of *every book but the red book*", async () => {
    const engine = await called();
    const books = booksInHall(engine);
    const result = await engine.turn(spell("y-command | v-carry | [[d-←book | g-red] | d-everything-but | g-book]"));
    assert.deepEqual(
      { outcome: result.outcome, held: books.map((id) => heldBy(engine, id)) },
      { outcome: "ok", held: [undefined, "guard", "guard"] },
    );
  });

  it("points back by resume: *carry a book, then give the book to me* gives the book carried", async () => {
    const engine = await called();
    const books = booksInHall(engine);
    // With three books in the hall, *the book* alone would ask which one: the resume takes the one just carried.
    const result = await engine.turn(spell("y-command | [v-carry | d-book | x-and-then | v-give | d-←book | b-speaker]"));
    assert.deepEqual(
      { outcome: result.outcome, story: story(result), held: books.map((id) => heldBy(engine, id)) },
      { outcome: "ok", story: [sure, picksUp, ab("Alazun gives the book to you.", "Alazun")], held: [engine.world.player, undefined, undefined] },
    );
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

describe("standing orders", () => {
  it(ab("takes an order with *hual* and runs nothing then", "hual"), async () => {
    const engine = await called();
    // *Always sit if you open the box*: given, nothing runs.
    const result = await play(engine, ab("yol vehohel hual thohem blarl zagayul dubogal vohel."));
    assert.deepEqual(after(engine, result), { outcome: "ok", story: [ab("Alazun takes it as a standing order.", "Alazun")], box: ["closed"], guard: [] });
  });

  it("fires on a later turn when the world changes, after the turn's own lines", async () => {
    const engine = await called();
    const result = await play(engine, ab("yol vehohel hual thohem blarl zagayul dubogal vohel."), ab("yol vohel dubogal."));
    assert.deepEqual(after(engine, result), {
      outcome: "ok",
      story: [sure, ...opens, ab("Alazun keeps the standing order to sit.", "Alazun"), ab("Alazun sits down.", "Alazun")],
      box: ["open"],
      guard: ["sitting"],
    });
  });

  it("does not fire once withdrawn by the prohibition", async () => {
    const engine = await called();
    const result = await play(engine, ab("yol vehohel hual."), ab("yul vehohel."), ab("yol vohel dubogal."));
    assert.deepEqual(after(engine, result), { outcome: "ok", story: [sure, ...opens], box: ["open"], guard: [] });
  });

  it("does not fire once said again under *no longer*", async () => {
    const engine = await called();
    const withdrawn = await play(engine, ab("yol vehohel hual."), ab("yol huvum vehohel."));
    assert.deepEqual(story(withdrawn), [ab("Alazun drops the standing order.", "Alazun")]);
    const result = await play(engine, ab("yol vohel dubogal."));
    assert.deepEqual(after(engine, result), { outcome: "ok", story: [sure, ...opens], box: ["open"], guard: [] });
  });

  it("shows a refused firing step's refusal and reply, and the turn stays ok", async () => {
    const engine = await called();
    // *Always open the box*: it opens after the first sitting, and is refused after the second.
    const result = await play(engine, ab("yol vohel dubogal hual."), ab("yol vehohel."), ab("yol vehohel."));
    assert.deepEqual(after(engine, result), {
      outcome: "ok",
      story: [sure, ab("Alazun sits down.", "Alazun"), ab("Alazun keeps the standing order to open.", "Alazun"), "refused: The box is already open.", "guard: I didn't open the box."],
      box: ["open"],
      guard: ["sitting"],
    });
  });
});
