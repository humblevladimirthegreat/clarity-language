/** The core pack (docs/meta/knowledge-store.md#core-pack), and the wizard pack's roots reviewed against it (#shared-roots). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { readText } from "../interpret/read.js";
import { follows } from "../interpret/solve-questions.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { translate } from "../interpret/translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { rootOf } from "../realize/words.js";
import { rootIndex } from "./index-roots.js";
import { loadPack } from "./pack.js";
import { readPack } from "./read-pack.js";
import { reviewRoots } from "./root-review.js";
import { spellGloss } from "./spell.js";
import { joinPacks } from "./store.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const core = readPack("core", tables);

describe("the core pack", () => {
  it("holds rules only, each one the solver has a row for", () => {
    assert.deepEqual(core.entries.filter((e) => e.type !== "rule").map((e) => e.id), []);
    assert.deepEqual(translate(core.log, { lexicon: tables }).left, []);
  });

  /** The answer of the core pack beside an episode of the given facts, asked in morph gloss. */
  const answering = (facts: string[]): ((gloss: string) => Promise<string>) => {
    const episode = loadPack({ "pack.json": JSON.stringify({ name: "episode", layer: "domain", roots: [], closed: false }), "seen.gloss": facts.map((gloss, i) => `@ seen.${i}\n${gloss}\n`).join("\n") }, tables);
    const { log } = joinPacks([core, episode], tables);
    return async (gloss) => {
      const spelled = spellGloss(gloss, tables);
      assert.ok("text" in spelled, gloss);
      return (await follows(log, readText(spelled.text, tables)[0]!, { lexicon: tables })).verdict;
    };
  };
  const KINDS = ["z-{lion} | g-animal", "z-{bear} | g-animal", "z-{hibiscus} | g-animal", "z-{kite} | g-book"];

  it("says that whoever is given a thing holds that thing", async () => {
    const answer = answering([...KINDS, "z-{lion} | d-{kite} | b-{bear} | v-give"]);
    assert.equal(await answer("z-{bear} | d-{kite} | v-hold"), "yes");
    assert.equal(await answer("z-{hibiscus} | d-{kite} | v-hold"), "unknown");
  });

  it("says that whoever carries a thing holds that thing, and whoever finds one knows that one", async () => {
    const answer = answering([...KINDS, "z-{lion} | d-{kite} | v-carry", "z-{bear} | d-{kite} | v-find"]);
    assert.equal(await answer("z-{lion} | d-{kite} | v-hold"), "yes");
    assert.equal(await answer("z-{bear} | d-{kite} | v-knowledge"), "yes");
    assert.equal(await answer("z-{hibiscus} | d-{kite} | v-hold"), "unknown");
    assert.equal(await answer("z-{hibiscus} | d-{kite} | v-knowledge"), "unknown");
    // Whatever the thing is, one that is in no kind too, its carrier holds something.
    assert.equal(await answering([...KINDS, "z-{lion} | d-{hibiscus} | v-carry"])("z-{lion} | v-hold"), "yes");
  });

  it("has a rule for each root it declares", () => {
    const { roots } = rootIndex(core, tables);
    assert.deepEqual(core.declaration.roots.filter((sense) => !roots.has(rootOf({ sense }, tables)!)), []);
  });
});

describe("the wizard pack's roots against the core's", () => {
  // Before you add a sense to `own`, check that the core has no other root for the same idea.
  it("are the core's own, lead to one by a bridging rule, or name an idea the core has no root for", () => {
    const review = reviewRoots(readPack("wizard", tables), core, tables);
    const as = (what: string): string[] => review.filter((r) => r.as === what).map((r) => r.sense);
    assert.deepEqual(as("core"), ["door", "eye", "footprints", "hold", "luggage", "magnify", "money", "present", "sleep", "speech"]);
    assert.deepEqual(review.flatMap((r) => (r.as === "bridge" ? [[r.sense, ...r.by]] : [])), [
      ["peek", "peek.sees"],
      ["run", "run.goes", "run.goes-to-room"],
      ["walk", "walk.goes", "walk.goes-to-room"],
    ]);
    assert.deepEqual(as("own"), ["chair", "construct", "drink", "eraser", "fire", "point", "pour", "seedling", "silverware", "write"]);
  });
});
