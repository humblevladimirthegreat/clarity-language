import assert from "node:assert/strict";
import { it } from "node:test";

import { contextTokens, measureDecisions } from "./context-report.js";
import { loadDefaultTables } from "./default-tables.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

function decisionsAt(text: string, word: string) {
  const tokens = contextTokens(text, tables);
  const at = tokens.findIndex((t) => t.image === word);
  return measureDecisions(tokens, tables.inventory).filter((d) => d.at === at);
}

it("a bl- word after its host is decided by the word before it, and settles at itself", () => {
  assert.deepEqual(decisionsAt(ab("zodozel vezuvel hewem blazozon."), ab("blazozon")), [
    { pass: "hosted", from: "B", to: "HostedBNoun", at: 3, ahead: 0, toEnd: false, settles: "itself" },
  ]);
});

it("a verb with more of its list after it waits for the join, and settles at the join", () => {
  assert.deepEqual(decisionsAt(ab("zazozon vowurol dahelan vayebel val."), ab("vowurol")), [
    { pass: "verbEnd", from: "VPlain", to: "VPlainMore", at: 1, ahead: 2, toEnd: false, settles: "join" },
  ]);
});
