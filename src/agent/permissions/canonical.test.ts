/** The canonical text (docs/meta/agent-permissions.md#canonical-text): one in-force say record per line, in a fixed order. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Turn } from "../../interpret/log.js";
import { parseProbe } from "../../interpret/probe.js";
import { loadDefaultTables } from "../../parse/default-tables.js";
import { canonicalText } from "./canonical.js";

const tables = loadDefaultTables();

/** Turns by speaker, `at` in order. */
const turns = (...lines: [string, string][]): Turn[] => lines.map(([speaker, text], at) => ({ speaker, at, text }));

const STATE = [
  "policy: zazozon d<ls> vebuyoluyugol hwuvul.",
  "policy: zazozon d<src/a.ts> varuyol hwuval.",
  "ahelan: yazozon zawan d<src/b.ts> varuyol hwuvam.",
  "",
].join("\n");

describe("canonicalText", () => {
  it("prints the rules, then a person, each line as the realizer writes it", () => {
    const log = turns(["ahelan", "yazozon zawan d<src/b.ts> varuyol hwuvam."], ["policy", "zazozon d<src/a.ts> varuyol hwuval."], ["policy", "zazozon d<ls> vebuyoluyugol hwuvul."]);
    assert.equal(canonicalText(log, { tables }), STATE);
  });
  it("two logs with the same state print the same text: another order, another spelling, a say withdrawn on the way", () => {
    const other = turns(
      ["policy", "zazozon vebuyoluyugol d<ls> hwuvul."],
      ["ahelan", "yazozon zawan d<src/b.ts> varuyol hwuvam."],
      ["ahelan", "yazozon zawan d@<src/b.ts> varuyol hwuvum."],
      ["policy", "zazozon varuyol d@<src/a.ts> hwuval."],
      ["ahelan", "yazozon zawan varuyol d<src/b.ts> hwuvam."],
    );
    assert.equal(canonicalText(other, { tables }), STATE);
  });
  it("replays: the text read as a log in the fixture's line format prints itself", () => {
    const replayed = parseProbe(STATE)[0]!.turns.map(({ speaker, at, text }) => ({ speaker, at, text }));
    assert.equal(canonicalText(replayed, { tables }), STATE);
  });
  it("an empty state is an empty text", () => {
    assert.equal(canonicalText(turns(["ahelan", "zazozon vowurol."]), { tables }), "");
  });
});
