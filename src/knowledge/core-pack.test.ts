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
const wizard = readPack("wizard", tables);

describe("the core pack", () => {
  it("holds rules only, each one the solver has a row for", () => {
    assert.deepEqual(core.entries.filter((e) => e.type !== "rule").map((e) => e.id), []);
    assert.deepEqual(translate(core.log, { lexicon: tables }).left, []);
  });

  describe("beside an episode of who gives, carries and finds what", () => {
    // Whoever a question names is in one fact that answers it, so no other rule can answer in its place.
    const FACTS = [
      ...["lion", "bear", "hibiscus", "dog"].map((who) => `z-{${who}} | g-animal`),
      "z-{kite} | g-book",
      "z-{hibiscus} | d-{kite} | b-{bear} | v-give",
      "z-{lion} | d-{kite} | v-carry",
      "z-{dog} | d-{kite} | v-find",
      "z-{dog} | d-{hibiscus} | v-carry",
    ];
    const episode = loadPack({ "pack.json": JSON.stringify({ name: "episode", layer: "domain", roots: [], closed: false }), "seen.gloss": FACTS.map((gloss, i) => `@ seen.${i}\n${gloss}\n`).join("\n") }, tables);
    const { log } = joinPacks([core, episode], tables);
    const ASKED = [
      ["whoever is given a thing holds that thing", "z-{bear} | d-{kite} | v-hold", "yes"],
      ["whoever carries a thing holds that thing", "z-{lion} | d-{kite} | v-hold", "yes"],
      ["whoever carries a thing holds something", "z-{dog} | v-hold", "yes"],
      ["whoever finds a thing knows that thing", "z-{dog} | d-{kite} | v-knowledge", "yes"],
      ["nobody else is said to hold it", "z-{hibiscus} | d-{kite} | v-hold", "unknown"],
      ["nobody else is said to know it", "z-{hibiscus} | d-{kite} | v-knowledge", "unknown"],
    ] as const;
    for (const [says, gloss, verdict] of ASKED) {
      it(says, async () => {
        const spelled = spellGloss(gloss, tables);
        assert.ok("text" in spelled, gloss);
        assert.equal((await follows(log, readText(spelled.text, tables)[0]!, { lexicon: tables })).verdict, verdict);
      });
    }
  });

  it("has a rule for each root it declares", () => {
    const { roots } = rootIndex(core, tables);
    assert.deepEqual(core.declaration.roots.filter((sense) => !roots.has(rootOf({ sense }, tables)!)), []);
  });
});

describe("the wizard pack's roots against the core's", () => {
  // Before you add a sense to `own`, check that the core has no other root for the same idea.
  it("are the core's own, lead to one by a bridging rule, or name an idea the core has no root for", () => {
    const review = reviewRoots(wizard, core, tables);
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
