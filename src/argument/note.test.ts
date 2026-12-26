/** The note to the writer (docs/meta/argument-map.md#note): what it compares, its exits, and that it leaves nothing behind. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readExchange, writeExchange, type Exchange } from "./exchange.js";
import { noteOf, type Note } from "./note.js";
import type { Sentence } from "./crux.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

// test-shard-group: clingo

const tables = loadDefaultTables();
const said = (...turns: string[]): Exchange => readExchange(["A:", "B:", ...turns].join("\n"));
const note = (exchange: Exchange, text: string, by: 0 | 1 = 0): Promise<Note> => noteOf(exchange, { by, text }, tables);
const words = (claims: readonly Sentence[]): string[] => claims.map((c) => `${"AB"[c.by]}: ${c.text}${c.yesTo ? ` (to ${c.yesTo.text})` : ""}`);
const conflicts = async (exchange: Exchange, text: string, by?: 0 | 1) => (await note(exchange, text, by)).conflicts.map((c) => [words(c.earlier), words(c.now)]);
const exits = async (exchange: Exchange, text: string) => (await note(exchange, text)).conflicts.flatMap((c) => c.exits.map((e) => [e.does, e.text]));

const SELF = said("A: zohol galayom.", "B: yaol.");
const KIND = said("A: zual godozel vodozel.", "B: zohol galayom.", "A: zazozon godozel.");

describe("the note to the writer", () => {
  it("self: names the writer's own first claim, and not the other person's yes", async () => {
    assert.deepEqual(await conflicts(SELF, "zohor galayom gul."), [[["A: zohol galayom"], ["A: zohor galayom gul"]]]);
  });

  it("finds a contradiction of more than one step, and one with a yes", async () => {
    assert.deepEqual(await conflicts(KIND, "zazozor vodozel vul."), [[["A: zual godozel vodozel", "A: zazozon godozel"], ["A: zazozor vodozel vul"]]]);
    assert.deepEqual(await conflicts(SELF, "zohor galayom gul.", 1), [[["B: yaol (to zohol galayom)"], ["B: zohor galayom gul"]]]);
  });

  it("finds a denial of a claim in a sentence the solver leaves out, and says that the sentence was not checked", async () => {
    const { conflicts: found, left } = await note(said("A: zohol gugobum thahum blarl zohor thebam vagowum.", "B: yaol."), "zohor vagowum vul.");
    assert.deepEqual(found.map((c) => words(c.earlier)), [["A: zohor thebam vagowum"]]);
    assert.deepEqual(words(left), ["A: zohol gugobum thahum blarl zohor thebam vagowum"]);
  });

  it("says nothing of what the other person claims, of earlier turns alone, or to who has said nothing yet", async () => {
    assert.deepEqual(await conflicts(said("A: zohol galayom.", "B: zazozon vowurol."), "zohor galayom gul.", 1), []);
    assert.deepEqual(await conflicts(said("A: zohol galayom.", "A: zohor galayom gul."), "zazozon vowurol."), []);
    assert.deepEqual(await note(said("A: zohol galayom."), "zohor galayom gul.", 1), { conflicts: [], left: [] });
    assert.deepEqual(await note(SELF, "xyz."), { conflicts: [], left: [] });
  });

  it("its exits take the claim back or say that it held then, keep the rest of the draft, and end the contradiction", async () => {
    assert.deepEqual(await exits(SELF, "zohor galayom gul."), [
      ["take back", "zuwen vuorn zohor galayom."],
      ["no longer", "zohor galayom huvum."],
    ]);
    const kind = await exits(KIND, "zazozor vodozel vul.");
    assert.deepEqual(kind, [
      ["no longer", "zual godozel vodozel huvum. zazozor vodozel vul."],
      ["take back", "zuwen vuorn zazozon godozel. zazozor vodozel vul."],
      ["no longer", "zazozon godozel huvum. zazozor vodozel vul."],
    ]);
    for (const [, text] of kind) assert.deepEqual(await conflicts(KIND, text!), [], text);
  });

  it("leaves the exchange and its text as they were", async () => {
    const before = [structuredClone(SELF), writeExchange(SELF)];
    assert.equal((await note(SELF, "zohor galayom gul.")).conflicts.length, 1);
    assert.deepEqual([SELF, writeExchange(SELF)], before);
  });
});
