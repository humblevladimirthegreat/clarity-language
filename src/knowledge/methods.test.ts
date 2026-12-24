/** Methods in a pack (docs/meta/ageben-plan.md#methods): the first ones, their call lines, and the cycles the check refuses. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readActions } from "../interpret/actions.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { isMethod } from "./entry-type.js";
import { loadPack, PackError } from "./pack.js";
import { readPack } from "./read-pack.js";
import { joinPacks } from "./store.js";

const tables = loadDefaultTables();
const HINGE = "th-CAUSE | [th-if | bl-that-clause]";
const HOLD = `z-tag.A | d-tag.O | v-hold | ${HINGE}`;
const act = (verb: string): string => `z-←tag.A | d-←tag.O | v-${verb}`;
const pack = (lines: Record<string, string>, name = "test") =>
  loadPack({ "pack.json": JSON.stringify({ name, layer: "domain", roots: [], closed: false }), "m.gloss": Object.entries(lines).map(([id, gloss]) => `@ ${id}\n${gloss}\n`).join("\n") }, tables);
function problems(lines: Record<string, string>): readonly string[] {
  try {
    pack(lines);
  } catch (error) {
    if (error instanceof PackError) return error.problems;
    throw error;
  }
  return [];
}
/** Each cycle the pack's check names, as the methods it goes through. */
const cycles = (lines: Record<string, string>): string[] => problems(lines).map((p) => p.replace(/^.*through others: /, ""));

describe("the methods pack", () => {
  it("holds the first methods, each with one reading and the type of a method", () => {
    const { entries } = readPack("methods", tables);
    const ids = ["bring", "unlock", "get-file", "safe-change", "copy-out", "tell-absent", "grow", "agree-day", "find-out", "relay", "hand-over", "look-over"];
    assert.deepEqual(entries.map((e) => [e.id, e.type, e.readings.length]), ids.map((id) => [`${id}.how`, "method", 1]));
    assert.ok(entries.every((e) => isMethod(e.text, tables)));
  });
});

describe("a method in a pack", () => {
  it("is refused with the step that is no act, a question or a statement too", () => {
    const table: [string, string][] = [
      [`[${act("carry")} | x-and-then | z-←tag.O | g-big]`, "step 2: it says what something is"],
      [`[${act("carry")} | x-and-then | y-question | z-←tag.A | v-open]`, "step 2: `y-question`"],
      [`y-statement | ${act("carry")}`, "step 1: `y-statement`"],
      [`[${act("carry")} | x-and-then | ${act("see")} | x-and-then | z-←tag.A | d-wh | v-open]`, "step 3: `d-wh`"],
    ];
    for (const [steps, why] of table) {
      const [found, ...more] = problems({ "get.how": `${HOLD} | ${steps}` });
      assert.deepEqual(more, []);
      assert.ok(found?.startsWith(`m.gloss:1: get.how: ${why}`), found);
    }
  });

  it("has a call line beside it, which nothing else takes", () => {
    const CALL = "th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-hold";
    assert.deepEqual(pack({ "get.call": CALL, "get.how": `${HOLD} | ${act("carry")}` }).entries.map((e) => [e.id, e.type]), [["get.call", "method"], ["get.how", "method"]]);
    assert.equal(problems({ "get.call": CALL }).length, 1);
    assert.match(problems({ "get.call": "z-{lion} | v-walk", "get.how": `${HOLD} | ${act("carry")}` })[0]!, /get\.call: a call is a rehearsed scenario/);
  });

  it("stays beside the other ways to do its task, in the pack's order", () => {
    const { entries } = pack({ "get.how-b": `${HOLD} | ${act("open")}`, "get.how-a": `${HOLD} | ${act("carry")}`, "get.how": `${HOLD} | ${act("see")}` });
    const [record] = readActions(entries.map((e) => `@ ${e.id}\n${e.text}\n`).join("\n"), tables);
    assert.deepEqual([entries.map((e) => e.id), record!.hows.map((how) => how.entry.label)], [["get.how-b", "get.how-a", "get.how"], ["get.how-b", "get.how-a", "get.how"]]);
  });
});

describe("methods that use each other", () => {
  const OPEN = `z-tag.A | d-tag.O | v-open | ${HINGE}`;
  const call = (verb: string): string => `th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-${verb}`;

  it("are refused, with the cycle named", () => {
    assert.deepEqual(cycles({ "get.how": `${HOLD} | [${act("see")} | x-and-then | ${act("hold")}]` }), ["get.how, get.how"]);
    assert.deepEqual(cycles({ "get.how": `${HOLD} | ${act("open")}`, "open.how": `${OPEN} | [${act("see")} | x-or-else | ${act("hold")}]` }), ["get.how, open.how, get.how"]);
    // In a group, and through one of two ways to do a task.
    assert.deepEqual(cycles({ "get.how": `${HOLD} | [${act("see")} | x-and-then | SCOPE[${act("open")} | x-or-else | ${act("carry")}]]`, "open.how-a": `${OPEN} | ${act("carry")}`, "open.how-b": `${OPEN} | ${act("hold")}` }), ["get.how, open.how-b, get.how"]);
  });

  it("are refused when the packs that hold them are joined", () => {
    const packs = [pack({ "get.how": `${HOLD} | ${act("open")}` }, "a"), pack({ "open.how": `${OPEN} | ${act("hold")}` }, "b")];
    assert.throws(() => joinPacks(packs, tables), (e) => e instanceof PackError && e.problems.length === 1 && /^a: get\.how: .*: get\.how, open\.how, get\.how$/.test(e.problems[0]!));
    assert.equal(joinPacks([packs[0]!, pack({ "open.how": `${OPEN} | ${act("carry")}` }, "b")], tables).entries.length, 2);
  });

  it("are found by the task's call line, and by its result only when it has none", () => {
    const get = { "get.how": `${HOLD} | [${act("see")} | x-and-then | ${act("hold")}]` };
    assert.deepEqual(cycles({ ...get, "get.call": call("carry") }), []);
    assert.deepEqual(cycles({ "get.how": `${HOLD} | [${act("see")} | x-and-then | ${act("carry")}]`, "get.call": call("carry") }), ["get.how, get.how"]);
  });

  it("are not those whose step says more than the task, says it otherwise, or is not to be taken", () => {
    for (const steps of [
      `[z-←tag.A | [d-key | d-tag.E] | v-find | x-and-then | ${act("hold")} | [using | bl-←tag.E]]`,
      `[${act("see")} | x-and-then | ${act("hold")} | b-tag.E]`,
      `[${act("see")} | x-and-then-not | ${act("hold")}]`,
    ])
      assert.deepEqual(cycles({ "get.how": `${HOLD} | ${steps}` }), [], steps);
    assert.deepEqual(cycles({ "get.how": `z-tag.A | h-already | d-tag.O | v-hold | ${HINGE} | [${act("see")} | x-and-then | ${act("hold")}]` }), []);
    // A way to hold a book is no way to hold a door.
    const book = (kind: string): Record<string, string> => ({ "get.how": `z-tag.A | [d-book | d-tag.O] | v-hold | ${HINGE} | [z-←tag.A | [d-${kind} | d-tag.E] | v-find | x-and-then | z-←tag.A | d-←tag.E | v-hold]` });
    assert.deepEqual([cycles(book("door")), cycles(book("book"))], [[], ["get.how, get.how"]]);
  });
});
