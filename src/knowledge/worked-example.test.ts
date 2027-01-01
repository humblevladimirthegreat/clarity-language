/**
 * The store's worked example (docs/meta/knowledge-store.md#candidates): someone wants Hibiscus to hold a textbook.
 * No tool is about textbooks, so the search offers the tools for books, and the goal's slice holds what a planner needs.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { readText } from "../interpret/read.js";
import { follows } from "../interpret/solve-questions.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { candidates } from "./candidates.js";
import { rootIndex } from "./index-roots.js";
import { loadPack, STORE_SPEAKER } from "./pack.js";
import { readPack } from "./read-pack.js";
import { ruleMap } from "./rule-map.js";
import { sliceFor } from "./slice.js";
import { spellGloss } from "./spell.js";
import { joinPacks } from "./store.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const pack = (name: string, files: Record<string, string>) => loadPack({ "pack.json": JSON.stringify({ name, layer: "domain", roots: [], closed: false }), ...files }, tables);
const call = (tool: string, ...slots: string[]) => ({ protocol: "game", tool, params: Object.fromEntries(slots.map((from) => [from === "b" ? "to" : "what", { from, as: "handle" }])) });

const TOOLS = `@ send.call
th-NOTIONAL-rehearse | z-tag.A | [d-book | d-tag.O] | v-give | [b-animal | b-tag.E]
= Suppose A gives a book, O, to an animal, E.

@ send.needs
z-tag.A | d-tag.O | v-give | b-tag.E | [th-only-if | bl-that-clause] | z-←tag.A | d-←tag.O | v-hold
= A gives O to E only if A holds O.

@ send.gives
z-tag.E | [d-book | d-tag.O] | v-hold | th-CAUSE | [th-if | bl-that-clause] | z-tag.A | d-←tag.O | v-give | b-←tag.E
= If A gives E the book O, that makes E hold O.

@ fetch.call
th-NOTIONAL-rehearse | z-tag.A | [d-book | d-tag.O] | v-carry
= Suppose A carries a book, O.

@ fetch.needs
z-tag.A | d-tag.O | v-carry | [th-only-if | bl-that-clause] | z-←tag.A | d-←tag.O | v-knowledge
= A carries O only if A knows O.

@ fetch.gives
z-tag.A | [d-book | d-tag.O] | v-hold | th-CAUSE | [th-if | bl-that-clause] | z-←tag.A | d-←tag.O | v-carry
= If A carries the book O, that makes A hold O.

@ look.call
th-NOTIONAL-rehearse | z-tag.A | [d-book | d-tag.O] | v-find
= Suppose A finds a book, O.

@ look.gives
z-tag.A | [d-book | d-tag.O] | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | z-←tag.A | d-←tag.O | v-find
= If A finds the book O, that makes A know O.

@ sit.call
th-NOTIONAL-rehearse | z-tag.A | v-sit
= Suppose A sits.
`;
const BINDING = JSON.stringify({ application: ab("eguyen"), functions: { send: call("send", "d", "b"), fetch: call("fetch", "d"), look: call("look", "d"), sit: call("sit") } });
const EPISODE = `@ seen.bear
z-{bear} | g-animal
= Bear is an animal.

@ seen.hibiscus
z-{hibiscus} | g-animal
= Hibiscus is an animal.

@ told.bear-has-it
z-{bear} | [th-REPORTED | bl-{lion}] | d-textbook | v-hold
= Bear holds a textbook, Lion says.
`;

const store = joinPacks([readPack("core", tables), pack("library", { "tools.gloss": TOOLS, "tools.binding.json": BINDING }), pack("episode", { "seen.gloss": EPISODE })], tables);
const spell = (gloss: string): string => {
  const spelled = spellGloss(gloss, tables);
  assert.ok("text" in spelled, gloss);
  return spelled.text;
};
const read = (gloss: string) => readText(spell(gloss), tables);
const slice = sliceFor(store, ruleMap(store, tables), read("z-{hibiscus} | d-textbook | v-hold"), tables);

describe("the worked example: Hibiscus is to hold a textbook", () => {
  it("offers the tools for books, through the head, and Lion's claim as Lion's", () => {
    const caches = { index: rootIndex(store, tables), counts: new Map() };
    const found = candidates(store, caches, spell("y-question | z-wh | d-textbook | v-hold"), tables);
    assert.deepEqual(
      found.map((c) => [c.entry.id, c.entry.tool, c.fit, c.standing.commitment, c.standing.owner?.kind]),
      [
        ["send.gives", "send", "head", "no", undefined],
        ["fetch.gives", "fetch", "head", "no", undefined],
        ["told.bear-has-it", undefined, "exact", "no", "told"],
      ],
    );
    // A tool's roles are tags, which fit no name.
    assert.deepEqual(candidates(store, caches, spell("z-{hibiscus} | d-textbook | v-hold"), tables), []);
  });

  it("slices to the tools, the rules of possession and transfer, and Lion's claim", () => {
    const ids = slice.entries.map((e) => e.id);
    assert.deepEqual([...new Set(slice.entries.flatMap((e) => e.tool ?? []))], ["send", "fetch", "look"]);
    for (const id of ["carry.holds", "given.holds", "give.needs-hold", "told.bear-has-it"]) assert.ok(ids.includes(id), id);
  });

  it("never takes Lion's claim as the store's own", async () => {
    const answer = async (gloss: string) => (await follows(slice.log, read(gloss)[0]!, { lexicon: tables, widen: true, asker: STORE_SPEAKER })).verdict;
    assert.equal(await answer("z-{bear} | d-textbook | v-hold"), "unknown");
    assert.equal(await answer("z-{bear} | g-animal"), "yes");
    assert.ok(!slice.log.readings.some((r) => r.id.startsWith("told.")));
  });
});
