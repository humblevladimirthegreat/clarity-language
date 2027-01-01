/** The note to the writer (docs/meta/argument-map.md#note): what it compares, its exits, and that it leaves nothing behind. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readExchange, writeExchange, type Exchange } from "./exchange.js";
import { noteOf, type Note } from "./note.js";
import type { Sentence } from "./crux.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

// test-shard-group: clingo

const tables = loadDefaultTables();
const said = (...turns: string[]): Exchange => readExchange(["A:", "B:", ...turns].join("\n"));
const note = (exchange: Exchange, text: string, by: 0 | 1 = 0): Promise<Note> => noteOf(exchange, { by, text }, tables);
const words = (claims: readonly Sentence[]): string[] => claims.map((c) => `${"AB"[c.by]}: ${c.text}${c.yesTo ? ` (to ${c.yesTo.text})` : ""}`);
const conflicts = async (exchange: Exchange, text: string, by?: 0 | 1) => (await note(exchange, text, by)).conflicts.map((c) => [words(c.earlier), words(c.now)]);
const exits = async (exchange: Exchange, text: string) => (await note(exchange, text)).conflicts.flatMap((c) => c.exits.map((e) => [e.does, e.text]));

const SELF = said(ab("A: zohol galayom."), ab("B: yaol."));
const KIND = said(ab("A: zual godozel vodozel."), ab("B: zohol galayom."), ab("A: zazozon godozel."));

describe("the note to the writer", () => {
  it("self: names the writer's own first claim, and not the other person's yes", async () => {
    assert.deepEqual(await conflicts(SELF, ab("zohor galayom gul.")), [[[ab("A: zohol galayom")], [ab("A: zohor galayom gul")]]]);
  });

  it("finds a contradiction of more than one step, and one with a yes", async () => {
    assert.deepEqual(await conflicts(KIND, ab("zazozor vodozel vul.")), [[[ab("A: zual godozel vodozel"), ab("A: zazozon godozel")], [ab("A: zazozor vodozel vul")]]]);
    assert.deepEqual(await conflicts(SELF, ab("zohor galayom gul."), 1), [[[ab("B: yaol (to zohol galayom)", "yaol", "zohol galayom")], [ab("B: zohor galayom gul")]]]);
  });

  it("finds a denial of a claim in a sentence the solver leaves out, and says that the sentence was not checked", async () => {
    const { conflicts: found, left } = await note(said(ab("A: zohol gugobum thahum blarl zohor thebam vagowum."), ab("B: yaol.")), ab("zohor vagowum vul."));
    assert.deepEqual(found.map((c) => words(c.earlier)), [[ab("A: zohor thebam vagowum")]]);
    assert.deepEqual(words(left), [ab("A: zohol gugobum thahum blarl zohor thebam vagowum")]);
  });

  it("says nothing of what the other person claims, of earlier turns alone, or to who has said nothing yet", async () => {
    assert.deepEqual(await conflicts(said(ab("A: zohol galayom."), ab("B: zazozon vowurol.")), ab("zohor galayom gul."), 1), []);
    assert.deepEqual(await conflicts(said(ab("A: zohol galayom."), ab("A: zohor galayom gul.")), ab("zazozon vowurol.")), []);
    assert.deepEqual(await note(said(ab("A: zohol galayom.")), ab("zohor galayom gul."), 1), { conflicts: [], left: [] });
    assert.deepEqual(await note(SELF, "xyz."), { conflicts: [], left: [] });
  });

  it("its exits take the claim back or say that it held then, keep the rest of the draft, and end the contradiction", async () => {
    assert.deepEqual(await exits(SELF, ab("zohor galayom gul.")), [
      ["take back", ab("zuwen vuorn zohor galayom.")],
      ["no longer", ab("zohor galayom huvum.")],
    ]);
    const kind = await exits(KIND, ab("zazozor vodozel vul."));
    assert.deepEqual(kind, [
      ["no longer", ab("zual godozel vodozel huvum. zazozor vodozel vul.")],
      ["take back", ab("zuwen vuorn zazozon godozel. zazozor vodozel vul.")],
      ["no longer", ab("zazozon godozel huvum. zazozor vodozel vul.")],
    ]);
    for (const [, text] of kind) assert.deepEqual(await conflicts(KIND, text!), [], text);
  });

  it("leaves the exchange and its text as they were", async () => {
    const before = [structuredClone(SELF), writeExchange(SELF)];
    assert.equal((await note(SELF, ab("zohor galayom gul."))).conflicts.length, 1);
    assert.deepEqual([SELF, writeExchange(SELF)], before);
  });
});
