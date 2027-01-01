/** The canonical text (docs/meta/agent-permissions.md#canonical-text): one in-force say record per line, in a fixed order. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Turn } from "../../interpret/log.js";
import { parseProbe } from "../../interpret/probe.js";
import { loadDefaultTables } from "../../parse/default-tables.js";
import { canonicalText } from "./canonical.js";
import { ab } from "../../ageben-marks.js";

const tables = loadDefaultTables();

/** Turns by speaker, `at` in order. */
const turns = (...lines: [string, string][]): Turn[] => lines.map(([speaker, text], at) => ({ speaker, at, text }));

const STATE = [
  ab("policy: zazozon d<ls> vebuyoluyugol hwuvul.", "zazozon d<ls> vebuyoluyugol hwuvul"),
  ab("policy: zazozon d<src/a.ts> varuyol hwuval.", "zazozon", "varuyol hwuval"),
  ab("ahelan: yazozon zawan d<src/b.ts> varuyol hwuvam."),
  "",
].join("\n");

describe("canonicalText", () => {
  it("prints the rules, then a person, each line as the realizer writes it", () => {
    const log = turns([ab("ahelan"), ab("yazozon zawan d<src/b.ts> varuyol hwuvam.")], ["policy", ab("zazozon d<src/a.ts> varuyol hwuval.")], ["policy", ab("zazozon d<ls> vebuyoluyugol hwuvul.")]);
    assert.equal(canonicalText(log, { tables }), STATE);
  });
  it("two logs with the same state print the same text: another order, another spelling, a say withdrawn on the way", () => {
    const other = turns(
      ["policy", ab("zazozon vebuyoluyugol d<ls> hwuvul.")],
      [ab("ahelan"), ab("yazozon zawan d<src/b.ts> varuyol hwuvam.")],
      [ab("ahelan"), ab("yazozon zawan d@<src/b.ts> varuyol hwuvum.")],
      ["policy", ab("zazozon varuyol d@<src/a.ts> hwuval.")],
      [ab("ahelan"), ab("yazozon zawan varuyol d<src/b.ts> hwuvam.")],
    );
    assert.equal(canonicalText(other, { tables }), STATE);
  });
  it("replays: the text read as a log in the fixture's line format prints itself", () => {
    const replayed = parseProbe(STATE)[0]!.turns.map(({ speaker, at, text }) => ({ speaker, at, text }));
    assert.equal(canonicalText(replayed, { tables }), STATE);
  });
  it("an empty state is an empty text", () => {
    assert.equal(canonicalText(turns([ab("ahelan"), ab("zazozon vowurol.")]), { tables }), "");
  });
});
